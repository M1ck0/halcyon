// The Weather backdrop card's film behind the top of the dashboard. halcyon-cards.js loads this file for the first such card,
// so other pages never do. The film is as wide as the page, keeps its shape and fades out downwards. One per page: a second card
// keeps its own, and so does a card in a pop-up, a preview or another kind of page.
const { wxClip, partOfDay } = window.__halcyonShared;

const cards = new Set(), PAGE = "var(--halcyon-bg, var(--primary-background-color))", mix = (c, n) => `color-mix(in srgb, ${c} ${n}%, transparent)`;
// what lies over the film. night: a night film on a light page stays dark, under white words
const VEIL = { page: mix(PAGE, 58), night: mix("var(--halcyon-shade, rgb(13,16,22))", 30) };
const MASK = "linear-gradient(180deg, #000 34%, rgba(0,0,0,.55) 58%, rgba(0,0,0,.18) 78%, transparent 97%), linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)";
const SHEET = new CSSStyleSheet();
SHEET.replaceSync(/* css */ `
    :host([backdrop]) { --bd-text:var(--halcyon-text, var(--primary-text-color)); --bd-glow:${PAGE}; }
    :host([backdrop][night]) { --bd-text:#fff; --bd-glow:var(--halcyon-shade, rgb(13,16,22)); }
    :host([backdrop]) .bg { display:none; }
    :host([backdrop]) ha-card { background:none !important; border-color:transparent !important; box-shadow:none !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important; }
    :host([backdrop]) ha-card::before, :host([backdrop]) ha-card::after { display:none !important; }
    :host([backdrop]) .wrap, :host([backdrop]) .days { color:var(--bd-text); }
    :host([backdrop]) .wrap .muted, :host([backdrop]) .days small { color:color-mix(in srgb, var(--bd-text) 88%, #888); font-weight:calc(550 + var(--halcyon-weight-shift, 0)); }
    :host([backdrop]) .days { background:none; border:0; box-shadow:none; backdrop-filter:none; -webkit-backdrop-filter:none; padding:4px 6px; }
    :host([backdrop]) .wrap > div:not(.bg) { text-shadow:${[3, 10].map((r) => `0 0 ${r}px ${mix("var(--bd-glow)", 80)}`).join(", ")}; }
    :host([backdrop]) .compact .big:not(.sun) { color:var(--bd-text); } /* the plain icon, as dark as the words on a light page */
    :host([backdrop]) ha-icon { filter:drop-shadow(0 1px 2px rgba(0,0,0,.28)) drop-shadow(0 2px 8px rgba(0,0,0,.22)); }
    /* with the next five days: everything fits a card of four rows */
    :host([backdrop]) .wrap:has(.days) { padding-top:18px; padding-bottom:12px; gap:4px; }
    :host([backdrop]) .wrap:has(.days) .t { font-size:clamp(44px, 5vw, 60px); }
    :host([backdrop]) .days .d { gap:2px; }
`);

// the dashboard page a card is on
const viewOf = (card) => {
  for (let n = card; n; n = n.parentNode || n.host) if (n.localName === "hui-view") return n.parentElement?.id === "view" ? n : null;
  return null;
};

const on = new WeakMap(); // card: { view, box, el, size, was }

