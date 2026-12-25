// Хаб игр + режимы: «Кто как говорит?», «Угадай звук», «Чей малыш?»
window.PikitokiGame = (function () {
  const STARS_KEY = "pikitoki_stars_v1";
  const DAILY_KEY = "pikitoki_daily_stars_v1";
  const STAR_GOALS = {
    quiz: 5,
    babies: 5,
    flashlight: 5,
    shadow: 5,
    memory: 1,
    opposites: 5,
    nightlight: 15,
  };
  let activeGameId = null; // null (хаб) | 'tap' | 'quiz' | 'babies' | custom
  let currentPackId = "animals";
  let currentBabyPackId = "babies_home";
  let quizTarget = null;
  let babyTarget = null;
  let roundLocked = false;
  let progress = 0;
  let totalStars = Number(localStorage.getItem(STARS_KEY) || "0");
  let kidLocked = false;
  let holdTimer = null;
  let holdStart = 0;
  let toastTimer = null;
  let onLockRequest = null;
  let isPackUnlocked = () => true;

  const hubEl = document.getElementById("games-hub");
  const gamesGridEl = document.getElementById("games-grid");
  const stageEl = document.getElementById("game-stage");
  const backBtn = document.getElementById("back-to-hub");
  const stageTitleEl = document.getElementById("stage-title");
  const stageScoreEl = document.getElementById("stage-score");
  const totalStarsEl = document.getElementById("total-stars");
  const kidLockBtn = document.getElementById("kid-lock-btn");
  const kidLockFill = document.getElementById("kid-lock-fill");
  const kidLockLbl = document.getElementById("kid-lock-lbl");
  const packPillsEl = document.getElementById("pack-pills");
  const quizBannerEl = document.getElementById("quiz-banner");
  const quizReplayEl = document.getElementById("quiz-replay");
  const babiesStageEl = document.getElementById("babies-stage");
  const customStageEl = document.getElementById("custom-game-stage");
  const cardsGridEl = document.getElementById("cards-grid");

  const CUSTOM_GAMES = {
    flashlight: () => window.PikitokiFlashlight,
    shadow: () => window.PikitokiShadow,
    memory: () => window.PikitokiMemory,
    opposites: () => window.PikitokiOpposites,
    nightlight: () => window.PikitokiNightlight,
  };
  let activeCustomModule = null;
  const toastEl = document.getElementById("speech-toast");
  const toastTextEl = document.getElementById("speech-toast-text");

  function haptic(type) {
    window.PikitokiPlatform?.haptic(type);
  }

  function showToast(text) {
    toastTextEl.textContent = text;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2600);
  }

  function burstConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#FF8A2B", "#FF5E57", "#22C55E", "#3B82F6", "#FACC15", "#A855F7"];
    const parts = Array.from({ length: 42 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 9,
      vy: -5 - Math.random() * 7,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
    }));
    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
      frame++;
      if (frame < 55) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(tick);
  }

  function renderHub() {
    gamesGridEl.innerHTML = "";
    for (const g of window.PIKITOKI_DATA.games) {
      const earned = hasStarToday(g.id);
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "game-tile" + (g.wide ? " wide" : "");
      tile.dataset.game = g.id;
      tile.style.background = g.bg;
      tile.innerHTML = `
        <div class="tile-thumb"><img src="${g.img}?v=2" alt="${g.title}" /></div>
        ${earned ? `<span class="tile-badge tile-star-done">⭐✓</span>` : g.badge ? `<span class="tile-badge">${g.badge}</span>` : ""}
        <div class="tile-body">
          <div class="tile-title">${g.title}</div>
          <div class="tile-desc">${g.desc}</div>
        </div>
      `;
      tile.addEventListener("click", () => openGame(g.id));
      gamesGridEl.appendChild(tile);
    }
    const soon = document.createElement("div");
    soon.className = "game-tile soon";
    soon.innerHTML = `
      <span style="font-size:26px">✨</span>
      <div class="tile-body">
        <div class="tile-title">Скоро новые игры</div>
        <div class="tile-desc">Алфавит, Цвета, Счёт до 10 и наклейки за звёздочки ⭐</div>
      </div>
    `;
    gamesGridEl.appendChild(soon);
  }

  function todayStr() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
  }

  function loadDaily() {
    const today = todayStr();
    try {
      const raw = JSON.parse(localStorage.getItem(DAILY_KEY) || "null");
      if (raw && raw.date === today && Array.isArray(raw.games)) return raw;
    } catch (_) {}
    return { date: today, games: [] };
  }

  function hasStarToday(gameId) {
    return loadDaily().games.includes(gameId);
  }

  function updateTotalStarsUI() {
    if (!totalStarsEl) return;
    const dailyCount = loadDaily().games.length;
    totalStarsEl.textContent = `⭐ ${totalStars}`;
    totalStarsEl.title = `Сегодня получено ${dailyCount} из ${Object.keys(STAR_GOALS).length} звёзд`;
  }

  function updateStageScore() {
    const goal = STAR_GOALS[activeGameId];
    if (!goal) {
      stageScoreEl.classList.add("hidden");
      return;
    }
    stageScoreEl.classList.remove("hidden");
    if (hasStarToday(activeGameId)) {
      stageScoreEl.textContent = "⭐✓";
      stageScoreEl.classList.add("done");
    } else {
      stageScoreEl.textContent = `⭐ ${Math.min(progress, goal)}/${goal}`;
      stageScoreEl.classList.remove("done");
    }
  }

  function recordProgress(step = 1) {
    const goal = STAR_GOALS[activeGameId];
    if (!goal) return false;
    progress += step;
    if (!hasStarToday(activeGameId) && progress >= goal) {
      const daily = loadDaily();
      daily.games.push(activeGameId);
      localStorage.setItem(DAILY_KEY, JSON.stringify(daily));
      totalStars += 1;
      localStorage.setItem(STARS_KEY, String(totalStars));
      updateTotalStarsUI();
      updateStageScore();
      burstConfetti();
      setTimeout(burstConfetti, 320);
      showToast("⭐ Заслуженная звезда! (+1 ⭐)");
      return true;
    }
    updateStageScore();
    return false;
  }

  function setKidLock(state) {
    kidLocked = state;
    document.body.classList.toggle("kid-locked", state);
    if (kidLockBtn) kidLockBtn.classList.toggle("locked", state);
    if (kidLockLbl) kidLockLbl.textContent = state ? "🔒 Удержи 2с" : "🔓";
    if (kidLockFill) kidLockFill.style.width = "0%";
    window.PikitokiPlatform?.setClosingConfirmation(state);
    haptic(state ? "light" : "success");
    showToast(state ? "Детский режим включён 🔒" : "Детский режим выключен 🔓");
  }

  function initKidLock() {
    if (!kidLockBtn) return;
    const HOLD_MS = 1500;
    const cancelHold = () => {
      if (holdTimer) cancelAnimationFrame(holdTimer);
      holdTimer = null;
      if (kidLockFill) kidLockFill.style.width = "0%";
    };
    const step = () => {
      const pct = Math.min(100, ((Date.now() - holdStart) / HOLD_MS) * 100);
      if (kidLockFill) kidLockFill.style.width = `${pct}%`;
      if (pct >= 100) {
        cancelHold();
        setKidLock(false);
        return;
      }
      holdTimer = requestAnimationFrame(step);
    };
    kidLockBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (!kidLocked) {
        setKidLock(true);
        return;
      }
      holdStart = Date.now();
      holdTimer = requestAnimationFrame(step);
    });
    kidLockBtn.addEventListener("pointerup", cancelHold);
    kidLockBtn.addEventListener("pointerleave", cancelHold);
    kidLockBtn.addEventListener("pointercancel", cancelHold);
  }

  function openHub() {
    if (kidLocked) setKidLock(false);
    if (activeCustomModule) {
      activeCustomModule.unmount?.();
      activeCustomModule = null;
    }
    if (customStageEl) customStageEl.innerHTML = "";
    activeGameId = null;
    roundLocked = false;
    window.PikitokiAudio.stop();
    stageEl.classList.add("hidden");
    hubEl.classList.remove("hidden");
    toastEl.classList.add("hidden");
    renderHub();
    updateTotalStarsUI();
  }

  function openGame(gameId) {
    haptic("light");
    if (activeCustomModule) {
      activeCustomModule.unmount?.();
      activeCustomModule = null;
    }
    activeGameId = gameId;
    roundLocked = false;
    progress = 0;
    const gameMeta = window.PIKITOKI_DATA.games.find((g) => g.id === gameId);
    stageTitleEl.textContent = gameMeta ? gameMeta.title : "";
    updateStageScore();
    hubEl.classList.add("hidden");
    stageEl.classList.remove("hidden");

    const customFactory = CUSTOM_GAMES[gameId];
    const isBabies = gameId === "babies";
    packPillsEl.classList.toggle("hidden", !!customFactory);
    quizBannerEl.classList.toggle("hidden", gameId !== "quiz");
    babiesStageEl.classList.toggle("hidden", !isBabies);
    customStageEl.classList.toggle("hidden", !customFactory);
    cardsGridEl.classList.toggle("hidden", isBabies || !!customFactory);

    if (customFactory) {
      activeCustomModule = customFactory();
      activeCustomModule.mount(customStageEl, {
        recordProgress,
        addStar: () => recordProgress(1),
        haptic,
        burstConfetti,
        showToast,
      });
      return;
    }

    renderPacks();
    if (isBabies) {
      startBabyRound();
      setTimeout(() => {
        if (activeGameId === "babies") {
          window.PikitokiAudio.playFile(window.PIKITOKI_DATA.sfx.babyPrompt, "baby_q");
        }
      }, 240);
    } else {
      renderCards();
      if (gameId === "quiz") startQuizRound();
    }
  }

  function renderPacks() {
    packPillsEl.innerHTML = "";
    const list = activeGameId === "babies" ? window.PIKITOKI_DATA.babyPacks : window.PIKITOKI_DATA.packs;
    const activeId = activeGameId === "babies" ? currentBabyPackId : currentPackId;

    for (const pack of list) {
      const unlocked = isPackUnlocked(pack);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pack-pill" + (pack.id === activeId ? " active" : "") + (!unlocked ? " locked" : "");
      btn.innerHTML = `<span>${pack.emoji}</span><span>${pack.title}</span>${!unlocked ? "<span>🔒</span>" : ""}`;
      btn.addEventListener("click", () => {
        haptic("light");
        if (!unlocked) {
          if (onLockRequest) onLockRequest(pack);
          return;
        }
        if (activeGameId === "babies") {
          currentBabyPackId = pack.id;
          renderPacks();
          startBabyRound();
        } else {
          currentPackId = pack.id;
          renderPacks();
          renderCards();
          if (activeGameId === "quiz") startQuizRound();
        }
      });
      packPillsEl.appendChild(btn);
    }
  }

  function renderCards() {
    const pack = window.PIKITOKI_DATA.packs.find((p) => p.id === currentPackId) || window.PIKITOKI_DATA.packs[0];
    cardsGridEl.innerHTML = "";
    for (const item of pack.items) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "animal-card";
      card.dataset.id = item.id;
      card.style.background = item.bg;
      card.innerHTML = `
        <div class="card-img-wrap"><img src="${item.img}?v=2" alt="${item.name}" loading="lazy" /></div>
        <div class="card-name">${item.name}</div>
        <div class="card-sound">${activeGameId === "quiz" ? "❓" : item.sound}</div>
      `;
      card.addEventListener("click", () => handleCardTap(item, card));
      cardsGridEl.appendChild(card);
    }
  }

  function handleCardTap(item, cardEl) {
    if (activeGameId === "tap") {
      haptic("light");
      window.PikitokiAudio.playPop(540);
      document.querySelectorAll(".animal-card.popping").forEach((el) => el.classList.remove("popping"));
      cardEl.classList.add("popping");
      setTimeout(() => cardEl.classList.remove("popping"), 550);
      showToast(item.phrase);
      window.PikitokiAudio.playFile(item.audio, `card_${item.id}`);
      return;
    }

    if (roundLocked || !quizTarget) return;
    if (item.id === quizTarget.id) {
      roundLocked = true;
      haptic("success");
      cardEl.classList.add("correct", "popping");
      const badge = cardEl.querySelector(".card-sound");
      if (badge) badge.textContent = item.sound;
      burstConfetti();
      window.PikitokiAudio.playChime();
      if (!recordProgress(1)) showToast(`Ура! ${item.phrase}`);
      const praises = window.PIKITOKI_DATA.sfx.praises;
      const praise = praises[Math.floor(Math.random() * praises.length)];
      setTimeout(() => {
        window.PikitokiAudio.playFile(praise, "praise", () => {
          setTimeout(() => {
            roundLocked = false;
            renderCards();
            startQuizRound();
          }, 450);
        });
      }, 260);
    } else {
      haptic("error");
      cardEl.classList.add("wrong");
      setTimeout(() => cardEl.classList.remove("wrong"), 420);
      window.PikitokiAudio.playFile(window.PIKITOKI_DATA.sfx.retry, "retry");
    }
  }

  function startQuizRound() {
    const pack = window.PIKITOKI_DATA.packs.find((p) => p.id === currentPackId) || window.PIKITOKI_DATA.packs[0];
    const pool = pack.items.filter((x) => !quizTarget || x.id !== quizTarget.id);
    quizTarget = pool[Math.floor(Math.random() * pool.length)] || pack.items[0];
    setTimeout(() => {
      if (activeGameId === "quiz" && quizTarget) {
        window.PikitokiAudio.playFile(quizTarget.audio, "quiz_q");
      }
    }, 240);
  }

  function startBabyRound() {
    const pack = window.PIKITOKI_DATA.babyPacks.find((p) => p.id === currentBabyPackId) || window.PIKITOKI_DATA.babyPacks[0];
    const pool = pack.pairs.filter((p) => !babyTarget || p.id !== babyTarget.id);
    babyTarget = pool[Math.floor(Math.random() * pool.length)] || pack.pairs[0];
    const distractors = pack.pairs.filter((p) => p.id !== babyTarget.id).sort(() => Math.random() - 0.5).slice(0, 2);
    const options = [babyTarget, ...distractors].sort(() => Math.random() - 0.5);

    babiesStageEl.innerHTML = `
      <div class="mama-card" style="background:${babyTarget.bg}">
        <img class="mama-img" src="${babyTarget.mamaImg}?v=2" alt="${babyTarget.mama}" />
        <div class="mama-info">
          <div class="mama-q">Найди малыша для мамы:</div>
          <div class="mama-name">${babyTarget.mama}</div>
          <button type="button" class="mama-say-btn" id="baby-say-btn">🔊 Подсказка</button>
        </div>
      </div>
      <div class="babies-options" id="babies-options"></div>
    `;

    document.getElementById("baby-say-btn").addEventListener("click", () => {
      haptic("light");
      window.PikitokiAudio.playFile(window.PIKITOKI_DATA.sfx.babyPrompt, "baby_q");
    });

    const optsEl = document.getElementById("babies-options");
    for (const opt of options) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "animal-card";
      card.style.background = opt.bg;
      card.innerHTML = `
        <div class="card-img-wrap"><img src="${opt.babyImg}?v=2" alt="${opt.baby}" /></div>
        <div class="card-name">${opt.baby}</div>
      `;
      card.addEventListener("click", () => handleBabyTap(opt, card));
      optsEl.appendChild(card);
    }
  }

  function handleBabyTap(opt, cardEl) {
    if (roundLocked || !babyTarget) return;
    if (opt.id === babyTarget.id) {
      roundLocked = true;
      haptic("success");
      cardEl.classList.add("correct", "popping");
      burstConfetti();
      window.PikitokiAudio.playChime();
      if (!recordProgress(1)) showToast(`Ура! ${babyTarget.phrase}`);
      setTimeout(() => {
        window.PikitokiAudio.playFile(babyTarget.audio, "baby_ok", () => {
          setTimeout(() => {
            roundLocked = false;
            if (activeGameId === "babies") startBabyRound();
          }, 500);
        });
      }, 240);
    } else {
      haptic("error");
      cardEl.classList.add("wrong");
      setTimeout(() => cardEl.classList.remove("wrong"), 420);
      window.PikitokiAudio.playFile(window.PIKITOKI_DATA.sfx.retry, "retry");
    }
  }

  function init(opts) {
    isPackUnlocked = opts.isPackUnlocked;
    onLockRequest = opts.onLockRequest;
    updateTotalStarsUI();
    initKidLock();
    backBtn.addEventListener("click", () => {
      haptic("light");
      openHub();
    });
    quizReplayEl.addEventListener("click", () => {
      haptic("light");
      if (quizTarget) window.PikitokiAudio.playFile(quizTarget.audio, "quiz_q");
    });
    renderHub();
    openHub();
  }

  return { init, renderPacks, openHub };
})();
