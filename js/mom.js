// Вкладка «Для мамы»: умная карточка по времени суток + плитка 2x2 + плеер сказок с автопереходом
window.PikitokiMom = (function () {
  const container = document.getElementById("mom-content");
  let activeSection = null; // null (плитка) | 'helpers' | 'stories' | 'pdfs' | 'music'
  let storyAudio = null;
  let activeStory = null;
  let autoNext = true;

  function openLink(url, isChannelLink = false, maxUrl = null) {
    const pf = window.PikitokiPlatform;
    const targetUrl = isChannelLink ? (pf?.resolveChannelLink(url, maxUrl) || url) : url;
    if (pf) {
      pf.openLink(targetUrl, { internal: isChannelLink });
      return;
    }
    window.open(targetUrl, "_blank", "noopener");
  }

  function fmtTime(sec) {
    if (!sec || !isFinite(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function getSmartSuggestion() {
    const h = new Date().getHours();
    if (h >= 6 && h < 11) {
      return {
        kicker: "Доброе утро ☀️",
        title: "Хрустик — чистим зубки!",
        sub: "Включить голосовой помощник прямо сейчас",
        ico: "🐰",
        bg: "#E6F7FF",
        action: () => {
          openSection("helpers");
          const item = window.PIKITOKI_DATA.helpers.find((x) => x.id === "khrustik");
          if (item) window.PikitokiAudio.playFile(item.audio, `helper_${item.id}`);
        },
      };
    }
    if (h >= 11 && h < 18) {
      return {
        kicker: "Днём кстати 🦔",
        title: "Фырчик — убираем игрушки!",
        sub: "Весёлый голосовой помощник без капризов",
        ico: "🦔",
        bg: "#FFF1E0",
        action: () => {
          openSection("helpers");
          const item = window.PIKITOKI_DATA.helpers.find((x) => x.id === "fyrchik");
          if (item) window.PikitokiAudio.playFile(item.audio, `helper_${item.id}`);
        },
      };
    }
    if (h >= 18 && h < 20) {
      return {
        kicker: "Перед ужином 🫧",
        title: "Плюшка — моем лапки!",
        sub: "Волшебные мыльные перчатки для малыша",
        ico: "🦝",
        bg: "#F4EBFF",
        action: () => {
          openSection("helpers");
          const item = window.PIKITOKI_DATA.helpers.find((x) => x.id === "plushka");
          if (item) window.PikitokiAudio.playFile(item.audio, `helper_${item.id}`);
        },
      };
    }
    return {
      kicker: "Пора ко сну 🌙",
      title: "Включить сказку на ночь",
      sub: "Спокойные 5-минутные аудиосказки перед сном",
      ico: "🌙",
      bg: "#ECEBFF",
      action: () => {
        openSection("stories");
        toggleStory(window.PIKITOKI_DATA.stories[0]);
      },
    };
  }

  function stopStory() {
    if (storyAudio) {
      storyAudio.pause();
      storyAudio.currentTime = 0;
      storyAudio = null;
    }
    activeStory = null;
    updateStoryUI();
  }

  function updateStoryUI() {
    const bar = document.getElementById("story-player");
    const playing = !!(storyAudio && !storyAudio.paused);
    if (bar) {
      bar.classList.toggle("hidden", !activeStory);
      if (activeStory) {
        document.getElementById("sp-title").textContent = activeStory.title;
        document.getElementById("sp-btn").textContent = playing ? "⏸" : "▶";
        const autoBtn = document.getElementById("sp-auto");
        if (autoBtn) {
          autoBtn.classList.toggle("on", autoNext);
          autoBtn.textContent = autoNext ? "🔁 По очереди: вкл" : "🔁 По очереди: выкл";
        }
      }
    }
    document.querySelectorAll(".story-row").forEach((row) => {
      const isThis = activeStory && row.dataset.id === activeStory.id;
      row.classList.toggle("playing", isThis && playing);
      const ico = row.querySelector(".story-play-ico");
      if (ico) ico.textContent = isThis && playing ? "⏸" : "▶";
    });
  }

  function toggleStory(story) {
    window.PikitokiPlatform?.haptic("light");
    window.PikitokiAudio.stop();

    if (activeStory && activeStory.id === story.id && storyAudio) {
      if (storyAudio.paused) storyAudio.play().catch(() => {});
      else storyAudio.pause();
      updateStoryUI();
      return;
    }

    if (storyAudio) {
      storyAudio.pause();
      storyAudio = null;
    }
    activeStory = story;
    storyAudio = new Audio(story.audio);
    storyAudio.preload = "metadata";

    storyAudio.addEventListener("timeupdate", () => {
      if (!storyAudio) return;
      const range = document.getElementById("sp-range");
      const timeEl = document.getElementById("sp-time");
      const cur = storyAudio.currentTime || 0;
      const dur = storyAudio.duration || 0;
      if (dur > 0 && range) range.value = Math.round((cur / dur) * 1000);
      if (timeEl) timeEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    });

    storyAudio.addEventListener("ended", () => {
      if (autoNext) {
        const list = window.PIKITOKI_DATA.stories;
        const idx = list.findIndex((s) => s.id === story.id);
        const next = list[(idx + 1) % list.length];
        if (next && idx < list.length - 1) {
          setTimeout(() => toggleStory(next), 1200);
          return;
        }
      }
      updateStoryUI();
    });

    storyAudio.play().catch(() => {});
    updateStoryUI();
  }

  function updateHelperState(activeId) {
    if (activeId && storyAudio && !storyAudio.paused) {
      storyAudio.pause();
      updateStoryUI();
    }
    document.querySelectorAll(".helper-card").forEach((card) => {
      const playing = activeId === `helper_${card.dataset.id}`;
      card.classList.toggle("playing", playing);
      const pill = card.querySelector(".helper-play-pill");
      if (pill) pill.textContent = playing ? "⏹" : "▶";
    });
  }

  function renderHub() {
    const smart = getSmartSuggestion();
    const { helpers, stories, pdfs, parentVideos, streamings } = window.PIKITOKI_DATA;

    const tiles = [
      { id: "helpers", ico: "🎙", title: "Помощники", meta: `${helpers.length} голосовых`, bg: "#FFF1E0" },
      { id: "stories", ico: "🌙", title: "Сказки на ночь", meta: `${stories.length} сказки · плеер`, bg: "#ECEBFF" },
      { id: "pdfs", ico: "📄", title: "PDF-игры", meta: `${pdfs.length} раздач А4`, bg: "#E9F9EE" },
      { id: "music", ico: "🎵", title: "Песенки", meta: `${streamings.length} площадки`, bg: "#E6F4FF" },
      {
        id: "parents",
        ico: "🧠",
        title: "Разборы для родителей",
        meta: `${parentVideos.length} видеовыпуска + PDF · горшок, экраны и развитие`,
        bg: "#FFF0F3",
        wide: true,
      },
    ];

    container.innerHTML = `
      <div class="hub-intro">
        <h1 class="hub-title">Для мамы 💛</h1>
        <p class="hub-sub">Помощники, сказки, PDF и песенки под рукой</p>
      </div>

      <button type="button" id="smart-card" class="smart-card" style="background:${smart.bg}">
        <div class="smart-ico">${smart.ico}</div>
        <div class="list-body">
          <div class="smart-kicker">${smart.kicker}</div>
          <div class="smart-title">${smart.title}</div>
          <div class="smart-sub">${smart.sub}</div>
        </div>
        <span class="list-arrow">›</span>
      </button>

      <div class="mom-hub-grid" id="mom-hub-grid"></div>
    `;

    document.getElementById("smart-card").addEventListener("click", () => {
      window.PikitokiPlatform?.haptic("light");
      smart.action();
    });

    const grid = document.getElementById("mom-hub-grid");
    for (const t of tiles) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mom-tile" + (t.wide ? " wide" : "");
      btn.dataset.section = t.id;
      btn.style.background = t.bg;
      btn.innerHTML = t.wide
        ? `
        <div class="mom-tile-ico">${t.ico}</div>
        <div class="list-body">
          <div class="mom-tile-title">${t.title}</div>
          <div class="mom-tile-meta">${t.meta}</div>
        </div>
        <span class="list-arrow">›</span>
      `
        : `
        <div class="mom-tile-ico">${t.ico}</div>
        <div class="mom-tile-title">${t.title}</div>
        <div class="mom-tile-meta">${t.meta}</div>
      `;
      btn.addEventListener("click", () => {
        window.PikitokiPlatform?.haptic("light");
        openSection(t.id);
      });
      grid.appendChild(btn);
    }
  }

  function renderSection(secId) {
    const { helpers, stories, pdfs, parentVideos, streamings } = window.PIKITOKI_DATA;
    const titles = {
      helpers: "Волшебные помощники",
      stories: "Сказки на ночь 🌙",
      pdfs: "PDF-игры и памятки",
      music: "Песенки Pikitoki 🎵",
      parents: "Разборы для родителей 🧠",
    };

    container.innerHTML = `
      <div class="stage-bar">
        <button id="mom-back" class="back-btn" type="button">‹ Для мамы</button>
        <div class="stage-title">${titles[secId] || ""}</div>
      </div>
      <div id="mom-sec-body"></div>
    `;

    document.getElementById("mom-back").addEventListener("click", () => {
      window.PikitokiPlatform?.haptic("light");
      openHub();
    });

    const body = document.getElementById("mom-sec-body");

    if (secId === "helpers") {
      body.innerHTML = `<div class="helpers-grid" id="helpers-grid"></div>`;
      const grid = document.getElementById("helpers-grid");
      for (const h of helpers) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "helper-card";
        btn.dataset.id = h.id;
        btn.style.background = h.bg;
        btn.innerHTML = `
          <div class="helper-top">
            <img class="helper-avatar" src="${h.img}" alt="${h.name}" loading="lazy" />
            <span class="helper-play-pill">▶</span>
          </div>
          <div class="helper-name">${h.name}</div>
          <div class="helper-task">${h.task}</div>
        `;
        btn.addEventListener("click", () => {
          window.PikitokiPlatform?.haptic("light");
          window.PikitokiAudio.playFile(h.audio, `helper_${h.id}`);
        });
        grid.appendChild(btn);
      }
      return;
    }

    if (secId === "stories") {
      body.innerHTML = `
        <div id="story-player" class="story-player hidden">
          <div class="sp-top">
            <button id="sp-btn" class="sp-btn" type="button">⏸</button>
            <div class="sp-info">
              <div id="sp-title" class="sp-title"></div>
              <div class="sp-hint">Для выкл. экрана — кнопка «В ТГ»</div>
            </div>
            <button id="sp-tg" class="sp-tg-btn" type="button">✈️ В ТГ</button>
          </div>
          <div class="sp-progress-row">
            <input id="sp-range" class="sp-range" type="range" min="0" max="1000" value="0" />
            <span id="sp-time" class="sp-time">0:00 / 0:00</span>
          </div>
          <div class="sp-footer">
            <button id="sp-auto" class="sp-auto-btn on" type="button">🔁 По очереди: вкл</button>
          </div>
        </div>
        <div class="list-stack" id="stories-list"></div>
      `;

      document.getElementById("sp-btn").addEventListener("click", () => {
        if (activeStory) toggleStory(activeStory);
      });
      document.getElementById("sp-tg").addEventListener("click", () => {
        if (activeStory) openLink(activeStory.url, true);
      });
      document.getElementById("sp-auto").addEventListener("click", () => {
        autoNext = !autoNext;
        updateStoryUI();
      });
      document.getElementById("sp-range").addEventListener("input", (e) => {
        if (storyAudio && isFinite(storyAudio.duration)) {
          storyAudio.currentTime = (Number(e.target.value) / 1000) * storyAudio.duration;
        }
      });

      const list = document.getElementById("stories-list");
      for (const st of stories) {
        const row = document.createElement("div");
        row.className = "story-row";
        row.dataset.id = st.id;
        row.innerHTML = `
          <button type="button" class="story-main">
            <span class="story-play-ico">▶</span>
            <div class="list-body">
              <div class="list-title">${st.emoji} ${st.title}</div>
              <div class="list-meta">${st.meta}</div>
            </div>
          </button>
          <button type="button" class="story-tg-mini" title="${window.PikitokiPlatform?.isMax ? "Открыть в MAX" : "Открыть в Telegram"}">${window.PikitokiPlatform?.isMax ? "💬" : "✈️"}</button>
        `;
        row.querySelector(".story-main").addEventListener("click", () => toggleStory(st));
        row.querySelector(".story-tg-mini").addEventListener("click", () => openLink(st.url, true, st.maxUrl));
        list.appendChild(row);
      }
      updateStoryUI();
      return;
    }

    if (secId === "pdfs") {
      body.innerHTML = `<div class="list-stack" id="pdfs-list"></div>`;
      const list = document.getElementById("pdfs-list");
      for (const pdf of pdfs) {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "list-row";
        row.innerHTML = `
          <div class="list-ico">${pdf.emoji}</div>
          <div class="list-body">
            <div class="list-title">${pdf.title}</div>
            <div class="list-meta">${pdf.meta}</div>
          </div>
          <span class="list-arrow">›</span>
        `;
        row.addEventListener("click", () => openLink(pdf.url, true, pdf.maxUrl));
        list.appendChild(row);
      }
      return;
    }

    if (secId === "parents") {
      body.innerHTML = `<div class="video-stack" id="video-stack"></div>`;
      const stack = document.getElementById("video-stack");
      for (const v of parentVideos) {
        const card = document.createElement("div");
        card.className = "video-card";
        card.innerHTML = `
          <div class="video-cover-wrap">
            <img src="${v.cover}" alt="${v.title}" loading="lazy" />
            <span class="video-dur">▶ ${v.duration}</span>
          </div>
          <div class="video-body">
            <div class="video-title">${v.title}</div>
            <div class="video-summary">${v.summary}</div>
            <div class="video-actions">
              <button type="button" class="video-watch-btn">▶ Смотреть видео</button>
              <button type="button" class="video-pdf-btn">📄 ${v.pdfLabel}</button>
            </div>
          </div>
        `;
        card.querySelector(".video-cover-wrap").addEventListener("click", () => openLink(v.videoUrl, true, v.maxVideoUrl));
        card.querySelector(".video-watch-btn").addEventListener("click", () => openLink(v.videoUrl, true, v.maxVideoUrl));
        card.querySelector(".video-pdf-btn").addEventListener("click", () => openLink(v.pdfUrl, true, v.maxPdfUrl));
        stack.appendChild(card);
      }
      return;
    }

    if (secId === "music") {
      body.innerHTML = `<div class="stream-grid" id="stream-grid"></div>`;
      const grid = document.getElementById("stream-grid");
      for (const s of streamings) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "stream-btn";
        btn.style.background = s.color;
        btn.style.color = s.textColor;
        btn.textContent = s.name;
        btn.addEventListener("click", () => openLink(s.url, false));
        grid.appendChild(btn);
      }
    }
  }

  function openSection(secId) {
    activeSection = secId;
    renderSection(secId);
  }

  function openHub() {
    activeSection = null;
    renderHub();
  }

  function init() {
    openHub();
    window.PikitokiAudio.setListener(updateHelperState);
  }

  return { init, openHub, stopStory };
})();