/** Puts the card's film where it belongs. inside: draws it in the card, as the Weather card does (and makes or pauses the video) */
export function film(card, inside) {
  if (card.isConnected) cards.add(card);
  const bg = card.shadowRoot.querySelector(".bg"), view = card.isConnected && (bg?.dataset.clip || (bg && card._c.image)) ? viewOf(card) : null, box = view?.parentElement;
  if (!view || (box.__halcyonBackdrop && box.__halcyonBackdrop !== card)) { undo(card); inside(); tint(card); return; }
  if (on.get(card)?.view !== view) undo(card);
  let b = on.get(card);
  if (!b) {
    const el = document.createElement("div"); el.className = "halcyon-backdrop"; el.setAttribute("aria-hidden", "true"); el.innerHTML = "<div></div>";
    el.style.cssText = `position:absolute; inset:0 0 auto; aspect-ratio:16/9; z-index:0; pointer-events:none; overflow:hidden; opacity:.85; -webkit-mask:${MASK}; -webkit-mask-composite:source-in; mask:${MASK}; mask-composite:intersect;`;
    el.firstChild.style.cssText = "position:absolute; inset:0;";
    b = { view, box, el, size: new ResizeObserver(() => tone(card)), was: { position: view.style.position, zIndex: view.style.zIndex } }; on.set(card, b);
    b.size.observe(el); b.size.observe(card);
    box.__halcyonBackdrop = card; Object.assign(view.style, { position: "relative", zIndex: "1" });
    card.shadowRoot.adoptedStyleSheets = [...card.shadowRoot.adoptedStyleSheets, SHEET];
  }
  const { el } = b;
  if (el.parentNode !== box) box.prepend(el);
  Object.assign(el.style, { backgroundImage: bg.style.backgroundImage, backgroundSize: "cover", backgroundPosition: "center" });
  if (!bg.dataset.clip || matchMedia("(prefers-reduced-motion: reduce)").matches) { card._vid?.remove(); card._vid = null; }
  else inside();
  const v = card._vid;
  for (const old of el.querySelectorAll("video")) if (old !== v) { old.pause(); old.remove(); } // the weather changed: its film would lie over the new one
  if (v && v.parentNode !== el) { v.style.cssText = "position:absolute; inset:0; width:100%; height:100%; object-fit:cover;"; el.prepend(v); if (!card._far) v.play().catch(() => {}); }
  card.toggleAttribute("backdrop", true); tone(card);
}

function tone(card) {
  const { el } = on.get(card) || {}; if (!el) return;
  const high = `${Math.floor(el.clientWidth * 9 / 16)}px`; // whole pixels: half a pixel shows as a thin line under the film
  if (el.clientWidth && el.style.height !== high) { el.style.aspectRatio = "auto"; el.style.height = high; }
  // white words need the dark film behind all of the card: further down it has faded into the light page
  const f = el.getBoundingClientRect(), c = card.getBoundingClientRect(), w = card._s(card._c.entity);
  const night = !card._h.themes?.darkMode && !card._c.image && w && wxClip(w.state, partOfDay(card.hour ?? new Date().getHours()) === "night").includes("night") && f.height && c.bottom - f.top <= f.height * .5;
  card.toggleAttribute("night", !!night); el.lastElementChild.style.background = VEIL[night ? "night" : "page"]; tint(card);
}

// color_icons: on a light page they are drawn darker, since white clouds would vanish there
const drew = new WeakMap(), lit = (card) => card.hasAttribute("backdrop") && !card.hasAttribute("night") && !card._h.themes?.darkMode;
/** Whether the card's coloured icons stand on a light page */
export function light(card) { drew.set(card, lit(card)); return lit(card); }
// the film came, went or changed after the icons were drawn
// Before the card has its states nothing is drawn, so there is nothing to draw again: _redraw() would come straight back here
function tint(card) { if (card._h && card._c.color_icons && drew.get(card) !== lit(card)) { drew.set(card, lit(card)); card._redraw(); } }

// the page gets back what it had
function undo(card) {
  const b = on.get(card); if (!b) return;
  on.delete(card); b.size.disconnect(); card.toggleAttribute("backdrop", false); card.toggleAttribute("night", false);
  if (b.box.__halcyonBackdrop === card) b.box.__halcyonBackdrop = null;
  if (card._vid) { card._vid.pause(); card._vid.remove(); card._vid = null; }
  b.el.remove(); Object.assign(b.view.style, b.was);
  card.shadowRoot.adoptedStyleSheets = card.shadowRoot.adoptedStyleSheets.filter((s) => s !== SHEET);
}

/** The card has gone: another one on the page may take the film over */
export function leave(card) { cards.delete(card); undo(card); for (const c of cards) c._film(); }
