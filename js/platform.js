// Универсальный мост для Telegram Mini Apps и MAX Mini Apps (MAX Bridge)
window.PikitokiPlatform = (function () {
  const tgWa = window.Telegram?.WebApp;
  const maxWa = window.WebApp;

  const isTelegram = Boolean(tgWa && (tgWa.initData || tgWa.platform && tgWa.platform !== "unknown"));
  const isMax = !isTelegram && Boolean(maxWa && (maxWa.initData || maxWa.platform || maxWa.version));
  const name = isTelegram ? "telegram" : isMax ? "max" : "web";
  const bridge = isTelegram ? tgWa : isMax ? maxWa : null;

  function init() {
    if (!bridge) return;
    try {
      bridge.ready?.();
      bridge.expand?.();
      bridge.disableVerticalSwipes?.();
      if (isTelegram) {
        bridge.setHeaderColor?.("#FFF9F0");
        bridge.setBackgroundColor?.("#FFF9F0");
      }
    } catch (_) {}
  }

  function getInitData() {
    return bridge?.initData || "";
  }

  function haptic(kind = "light") {
    const hf = bridge?.HapticFeedback;
    if (!hf) return;
    try {
      if (kind === "success" || kind === "warning" || kind === "error") {
        hf.notificationOccurred?.(kind);
      } else {
        hf.impactOccurred?.(kind);
      }
    } catch (_) {}
  }

  function setClosingConfirmation(enabled) {
    if (!bridge) return;
    try {
      if (enabled) {
        bridge.enableClosingConfirmation?.();
        bridge.disableVerticalSwipes?.();
      } else {
        bridge.disableClosingConfirmation?.();
      }
    } catch (_) {}
  }

  function getChannelUrl() {
    const cfg = window.PIKITOKI_CONFIG || {};
    if (isMax) return cfg.maxChannelUrl || cfg.channelUrl;
    return cfg.channelUrl;
  }

  function resolveChannelLink(tgUrl, maxUrl) {
    if (isMax) return maxUrl || getChannelUrl();
    return tgUrl || getChannelUrl();
  }

  function openLink(url, { internal = false } = {}) {
    if (!url) return;
    try {
      if (isTelegram) {
        if (internal && tgWa.openTelegramLink && /t\.me\//i.test(url)) {
          tgWa.openTelegramLink(url);
          return;
        }
        if (tgWa.openLink) {
          tgWa.openLink(url);
          return;
        }
      } else if (isMax) {
        if (internal && maxWa.openMaxLink && /max\.ru\//i.test(url)) {
          maxWa.openMaxLink(url);
          return;
        }
        if (maxWa.openLink) {
          maxWa.openLink(url);
          return;
        }
      }
    } catch (_) {}
    window.open(url, "_blank", "noopener");
  }

  return {
    name,
    isTelegram,
    isMax,
    bridge,
    init,
    getInitData,
    haptic,
    setClosingConfirmation,
    getChannelUrl,
    resolveChannelLink,
    openLink,
  };
})();
