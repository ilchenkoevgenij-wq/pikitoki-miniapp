// Инициализация Mini App (Telegram + MAX), навигация и проверка подписки
(function () {
  const STORAGE_KEY = "pikitoki_sub_unlocked_v1";
  let isSubscribed = localStorage.getItem(STORAGE_KEY) === "1";
  let visitedChannel = false;
  let pendingPack = null;

  const pf = window.PikitokiPlatform;
  pf?.init();

  const subModal = document.getElementById("sub-modal");
  const subTitle = document.getElementById("sub-title");
  const subStatus = document.getElementById("sub-status");
  const subOpenBtn = document.getElementById("sub-open-channel");
  const subCheckBtn = document.getElementById("sub-check-btn");
  const subCloseBtn = document.getElementById("sub-close");
  const soundToggle = document.getElementById("sound-toggle");
  const soundIcon = document.getElementById("sound-icon");

  function isPackUnlocked(pack) {
    return !pack.locked || isSubscribed;
  }

  function unlockPacks() {
    isSubscribed = true;
    localStorage.setItem(STORAGE_KEY, "1");
    subModal.classList.add("hidden");
    window.PikitokiGame.renderPacks();
    window.PikitokiAudio.playChime();
    pf?.haptic("success");
  }

  function openSubModal(pack) {
    pendingPack = pack;
    subTitle.textContent = `Открыть «${pack.title}» бесплатно`;
    subStatus.textContent = "";
    subModal.classList.remove("hidden");
  }

  async function verifySubscription() {
    const apiUrl = window.PIKITOKI_CONFIG.subCheckApiUrl;
    if (!apiUrl) {
      if (!visitedChannel) {
        subStatus.textContent = "Сначала нажмите «Перейти в канал Pikitoki» выше 👆";
        return;
      }
      unlockPacks();
      return;
    }

    subStatus.textContent = "Проверяем подписку...";
    try {
      const resp = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: pf?.name || "web",
          initData: pf?.getInitData() || "",
        }),
      });
      const data = await resp.json();
      if (data.subscribed) {
        unlockPacks();
      } else if (data.fallback === "soft") {
        if (!visitedChannel) {
          subStatus.textContent = "Сначала нажмите «Перейти в канал Pikitoki» выше 👆";
        } else {
          unlockPacks();
        }
      } else {
        subStatus.textContent = "Пока не видим подписку — подпишитесь на канал и нажмите ещё раз 💛";
      }
    } catch (_) {
      subStatus.textContent = "Не удалось проверить связь. Попробуйте через секунду.";
    }
  }

  subOpenBtn.addEventListener("click", () => {
    visitedChannel = true;
    const url = pf?.getChannelUrl() || window.PIKITOKI_CONFIG.channelUrl;
    if (pf) pf.openLink(url, { internal: true });
    else window.open(url, "_blank", "noopener");
  });

  subCheckBtn.addEventListener("click", verifySubscription);
  subCloseBtn.addEventListener("click", () => subModal.classList.add("hidden"));
  subModal.addEventListener("click", (e) => {
    if (e.target === subModal) subModal.classList.add("hidden");
  });

  soundToggle.addEventListener("click", () => {
    const muted = window.PikitokiAudio.toggleMute();
    if (muted) window.PikitokiMom.stopStory();
    soundIcon.textContent = muted ? "🔇" : "🔊";
  });

  // Нижняя навигация
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      pf?.haptic("light");
      window.PikitokiAudio.stop();
      if (target !== "mom") window.PikitokiMom.stopStory();
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b === btn));
      document.getElementById("tab-play").classList.toggle("active", target === "play");
      document.getElementById("tab-mom").classList.toggle("active", target === "mom");
      if (target === "play") window.PikitokiGame.openHub();
      if (target === "mom") window.PikitokiMom.openHub();
    });
  });

  // Тихая автопроверка подписки при запуске, если подключён Worker
  const initData = pf?.getInitData() || "";
  if (!isSubscribed && window.PIKITOKI_CONFIG.subCheckApiUrl && initData) {
    fetch(window.PIKITOKI_CONFIG.subCheckApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform: pf?.name || "telegram", initData }),
    })
      .then((r) => r.json())
      .then((d) => { if (d.subscribed) unlockPacks(); })
      .catch(() => {});
  }

  window.PikitokiGame.init({ isPackUnlocked, onLockRequest: openSubModal });
  window.PikitokiMom.init();
})();
