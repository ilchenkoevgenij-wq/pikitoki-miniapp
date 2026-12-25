// Игра «Угадай по тени!» — чёрный силуэт сверху, 3 цветные 3D-карточки снизу
window.PikitokiShadow = (function () {
  const POOL = [
    { id: "cow", name: "Корова", shadow: "media/shadows/cow.png", img: "media/animals/cow.jpg", audio: "media/audio/cow.mp3", bg: "#FFF2DC" },
    { id: "horse", name: "Лошадка", shadow: "media/shadows/horse.png", img: "media/animals/horse.jpg", audio: "media/audio/horse.mp3", bg: "#FFEAD5" },
    { id: "sheep", name: "Овечка", shadow: "media/shadows/sheep.png", img: "media/animals/sheep.jpg", audio: "media/audio/sheep.mp3", bg: "#EAF7FF" },
    { id: "hen", name: "Курочка", shadow: "media/shadows/hen.png", img: "media/animals/hen.jpg", audio: "media/audio/hen.mp3", bg: "#FFF5D6" },
    { id: "elephant", name: "Слон", shadow: "media/shadows/elephant.png", img: "media/wild/elephant.jpg", audio: "media/audio/elephant.mp3", bg: "#EAF3FF" },
    { id: "bear", name: "Мишка", shadow: "media/shadows/bear.png", img: "media/wild/bear.jpg", audio: "media/audio/bear.mp3", bg: "#FFEEDF" },
    { id: "car", name: "Машинка", shadow: "media/shadows/car.png", img: "media/transport/car.jpg", audio: "media/audio/car.mp3", bg: "#E6F3FF" },
    { id: "train", name: "Паровозик", shadow: "media/shadows/train.png", img: "media/transport/train.jpg", audio: "media/audio/train.mp3", bg: "#E9F8EE" },
    { id: "tractor", name: "Трактор", shadow: "media/shadows/tractor.png", img: "media/transport/tractor.jpg", audio: "media/audio/tractor.mp3", bg: "#FFF3D9" },
    { id: "plane", name: "Самолётик", shadow: "media/shadows/plane.png", img: "media/transport/plane.jpg", audio: "media/audio/plane.mp3", bg: "#E8F4FF" },
  ];

  let target = null;
  let locked = false;
  const INSTR_AUDIO = "media/audio/instr_shadow.mp3";

  function mount(container, ctx) {
    locked = false;
    nextRound(container, ctx, true);
  }

  function nextRound(container, ctx, speak = false) {
    const avail = POOL.filter((x) => !target || x.id !== target.id);
    target = avail[Math.floor(Math.random() * avail.length)];
    const wrong = POOL.filter((x) => x.id !== target.id).sort(() => Math.random() - 0.5).slice(0, 2);
    const opts = [target, ...wrong].sort(() => Math.random() - 0.5);

    container.innerHTML = `
      <div class="shadow-stage">
        <div class="shadow-box" id="shadow-box">
          <button type="button" class="shadow-q speak-inline" id="shadow-q">👤 Чья это тень? <span>🔊</span></button>
          <img class="shadow-img" id="shadow-img" src="${target.shadow}?v=3" alt="Тень" />
        </div>
        <div class="babies-options" id="shadow-opts"></div>
      </div>
    `;

    document.getElementById("shadow-q").addEventListener("click", () => {
      ctx.haptic("light");
      window.PikitokiAudio.playFile(INSTR_AUDIO, "sh_instr");
    });

    if (speak) {
      setTimeout(() => {
        if (document.getElementById("shadow-box")) window.PikitokiAudio.playFile(INSTR_AUDIO, "sh_instr");
      }, 220);
    }

    const optsEl = document.getElementById("shadow-opts");
    for (const opt of opts) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "animal-card";
      btn.style.background = opt.bg;
      btn.innerHTML = `
        <div class="card-img-wrap"><img src="${opt.img}?v=2" alt="${opt.name}" /></div>
        <div class="card-name">${opt.name}</div>
      `;
      btn.addEventListener("click", () => {
        if (locked) return;
        if (opt.id === target.id) {
          locked = true;
          btn.classList.add("correct", "popping");
          const simg = document.getElementById("shadow-img");
          if (simg) {
            simg.src = `${target.img}?v=2`;
            simg.classList.add("revealed");
          }
          ctx.haptic("success");
          ctx.burstConfetti();
          if (!ctx.recordProgress(1)) ctx.showToast(`Ура! Это ${target.name}!`);
          window.PikitokiAudio.playChime();
          setTimeout(() => {
            window.PikitokiAudio.playFile(target.audio, "sh_ok", () => {
              setTimeout(() => {
                locked = false;
                if (document.getElementById("shadow-box")) nextRound(container, ctx);
              }, 450);
            });
          }, 260);
        } else {
          ctx.haptic("error");
          btn.classList.add("wrong");
          setTimeout(() => btn.classList.remove("wrong"), 420);
          window.PikitokiAudio.playFile(window.PIKITOKI_DATA.sfx.retry, "retry");
        }
      });
      optsEl.appendChild(btn);
    }
  }

  return { mount, unmount: () => {} };
})();
