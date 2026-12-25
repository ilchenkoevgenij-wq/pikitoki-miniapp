// Игра «Противоположности» — 5 пар с озвучкой каждого вопроса
window.PikitokiOpposites = (function () {
  const PAIRS = [
    {
      qA: "Покажи, кто БОЛЬШОЙ?", audioA: "media/audio/opp_big.mp3?v=3",
      qB: "Покажи, кто МАЛЕНЬКИЙ?", audioB: "media/audio/opp_small.mp3?v=3",
      a: { label: "Большой", sub: "Слон", img: "media/wild/elephant.jpg", bg: "#EAF3FF" },
      b: { label: "Маленький", sub: "Мышка", img: "media/animals/mouse.jpg", bg: "#F3ECFF" },
    },
    {
      qA: "Покажи, что ХОЛОДНОЕ? ❄️", audioA: "media/audio/opp_cold.mp3?v=3",
      qB: "Покажи, что ТЁПЛОЕ? ☀️", audioB: "media/audio/opp_warm.mp3?v=3",
      a: { label: "Холодный", sub: "Снеговик", img: "media/opposites/cold.jpg", bg: "#E6F4FF" },
      b: { label: "Тёплое", sub: "Солнышко", img: "media/opposites/warm.jpg", bg: "#FFF4D6" },
    },
    {
      qA: "Покажи, кто БЫСТРЫЙ? ✈️", audioA: "media/audio/opp_fast.mp3?v=3",
      qB: "Покажи, кто МЕДЛЕННЫЙ? 🚜", audioB: "media/audio/opp_slow.mp3?v=3",
      a: { label: "Быстрый", sub: "Самолётик", img: "media/transport/plane.jpg", bg: "#E8F4FF" },
      b: { label: "Медленный", sub: "Трактор", img: "media/transport/tractor.jpg", bg: "#FFF3D9" },
    },
    {
      qA: "Покажи, кто ВЫСОКИЙ?", audioA: "media/audio/opp_tall.mp3?v=3",
      qB: "Покажи, кто НИЗКИЙ?", audioB: "media/audio/opp_short.mp3?v=3",
      a: { label: "Высокая", sub: "Лошадка", img: "media/animals/horse.jpg", bg: "#FFEAD5" },
      b: { label: "Низкий", sub: "Цыплёнок", img: "media/cute/chick.jpg", bg: "#FFF8D6" },
    },
    {
      qA: "Покажи, кто ГРОМКИЙ? 🦁", audioA: "media/audio/opp_loud.mp3?v=3",
      qB: "Покажи, кто ТИХИЙ? 🐟", audioB: "media/audio/opp_quiet.mp3?v=3",
      a: { label: "Громкая", sub: "Львица", img: "media/wild/lioness.jpg", bg: "#FFF0D6" },
      b: { label: "Тихая", sub: "Рыбка", img: "media/cute/fish.jpg", bg: "#E6F7FF" },
    },
  ];

  let idx = 0;
  let locked = false;

  function mount(container, ctx) {
    idx = 0;
    locked = false;
    nextRound(container, ctx);
  }

  function nextRound(container, ctx) {
    const pair = PAIRS[idx % PAIRS.length];
    const askA = Math.random() < 0.5;
    const question = askA ? pair.qA : pair.qB;
    const qAudio = askA ? pair.audioA : pair.audioB;
    const correctKey = askA ? "a" : "b";
    const cards = Math.random() < 0.5
      ? [{ key: "a", ...pair.a }, { key: "b", ...pair.b }]
      : [{ key: "b", ...pair.b }, { key: "a", ...pair.a }];

    container.innerHTML = `
      <div class="opp-stage">
        <button type="button" class="opp-question speak-pill" id="opp-q">
          <span>${question}</span>
          <span class="speak-ico">🔊</span>
        </button>
        <div class="opp-grid" id="opp-grid"></div>
      </div>
    `;

    document.getElementById("opp-q").addEventListener("click", () => {
      ctx.haptic("light");
      window.PikitokiAudio.playFile(qAudio, "opp_q");
    });

    setTimeout(() => {
      if (document.getElementById("opp-grid")) window.PikitokiAudio.playFile(qAudio, "opp_q");
    }, 220);

    const grid = document.getElementById("opp-grid");
    for (const c of cards) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "animal-card";
      btn.style.background = c.bg;
      btn.innerHTML = `
        <div class="card-img-wrap"><img src="${c.img}?v=3" alt="${c.sub}" /></div>
        <div class="card-name">${c.sub}</div>
        <div class="card-sound">${c.label}</div>
      `;
      btn.addEventListener("click", () => {
        if (locked) return;
        if (c.key === correctKey) {
          locked = true;
          btn.classList.add("correct", "popping");
          ctx.haptic("success");
          ctx.burstConfetti();
          if (!ctx.recordProgress(1)) ctx.showToast(`Правильно! ${c.sub} — ${c.label.toLowerCase()}!`);
          window.PikitokiAudio.playChime();
          const praises = window.PIKITOKI_DATA.sfx.praises;
          const p = praises[Math.floor(Math.random() * praises.length)];
          setTimeout(() => {
            window.PikitokiAudio.playFile(p, "opp_ok", () => {
              setTimeout(() => {
                locked = false;
                idx += 1;
                if (document.getElementById("opp-grid")) nextRound(container, ctx);
              }, 450);
            });
          }, 240);
        } else {
          ctx.haptic("error");
          btn.classList.add("wrong");
          setTimeout(() => btn.classList.remove("wrong"), 420);
          window.PikitokiAudio.playFile(window.PIKITOKI_DATA.sfx.retry, "retry");
        }
      });
      grid.appendChild(btn);
    }
  }

  return { mount, unmount: () => {} };
})();
