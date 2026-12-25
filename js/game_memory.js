// Игра «Найди пару» (Мемори для малышей: 2x2 и 2x3)
window.PikitokiMemory = (function () {
  const CARDS = [
    { id: "cow", name: "Корова", img: "media/animals/cow.jpg", audio: "media/audio/cow.mp3" },
    { id: "horse", name: "Лошадка", img: "media/animals/horse.jpg", audio: "media/audio/horse.mp3" },
    { id: "sheep", name: "Овечка", img: "media/animals/sheep.jpg", audio: "media/audio/sheep.mp3" },
    { id: "tractor", name: "Трактор", img: "media/transport/tractor.jpg", audio: "media/audio/tractor.mp3" },
    { id: "car", name: "Машинка", img: "media/transport/car.jpg", audio: "media/audio/car.mp3" },
    { id: "bear", name: "Мишка", img: "media/wild/bear.jpg", audio: "media/audio/bear.mp3" },
    { id: "fox", name: "Лисичка", img: "media/winter/fox.jpg", audio: "media/audio/fox.mp3" },
    { id: "owl", name: "Совёнок", img: "media/winter/owl.jpg", audio: "media/audio/owl.mp3" },
  ];

  const INSTR_AUDIO = "media/audio/instr_memory.mp3";
  let level = 2; // 2 пары (2x2) или 3 пары (2x3)
  let first = null;
  let lock = false;
  let matched = 0;

  function mount(container, ctx) {
    renderBoard(container, ctx, true);
  }

  function renderBoard(container, ctx, speak = false) {
    first = null;
    lock = false;
    matched = 0;
    const chosen = [...CARDS].sort(() => Math.random() - 0.5).slice(0, level);
    const deck = [...chosen, ...chosen].sort(() => Math.random() - 0.5);

    container.innerHTML = `
      <button type="button" class="fl-hint speak-pill" id="mem-hint" style="margin-bottom:10px">
        <span>🃏 Найди две одинаковые карточки!</span>
        <span class="speak-ico">🔊</span>
      </button>
      <div class="mem-bar">
        <button type="button" class="pack-pill ${level === 2 ? "active" : ""}" data-lvl="2">🐣 Легко (2×2)</button>
        <button type="button" class="pack-pill ${level === 3 ? "active" : ""}" data-lvl="3">⭐ Средне (2×3)</button>
      </div>
      <div class="mem-grid" id="mem-grid"></div>
    `;

    document.getElementById("mem-hint").addEventListener("click", () => {
      ctx.haptic("light");
      window.PikitokiAudio.playFile(INSTR_AUDIO, "mem_instr");
    });

    if (speak) {
      setTimeout(() => {
        if (document.getElementById("mem-grid")) window.PikitokiAudio.playFile(INSTR_AUDIO, "mem_instr");
      }, 220);
    }

    container.querySelectorAll(".mem-bar .pack-pill").forEach((b) => {
      b.addEventListener("click", () => {
        level = Number(b.dataset.lvl);
        ctx.haptic("light");
        renderBoard(container, ctx);
      });
    });

    const grid = document.getElementById("mem-grid");
    deck.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mem-card";
      btn.dataset.id = item.id;
      btn.dataset.idx = idx;
      btn.innerHTML = `
        <div class="mem-inner">
          <div class="mem-front">🐾</div>
          <div class="mem-back"><img src="${item.img}?v=2" alt="${item.name}" /></div>
        </div>
      `;
      btn.addEventListener("click", () => onFlip(btn, item, container, ctx));
      grid.appendChild(btn);
    });
  }

  function onFlip(cardEl, item, container, ctx) {
    if (lock || cardEl.classList.contains("flipped") || cardEl.classList.contains("matched")) return;
    ctx.haptic("light");
    window.PikitokiAudio.playPop(520);
    cardEl.classList.add("flipped");

    if (!first) {
      first = { el: cardEl, item };
      return;
    }

    lock = true;
    if (first.item.id === item.id) {
      first.el.classList.add("matched");
      cardEl.classList.add("matched");
      matched += 1;
      ctx.haptic("success");
      window.PikitokiAudio.playFile(item.audio, `mem_${item.id}`);
      first = null;
      lock = false;

      if (matched === level) {
        ctx.burstConfetti();
        if (!ctx.recordProgress(1)) ctx.showToast("Ура! Все пары найдены! 🎉");
        setTimeout(() => {
          if (document.getElementById("mem-grid")) renderBoard(container, ctx);
        }, 1800);
      }
    } else {
      setTimeout(() => {
        first?.el.classList.remove("flipped");
        cardEl.classList.remove("flipped");
        first = null;
        lock = false;
      }, 750);
    }
  }

  return { mount, unmount: () => {} };
})();
