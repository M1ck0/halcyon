// Halcyon dashboards: registers the two dashboard strategies (custom:halcyon and custom:halcyon-home) straight away.
// Home Assistant gives a custom strategy 5 seconds to be registered and then shows "Timeout waiting for strategy element
// ll-strategy-dashboard-halcyon-home to be registered". The real strategies live at the end of halcyon-cards.js, which is
// large, so on a slow phone or a remote connection the first load can take longer than that. These stand-ins are
// registered at once and wait for the real ones, which halcyon-cards.js hands over on window.__halcyonStrategies.
(() => {
  if (window.__halcyonStrategyShim) return;
  window.__halcyonStrategyShim = true;
  const WAIT = 60000;
  const HELP = "https://github.com/M1ck0/halcyon/blob/main/docs/help/README.md";
  const real = (type) => new Promise((resolve, reject) => {
    const get = () => window.__halcyonStrategies?.[type];
    if (get()) return resolve(get());
    const done = () => { clearTimeout(timer); window.removeEventListener("halcyon-strategies", on); };
    const on = () => { if (get()) { done(); resolve(get()); } };
    const timer = setTimeout(() => { done(); reject(new Error(`Halcyon's cards did not load in ${WAIT / 1000} seconds. Refresh the page; if it stays, see ${HELP}`)); }, WAIT);
    window.addEventListener("halcyon-strategies", on);
  });
  const standIn = (type) => class extends HTMLElement {
    static async getConfigElement() { return (await real(type)).getConfigElement(); }
    static async generate(config, hass) { return (await real(type)).generate(config, hass); }
  };
  for (const type of ["halcyon", "halcyon-home"]) {
    const tag = `ll-strategy-dashboard-${type}`;
    if (!customElements.get(tag)) customElements.define(tag, standIn(type));
  }
  // The cards with a file of their own (halcyon-card-*.js) that this page needed before: their files are asked for here, next to
  // the large one. That one would only ask once it has arrived itself, which on a slow connection shows right after an update.
  // It keeps the list (FILES_KEPT there), and ?cards= is the end of its address, so that both ask for the same file.
  window.__halcyonOpened = location.pathname; // Home Assistant goes on from / to a dashboard, often before the cards are there
  try {
    const cards = new URL(import.meta.url).searchParams.get("cards"), day = Math.floor(Date.now() / 864e5);
    const files = JSON.parse(localStorage.getItem("halcyon-card-files"))?.[location.pathname] || {};
    for (const [name, at] of Object.entries(files)) if (cards && /^[\w-]+$/.test(name) && day - at < 30) {
      const link = document.createElement("link"); link.rel = "modulepreload";
      link.href = new URL(`halcyon-card-${name}.js${cards}`, import.meta.url).href; document.head.append(link);
    }
  } catch { /* storage that is blocked, or holds something else: the files come after the cards */ }
})();
