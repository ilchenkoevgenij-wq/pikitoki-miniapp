// Звуковой движок Pikitoki Mini App (iOS WebView safe)
window.PikitokiAudio = (function () {
  let muted = false;
  let currentAudio = null;
  let currentId = null;
  let onStateChange = null;
  let audioCtx = null;

  function ensureCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playPop(freq = 520, duration = 0.08) {
    if (muted) return;
    try {
      ensureCtx();
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, audioCtx.currentTime + duration);
      gain.gain.setValueAtTime(0.14, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }

  function playChime() {
    if (muted) return;
    playPop(523.25, 0.1);
    setTimeout(() => playPop(659.25, 0.1), 90);
    setTimeout(() => playPop(783.99, 0.16), 180);
  }

  function stop() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
    const prev = currentId;
    currentId = null;
    if (prev && onStateChange) onStateChange(null);
  }

  function playFile(src, id = null, onEnd = null) {
    if (muted) {
      if (onEnd) setTimeout(onEnd, 200);
      return;
    }
    if (id && currentId === id && currentAudio && !currentAudio.paused) {
      stop();
      return;
    }
    stop();
    const audio = new Audio(src);
    audio.preload = "auto";
    currentAudio = audio;
    currentId = id;
    if (onStateChange) onStateChange(id);

    audio.addEventListener("ended", () => {
      if (currentAudio === audio) {
        currentAudio = null;
        currentId = null;
        if (onStateChange) onStateChange(null);
      }
      if (onEnd) onEnd();
    });

    audio.addEventListener("error", () => {
      if (currentAudio === audio) {
        currentAudio = null;
        currentId = null;
        if (onStateChange) onStateChange(null);
      }
      if (onEnd) onEnd();
    });

    audio.play().catch(() => {
      if (onEnd) onEnd();
    });
  }

  function toggleMute() {
    muted = !muted;
    if (muted) stop();
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function setListener(fn) {
    onStateChange = fn;
  }

  return { playPop, playChime, playFile, stop, toggleMute, isMuted, setListener };
})();
