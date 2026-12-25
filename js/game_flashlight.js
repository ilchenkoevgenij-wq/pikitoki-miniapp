// Игра «Светим фонариком!» — полная зимняя сцена на весь экран + наведение на мордочку
window.PikitokiFlashlight = (function () {
  const ITEMS = [
    { id: "fox", name: "Лисичка", img: "media/flashlight_bg/fox.jpg", audio: "media/flashlight/fox.mp3", fx: 0.49, fy: 0.59 },
    { id: "owl", name: "Совёнок", img: "media/flashlight_bg/owl.jpg", audio: "media/flashlight/owl.mp3", fx: 0.49, fy: 0.52 },
    { id: "hedgehog", name: "Ёжик", img: "media/flashlight_bg/hedgehog.jpg", audio: "media/flashlight/hedgehog.mp3", fx: 0.50, fy: 0.67 },
    { id: "polar_bear", name: "Белый мишка", img: "media/flashlight_bg/polar_bear.jpg", audio: "media/flashlight/polar_bear.mp3", fx: 0.49, fy: 0.55 },
    { id: "snowman", name: "Снеговик", img: "media/flashlight_bg/snowman.jpg", audio: "media/flashlight/snowman.mp3", fx: 0.50, fy: 0.58 },
  ];
  const INSTR_AUDIO = "media/audio/instr_flashlight.mp3";

  let idx = 0;
  let found = false;
  let holdMs = 0;
  let lastT = 0;
  let beamPos = { x: 0.18, y: 0.18 };
  let rafId = null;

  function mount(container, ctx) {
    idx = 0;
    startRound(container, ctx, true);
  }

  function unmount() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function startRound(container, ctx, speakInstr = false) {
    unmount();
    found = false;
    holdMs = 0;
    const item = ITEMS[idx % ITEMS.length];
    const corners = [
      { x: 0.16, y: 0.16 },
      { x: 0.84, y: 0.16 },
      { x: 0.16, y: 0.84 },
      { x: 0.84, y: 0.84 },
    ];
    beamPos = corners[idx % corners.length];

    container.innerHTML = `
      <div class="fl-wrap">
        <button type="button" class="fl-hint speak-pill" id="fl-hint">
          <span>🔦 Води пальцем — найди, кто спрятался!</span>
          <span class="speak-ico">🔊</span>
        </button>
        <div class="fl-arena full-scene" id="fl-arena">
          <img class="fl-scene-img" src="${item.img}" alt="${item.name}" />
          <div class="fl-dark" id="fl-dark"></div>
          <div class="fl-badge hidden" id="fl-badge">✨ Это ${item.name}!</div>
        </div>
        <div class="fl-dots">${ITEMS.map((_, i) => `<span class="fl-dot ${i < idx % ITEMS.length ? "done" : i === idx % ITEMS.length ? "now" : ""}"></span>`).join("")}</div>
      </div>
    `;

    const arena = document.getElementById("fl-arena");
    const dark = document.getElementById("fl-dark");
    const badge = document.getElementById("fl-badge");
    const hint = document.getElementById("fl-hint");

    hint.addEventListener("click", () => {
      ctx.haptic("light");
      window.PikitokiAudio.playFile(INSTR_AUDIO, "fl_instr");
    });

    if (speakInstr) {
      setTimeout(() => {
        if (document.getElementById("fl-arena")) {
          window.PikitokiAudio.playFile(INSTR_AUDIO, "fl_instr");
        }
      }, 220);
    }

    function updateMask() {
      if (!dark) return;
      if (found) {
        dark.style.opacity = "0";
        return;
      }
      const px = (beamPos.x * 100).toFixed(1);
      const py = (beamPos.y * 100).toFixed(1);
      dark.style.background = `radial-gradient(circle 86px at ${px}% ${py}%, rgba(255,244,210,0.04) 0%, rgba(10,14,28,0.52) 66%, rgba(6,9,20,0.97) 100%)`;
    }

    function moveBeam(clientX, clientY) {
      if (found) return;
      const r = arena.getBoundingClientRect();
      beamPos.x = Math.max(0.04, Math.min(0.96, (clientX - r.left) / r.width));
      beamPos.y = Math.max(0.04, Math.min(0.96, (clientY - r.top) / r.height));
      updateMask();
    }

    arena.addEventListener("pointerdown", (e) => {
      arena.setPointerCapture?.(e.pointerId);
      moveBeam(e.clientX, e.clientY);
      window.PikitokiAudio.playPop(460, 0.05);
    });
    arena.addEventListener("pointermove", (e) => {
      if (e.buttons > 0 || e.pointerType === "touch") moveBeam(e.clientX, e.clientY);
    });

    lastT = performance.now();
    function loop(now) {
      const dt = Math.min(80, now - lastT);
      lastT = now;
      if (!found) {
        const dist = Math.hypot(beamPos.x - item.fx, beamPos.y - item.fy);
        if (dist < 0.13) {
          holdMs += dt;
          if (holdMs >= 320) {
            found = true;
            updateMask();
            badge.classList.remove("hidden");
            hint.querySelector("span").textContent = `Ура! Нашли — это ${item.name}!`;
            ctx.recordProgress(1);
            ctx.haptic("success");
            ctx.burstConfetti();
            window.PikitokiAudio.playFile(item.audio, "fl_ans", () => {
              setTimeout(() => {
                idx += 1;
                if (document.getElementById("fl-arena")) startRound(container, ctx, false);
              }, 950);
            });
          }
        } else {
          holdMs = Math.max(0, holdMs - dt * 0.6);
        }
      }
      rafId = requestAnimationFrame(loop);
    }

    updateMask();
    rafId = requestAnimationFrame(loop);
  }

  return { mount, unmount };
})();
