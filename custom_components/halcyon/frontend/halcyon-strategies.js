// Halcyon dashboards: registers the two dashboard strategies (custom:halcyon and custom:halcyon-home) straight away.
// Home Assistant gives a custom strategy 5 seconds to be registered and then shows "Timeout waiting for strategy element
// ll-strategy-dashboard-halcyon-home to be registered". The real strategies live at the end of halcyon-cards.js, which is
// large, so on a slow phone or a remote connection the first load can take longer than that. These stand-ins are
// registered at once and wait for the real ones, which halcyon-cards.js hands over on window.__halcyonStrategies.
(() => {
  if (window.__halcyonStrategyShim) return;
  window.__halcyonStrategyShim = true;
  const WAIT = 60000;
  const HELP = "https://github.com/M1ck0/halcyon/blob/main/docs/reporting-problems.md";
  const real = (type) => new Promise((resolve, reject) => {
    const get = () => window.__halcyonStrategies?.[type];
    if (get()) return resolve(get());
    const done = () => { clearTimeout(timer); window.removeEventListener("halcyon-strategies", on); };
    const on = () => { if (get()) { done(); resolve(get()); } };
    const timer = setTimeout(() => { done(); reject(new Error(`Halcyon's cards did not load in ${WAIT / 1000} seconds. Refresh the page; if it stays, see ${HELP}`)); }, WAIT);
    window.addEventListener("halcyon-strategies", on);
  });
  const standIn = (type) => class extends HTMLElement {
    static getConfigElement() { return document.createElement("halcyon-strategy-editor"); }
    static async generate(config, hass) { return (await real(type)).generate(config, hass); }
  };
  for (const type of ["halcyon", "halcyon-home"]) {
    const tag = `ll-strategy-dashboard-${type}`;
    if (!customElements.get(tag)) customElements.define(tag, standIn(type));
  }
})();
