// Arrange my home: a panel where a person moves and hides the blocks of a dashboard's page and pins devices, for their own
// account only. halcyon-theme-menu.js loads this file when it is opened. What is saved, and how a page is made from it, is in
// halcyon-cards.js ("Arrange my home"), which hands over what is needed here on window.__halcyonArrange.
const A = window.__halcyonArrange;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const say = (key, v) => A.say(key, v), MOST = 30; // devices listed at once while searching
// What was changed but not kept yet, for when the page loads again by itself: Home Assistant does that after an update, and once
// soon after a browser's first visit. In this tab only, for an hour; closing the panel drops it
const draft = { key: (who) => `halcyon_arrange_draft|${who}`,
  get: (who) => { try { const d = JSON.parse(sessionStorage.getItem(draft.key(who))); return d && Date.now() - d.at < 36e5 ? d : null; } catch (e) { return null; } },
  set: (who, d) => { try { if (d) sessionStorage.setItem(draft.key(who), JSON.stringify({ ...d, at: Date.now() })); else sessionStorage.removeItem(draft.key(who)); } catch (e) { /* no storage: nothing to come back to */ } } };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
// what was saved for things that aren't in the home now stays saved, each after the one it followed, for when they are back
const keep = (now, was, here) => { const out = [...now]; was.forEach((id, i) => { if (here(id) || out.includes(id)) return; const j = out.indexOf(was[i - 1]); out.splice(j < 0 ? (i ? out.length : 0) : j + 1, 0, id); }); return out; };

const CSS = `
:host { --a:var(--halcyon-accent, var(--primary-color)); --s2:var(--halcyon-surface-2, var(--secondary-background-color)); --tx:var(--halcyon-text, var(--primary-text-color)); --mu:var(--halcyon-muted, var(--secondary-text-color));
  --li:var(--halcyon-line, var(--divider-color)); --ro:var(--halcyon-round, 1); --ring:var(--halcyon-accent-text, var(--primary-color)); }
* { box-sizing:border-box; }
dialog { width:min(480px, calc(100vw - 32px)); max-width:none; max-height:min(760px, calc(100dvh - 48px)); margin:auto; padding:0; overflow:hidden; border:var(--halcyon-line-width, 1px) solid var(--li); border-radius:calc(26px * var(--ro));
  background:var(--halcyon-dialog, var(--ha-dialog-surface-background, var(--card-background-color))); color:var(--tx); box-shadow:0 18px 50px rgba(0,0,0,.35); font-family:var(--halcyon-font, var(--ha-font-family-body, Roboto, sans-serif)); font-size:16px; line-height:1.4; }
dialog[open] { display:flex; flex-direction:column; }
dialog::backdrop { background:rgba(0,0,0,.5); }
header { display:flex; align-items:flex-start; gap:12px; padding:18px 12px 10px 22px; }
header > div { flex:1; min-width:0; }
h2, h3, p { margin:0; } h2 { font-size:20px; line-height:1.3; } header p, .none { font-size:14px; color:var(--mu); }
h3 { font-size:14px; font-weight:600; color:var(--mu); padding:14px 10px 6px; }
.body { flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:0 12px 12px; }
.none { padding:2px 10px 8px; }
ul { list-style:none; margin:0; padding:0; display:grid; grid-template-columns:minmax(0, 1fr); gap:6px; }
li { display:flex; align-items:center; min-height:52px; border-radius:calc(16px * var(--ro)); background:var(--s2); }
li.off { color:var(--mu); } li.off > .nm b { text-decoration:line-through; }
li:has(> ul) { flex-wrap:wrap; } li > ul { flex-basis:100%; padding:0 6px 6px 16px; } .drag > li > ul { display:none; } /* a section moves folded up */
li li { background:var(--halcyon-dialog, var(--ha-dialog-surface-background, var(--card-background-color))); }
button.nm { display:flex; align-items:center; min-height:48px; padding-left:10px; border:0; background:none; text-align:left; border-radius:calc(14px * var(--ro)); } button.nm > span { flex:1; min-width:0; }
li.lift { outline:2px solid var(--ring); outline-offset:-2px; }
.nm { flex:1; min-width:0; padding:6px 4px; } .nm b { display:block; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .nm small { display:block; font-size:13px; color:var(--mu); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.ic { flex:none; margin-right:8px; } ha-icon, ha-state-icon { --mdc-icon-size:22px; display:inline-flex; }
button { font:inherit; color:inherit; cursor:pointer; }
.b { flex:none; width:44px; height:44px; padding:0; border:0; background:none; display:grid; place-items:center; border-radius:calc(14px * var(--ro)); }
.b:hover { background:color-mix(in srgb, var(--tx) 9%, transparent); } .b[aria-disabled=true] { opacity:.35; cursor:default; }
.grip { cursor:grab; touch-action:none; color:var(--mu); } .lift .grip { cursor:grabbing; }
.btn { min-height:44px; padding:0 18px; border-radius:calc(var(--halcyon-pill, 999px) * var(--ro)); border:1px solid var(--li); background:var(--s2); font-weight:600; display:inline-flex; align-items:center; justify-content:center; gap:8px; }
.btn.go { min-width:110px; border-color:transparent; background:var(--halcyon-on, var(--a)); color:var(--halcyon-on-ink, var(--halcyon-ink, var(--text-primary-color, #fff))); } .btn:disabled { opacity:.5; cursor:default; }
.pin { margin-top:8px; }
input { width:100%; height:48px; margin:8px 0; padding:0 16px; font:inherit; color:var(--tx); background:var(--s2); border:1px solid color-mix(in srgb, var(--tx) 45%, transparent); border-radius:calc(14px * var(--ro)); }
input::placeholder { color:var(--mu); opacity:1; }
.pick { display:flex; align-items:center; gap:10px; width:100%; min-height:52px; padding:0 12px; border:0; text-align:left; background:var(--s2); border-radius:calc(16px * var(--ro)); }
footer { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; padding:12px 16px calc(14px + env(safe-area-inset-bottom)); border-top:var(--halcyon-line-width, 1px) solid var(--li); }
.msg { flex-basis:100%; font-size:14px; } .msg:empty { display:none; }
.sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
:is(button, input):focus-visible { outline:2px solid var(--ring); outline-offset:-2px; } .btn:focus-visible { outline-offset:2px; }
@media (max-width:767px) {
  dialog { width:100vw; max-height:88dvh; margin:auto 0 0; border-width:var(--halcyon-line-width, 1px) 0 0; border-radius:calc(26px * var(--ro)) calc(26px * var(--ro)) 0 0; }
}`;

