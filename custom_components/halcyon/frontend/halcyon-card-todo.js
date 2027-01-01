// The To-do card.
// halcyon-cards.js reads this file when the first one is made (cardFile there), so a page without one never does. What is asked of
// a card before that is in that file: the settings it starts with, what they need, and its size. What this file uses of it is on
// window.__halcyonShared.
const { esc, hm, say, timed, HalcyonCard } = window.__halcyonShared;

// ---------- To-do: a list's open items with a tap to tick one, a pencil to edit one, a field to add one, and the done ones behind a tap.
// Home Assistant sends the whole list again whenever it changes. A tap counts at once and the list confirms it a moment
// later; an item ticked here stays in its place for a moment, so a wrong tap is undone where it was made.
// TODO_STAY: how long that moment is. A tap is believed while Home Assistant works on it (TODO_SLOW at most: a list kept by
// a service online can take seconds), and for TODO_TRUST after it, which is how long some lists take to read themselves again
const TODO_STAY = 2500, TODO_TRUST = 10000, TODO_SLOW = 60000;
const two = (n) => String(n).padStart(2, "0"), isoDay = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

class TodoCard extends HalcyonCard {
  static getConfigForm() {
    return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "todo" } } },
      { type: "grid", name: "", schema: [{ name: "title", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] },
      { name: "sort", selector: { select: { mode: "dropdown", options: [{ value: "name", label: "By name" }, { value: "due", label: "By due date" }] } } },
      { type: "grid", name: "", schema: [{ name: "add", selector: { boolean: {} }, default: true }, { name: "done", selector: { boolean: {} }, default: true }, { name: "edit", selector: { boolean: {} }, default: true }] }],
      computeLabel: (s) => ({ entity: "To-do list", title: "Title", icon: "Icon", sort: "Order", add: "Field to add an item", done: "Done items", edit: "Pencil to edit an item" })[s.name],
      computeHelper: (s) => ({ title: "Empty: the list's name.", icon: "Empty: the list's own.", sort: "Empty: as in the list.", done: "Behind a tap, under the open ones." })[s.name] };
  }
  // what each card gets once, as it is made
  _setUp() {
    const r = this.shadowRoot, field = (ev) => (ev.target.matches?.("input.entry") ? ev.target : null);
    // an item being edited: what is typed is kept, so it is still there when the card is drawn again. Enter saves, Escape goes back
    const part = (ev) => (this._ed && ev.target.matches?.(".ed input") ? ev.target : null);
    r.addEventListener("input", (ev) => { const i = part(ev); if (!i) return; this._ed[i.dataset.f] = i.value; const b = r.querySelector(".ed .ok"); if (b) b.disabled = !this._ed.text.trim(); });
    r.addEventListener("keydown", (ev) => { if (!this._ed || ev.isComposing) return; if (ev.key === "Escape" && ev.target.closest?.(".ed")) { ev.preventDefault(); ev.stopPropagation(); this._close(); } else if (ev.key === "Enter" && part(ev)) { ev.preventDefault(); this._save(); } });
    r.addEventListener("input", (ev) => { const i = field(ev); if (!i) return; this._draft = i.value; const b = r.querySelector(".plus"); if (b) b.disabled = !i.value.trim(); });
    r.addEventListener("keydown", (ev) => { if (field(ev) && ev.key === "Enter" && !ev.isComposing) { ev.preventDefault(); this._add(); } });
    // a press on the button beside the field leaves the focus in the field, so a phone's keyboard stays up
    r.addEventListener("mousedown", (ev) => { if (ev.target.closest?.(".plus")) ev.preventDefault(); });
  }
  setConfig(c) {
    // another list: what is known of the old one goes
    if (this._c && this._c.entity !== c?.entity) { this._drop(); this._items = this._json = null; this._err = false; this._coming = []; this._mine?.clear(); this._stay?.clear(); this._new?.clear(); this._ed = null; this._open = false; }
    super.setConfig(c);
    if (this.isConnected) this._sub();
  }
  connectedCallback() { this._sub(); this._bump(); } // (drawn again: what was tapped before it left the page is looked at anew)
  disconnectedCallback() { this._untext(); this._drop(); for (const t of ["_sureT", "_dropT", "_lostT", "_againT", "_nextT"]) clearTimeout(this[t]); }
  get hass() { return this._h; }
  set hass(h) {
    super.hass = h;
    if (!this.isConnected) return;
    // Home Assistant sends the items with every change of the list's count. A count that changes without them means the
    // subscription was lost, as when Home Assistant restarts under an open dashboard: the card then asks again
    const s = this._s(this._c?.entity), at = s ? `${s.state}|${s.last_updated}` : "";
    if (at !== this._at) {
      this._at = at; this._again = 0; // (a list that changes is there to be asked)
      if (this._unsub && Date.now() - (this._gotAt || 0) > 5000) { const n = this._msgs || 0; clearTimeout(this._lostT); this._lostT = setTimeout(() => { if ((this._msgs || 0) === n && this.isConnected) { this._drop(); this._sub(); } }, 5000); }
    }
    this._sub();
  }
  _sub() {
    const id = this._c?.entity, conn = this._h?.connection;
    if (!id || !conn?.subscribeMessage || this._unsub || !this._s(id) || Date.now() < (this._again || 0)) return;
    const mine = (this._asked = {}); // (an answer for a subscription that was dropped since is not for this list)
    const u = this._unsub = Promise.resolve(conn.subscribeMessage((m) => { if (this._asked === mine) this._got(m?.items); }, { type: "todo/item/subscribe", entity_id: id }));
    // refused, as while Home Assistant is still starting: asked again in half a minute
    u.catch(() => {
      if (this._asked !== mine) return;
      this._unsub = this._asked = null; this._again = Date.now() + 30000; clearTimeout(this._againT); this._againT = setTimeout(() => { if (this.isConnected) this._sub(); }, 30100);
      if (!this._items) { this._err = true; this._bump(); }
    });
  }
  _drop() { this._unsub?.then((f) => f()).catch(() => {}); this._unsub = this._asked = null; }
  _got(items) {
    const key = (x) => x.uid ?? x.summary, had = new Set((this._items || []).map(key)), list = Array.isArray(items) ? items : [], wait = this._coming || [];
    // an item added here is in the list now: its stand-in goes. (By its words, or the one that waited longest where the
    // list wrote them its own way, such as with a capital)
    for (const x of list) if (wait.length && !had.has(key(x))) { let i = wait.findIndex((g) => g.text === x.summary); if (i < 0 && x.uid != null) i = 0; if (i >= 0) wait.splice(i, 1); }
    this._gotAt = Date.now(); this._msgs = (this._msgs || 0) + 1;
    // (a list sends itself with every reading of its service, changed or not)
    const json = JSON.stringify(list); if (json === this._json && this._items && !this._err) return;
    this._json = json; this._items = list; this._err = false;
    // due dates: looked at again as time passes
    this._dues = list.some((x) => x.due && x.status !== "completed"); if (this._dues) timed(this);
    this._bump();
  }
  _bump() { this._rev = (this._rev || 0) + 1; this._paint(); }
  _deps() { return [this._c.entity]; }
  _extra() { return `${this._rev || 0}|${this._dues ? Math.floor(Date.now() / 60000) : ""}`; }
  // The list as it will be once Home Assistant has done what was tapped here. open: what is left to do, with what was ticked
  // a moment ago; done: the rest; left: how many are still to do
  _list() {
    const t = Date.now(), mine = (this._mine ||= new Map()), stay = (this._stay ||= new Map());
    // what has run out goes: a tick's moment in its place, and a tap that Home Assistant didn't confirm in time
    for (const [k, m] of mine) if (t >= m.until) mine.delete(k);
    for (const [k, until] of stay) if (t >= until) stay.delete(k);
    this._coming = (this._coming || []).filter((g) => t < g.until);
    const fresh = (this._new ||= new Map()); for (const [k, e] of fresh) if (t >= e.until) fresh.delete(k);
    const all = (this._items || []).map((x) => {
      const key = x.uid ?? x.summary ?? "", was = x.status === "completed";
      if (mine.get(key)?.done === was) mine.delete(key); // the list says the same by now
      const now = { text: x.summary || "", note: x.description || "", due: x.due || null }, e = fresh.get(key);
      if (e && !e.gone && e.text === now.text && e.note === now.note && +this._when(e.due) === +this._when(now.due)) fresh.delete(key); // and this
      return { key, ...now, ...(e ? { text: e.text, note: e.note, due: e.due } : {}), gone: e?.gone, done: mine.has(key) ? mine.get(key).done : was, here: stay.has(key) };
    }).filter((x) => !x.gone);
    const open = all.filter((x) => !x.done || x.here), when = (x) => (x.due ? +this._when(x.due) : NaN);
    if (this._c.sort === "name") { let abc; try { abc = new Intl.Collator(this._h.locale?.language, { sensitivity: "base", numeric: true }); } catch { abc = new Intl.Collator(undefined, { sensitivity: "base", numeric: true }); }
      open.sort((a, b) => abc.compare(a.text, b.text)); }
    // by due date: the earliest first, then the ones without a date, as the list has them
    else if (this._c.sort === "due") open.sort((a, b) => { const x = when(a), y = when(b); return Number.isFinite(x) ? (Number.isFinite(y) ? x - y : -1) : Number.isFinite(y) ? 1 : 0; });
    // looked at again when the first of these runs out: a tick's moment in its place, or how long a tap is believed
    const next = Math.min(...stay.values(), ...[...mine.values(), ...fresh.values()].map((m) => m.until), ...this._coming.map((g) => g.until));
    clearTimeout(this._nextT); if (Number.isFinite(next) && this.isConnected) this._nextT = setTimeout(() => this._bump(), Math.max(0, next - t) + 50);
    return { open, done: all.filter((x) => x.done && !x.here), left: all.filter((x) => !x.done).length + this._coming.length };
  }
  // a due date as a moment: a day is its start, here
  _when(due) { return due ? new Date(String(due).includes("T") ? due : `${due}T00:00:00`) : 0; }
  // When an item is due, in words, and whether that has passed. A day is due until it is over, a time until it has passed
  _due(due) {
    if (!due) return null;
    const clock = String(due).includes("T"), d = this._when(due); if (!Number.isFinite(+d)) return null;
    const lang = this._h.locale?.language || navigator.language, t0 = new Date(); t0.setHours(0, 0, 0, 0);
    const n = Math.round((new Date(d).setHours(0, 0, 0, 0) - t0) / 864e5);
    const day = n === 0 ? say("today") : n === 1 ? say("tomorrow") : n === -1 ? say("yesterday")
      : d.toLocaleDateString(lang, { weekday: "short", day: "numeric", month: "short", ...(d.getFullYear() !== t0.getFullYear() ? { year: "numeric" } : {}) });
    return { text: clock ? `${day} ${d.toLocaleTimeString(lang, hm(this._h))}` : day, late: clock ? +d < Date.now() : n < 0 };
  }
  _add() {
    const r = this.shadowRoot, i = r.querySelector("input.entry"), text = (i?.value ?? this._draft ?? "").trim(); if (!text) return;
    const g = { text, until: Date.now() + TODO_SLOW };
    (this._coming ||= []).push(g); this._draft = "";
    if (i) { i.value = ""; i.focus({ preventScroll: true }); } // (ready for the next one, also after a tap on the plus)
    const b = r.querySelector(".plus"); if (b) b.disabled = true;
    this._fire("haptic", "light");
    // not added (Home Assistant says why): the words go back into the field, unless something else is in it by now
    Promise.resolve(this._call("todo.add_item", { entity_id: this._c.entity, item: text })).then(() => { g.until = Date.now() + TODO_TRUST; this._bump(); }, () => {
      this._coming = (this._coming || []).filter((x) => x !== g);
      if (!this._draft) { this._draft = text; const j = this.shadowRoot.querySelector("input.entry"); if (j) { j.value = text; const p = this.shadowRoot.querySelector(".plus"); if (p) p.disabled = false; } }
      this._bump();
    });
    this._bump();
    // the field stays in sight as the list above it grows
    r.querySelector(".add")?.scrollIntoView?.({ block: "nearest" });
  }
  // ---------- Editing an item: its row makes place for its fields, and only what was changed is sent
  _edit(key) {
    const x = this._list().open.find((y) => y.key === key); if (!x) return;
    const d = x.due ? this._when(x.due) : null;
    const was = { text: x.text, note: x.note, day: d ? isoDay(d) : "", time: d && String(x.due).includes("T") ? `${two(d.getHours())}:${two(d.getMinutes())}` : "" };
    this._ed = { key, due: x.due, was, ...was }; this._sureDrop = false; this._bump();
    const i = this.shadowRoot.querySelector(".ed input"); if (i) { i.focus({ preventScroll: true }); i.setSelectionRange(i.value.length, i.value.length); }
    this.shadowRoot.querySelector(".ed")?.scrollIntoView?.({ block: "nearest" });
  }
  _close() {
    const key = this._ed?.key; this._ed = null; this._sureDrop = false; this._bump();
    [...this.shadowRoot.querySelectorAll(".pen")].find((b) => b.dataset.uid === key)?.focus({ preventScroll: true });
  }
  _save() {
    const e = this._ed, w = e.was, text = e.text.trim(), note = e.note.trim(), f = this._s(this._c.entity)?.attributes.supported_features || 0; if (!text) return;
    // a time without a day is for today; one that was there before goes with its day
    const data = {}, now = { text, note: w.note, due: e.due }, day = e.day || (e.time && e.time !== w.time ? isoDay(new Date()) : "");
    if (text !== w.text) data.rename = text;
    if (note !== w.note) { data.description = note || null; now.note = note; }
    if (day !== w.day || (day && e.time !== w.time)) {
      // a list that only knows due times gets the start of the day where no time was given
      const clock = day && (f & 32) && (e.time || !(f & 16));
      now.due = !day ? null : clock ? new Date(`${day}T${e.time || "00:00"}:00`).toISOString() : day;
      data[clock || !(f & 16) ? "due_datetime" : "due_date"] = now.due;
    }
    if (Object.keys(data).length) this._send(e.key, now, "todo.update_item", data);
    this._close();
  }
  // shown at once; taken back when Home Assistant refuses it (and says why)
  _send(key, now, call, data = {}) {
    const m = { ...now, until: Date.now() + TODO_SLOW }; this._new.set(key, m); this._fire("haptic", "light");
    Promise.resolve(this._call(call, { entity_id: this._c.entity, item: key, ...data })).then(() => { m.until = Date.now() + TODO_TRUST; this._bump(); }, () => { if (this._new.get(key) === m) this._new.delete(key); this._bump(); });
  }
  _act(act, el) {
    const id = this._c.entity;
    if (act === "edit") this._edit(el.dataset.uid);
    else if (act === "back") this._close();
    else if (act === "save") this._save();
    else if (act === "drop") {
      // as with the done items: the first tap only asks
      clearTimeout(this._dropT);
      if (!this._sureDrop) { this._sureDrop = true; this._dropT = setTimeout(() => { this._sureDrop = false; this._bump(); }, 4000); this._bump(); return; }
      this._send(this._ed.key, { gone: true }, "todo.remove_item"); this._close();
    } else if (act === "tick") {
      const key = el.dataset.uid, l = this._list(), x = [...l.open, ...l.done].find((y) => y.key === key); if (!x) return;
      const done = !x.done, t = Date.now(), m = { done, until: t + TODO_SLOW };
      this._mine.set(key, m);
      if (done) this._stay.set(key, t + TODO_STAY); else this._stay.delete(key);
      this._fire("haptic", "light");
      // not ticked (Home Assistant says why): the item is as it was, unless it was tapped again since
      Promise.resolve(this._call("todo.update_item", { entity_id: id, item: key, status: done ? "completed" : "needs_action" })).then(() => { m.until = Date.now() + TODO_TRUST; this._bump(); },
        () => { if (this._mine.get(key) === m) { this._mine.delete(key); this._stay.delete(key); } this._bump(); });
      this._bump();
    } else if (act === "add") this._add();
    else if (act === "done") { this._open = !this._open; this._sure = false; this._bump(); }
    else if (act === "clear") {
      // the first tap only asks; a second one within 4 s removes them
      clearTimeout(this._sureT);
      if (!this._sure) { this._sure = true; this._sureT = setTimeout(() => { this._sure = false; this._bump(); }, 4000); this._bump(); return; }
      this._sure = this._open = false; this._fire("haptic", "light");
      this._call("todo.remove_completed_items", { entity_id: id });
      this._bump();
    }
  }
  // The card is drawn again from scratch only when it has to be (see _relight). That makes a new list and a new field: the
  // list is scrolled back to where it was, and a field that had the focus gets it back, with the place in its text
  _paint() {
    if (!this._h || !this._c) return;
    const r = this.shadowRoot, was = r.querySelector(".list"), f = r.activeElement?.matches?.("input") ? r.activeElement : null;
    // (a list that still waits for its own place, from the drawing before, has none to give)
    const y = this._y ?? was?.scrollTop ?? 0;
    if (f) this._caret = [f.dataset.f ? `.ed [data-f=${f.dataset.f}]` : "input.entry", f.selectionStart, f.selectionEnd];
    super._paint();
    const now = r.querySelector(".list");
    if (!now || now === was) { this._caret = this._y = null; return; }
    this._y = y;
    // (a new ha-card shows its contents a moment later, and only what shows can scroll or take the focus)
    const put = (last) => {
      if (r.querySelector(".list") !== now) return; // drawn again since: that drawing does it
      if (y) now.scrollTop = y;
      const g = this._caret && now.querySelector(this._caret[0]);
      if (g && r.activeElement !== g) { g.focus({ preventScroll: true }); try { g.setSelectionRange(...this._caret.slice(1)); } catch {} }
      if (last) this._caret = this._y = null;
    };
    put(); Promise.resolve(r.querySelector("ha-card")?.updateComplete).then(() => put(true));
  }
  // What changes from one moment to the next is the title, the count and the two lists of items, so only those are put in
  // again. The list keeps its scroll position, and the field its words, its focus and, on a phone, the keyboard.
  // false: something else changed too (the settings, the look, the language, a field that comes or goes), so the whole card is drawn
  _relight(html, own, fresh) {
    const r = this.shadowRoot, words = say("todo.add") + say("todo.add_button"), spoke = this._words; this._words = words;
    if (fresh || this._ownCss !== own || words !== spoke) return false; // (another language changes the field's words too)
    const t = document.createElement("template"); t.innerHTML = html;
    const parts = [".h b", ".n", ".open", ".rest"].map((sel) => [r.querySelector(sel), t.content.querySelector(sel)]);
    if (parts.some(([x, y]) => !x || !y) || !r.querySelector(".add") !== !t.content.querySelector(".add")) return false;
    // with a keyboard: the focus stays on the same item or button
    const focus = this._focused(), at = focus ? [...r.querySelectorAll(".open button.it")].indexOf(r.activeElement) : -1;
    for (const [x, y] of parts) {
      if (x.outerHTML === y.outerHTML) continue;
      // the fields of an item that is being edited stay where they are, and the items around them are put in again
      const a = x.querySelector(".ed"), b = y.querySelector(".ed");
      if (!a || a.dataset.uid !== b?.dataset.uid) { x.replaceWith(y); continue; }
      const i = [...y.childNodes].indexOf(b), rows = [...y.childNodes]; for (const n of [...x.childNodes]) if (n !== a) n.remove();
      a.before(...rows.slice(0, i)); a.after(...rows.slice(i + 1));
      const del = a.querySelector(".clear"), del2 = b.querySelector(".clear"); if (del && del2 && del.outerHTML !== del2.outerHTML) del.replaceWith(del2);
    }
    r.querySelector(".list").setAttribute("aria-label", t.content.querySelector(".list").getAttribute("aria-label"));
    r.querySelectorAll("ha-state-icon").forEach((el) => { el.hass = this._h; el.stateObj = this._s(el.dataset.e); });
    if (focus) {
      focus();
      // what had the focus is gone, as an item that went to the done ones: the item that took its place gets it, or the field
      if (!r.activeElement) { const rows = [...r.querySelectorAll(".open button.it")]; (at >= 0 && rows.length ? rows[Math.min(at, rows.length - 1)] : r.querySelector("input.entry, .more") || rows.at(-1))?.focus({ preventScroll: true }); }
    }
    return true;
  }
  _html() {
    const c = this._c, id = c.entity, s = this._s(id);
    if (!s) return this._missing(id);
    const off = s.state === "unavailable", ready = !!this._items && !off, f = s.attributes.supported_features || 0, can = (bit) => ready && !!(f & bit);
    const { open, done, left } = this._list(), box = `<span class="box"><ha-icon icon="mdi:check-bold"></ha-icon></span>`;
    // (color-scheme: the browser's own calendar and clock, light on a dark page)
    // the item that is being edited: its name, and what else its list keeps of it
    const e = this._ed, ed = () => {
      const field = (k, type, label) => `<label><span>${label}</span><input data-f="${k}" type="${type}" ${type === "text" ? 'enterkeyhint="done" autocomplete="off" ' : ""}value="${esc(e[k])}"></label>`;
      return `<div class="ed" style="color-scheme:${this._h.themes?.darkMode ? "dark" : "light"}" role="group" aria-label="${say("todo.edit")}" data-uid="${esc(e.key)}">${field("text", "text", say("todo.item"))}
        ${can(48) ? `<div class="two">${field("day", "date", say("todo.due"))}${can(32) ? field("time", "time", say("todo.time")) : ""}</div>` : ""}${can(64) ? field("note", "text", say("todo.note")) : ""}
        <div class="acts">${can(2) ? `<button class="clear${this._sureDrop ? " warn" : ""}" data-act="drop"><ha-icon icon="mdi:delete-outline"></ha-icon>${this._sureDrop ? say("tap_again") : say("todo.delete")}</button>` : ""}<i></i>
          <button class="clear plain" data-act="back">${say("todo.cancel")}</button><button class="clear ok" data-act="save"${e.text.trim() ? "" : " disabled"}>${say("todo.save")}</button></div></div>`;
    };
    if (e && ready && !open.some((x) => x.key === e.key)) this._ed = null; // it was ticked or taken off the list meanwhile
    const pens = can(4) && c.edit !== false;
    const row = (x) => {
      if (pens && !x.done && this._ed?.key === x.key) return ed();
      const due = x.done ? null : this._due(x.due);
      const tx = `<span class="tx"><b>${esc(x.text)}</b>${due || x.note ? `<small class="muted">${due ? (due.late ? `<span class="late"><ha-icon icon="mdi:clock-alert-outline"></ha-icon><span class="sr">${say("todo.overdue")}: </span>${esc(due.text)}</span>` : `<span>${esc(due.text)}</span>`) : ""}${due && x.note ? " · " : ""}${esc(x.note)}</small>` : ""}</span>`;
      // a list that can't be changed shows its items as they are
      return can(4) ? `<div class="rw"><button class="it${x.done ? " done" : ""}" role="checkbox" aria-checked="${x.done}" data-act="tick" data-uid="${esc(x.key)}">${box}${tx}</button>${pens && !x.done ? `<button class="pen" data-act="edit" data-uid="${esc(x.key)}" aria-label="${say("todo.edit")}: ${esc(x.text)}"><ha-icon icon="mdi:pencil-outline"></ha-icon></button>` : ""}</div>`
        : `<div class="it${x.done ? " done" : ""}" role="checkbox" aria-checked="${x.done}" aria-disabled="true">${box}${tx}</div>`;
    };
    const soon = ready ? this._coming.map((g) => `<div class="it soon" aria-busy="true">${box}<span class="tx"><b>${esc(g.text)}</b></span></div>`).join("") : "";
    const none = off ? say("offline") : !this._items ? (this._err ? say("todo.failed") : say("loading")) : open.length || soon ? "" : done.length ? say("todo.all_done") : say("todo.empty");
    const add = can(1) && c.add !== false ? `<div class="add"><input class="entry" type="text" enterkeyhint="enter" autocomplete="off" placeholder="${say("todo.add")}" aria-label="${say("todo.add")}" value="${esc(this._draft || "")}">
      <button class="plus" data-act="add" aria-label="${say("todo.add_button")}"${(this._draft || "").trim() ? "" : " disabled"}><ha-icon icon="mdi:plus"></ha-icon></button></div>` : "";
    const rest = ready && c.done !== false && done.length ? `<button class="more" data-act="done" aria-expanded="${!!this._open}"><ha-icon icon="mdi:check-circle-outline"></ha-icon><span>${say("todo.done", { n: done.length })}</span><ha-icon icon="mdi:chevron-${this._open ? "up" : "down"}"></ha-icon></button>
      ${this._open ? done.map(row).join("") + (can(2) ? `<button class="clear${this._sure ? " warn" : ""}" data-act="clear"><ha-icon icon="mdi:delete-outline"></ha-icon>${this._sure ? say("tap_again") : say("todo.clear")}</button>` : "") : ""}` : "";
    const title = c.title ?? this._name(id);
    return `<div class="wrap"><div class="h"><span class="bubble">${c.icon ? `<ha-icon icon="${esc(c.icon)}"></ha-icon>` : this._icon(id)}</span><b class="disp">${esc(title)}</b><span class="n muted">${ready && left ? say("todo.left", { n: left }) : ""}</span></div>
      <div class="list" role="group" aria-label="${esc(title)}"><div class="open">${open.map(row).join("")}${soon}${none ? `<div class="none muted">${none}</div>` : ""}</div>${add}<div class="rest">${rest}</div></div></div>`;
  }
}
TodoCard.css = `
  .wrap { height:100%; box-sizing:border-box; padding:calc(16px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:8px; }
  .h { flex:none; display:flex; align-items:center; gap:10px; margin-bottom:4px; }
  .h b { flex:1; min-width:0; font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .h .bubble { width:34px; height:34px; --mdc-icon-size:18px; } .h .n { font-size:13px; white-space:nowrap; } .h .n:empty { display:none; }
  /* in a card with a height of its own the list scrolls under the title */
  .list { flex:1 1 auto; min-height:0; display:flex; flex-direction:column; gap:4px; overflow-y:auto; scrollbar-width:thin; }
  .open, .rest { flex:none; display:flex; flex-direction:column; gap:2px; } .rest:empty { display:none; }
  .it { display:flex; align-items:flex-start; gap:12px; width:100%; min-height:40px; box-sizing:border-box; padding:9px 4px; border-radius:calc(10px * var(--halcyon-round, 1)); text-align:left; }
  .rw { display:flex; align-items:flex-start; } .rw .it { flex:1; min-width:0; }
  .pen { width:40px; height:40px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; --mdc-icon-size:17px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  /* the item that is being edited */
  .ed { display:flex; flex-direction:column; gap:8px; margin:4px 0; padding:12px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
  .ed .two { display:flex; flex-wrap:wrap; gap:8px; } .ed .two label { flex:1 1 118px; } .ed label { min-width:0; display:flex; flex-direction:column; gap:3px; } .ed label span { font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .ed input { box-sizing:border-box; width:100%; min-width:0; height:40px; padding:0 10px; border:1px solid color-mix(in srgb, currentColor 22%, transparent); border-radius:calc(10px * var(--halcyon-round, 1)); background:none; color:inherit; font:inherit; font-size:16px; -webkit-appearance:none; appearance:none; text-align:left; }
  .ed input:focus { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:-1px; }
  .ed .acts { display:flex; flex-wrap:wrap; align-items:center; gap:6px; } .ed .acts i { flex:1; } .ed .clear { margin:0; } .ed .plain { border-color:transparent; padding:0 10px; }
  .ed .ok { padding:0 16px; border-color:transparent; background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); } .ed .ok:disabled { opacity:.5; cursor:default; }
  @media (hover: hover) { .pen:hover, button.it:hover, .more:hover { background:color-mix(in srgb, currentColor 6%, transparent); } }
  .box { width:22px; height:22px; flex:none; box-sizing:border-box; border-radius:calc(7px * var(--halcyon-round, 1)); border:2px solid color-mix(in srgb, currentColor 40%, transparent); display:grid; place-items:center; --mdc-icon-size:15px; }
  .box ha-icon { visibility:hidden; }
  .done .box { border-color:transparent; background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); } .done .box ha-icon { visibility:visible; }
  .tx { display:flex; flex-direction:column; min-width:0; } .tx b { font-size:15px; line-height:22px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); overflow-wrap:anywhere; }
  .tx small { font-size:12px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .done .tx b { text-decoration:line-through; color:var(--halcyon-muted, var(--secondary-text-color)); }
  /* overdue: amber, and a clock beside it, so it doesn't rest on the colour alone */
  .late { color:var(--halcyon-warn-text, var(--halcyon-warn, var(--warning-color, #f5a524))); } .late ha-icon { --mdc-icon-size:13px; margin-right:3px; vertical-align:-2px; }
  .sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
  .soon { opacity:.55; }
  .none { padding:9px 4px; font-size:14px; }
  .add { flex:none; display:flex; align-items:center; gap:6px; height:44px; margin:2px 0; padding:0 6px 0 14px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
  .add:focus-within { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:-2px; }
  /* (16px: a phone zooms in on a field with smaller type) */
  .entry { flex:1; min-width:0; height:100%; padding:0; border:0; outline:none; background:none; color:inherit; font:inherit; font-size:16px; }
  .entry::placeholder { color:var(--halcyon-muted, var(--secondary-text-color)); opacity:1; }
  .plus { width:32px; height:32px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; --mdc-icon-size:20px; background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  .plus:disabled { background:none; color:var(--halcyon-muted, var(--secondary-text-color)); cursor:default; }
  .more { display:flex; align-items:center; gap:8px; width:100%; min-height:40px; box-sizing:border-box; padding:0 4px; border-radius:calc(10px * var(--halcyon-round, 1)); font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:18px; }
  .more span { flex:1; }
  .clear { align-self:flex-start; display:inline-flex; align-items:center; gap:6px; min-height:38px; margin:4px 0 2px; padding:0 14px 0 10px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); border:1px solid color-mix(in srgb, currentColor 18%, transparent);
    font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:17px; }
  .clear.warn { color:var(--halcyon-warn-text, var(--halcyon-warn, var(--warning-color, #f5a524))); border-color:currentColor; }
`;

// (an item too: in the preview a click opens a setting, and never ticks anything off the real list)
TodoCard.editParts = [[".h b", "title"], [".h .bubble", "icon"], [".pen", "edit"], [".it", "entity"], [".add", "add"], [".more", "done"]];
export default TodoCard;
