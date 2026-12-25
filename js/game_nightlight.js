// Игра «Ночник-снежинки» — звук и эффект только при попадании по снежинке + счётчик
window.PikitokiNightlight = (function () {
  const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  const COLORS = ["#93C5FD", "#C4B5FD", "#FDE68A", "#A5F3FC", "#F9A8D4"];
  const INSTR_AUDIO = "media/audio/instr_nightlight.mp3";
  let rafId = null;
  let audioCtx = null;
  let caught = 0;

  function playBell(freq) {
    if (window.PikitokiAudio.isMuted()) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.85);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.9);
    } catch (_) {}
  }

  function unmount() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function mount(container, ctx) {
    unmount();
    caught = 0;
    container.innerHTML = `
      <div class="nl-wrap">
        <div class="nl-top-row">
          <button type="button" class="nl-hint speak-pill" id="nl-hint">
            <span>✨ Лови светящиеся снежинки!</span>
            <span class="speak-ico">🔊</span>
          </button>
          <div class="nl-counter" id="nl-counter">❄️ 0</div>
        </div>
        <canvas id="nl-canvas" class="nl-canvas"></canvas>
      </div>
    `;

    const counterEl = document.getElementById("nl-counter");
    const hintEl = document.getElementById("nl-hint");
    hintEl.addEventListener("click", () => {
      ctx.haptic("light");
      window.PikitokiAudio.playFile(INSTR_AUDIO, "nl_instr");
    });

    setTimeout(() => {
      if (document.getElementById("nl-canvas")) {
        window.PikitokiAudio.playFile(INSTR_AUDIO, "nl_instr");
      }
    }, 220);

    const canvas = document.getElementById("nl-canvas");
    const c = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(280, Math.round(rect.width * dpr));
      canvas.height = Math.max(360, Math.round(rect.height * dpr));
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const W = () => canvas.width / dpr;
    const H = () => canvas.height / dpr;

    const flakes = Array.from({ length: 14 }, () => spawnFlake(true));
    const sparks = [];

    function spawnFlake(randomY = false) {
      return {
        x: 34 + Math.random() * (W() - 68),
        y: randomY ? Math.random() * H() : -28,
        r: 20 + Math.random() * 14,
        vy: 0.36 + Math.random() * 0.42,
        phase: Math.random() * Math.PI * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        note: NOTES[Math.floor(Math.random() * NOTES.length)],
      };
    }

    function burstAt(x, y, color) {
      for (let i = 0; i < 18; i++) {
        const a = (Math.PI * 2 * i) / 18 + Math.random() * 0.2;
        const sp = 1.6 + Math.random() * 3.4;
        sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color });
      }
    }

    canvas.addEventListener("pointerdown", (e) => {
      const r = canvas.getBoundingClientRect();
      const tx = e.clientX - r.left;
      const ty = e.clientY - r.top;
      for (let i = flakes.length - 1; i >= 0; i--) {
        const f = flakes[i];
        if (Math.hypot(tx - f.x, ty - f.y) <= f.r + 16) {
          caught += 1;
          if (counterEl) counterEl.textContent = `❄️ ${caught}`;
          ctx.recordProgress(1);
          playBell(f.note);
          ctx.haptic("light");
          burstAt(f.x, f.y, f.color);
          flakes[i] = spawnFlake(false);
          return;
        }
      }
      // По пустому месту — тишина и без эффекта!
    });

    function drawStar(x, y, r, color) {
      c.save();
      c.translate(x, y);
      c.shadowColor = color;
      c.shadowBlur = 18;
      c.strokeStyle = color;
      c.lineWidth = 3;
      c.lineCap = "round";
      for (let i = 0; i < 6; i++) {
        c.rotate(Math.PI / 3);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, -r);
        c.stroke();
      }
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(0, 0, r * 0.24, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    function tick(t) {
      c.fillStyle = "#060814";
      c.fillRect(0, 0, W(), H());

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy;
        f.x += Math.sin(t * 0.001 + f.phase) * 0.35;
        if (f.y > H() + 34) flakes[i] = spawnFlake(false);
        drawStar(f.x, f.y, f.r, f.color);
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.025;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        c.save();
        c.globalAlpha = s.life;
        c.fillStyle = s.color;
        c.shadowColor = s.color;
        c.shadowBlur = 10;
        c.beginPath();
        c.arc(s.x, s.y, 3.5 * s.life, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }

  return { mount, unmount };
})();