class HalcyonArrange extends HTMLElement {
  async start(root) {
    this._root = root; this._h = root.hass; A.speak(this);
    this._pg = A.page(root); if (!this._pg) return this.remove(); this._path = this._pg.key; this._open = new Set(); // _open: the sections whose cards are shown
    this.attachShadow({ mode: "open" }).innerHTML = `<style>${CSS}</style><dialog aria-labelledby="t"><header><div><h2 id="t"></h2><p></p></div><button class="b x" data-a="close"><ha-icon icon="mdi:close"></ha-icon></button></header>
      <div class="body"></div><footer><div class="msg" role="status"></div><button class="btn" data-a="reset"></button><button class="btn go" data-a="done"></button></footer><div class="sr" role="status"></div></dialog>`;
    window.__halcyonStyle?.(this);
    const d = this._d = this._q("dialog"), back = document.activeElement;
    d.addEventListener("close", () => { draft.set(this._who()); this._end?.(); this.remove(); back?.focus?.({ preventScroll: true }); });
    d.addEventListener("click", (e) => this._click(e));
    d.addEventListener("input", (e) => { if (e.target.localName === "input") this._found(e.target.value); });
    d.addEventListener("pointerdown", (e) => this._grab(e));
    this._words(); d.showModal();
    try {
      this._was = (await A.read(this._h, this._path)) || { order: [], hidden: [], pins: [] };
      this._top = this._pg.blocks(this._h); this._blocks = new Map(this._top.flatMap((b) => [b, ...(b.inner || [])]).map((b) => [b.id, b])); this._devs = new Map(this._pg.devices(this._h).map((x) => [x.id, x]));
      this._set(this._was); this._first = this._now();
      const d = draft.get(this._who()); if (d) { this._reset = d.reset; this._set(d); }
      this._draw(); if (d && this._changed()) this._q(".msg").textContent = say("arrange.draft");
    } catch (e) { this._order = null; this._failed = true; this._words(); }
  }
  _q(s) { return this.shadowRoot.querySelector(s); }
  // the texts around the lists; again when those of another language arrive
  _words() {
    this._q("h2").textContent = say("arrange.title"); this._q("header p").textContent = say(this._pg.own ? "arrange.note_page" : "arrange.note"); this._q(".x").setAttribute("aria-label", say("close"));
    this._q("[data-a=reset]").textContent = say("arrange.reset"); this._q("[data-a=done]").textContent = say("arrange.done"); this._q(".msg").textContent = this._failed ? say("arrange.read_failed") : "";
    for (const b of this.shadowRoot.querySelectorAll("footer button")) b.disabled = !this._order;
    if (!this._order) this._q(".body").innerHTML = this._failed ? "" : `<p class="none">${say("arrange.loading")}</p>`;
  }
  _redraw() { if (this._d?.open) { this._words(); if (this._order) this._draw(); } }
  // the lists: the page's blocks ("order"), the pinned devices ("pins"), and each section's cards, by the section's id
  _list(key) { return key === "order" ? this._order : key === "pins" ? this._pins : this._in.get(key); }
  _put(key, l) { if (key === "order") this._order = l; else if (key === "pins") this._pins = l; else this._in.set(key, l); }
  _all() { return [...this._order, ...[...this._in.values()].flat()]; }
  _set(v) {
    const ids = (l) => l.map((b) => b.id);
    this._order = A.inOrder(ids(this._top), v.order); this._in = new Map(this._top.filter((b) => b.inner?.length).map((b) => [b.id, A.inOrder(ids(b.inner), v.order)]));
    this._hidden = new Set(v.hidden.filter((id) => this._blocks.has(id) && !this._blocks.get(id).keep)); this._pins = v.pins.filter((id) => this._devs.has(id));
  }
  _tell(text) { this._q(".sr").textContent = text; }
  _nameOf(list, id) { return (list === "pins" ? this._devs : this._blocks).get(id)?.name || id; }
  _draw() {
    for (const b of this.shadowRoot.querySelectorAll("footer button")) b.disabled = false;
    const body = this._q(".body"), top = body.scrollTop, b = (a, icon, label, more = "") => `<button class="b" data-a="${a}" aria-label="${esc(label)}" title="${esc(label)}" ${more}><ha-icon icon="${icon}"></ha-icon></button>`;
    const row = (list, id, i, all) => { const name = this._nameOf(list, id), pin = list === "pins", off = !pin && this._hidden.has(id), x = this._blocks.get(id), room = this._devs.get(id)?.room, inner = pin ? null : this._in.get(id), open = !!inner && this._open.has(id);
      return `<li data-id="${esc(id)}" class="${off ? "off" : ""}"><span class="b grip" title="${esc(say("arrange.drag", { name }))}"><ha-icon icon="mdi:drag"></ha-icon></span>${inner ? `<button class="nm" data-a="open" aria-expanded="${open}"><ha-icon class="ic" icon="mdi:chevron-${open ? "down" : "right"}"></ha-icon><span><b>${esc(name)}</b><small>${esc(say("arrange.cards", { n: inner.length }))}</small></span></button>`
        : `${pin ? `<ha-state-icon class="ic"></ha-state-icon>` : x.entity ? `<ha-state-icon class="ic" data-of="${esc(x.entity)}"></ha-state-icon>` : `<ha-icon class="ic" icon="${esc(x.icon)}"></ha-icon>`}<span class="nm"><b>${esc(name)}</b>${pin && room ? `<small>${esc(room)}</small>` : ""}</span>`}
        ${b("up", "mdi:chevron-up", say("arrange.up", { name }), i ? "" : 'aria-disabled="true"')}${b("down", "mdi:chevron-down", say("arrange.down", { name }), i < all - 1 ? "" : 'aria-disabled="true"')}
        ${pin ? b("unpin", "mdi:pin-off-outline", say("arrange.unpin", { name })) : x.keep ? `<span class="b"></span>` : b("eye", off ? "mdi:eye-off-outline" : "mdi:eye-outline", off ? say("arrange.show", { name }) : say("arrange.hide", { name }))}${open ? rows(id) : ""}</li>`; };
    const rows = (key) => `<ul data-list="${esc(key)}">${this._list(key).map((id, i, all) => row(key, id, i, all.length)).join("")}</ul>`;
    body.innerHTML = `<h3>${say("arrange.pinned")}</h3>${this._pins.length ? rows("pins") : `<p class="none">${say("arrange.no_pins")}</p>`}
      ${this._find ? `<input type="search" autocomplete="off" aria-label="${say("arrange.search")}" placeholder="${say("arrange.search")}"><ul class="found"></ul>` : `<button class="btn pin" data-a="find"><ha-icon icon="mdi:pin-outline"></ha-icon>${say("arrange.pin")}</button>`}
      <h3>${say("arrange.blocks")}</h3>${rows("order")}`;
    this._icons(); if (this._find) { this._q("input").value = this._text || ""; this._found(this._text || ""); }
    body.scrollTop = top;
    draft.set(this._who(), this._changed() ? { reset: !!this._reset, order: this._all(), hidden: [...this._hidden], pins: this._pins } : null);
  }
  _icons() { for (const el of this.shadowRoot.querySelectorAll("ha-state-icon")) { el.hass = this._h; el.stateObj = this._h.states[el.dataset.of || el.closest("[data-id]").dataset.id]; } }
  _found(text) {
    this._text = text; const words = text.toLowerCase().split(/\s+/).filter(Boolean), had = new Set(this._pins);
    const out = [...this._devs.values()].filter((x) => !had.has(x.id) && words.every((w) => `${x.name} ${x.room}`.toLowerCase().includes(w))).slice(0, MOST);
    this._q(".found").innerHTML = out.map((x) => `<li><button class="pick" data-a="add" data-id="${esc(x.id)}"><ha-state-icon></ha-state-icon><span class="nm"><b>${esc(x.name)}</b>${x.room ? `<small>${esc(x.room)}</small>` : ""}</span></button></li>`).join("") || `<li class="none">${say("arrange.none")}</li>`;
    this._icons();
  }
  _click(e) {
    if (e.target === this._d) { const r = this._d.getBoundingClientRect(), out = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; if (out && !this._changed()) this._d.close(); return; } // beside it, unless something would be lost
    const b = e.target.closest("[data-a]"); if (!b || b.getAttribute("aria-disabled") === "true") return;
    const act = b.dataset.a, id = b.closest("[data-id]")?.dataset.id, list = b.closest("[data-list]")?.dataset.list; this._q(".msg").textContent = "";
    const focus = (sel) => (this._q(sel) || this._q("[data-a=find], input"))?.focus();
    if (act === "close") this._d.close();
    else if (act === "done") this._save();
    else if (act === "reset") { this._set({ order: [], hidden: [], pins: [] }); this._find = false; this._reset = true; this._draw(); this._q(".msg").textContent = say("arrange.reset_said"); }
    else if (act === "find") { this._find = true; this._text = ""; this._draw(); focus("input"); }
    else if (act === "add") { this._pins.push(id); this._find = false; this._draw(); this._tell(say("arrange.pinned_now", { name: this._nameOf("pins", id) })); focus("[data-a=find]"); }
    else if (act === "unpin") { this._pins = this._pins.filter((x) => x !== id); this._draw(); this._tell(say("arrange.unpinned", { name: this._nameOf("pins", id) })); focus("[data-list=pins] [data-a=unpin]"); }
    else if (act === "open") { if (!this._open.delete(id)) this._open.add(id); this._draw(); this._at(list, id, "open"); }
    else if (act === "eye") { const off = !this._hidden.delete(id); if (off) this._hidden.add(id); this._draw(); const name = this._nameOf(list, id); this._tell(off ? say("arrange.hidden", { name }) : say("arrange.shown", { name })); this._at(list, id, "eye"); }
    else if (act === "up" || act === "down") { const l = this._list(list), i = l.indexOf(id), j = i + (act === "up" ? -1 : 1); if (j < 0 || j >= l.length) return; l.splice(i, 1); l.splice(j, 0, id); this._draw(); this._said(list, id); this._at(list, id, act); }
  }
  _at(list, id, act) { const li = [...this.shadowRoot.querySelectorAll("[data-list] > li")].find((x) => x.dataset.id === id && x.parentElement.dataset.list === list); li?.scrollIntoView({ block: "nearest" }); li?.querySelector(`[data-a=${act}]`)?.focus({ preventScroll: true }); }
  _said(list, id) { const l = this._list(list); this._tell(say("arrange.moved", { name: this._nameOf(list, id), n: l.indexOf(id) + 1, all: l.length })); }
  // Dragging by the handle. The row under the finger stays where it is in the page while its neighbours step over it, so a
  // touch that started on it isn't lost.
  _grab(e) {
    const grip = e.target.closest(".grip"); if (!grip || !e.isPrimary || e.button || this._end) return; e.preventDefault();
    const li = grip.closest("li"), ul = li.parentElement, key = ul.dataset.list, body = this._q(".body"); let y = e.clientY, raf; li.classList.add("lift");
    const top = li.getBoundingClientRect().top; body.style.minHeight = `${body.offsetHeight}px`; ul.classList.add("drag"); body.scrollTop += li.getBoundingClientRect().top - top; // the open sections fold up, and the row stays under the finger
    const step = () => {
      const r = body.getBoundingClientRect(), pull = y < r.top + 40 ? y - r.top - 40 : y > r.bottom - 40 ? y - r.bottom + 40 : 0; if (pull) body.scrollTop += Math.max(-12, Math.min(12, pull / 3));
      for (let p; (p = li.previousElementSibling) && y < p.getBoundingClientRect().top + p.offsetHeight / 2;) li.after(p);
      for (let n; (n = li.nextElementSibling) && y > n.getBoundingClientRect().top + n.offsetHeight / 2;) li.before(n);
      raf = requestAnimationFrame(step);
    };
    const move = (ev) => { if (ev.pointerId === e.pointerId) y = ev.clientY; }, up = (ev) => { if (ev.pointerId === e.pointerId) { y = ev.clientY || y; end(); } };
    const end = this._end = () => { cancelAnimationFrame(raf); this._end = null; body.style.minHeight = ""; for (const [n, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]]) window.removeEventListener(n, f, true);
      const was = this._list(key), id = li.dataset.id; this._put(key, [...ul.children].map((x) => x.dataset.id)); if (!this._d.open) return; this._draw(); if (!same(was, this._list(key))) this._said(key, id); };
    for (const [n, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]]) window.addEventListener(n, f, true);
    raf = requestAnimationFrame(step);
  }
  // only what differs from the usual layout
  _value() {
    const was = this._reset ? { order: [], hidden: [], pins: [] } : this._was, all = this._all(), usual = [...this._top, ...this._top.flatMap((b) => b.inner || [])].map((b) => b.id), block = (id) => this._blocks.has(id);
    return { order: same(all, usual) ? [] : keep(all, was.order, block), hidden: [...this._hidden, ...was.hidden.filter((id) => !block(id))], pins: keep(this._pins, was.pins, (id) => this._devs.has(id)) };
  }
  _who() { return `${this._h.user?.id}|${this._path}`; }
  _now() { return JSON.stringify([this._all(), [...this._hidden].sort(), this._pins]); }
  // whether the person changed something. A block that is new in the home is in the list too, but not a change of theirs
  _changed() { const w = this._was; return !!this._order && (this._now() !== this._first || (!!this._reset && w.order.length + w.hidden.length + w.pins.length > 0)); }
  async _save() {
    if (!this._changed()) return this._d.close();
    const go = this._q("[data-a=done]"); go.disabled = true;
    try { await A.save(this._h, this._path, this._value()); this._d.close(); this._pg.again(); }
    catch (e) { go.disabled = false; this._q(".msg").textContent = say("arrange.save_failed"); }
  }
}
if (!customElements.get("halcyon-arrange")) customElements.define("halcyon-arrange", HalcyonArrange);
// root: the dashboard's hui-root. Its texts and its look come from the page, so it sits inside Home Assistant's own element
export const open = (root) => {
  if (!A || !root || document.querySelector("home-assistant")?.shadowRoot?.querySelector("halcyon-arrange")) return null;
  const el = document.createElement("halcyon-arrange"); (document.querySelector("home-assistant")?.shadowRoot || document.body).append(el); el.done = el.start(root); return el;
};
