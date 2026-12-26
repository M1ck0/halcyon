// The Diagram card.
// halcyon-cards.js reads this file when the first one is made (cardFile there), so a page without one never does. What is asked of
// a card before that is in that file: the settings it starts with, what they need, and its size. What this file uses of it is on
// window.__halcyonShared.
const { esc, num, say, cssVal, isObj, HalcyonCard } = window.__halcyonShared;

// ---------- Diagram: boxes in a tree, joined by lines drawn by themselves, such as a home map of the internet, the router, a
// server with its machines and services, and the devices on the network. Each box can say whether its device is up, show a
// few readings, hold boxes of its own (inside) or a list of small items, and open something. The lines turn red and dashed
// to a box that is down. On a narrow card the tree becomes a list, each level under the one before.
const DG_ON = ["on", "home", "open", "playing", "unlocked", "heat", "cool", "heat_cool", "auto", "dry", "fan_only", "cleaning", "running", "online", "connected"];
const dgList = (v) => (Array.isArray(v) ? v : v != null && v !== "" ? [v] : []);
// a device that is down: unavailable, a connection that is off, or a problem that is on
const dgBad = (s) => !s || s.state === "unavailable" || s.state === "unknown" || (s.attributes?.device_class === "connectivity" && s.state === "off") || (s.attributes?.device_class === "problem" && s.state === "on");
// what an item from an attribute's list says: { name, text, up, icon }, from the keys most integrations use
const dgGuess = (n) => /iphone|phone|pixel|galaxy|\b[as]\d{2}\b/i.test(n) ? "mdi:cellphone" : /ipad|tablet/i.test(n) ? "mdi:tablet" : /mac|book|laptop|surface/i.test(n) ? "mdi:laptop"
  : /tv|bravia|chromecast|roku/i.test(n) ? "mdi:television" : /printer/i.test(n) ? "mdi:printer" : /camera|cam\b/i.test(n) ? "mdi:cctv" : "mdi:devices";
const dgRow = (x, o) => {
  if (!isObj(x)) return { name: String(x ?? ""), icon: o.icon || dgGuess(String(x ?? "")) };
  const pick = (keys) => { for (const k of keys) if (x[k] != null && x[k] !== "") return x[k]; return undefined; };
  // a device's network name reads better as words: "Alex-s-iPhone" is "Alex's iPhone"
  let name = String(pick([o.name_key, "name", "friendly_name", "hostname", "host", "title", "ip", "mac"].filter(Boolean)) ?? "");
  if (!/\s/.test(name) && !/^[\d.:]+$/.test(name)) name = name.replace(/-s-/g, "'s ").replace(/[-_]+/g, " ");
  const up = pick([o.state_key, "online", "on", "up", "connected", "state", "status"].filter(Boolean));
  return { raw: x, name, upv: pick([o.uptime_key, "uptime", "uptime_seconds", "up_since", "online_since"].filter(Boolean)), seen: pick([o.seen_key, "seen", "last_seen", "last_online"].filter(Boolean)), text: String(pick([o.text_key, "ip", "address", "text"].filter(Boolean)) ?? ""), icon: x.icon || o.icon || dgGuess(name), url: /^https?:\/\//.test(x.url || "") ? x.url : undefined,
    st: up == null ? "" : up === true || DG_ON.includes(String(up).toLowerCase()) ? "up" : o.offline === "down" ? "down" : "off" };
};
// how long a device has been up: a number of seconds (or minutes, hours or days, from the unit) or the time it started, as seconds, else null
const dgSecs = (raw, s, now) => {
  if (raw == null || raw === "" || raw === "unknown" || raw === "unavailable") return null;
  const n = typeof raw === "number" ? raw : /^\s*\d+(\.\d+)?\s*$/.test(String(raw)) ? Number(raw) : NaN;
  if (Number.isFinite(n)) { const k = { s: 1, min: 60, h: 3600, d: 86400, ms: 0.001 }[s?.attributes?.unit_of_measurement] ?? 1; return n >= 0 ? n * k : null; }
  const t = Date.parse(raw); return Number.isFinite(t) && t <= now + 60000 ? Math.max(0, (now - t) / 1000) : null;
};
const dgDur = (sec) => { const m = Math.floor(sec / 60), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60); return d ? `${d} d${h ? ` ${h} h` : ""}` : h ? `${h} h${m % 60 ? ` ${m % 60} min` : ""}` : m ? `${m} min` : "<1 min"; };
// where a link goes, short: 192.168.1.116:8789 or vault.example.com
const dgHost = (u) => String(u || "").replace(/^[a-z]+:\/\//i, "").replace(/\/$/, "");
// how many tiles a box brings with it, so small parts are placed first and big ones move out of their way
const dgWeight = (n) => 1 + [...dgList(n.children), ...dgList(n.inside)].reduce((m, x) => m + (isObj(x) ? dgWeight(x) : 0), 0) + dgList(n.items).length + (isObj(n.items_from) ? 12 : 0);
// ---------- The Diagram card's canvas: the same boxes as tiles on a board you can drag and zoom, the first box in the
// middle and what hangs off it spread around it, joined by straight lines. Where each part goes is worked out from the
// tree: the things with nothing under them line up in a grid ahead, the rest go to the sides, and a part that would
// land on another is pushed out until it doesn't. A box's side: up, down, left or right puts it where you want it.
const DG_CW = 136, DG_CH = 128, DG_GAP = 36, DG_LANES = 5;
const DG_DIR = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
const DG_NEXT = { right: ["right", "up", "down"], left: ["left", "up", "down"], up: ["up", "left", "right"], down: ["down", "left", "right"] };
const dgHit = (a, b) => a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;
const dgUnion = (a, b) => ({ x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1), x2: Math.max(a.x2, b.x2), y2: Math.max(a.y2, b.y2) });
const dgMove = (b, dx, dy) => ({ x1: b.x1 + dx, y1: b.y1 + dy, x2: b.x2 + dx, y2: b.y2 + dy });
// a part laid out around its own tile at 0,0: tiles { o, key, x, y, hub }, lines { a: [x, y], b: [x, y], st } and its bounds
const dgShift = (p, dx, dy) => ({ tiles: p.tiles.map((t) => ({ ...t, x: t.x + dx, y: t.y + dy })), lines: p.lines.map((l) => ({ ...l, a: [l.a[0] + dx, l.a[1] + dy], b: [l.b[0] + dx, l.b[1] + dy] })), bb: dgMove(p.bb, dx, dy) });
class DiagramCard extends HalcyonCard {
  static options = ["title", "subtitle", "icon", "nodes", "summary", "line_color", "view", "toggle", "height", "addresses", "uptime", "details"];
  // an item's or box's link, shown under its name when nothing else is
  _addr(o) { return this._c.addresses === false || !/^https?:\/\//.test(o.url || "") ? "" : dgHost(o.url); }
  static getConfigForm() {
    return { schema: [{ type: "grid", name: "", schema: [{ name: "title", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] }, { name: "subtitle", selector: { text: {} } },
      { name: "view", selector: { select: { mode: "dropdown", options: [{ value: "list", label: "List: boxes in rows" }, { value: "canvas", label: "Canvas: tiles on a board to drag and zoom" }] } } },
      { name: "toggle", selector: { boolean: {} } }, { name: "summary", selector: { boolean: {} } }, { name: "uptime", selector: { boolean: {} } }, { name: "details", selector: { boolean: {} } }, { name: "nodes", selector: { object: {} } }],
      computeLabel: (s) => ({ title: "Title", icon: "Icon", subtitle: "Line under the title", view: "Starts as", toggle: "Canvas and List switch (default on)", summary: "Say how many are up or down (default on)", uptime: "Show how long each device has been up (default off)", details: "A tap on a box or item shows what is known about it first (default off)", nodes: "Boxes (YAML)" })[s.name],
      computeHelper: (s) => (s.name === "nodes" ? "Each box: name, icon, entity, info, items, inside, children. See the Diagram card's page for examples." : undefined) };
  }
  // which look shows: the one picked with the switch on this screen, else the card's view
  get _kind() {
    if (this._view) return this._view;
    let own = null; try { own = this._c.toggle === false ? null : localStorage.getItem(this._vk()); } catch { /* private mode */ }
    return own === "canvas" || own === "list" ? own : this._c.view === "canvas" ? "canvas" : "list";
  }
  _vk() { return `halcyon-diagram:${location.pathname}:${this._c.title || ""}`; }
  // the look, and while any box or item shows an uptime, the minute, so "Up 5 min" counts on
  _extra() {
    if (this._upC !== this._c) { this._upC = this._c; this._upOn = JSON.stringify(this._c || {}).includes('"uptime'); }
    return this._kind + "|" + (this._sheet || "") + (this._upOn ? "|" + Math.floor(Date.now() / 60000) : "");
  }
  // How long a box or an item has been up, as "Up 3 d 4 h", or "" when nothing real says. o.uptime: an entity (a sensor of when
  // it started, or of seconds), { entity, attribute }, true for how long its own entity has been up (on, home, connected), or
  // false for none. Without it the card's uptime applies. row: the value a list from an entity holds. A device that is off or
  // down has no uptime. A number as a state (a ping) changes all the time, so it says nothing about how long.
  _uptime(o, ent, row) {
    const u = o.uptime !== undefined ? o.uptime : this._c.uptime, now = Date.now(); if (u === false || (!u && row == null)) return "";
    const own = ent ? this._s(ent) : null; if (ent && (!own || this._st(ent) !== "up")) return "";
    let sec = null;
    if (typeof u === "string" || isObj(u)) { const id = isObj(u) ? u.entity : u, s = this._s(id); if (s) sec = dgSecs(isObj(u) && u.attribute ? s.attributes?.[u.attribute] : s.state, s, now); }
    else if (row != null && row !== "") sec = dgSecs(row, null, now);
    else if (own && !Number.isFinite(parseFloat(own.state))) sec = dgSecs(own.last_changed, null, now);
    return sec == null ? "" : say("diagram.up_for", { time: dgDur(sec) });
  }
  // every box, in order, with a key for taps: n0, n0.1, n0.1i2 (inside) and the items under it
  _walk(fn) {
    const go = (list, key, depth) => dgList(list).forEach((n, i) => { if (!isObj(n)) return; const k = `${key}${i}`; fn(n, k, depth); go(n.inside, k + "i", depth + 1); go(n.children, k + ".", depth + 1); });
    go(this._c.nodes, "n", 0);
  }
  _deps() {
    const out = [];
    const up = (x) => (isObj(x?.uptime) ? x.uptime.entity : x?.uptime);
    this._walk((n) => { out.push(n.entity, up(n), ...dgList(n.info).map((x) => (isObj(x) ? x.entity : x)), ...dgList(n.items).map((x) => (isObj(x) ? x.entity : x)), ...dgList(n.items).map(up), n.items_from?.entity); });
    return [...new Set(out.filter((x) => typeof x === "string" && x.includes(".")))];
  }
  // up, down, off, or "" when nothing says
  _st(id) { if (!id) return ""; const s = this._s(id); return dgBad(s) ? "down" : DG_ON.includes(s.state) || Number.isFinite(parseFloat(s.state)) ? "up" : "off"; }
  _items(n) {
    const inh = typeof n.uptime === "boolean" ? n.uptime : undefined;
    const own = dgList(n.items).map((x) => {
      if (!isObj(x)) { const s = this._s(x); return s ? { entity: x, name: this._name(x), st: this._st(x), upt: this._uptime({ uptime: inh }, x) } : { name: String(x) }; }
      return { ...x, upt: this._uptime(x.uptime === undefined && inh !== undefined ? { ...x, uptime: inh } : x, x.entity), name: x.name ?? (x.entity ? this._name(x.entity) : ""), st: x.entity ? this._st(x.entity) : "", text: x.text != null ? this._text(x.text) : x.entity && x.show_state ? this._state(this._s(x.entity)) : "" };
    });
    const f = n.items_from; if (!isObj(f) || !f.entity) return own;
    const s = this._s(f.entity), raw = f.attribute ? s?.attributes?.[f.attribute] : s?.state;
    let list = Array.isArray(raw) ? raw : isObj(raw) ? Object.entries(raw).map(([k, v]) => (isObj(v) ? { name: k, ...v } : { name: k, state: v })) : [];
    list = list.map((x) => dgRow(x, f)).filter((x) => x.name);
    // url: "http://{ip}" gives each device the address of its own page, from the entry's keys
    if (typeof f.url === "string") for (const x of list) { const u = f.url.replace(/\{(\w+)\}/g, (m, k) => String(x.raw?.[k] ?? x[k] ?? "")); if (/^https?:\/\/[^/{}\s]+/.test(u) && !/\/\/[:/]|\{|\/\/$/.test(u)) x.url = u; }
    const on = n.uptime !== false && (f.uptime_key || n.uptime === true || this._c.uptime === true);
    for (const x of list) {
      if (!on) { x.upt = ""; continue; }
      if (x.st !== "down" && x.st !== "off") { x.upt = this._uptime({ uptime: true }, null, x.upv ?? ""); continue; }
      // a device that is away: when it was last seen, as seconds since 1970 (or milliseconds) or a time
      const v = x.seen, n = Number(v), sec = dgSecs(Number.isFinite(n) && v !== "" && v !== null && n > 1e9 ? new Date(n > 1e11 ? n : n * 1000).toISOString() : v, null, Date.now());
      x.upt = sec == null ? "" : say("diagram.seen", { time: dgDur(sec) });
    }
    const skip = dgList(f.exclude).map((x) => String(x).toLowerCase()); if (skip.length) list = list.filter((x) => !skip.includes(x.name.toLowerCase()) && !skip.includes(String(x.text).toLowerCase()));
    if (f.only === "up") list = list.filter((x) => x.st !== "down" && x.st !== "off");
    const rank = { off: 1, down: 2 }; if (f.sort !== false) list.sort((a, b) => (rank[a.st] || 0) - (rank[b.st] || 0) || a.name.localeCompare(b.name));
    return [...own, ...list.slice(0, Math.min(200, Math.max(1, num(f.max, 60))))];
  }
  _info(n) {
    const out = dgList(n.info).map((x) => { const o = isObj(x) ? x : { entity: x }, s = this._s(o.entity); if (!s) return "";
      const v = this._value(s, o); return `${o.name ? o.name + " " : ""}${v.v}${v.u && o.unit !== false ? (v.u === "%" ? "%" : " " + v.u.trim()) : ""}`; }).filter(Boolean);
    if (n.text != null) out.unshift(this._text(n.text));
    out.push(this._uptime(n, n.entity));
    return out.filter(Boolean).join(" · ");
  }
  _tap(o, key) { return o.tap_action || o.url || o.navigation_path || o.entity || o.raw ? ` data-act="dg" data-k="${esc(key)}" role="button" tabindex="0"` : ""; }
  // the line under an item's name: its text or address, then how long it has been up
  _sub(x) { return [x.text || this._addr(x), x.upt].filter(Boolean).join(" · "); }
  _item(x, key) {
    return `<li><div class="it${x.st ? " " + x.st : ""}"${this._tap(x, key)}><span class="ic">${x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : x.entity ? this._icon(x.entity) : `<ha-icon icon="mdi:circle-small"></ha-icon>`}</span>
      <span class="t"><b>${esc(x.name)}</b>${this._sub(x) ? `<small>${esc(this._sub(x))}</small>` : ""}</span>${x.st ? `<i class="dot ${x.st}" aria-label="${esc(say(x.st === "down" ? "offline" : x.st === "up" ? "on" : "off"))}"></i>` : ""}</div></li>`;
  }
  _box(n, key, nested) {
    const st = this._st(n.entity), items = this._items(n), info = this._info(n), inside = dgList(n.inside).filter(isObj);
    this._keys.set(key, n); items.forEach((x, i) => this._keys.set(`${key}/${i}`, x));
    this._count(st); items.forEach((x) => this._count(x.st));
    const cols = num(n.columns, 0), big = items.length || inside.length || n.wide;
    const go = n.url || n.navigation_path ? `<ha-icon class="go" icon="${n.url ? "mdi:open-in-new" : "mdi:chevron-right"}"></ha-icon>` : "";
    const head = `<div class="bh"${this._tap(n, key)}><span class="ic">${n.icon ? `<ha-icon icon="${esc(n.icon)}"></ha-icon>` : n.entity ? this._icon(n.entity) : `<ha-icon icon="mdi:shape-outline"></ha-icon>`}</span>
      <span class="t"><b>${esc(n.name ?? (n.entity ? this._name(n.entity) : ""))}</b>${info ? `<small>${esc(info)}</small>` : ""}</span>${st ? `<i class="dot ${st}" aria-label="${esc(say(st === "down" ? "offline" : st === "up" ? "on" : "off"))}"></i>` : ""}${go}</div>`;
    const ins = inside.length ? `<div class="in${cols ? " cols" : ""}"${cols ? ` style="--c:${Math.min(6, Math.max(1, Math.round(cols)))}"` : ""}>${inside.map((m, i) => `<div class="cell${m.wide ? " wide" : ""}">${this._box(m, `${key}i${i}`, true)}</div>`).join("")}</div>` : "";
    const list = items.length ? `<ul class="list">${items.map((x, i) => this._item(x, `${key}/${i}`)).join("")}</ul>` : "";
    return `<div class="box${big ? " big" : ""}${nested ? " nest" : ""}${st ? " " + st : ""}" data-k="${esc(key)}">${head}${ins}${list}</div>`;
  }
  _count(st) { if (st === "up") this._up++; else if (st === "down") this._down++; }
  _branch(n, key) {
    const kids = dgList(n.children).filter(isObj);
    return `<div class="br${n.wide ? " wide" : ""}">${this._box(n, key)}${kids.length ? `<div class="kids">${kids.map((m, i) => this._branch(m, `${key}.${i}`)).join("")}</div>` : ""}</div>`;
  }
  _html() {
    const c = this._c, nodes = dgList(c.nodes).filter(isObj), cv = this._kind === "canvas"; this._keys = new Map(); this._up = this._down = 0;
    const tree = cv ? "" : nodes.map((n, i) => this._branch(n, `n${i}`)).join(""), board = cv && nodes.length ? this._board(nodes) : "";
    const sum = c.summary === false || !(this._up + this._down) ? "" : this._down ? say("diagram.down", { n: this._down, all: this._up + this._down }) : say("diagram.all_up", { n: this._up });
    const own = c.subtitle != null ? this._text(c.subtitle) : "", sub = [own ? esc(own) : "", sum ? `<span${this._down ? ' class="bad"' : ""}>${esc(sum)}</span>` : ""].filter(Boolean).join(" · ");
    const zb = (z, icon, label) => `<button type="button" class="zb" data-act="dz" data-z="${z}" aria-label="${esc(label)}" title="${esc(label)}"><ha-icon icon="${icon}"></ha-icon></button>`;
    const vb = (v, icon, label) => `<button type="button" data-act="dv" data-v="${v}" aria-pressed="${this._kind === v}"><ha-icon icon="${icon}"></ha-icon><span>${esc(label)}</span></button>`;
    const tools = (cv && board ? `<div class="zm">${zb("out", "mdi:minus", say("diagram.zoom_out"))}${zb("in", "mdi:plus", say("diagram.zoom_in"))}${zb("fit", "mdi:fit-to-screen-outline", say("diagram.fit"))}</div>` : "")
      + (c.toggle === false ? "" : `<div class="sw" role="group">${vb("canvas", "mdi:graph-outline", say("diagram.canvas"))}${vb("list", "mdi:format-list-bulleted", say("diagram.list"))}</div>`);
    const head = c.title || c.icon || sub || tools ? `<div class="hd">${c.icon ? `<span class="hi"><ha-icon icon="${esc(c.icon)}"></ha-icon></span>` : ""}<div class="ht">${c.title ? `<b class="disp">${esc(c.title)}</b>` : ""}${sub ? `<p class="muted">${sub}</p>` : ""}</div>${tools ? `<div class="tl">${tools}</div>` : ""}</div>` : "";
    const lc = cssVal(c.line_color), st = lc ? ` style="--lc:${esc(lc)}"` : "";
    const sheet = this._sheetHtml();
    if (cv) return `${head}${board ? `<div class="cvs"${st}>${board}</div>` : `<p class="muted">${say("diagram.empty")}</p>`}${sheet}`;
    return `${head}<div class="dg"${st}><svg class="ln" aria-hidden="true"></svg><div class="tree">${tree || `<p class="muted">${say("diagram.empty")}</p>`}</div></div>${sheet}`;
  }
  // what is known about the box or item that was tapped: its status, how long it has been up, its address and every
  // other key a list entry has, with buttons to open its address and to see more about its entity
  _sheetHtml() {
    const o = this._sheet ? this._keys?.get(this._sheet) : null; if (!o) { this._sheet = null; return ""; }
    const name = o.name ?? (o.entity ? this._name(o.entity) : ""), st = o.raw ? o.st : this._st(o.entity), s = o.entity ? this._s(o.entity) : null, rows = [];
    const row = (k, v) => { if (v != null && String(v).trim() !== "") rows.push(`<div><dt>${esc(k)}</dt><dd>${esc(String(v))}</dd></div>`); };
    row(say("diagram.status"), st ? say(st === "down" ? "offline" : st === "up" ? "on" : "off") : s ? this._state(s) : "");
    const up = o.raw ? o.upt : this._uptime(o, o.entity); if (up) rows.push(`<div><dt>${esc(up.split(" ")[0])}</dt><dd>${esc(up.replace(/^\S+ /, "").replace(/ ago$/, ""))}</dd></div>`);
    if (!o.raw) { const info = this._info(o); if (info) rows.push(`<div><dd class="wide">${esc(info)}</dd></div>`); }
    if (o.raw) {
      const label = { mac: say("diagram.mac"), ip: say("diagram.ip"), host: say("diagram.host"), vendor: say("diagram.vendor") };
      const skip = new Set(["name", "on", "online", "up", "state", "status", "connected", "seen", "last_seen", "last_online", "uptime", "uptime_seconds", "up_since", "online_since"]);
      for (const [k, v] of Object.entries(o.raw)) if (!skip.has(k) && (typeof v === "string" || typeof v === "number")) row(label[k] || k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()), v);
    } else if (o.url) row(say("diagram.address"), dgHost(o.url));
    const web = o.url && /^https?:\/\//.test(o.url);
    const go = web ? `<button type="button" class="pri" data-act="do"><ha-icon icon="mdi:open-in-new"></ha-icon>${esc(say("open"))} ${esc(dgHost(o.url))}</button>` : "";
    const more = o.entity ? `<button type="button" data-act="dm"><ha-icon icon="mdi:information-outline"></ha-icon>${esc(say("diagram.more"))}</button>` : "";
    const icon = o.icon ? `<ha-icon icon="${esc(o.icon)}"></ha-icon>` : o.entity ? this._icon(o.entity) : `<ha-icon icon="mdi:devices"></ha-icon>`;
    return `<dialog class="sheet" aria-label="${esc(name)}"><div class="sb"><div class="sh"><span class="ic">${icon}</span><b>${esc(name)}</b><button type="button" class="x" data-act="dx" aria-label="${esc(say("close"))}"><ha-icon icon="mdi:close"></ha-icon></button></div>${rows.length ? `<dl>${rows.join("")}</dl>` : ""}${go || more ? `<div class="sa">${go}${more}</div>` : ""}</div></dialog>`;
  }
  _paint() {
    super._paint(); if (this._kind === "canvas") this._place(); else this._lines();
    // the sheet is a modal dialog: it opens above the page, closes with Escape and gives the focus back when it does
    const d = this.shadowRoot?.querySelector("dialog.sheet");
    if (d && !d.open) { d.addEventListener("click", (e) => { if (e.target === d) this._act("dx"); }); d.addEventListener("cancel", (e) => { e.preventDefault(); this._act("dx"); }); try { d.showModal(); } catch { d.setAttribute("open", ""); } }
  }
  connectedCallback() {
    super.connectedCallback?.();
    if (!this._wide && window.ResizeObserver) { this._wide = new ResizeObserver(() => (this._kind === "canvas" ? this._place() : this._lines())); this._wide.observe(this); } // (_ro is the base's, for sliders)
    if (!this._pz) { this._pz = true; this.shadowRoot.addEventListener("pointerdown", (e) => this._pDown(e)); this.shadowRoot.addEventListener("wheel", (e) => this._wheel(e), { passive: false }); }
  }
  disconnectedCallback() { super.disconnectedCallback(); this._wide?.disconnect(); this._wide = null; }
  // the lines: from the bottom of each box to the top of each of its children, down, across and down, drawn once the boxes
  // have their places. A narrow card draws them with its list instead
  _lines() {
    if (typeof requestAnimationFrame !== "function") return; if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(this._lf);
    this._lf = requestAnimationFrame(() => {
      const r = this.shadowRoot, dg = r?.querySelector(".dg"), svg = dg?.querySelector("svg.ln"); if (!svg) return;
      const o = dg.getBoundingClientRect(), paths = [];
      if (o.width > 560) for (const br of dg.querySelectorAll(".br")) {
        const box = br.querySelector(":scope > .box"), kids = br.querySelectorAll(":scope > .kids > .br > .box"); if (!box || !kids.length) continue;
        const a = box.getBoundingClientRect(), x = a.left + a.width / 2 - o.left, y = a.bottom - o.top;
        for (const k of kids) { const b = k.getBoundingClientRect(), cx = b.left + b.width / 2 - o.left, cy = b.top - o.top, my = Math.round(y + (cy - y) / 2), rr = Math.min(10, Math.abs(cx - x) / 2, (cy - y) / 4);
          const turn = Math.abs(cx - x) < 1 ? `V${cy}` : `V${my - rr}Q${x} ${my} ${x + Math.sign(cx - x) * rr} ${my}H${cx - Math.sign(cx - x) * rr}Q${cx} ${my} ${cx} ${my + rr}V${cy}`;
          paths.push(`<path class="${k.classList.contains("down") ? "down" : k.classList.contains("off") ? "off" : ""}" d="M${x} ${y}${turn}"/>`); }
      }
      const html = paths.join(""); if (svg.innerHTML !== html) svg.innerHTML = html;
    });
  }

  // ----- the canvas
  // what hangs off a box: its children, the boxes inside it and its items, each with the key a tap finds it by
  _kids(n, key) {
    const out = [];
    dgList(n.children).forEach((m, i) => { if (isObj(m)) out.push({ o: m, key: `${key}.${i}`, box: true }); });
    dgList(n.inside).forEach((m, i) => { if (isObj(m)) out.push({ o: m, key: `${key}i${i}`, box: true }); });
    this._items(n).forEach((x, i) => out.push({ o: x, key: `${key}/${i}` }));
    return out;
  }
  _lay(o, key, dir, box) {
    const st = box ? this._st(o.entity) : o.st || ""; this._keys.set(key, o); this._count(st);
    const kids = box ? this._kids(o, key) : [], half = { x1: -DG_CW / 2, y1: -DG_CH / 2, x2: DG_CW / 2, y2: DG_CH / 2 };
    let out = { tiles: [{ o, key, x: 0, y: 0, hub: kids.length > 0, st, box }], lines: [], bb: half };
    if (!kids.length) return out;
    const back = dir && { right: "left", left: "right", up: "down", down: "up" }[dir], slots = dir ? DG_NEXT[dir] : ["right", "left", "up", "down"];
    const leaf = (k) => !k.box || !(dgList(k.o.inside).length || dgList(k.o.children).length || dgList(k.o.items).length || isObj(k.o.items_from));
    const own = (k) => (k.box && DG_DIR[k.o.side] && k.o.side !== back ? k.o.side : null), groups = [];
    const put = (d, kind, k) => { let g = groups.find((x) => x.d === d && x.kind === kind); if (!g) groups.push((g = { d, kind, list: [] })); g.list.push(k); };
    const leaves = kids.filter(leaf), hubs = kids.filter((k) => !leaf(k));
    for (const k of leaves) put(own(k) || slots[0], "leaf", k);
    const free = leaves.some((k) => !own(k)) ? slots.slice(1) : slots; let r = 0;
    for (const k of hubs) put(own(k) || free[r++ % free.length], "hub", k);
    // the rows of small things first, then the boxes, smallest first: a big part moves out of a small one's way, not the other way round
    const wt = (g) => g.list.reduce((m, k) => m + (k.box ? dgWeight(k.o) : 1), 0);
    groups.sort((a, b) => (a.kind === "leaf" ? 0 : 1) - (b.kind === "leaf" ? 0 : 1) || (a.kind === "leaf" ? 0 : wt(a) - wt(b)) || slots.indexOf(a.d) - slots.indexOf(b.d));
    // what is already there, tile by tile, so a part can tuck in beside another part's tiles
    const cell = (t) => ({ x1: t.x - DG_CW / 2 + 6, y1: t.y - DG_CH / 2 + 6, x2: t.x + DG_CW / 2 - 6, y2: t.y + DG_CH / 2 - 6 }), placed = [cell({ x: 0, y: 0 })];
    for (const g of groups) {
      const v = DG_DIR[g.d], across = v[0] ? [0, 1] : [1, 0], A = v[0] ? DG_CW : DG_CH, P = v[0] ? DG_CH : DG_CW;
      const pt = (a, q) => [v[0] * a + across[0] * q, v[1] * a + across[1] * q];
      const parts = [], lines = []; let jun, sts;
      // the bar across, from where the line from this tile meets it out to each end, so the dots on it run away from the tile
      const spread = (jn, qs, sts2) => { for (const [end, side] of [[Math.min(0, ...qs), (q) => q <= 0], [Math.max(0, ...qs), (q) => q >= 0]]) if (end) lines.push({ a: pt(jn, 0), b: pt(jn, end), st: mood(qs.map((q, i) => (side(q) ? sts2[i] : null)).filter((x) => x != null)) }); };
      const mood = (list) => (list.some((x) => x === "up") ? "up" : list.length && list.every((x) => x === "down") ? "down" : list.length && list.every((x) => x === "off" || x === "down") ? "off" : "");
      if (g.kind === "leaf") {
        // in a grid ahead: lanes side by side, each with a line from the junction through its tiles
        const m = g.list.length, lanes = Math.min(m, Math.max(1, Math.round(num(o.lanes, DG_LANES))));
        const at = g.list.map((k, i) => { const c = Math.floor(i / lanes), q = ((i % lanes) - (lanes - 1) / 2) * P; const p = this._lay(k.o, k.key, g.d, k.box); return { p: dgShift(p, ...pt(A * (c + 1), q)), a: A * (c + 1), q, st: p.tiles[0].st }; });
        parts.push(...at.map((x) => x.p));
        if (m === 1) jun = A;
        else {
          jun = A / 2; spread(jun, at.map((x) => x.q), at.map((x) => x.st));
          const last = new Map(); for (const x of at) { lines.push({ a: pt(last.get(x.q) ?? jun, x.q), b: pt(x.a, x.q), st: x.st }); last.set(x.q, x.a); }
        }
        sts = at.map((x) => x.st);
      } else {
        // boxes with more under them: side by side across, each as far out as it needs so nothing lands on this tile
        const subs = g.list.map((k) => this._lay(k.o, k.key, g.d, true)), ext = (bb) => (v[0] ? [bb.y1, bb.y2] : [bb.x1, bb.x2]);
        let cur = 0; const offs = subs.map((p) => { const [lo, hi] = ext(p.bb), q = cur - lo; cur += hi - lo + DG_GAP / 2; return q; });
        const mid = subs.length === 1 ? offs[0] : (cur - DG_GAP / 2) / 2; const dist = g.list.map((k) => A + DG_GAP / 2 + Math.max(0, Math.min(10, num(k.o.distance, 0))) * A);
        subs.forEach((p, i) => parts.push(dgShift(p, ...pt(dist[i], offs[i] - mid))));
        if (subs.length === 1) jun = dist[0];
        else {
          jun = A / 2 + DG_GAP / 2; spread(jun, offs.map((q) => q - mid), subs.map((p) => p.tiles[0].st));
          subs.forEach((p, i) => lines.push({ a: pt(jun, offs[i] - mid), b: pt(dist[i], offs[i] - mid), st: p.tiles[0].st }));
        }
        sts = subs.map((p) => p.tiles[0].st);
      }
      let bb = parts.reduce((m, p) => dgUnion(m, p.bb), parts[0].bb), t = 0, mine = parts.flatMap((p) => p.tiles.map(cell));
      // pushed out along its way until none of its tiles lands on one that is already there
      for (let n = 0; n < 60; n++) {
        let need = 0;
        for (const a of mine) for (const x of placed) if (dgHit(a, x)) need = Math.max(need, g.d === "right" ? x.x2 - a.x1 : g.d === "left" ? a.x2 - x.x1 : g.d === "up" ? a.y2 - x.y1 : x.y2 - a.y1);
        if (!need) break; need += 12; t += need; bb = dgMove(bb, v[0] * need, v[1] * need); mine = mine.map((a) => dgMove(a, v[0] * need, v[1] * need));
      }
      const dx = v[0] * t, dy = v[1] * t; placed.push(...mine);
      const trunk = { a: [0, 0], b: pt(jun + t, 0), st: mood(sts) };
      out = { tiles: [...out.tiles, ...parts.flatMap((p) => dgShift(p, dx, dy).tiles)], lines: [...out.lines, trunk, ...lines.map((l) => ({ ...l, a: [l.a[0] + dx, l.a[1] + dy], b: [l.b[0] + dx, l.b[1] + dy] })), ...parts.flatMap((p) => dgShift(p, dx, dy).lines)], bb: dgUnion(out.bb, bb) };
    }
    return out;
  }
  _board(nodes) {
    // several first boxes stand side by side
    let all = { tiles: [], lines: [], bb: null };
    for (const [i, n] of nodes.entries()) {
      const p = this._lay(n, `n${i}`, null, true), dx = all.bb ? all.bb.x2 + DG_GAP * 2 - p.bb.x1 : 0, q = dgShift(p, dx, 0);
      all = { tiles: [...all.tiles, ...q.tiles], lines: [...all.lines, ...q.lines], bb: all.bb ? dgUnion(all.bb, q.bb) : q.bb };
    }
    const pad = 8, ox = pad - all.bb.x1, oy = pad - all.bb.y1, W = Math.round(all.bb.x2 - all.bb.x1 + pad * 2), H = Math.round(all.bb.y2 - all.bb.y1 + pad * 2); this._wh = [W, H];
    const cls = { up: "flow", down: "bad", off: "off" }, d = (l) => `M${l.a[0] + ox} ${l.a[1] + oy}L${l.b[0] + ox} ${l.b[1] + oy}`;
    const lines = all.lines.filter((l) => l.a[0] !== l.b[0] || l.a[1] !== l.b[1]);
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${lines.map((l) => `<path class="${cls[l.st] || ""}" d="${d(l)}"/>`).join("")}${lines.filter((l) => l.st === "up").map((l) => `<path class="fl" d="${d(l)}"/>`).join("")}</svg>`;
    const tile = (t) => {
      const o = t.o, name = t.box ? o.name ?? (o.entity ? this._name(o.entity) : "") : o.name, text = t.box ? this._info(o) || this._addr(o) : this._sub(o);
      const icon = o.icon ? `<ha-icon icon="${esc(o.icon)}"></ha-icon>` : o.entity ? this._icon(o.entity) : `<ha-icon icon="${t.hub ? "mdi:shape-outline" : "mdi:circle-small"}"></ha-icon>`;
      const sd = t.st ? ` aria-label="${esc(name)}, ${esc(say(t.st === "down" ? "offline" : t.st === "up" ? "on" : "off"))}"` : "";
      return `<div class="nd${t.hub ? " hub" : ""}${t.st ? " " + t.st : ""}" style="left:${Math.round(t.x + ox)}px;top:${Math.round(t.y + oy)}px"${this._tap(o, t.key)}${sd}><span class="sq">${icon}</span><span class="lb"><b>${esc(name)}</b>${text ? `<small>${esc(text)}</small>` : ""}</span></div>`;
    };
    const k = this._cam, tf = k ? ` style="transform:translate(${k.x}px, ${k.y}px) scale(${k.s})${this._dgSeen ? "" : ";visibility:hidden"}"` : ' style="visibility:hidden"';
    return `<div class="stage" style="width:${W}px;height:${H}px"><div class="mv"${tf}>${svg}${all.tiles.map(tile).join("")}</div></div>`;
  }
  // the board's height, and the whole map in view until you move it yourself
  _place() {
    const cv = this.shadowRoot?.querySelector(".cvs"); if (!cv || !this._wh) return;
    // not laid out yet: once it is
    const [W, H] = this._wh, w = cv.clientWidth; if (!w) { if (typeof requestAnimationFrame === "function" && (this._tries = (this._tries || 0) + 1) < 60) requestAnimationFrame(() => this._place()); return; } this._tries = 0;
    const want = num(this._c.height, 0) || Math.max(240, Math.min(680, Math.round(H * Math.min(1, (w - 24) / W)) + 24));
    if (cv.style.height !== want + "px") cv.style.height = want + "px";
    if (!this._cam?.own) { const s = Math.min(1, (w - 24) / W, (want - 24) / H); this._cam = { s, x: (w - W * s) / 2, y: (want - H * s) / 2 }; }
    // the first time, the map shows only once the card has kept its width for a few frames: a dashboard often lays a card
    // out narrow first and then wider, and the map would draw small and then jump to its size
    if (!this._dgSeen && typeof requestAnimationFrame === "function") {
      const now = Date.now(); if (this._dgW !== w) { this._dgW = w; this._dgSince = now; this._dgT0 ??= now; }
      if (now - this._dgSince < 150 && now - this._dgT0 < 1500) { this._aim(true); if (!this._dgRaf) this._dgRaf = requestAnimationFrame(() => { this._dgRaf = 0; this._place(); }); return; }
    }
    this._dgSeen = true; this._aim();
  }
  _aim(hide) { const mv = this.shadowRoot?.querySelector(".cvs .mv"), k = this._cam; if (!mv || !k) return; mv.style.transform = `translate(${k.x}px, ${k.y}px) scale(${k.s})`; mv.style.visibility = hide ? "hidden" : ""; }
  _zoomBy(f, px, py) {
    const k = this._cam, cv = this.shadowRoot?.querySelector(".cvs"); if (!k || !cv) return;
    if (px == null) { px = cv.clientWidth / 2; py = cv.clientHeight / 2; }
    const s = Math.max(0.2, Math.min(2.5, k.s * f)), r = s / k.s; this._cam = { s, x: px - (px - k.x) * r, y: py - (py - k.y) * r, own: true }; this._aim();
  }
  // drag to move the board, two fingers (or Ctrl and the wheel, or a trackpad's pinch) to zoom
  _pDown(e) {
    const cv = e.composedPath().find((x) => x.classList?.contains("cvs")); if (!cv || e.button > 0 || !this._cam) return;
    if (!this._pts) this._pts = new Map();
    if (!this._pts.size) {
      this._moved = false; this._far0 = 0;
      const move = (ev) => {
        const was = this._pts.get(ev.pointerId); if (!was) return; const k = this._cam;
        if (this._pts.size === 1) { const dx = ev.clientX - was.x, dy = ev.clientY - was.y; this._far0 += Math.abs(dx) + Math.abs(dy); if (this._far0 > 6) this._moved = true; this._cam = { ...k, x: k.x + dx, y: k.y + dy, own: true }; this._aim(); }
        else { const [a, b] = [...this._pts.values()], d0 = Math.hypot(a.x - b.x, a.y - b.y); this._pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); const [c, d] = [...this._pts.values()], d1 = Math.hypot(c.x - d.x, c.y - d.y), o = cv.getBoundingClientRect();
          this._moved = true; if (d0 > 0) this._zoomBy(d1 / d0, (c.x + d.x) / 2 - o.left, (c.y + d.y) / 2 - o.top); }
        this._pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      };
      const up = (ev) => { this._pts.delete(ev.pointerId); if (!this._pts.size) { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); cv.classList.remove("grab"); } };
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); cv.classList.add("grab");
    }
    this._pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  _wheel(e) {
    if (!(e.ctrlKey || e.metaKey)) return; const cv = e.composedPath().find((x) => x.classList?.contains("cvs")); if (!cv) return;
    e.preventDefault(); const o = cv.getBoundingClientRect(); this._zoomBy(Math.exp(-Math.max(-50, Math.min(50, e.deltaY)) * 0.01), e.clientX - o.left, e.clientY - o.top);
  }
  _act(act, el) {
    if (act === "dv") { const v = el.dataset.v === "canvas" ? "canvas" : "list"; this._view = v; try { localStorage.setItem(this._vk(), v); } catch { /* private mode */ } this._sig = null; this._paint(); return; }
    if (act === "dz") { if (el.dataset.z === "fit") { this._cam = null; this._place(); } else this._zoomBy(el.dataset.z === "in" ? 1.25 : 0.8); return; }
    if (act === "dx") { this._sheet = null; this.shadowRoot.querySelector("dialog.sheet")?.close?.(); this._sig = null; this._paint(); return; }
    if (act === "do") { const o = this._keys?.get(this._sheet); if (o?.url && /^https?:\/\//.test(o.url)) window.open(o.url, "_blank", "noopener"); return; }
    if (act === "dm") { const o = this._keys?.get(this._sheet); if (o?.entity) this._more(o.entity); return; }
    if (act !== "dg") return; if (this._moved) { this._moved = false; return; } const o = this._keys?.get(el.dataset.k); if (!o) return;
    // a device from a list, or any box or item when the card has details: true, opens what is known about it first
    if (!o.tap_action && (o.raw || (this._c.details === true && (o.entity || o.url || o.upt || o.info)))) { this._sheet = el.dataset.k; this._sig = null; this._paint(); return; }
    if (o.tap_action) this._hassAction({ ...o.tap_action, entity: o.tap_action.entity || o.entity });
    else if (o.url && /^https?:\/\//.test(o.url)) window.open(o.url, "_blank", "noopener");
    else if (o.navigation_path) this._nav(o.navigation_path);
    else if (o.entity) this._more(o.entity);
  }
}
DiagramCard.css = `
  dialog.sheet { border:0; padding:0; border-radius:calc(22px * var(--halcyon-round, 1)); width:min(380px, calc(100vw - 32px)); max-height:calc(100vh - 48px); overflow:auto; color:var(--halcyon-text, var(--primary-text-color)); background:var(--halcyon-surface, var(--card-background-color)); box-shadow:0 20px 60px rgba(0,0,0,.45), inset 0 0 0 1px var(--halcyon-line, var(--divider-color, rgba(127,127,127,.3))); }
  dialog.sheet::backdrop { background:rgba(0,0,0,.45); }
  .sb { padding:calc(18px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; }
  .sh { display:flex; align-items:center; gap:12px; } .sh b { flex:1; min-width:0; font-size:18px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); overflow-wrap:anywhere; }
  .sh .x { width:40px; height:40px; flex:none; border:0; border-radius:50%; background:none; color:inherit; cursor:pointer; display:grid; place-items:center; } .sh .x:hover { background:var(--halcyon-surface-2, rgba(127,127,127,.15)); }
  dialog.sheet dl { margin:0; display:flex; flex-direction:column; } dialog.sheet dl > div { display:flex; justify-content:space-between; gap:16px; padding:9px 0; border-top:1px solid var(--halcyon-line, var(--divider-color, rgba(127,127,127,.25))); font-size:14px; }
  dialog.sheet dt { opacity:.7; flex:none; } dialog.sheet dd { margin:0; text-align:right; overflow-wrap:anywhere; } dialog.sheet dd.wide { text-align:left; opacity:.8; }
  .sa { display:flex; flex-wrap:wrap; gap:10px; } .sa button { flex:1 1 auto; min-height:44px; display:inline-flex; align-items:center; justify-content:center; gap:8px; padding:0 16px; border:0; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.15)); color:inherit; font:inherit; font-weight:600; cursor:pointer; }
  .sa button.pri { background:var(--halcyon-accent, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  dialog.sheet button:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
  ha-card { padding:calc(20px * var(--halcyon-pad, 1)); box-sizing:border-box; container:dg / inline-size; overflow:hidden; }
  .hd { display:flex; align-items:center; gap:14px; margin-bottom:calc(18px * var(--halcyon-pad, 1)); }
  .hd .hi { width:44px; height:44px; flex:none; display:grid; place-items:center; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, var(--secondary-background-color)); --mdc-icon-size:22px; }
  .hd b { display:block; font-size:22px; line-height:1.2; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .hd p { margin:2px 0 0; font-size:14px; line-height:1.4; } .hd p .bad { color:var(--halcyon-red, var(--error-color, #db4437)); }
  .dg { position:relative; --lc:color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 30%, transparent); --gx:calc(14px * var(--halcyon-gap, 1)); --gy:calc(34px * var(--halcyon-gap, 1)); }
  svg.ln { position:absolute; inset:0; width:100%; height:100%; overflow:visible; pointer-events:none; }
  svg.ln path { fill:none; stroke:var(--lc); stroke-width:2; stroke-linecap:round; } svg.ln path.off { stroke-dasharray:2 6; }
  svg.ln path.down { stroke:var(--halcyon-red, var(--error-color, #db4437)); stroke-dasharray:6 6; }
  .tree, .kids { position:relative; display:flex; justify-content:center; align-items:flex-start; gap:var(--gx); }
  .kids { margin-top:var(--gy); width:100%; }
  .br { flex:1 1 0; min-width:0; display:flex; flex-direction:column; align-items:center; } .br.wide { flex-grow:2; }
  .box { position:relative; box-sizing:border-box; max-width:100%; min-width:min(210px, 100%); border-radius:calc(20px * var(--halcyon-round, 1)); padding:calc(12px * var(--halcyon-pad, 1));
    background:var(--halcyon-surface, var(--card-background-color)); box-shadow:inset 0 0 0 1px var(--halcyon-line, var(--divider-color, rgba(127,127,127,.3))); }
  .box.big { width:100%; } .box.nest { background:none; min-width:0; }
  .box.down { box-shadow:inset 0 0 0 1.5px var(--halcyon-red, var(--error-color, #db4437)); }
  .bh { display:flex; align-items:center; gap:12px; min-height:44px; min-width:0; border-radius:calc(12px * var(--halcyon-round, 1)); }
  .ic { width:40px; height:40px; flex:none; display:grid; place-items:center; border-radius:calc(13px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, var(--secondary-background-color)); --mdc-icon-size:21px; color:var(--halcyon-text, var(--primary-text-color)); }
  .t { flex:1; min-width:0; display:flex; flex-direction:column; } .t b { font-size:15px; line-height:1.3; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); overflow-wrap:anywhere; }
  .t small { font-size:12.5px; line-height:1.4; color:var(--halcyon-muted, var(--secondary-text-color)); overflow-wrap:anywhere; font-variant-numeric:tabular-nums; }
  .dot { width:9px; height:9px; flex:none; border-radius:50%; background:color-mix(in srgb, var(--halcyon-muted, #888) 55%, transparent); }
  .dot.up { background:var(--halcyon-green, var(--success-color, #43a047)); } .dot.down { background:var(--halcyon-red, var(--error-color, #db4437)); box-shadow:0 0 0 3px color-mix(in srgb, var(--halcyon-red, #db4437) 22%, transparent); }
  .go { --mdc-icon-size:16px; color:var(--halcyon-muted, var(--secondary-text-color)); flex:none; }
  .in { display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap:var(--gx); margin-top:calc(10px * var(--halcyon-pad, 1)); align-items:start; }
  .in.cols { grid-template-columns:repeat(var(--c), minmax(0, 1fr)); } .in .cell { min-width:0; } .in .cell.wide { grid-column:1 / -1; }
  .list { list-style:none; margin:calc(10px * var(--halcyon-pad, 1)) 0 0; padding:0; display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 190px), 1fr)); gap:8px; }
  .it { display:flex; align-items:center; gap:10px; min-height:52px; padding:7px 10px; box-sizing:border-box; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, var(--secondary-background-color)); height:100%; }
  .it .ic { width:32px; height:32px; --mdc-icon-size:18px; background:color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 8%, transparent); }
  .it .t b { font-size:13.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .it .t small { font-size:12px; }
  .it.down { background:color-mix(in srgb, var(--halcyon-red, #db4437) 12%, var(--halcyon-surface-2, transparent)); } .it.off .ic, .it.off b { opacity:.6; }
  [data-act] { cursor:pointer; -webkit-tap-highlight-color:transparent; }
  @media (hover:hover) { .it[data-act]:hover { background:color-mix(in srgb, var(--halcyon-surface-2, #888) 85%, var(--halcyon-text, #000)); } .bh[data-act]:hover b { text-decoration:underline; text-underline-offset:3px; } }
  [data-act]:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
  /* the switch between the two looks, and the zoom buttons */
  .hd .ht { flex:1; min-width:0; } .tl { display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:flex-end; }
  .zm { display:flex; gap:4px; } .zb { width:38px; height:38px; border:0; padding:0; border-radius:calc(12px * var(--halcyon-round, 1)); display:grid; place-items:center; cursor:pointer; color:inherit; --mdc-icon-size:19px; background:var(--halcyon-surface-2, var(--secondary-background-color)); }
  .sw { display:inline-flex; padding:3px; gap:2px; border-radius:999px; background:var(--halcyon-surface-2, var(--secondary-background-color)); }
  .sw button { font:inherit; font-size:13.5px; color:inherit; border:0; background:none; cursor:pointer; min-height:34px; padding:0 13px; border-radius:999px; display:inline-flex; align-items:center; gap:6px; --mdc-icon-size:17px; }
  .sw button[aria-pressed="true"] { background:var(--halcyon-accent, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
  @media (hover:hover) { .zb:hover, .sw button[aria-pressed="false"]:hover { background:color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 10%, transparent); } }
  .zb:focus-visible, .sw button:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
  @container dg (max-width:560px) { .hd { flex-wrap:wrap; } .tl { width:100%; justify-content:space-between; } .sw button span { display:none; } .sw button { padding:0 12px; } }
  /* the canvas: a dotted board, tiles on it, lines under them */
  .cvs { position:relative; overflow:hidden; height:420px; border-radius:calc(16px * var(--halcyon-round, 1)); touch-action:none; cursor:grab; user-select:none; -webkit-user-select:none;
    --lc:color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 26%, transparent); box-shadow:inset 0 0 0 1px var(--halcyon-line, var(--divider-color, rgba(127,127,127,.25)));
    background-image:radial-gradient(circle, color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 14%, transparent) 1px, transparent 1.5px); background-size:22px 22px; }
  .cvs.grab { cursor:grabbing; } .cvs .stage { position:absolute; left:0; top:0; } .mv { position:absolute; left:0; top:0; transform-origin:0 0; }
  .mv > svg { position:absolute; left:0; top:0; overflow:visible; pointer-events:none; }
  .mv > svg path { fill:none; stroke:var(--lc); stroke-width:1.5; } .mv > svg path.off { stroke-dasharray:3 5; opacity:.7; }
  .mv > svg path.bad { stroke:var(--halcyon-red, var(--error-color, #db4437)); stroke-dasharray:6 5; }
  .mv > svg path.fl { stroke:var(--halcyon-green, var(--success-color, #43a047)); stroke-width:2.5; stroke-linecap:round; stroke-dasharray:0.1 18; animation:dg-flow 1.4s linear infinite; }
  @keyframes dg-flow { to { stroke-dashoffset:-18.1; } }
  .nd { position:absolute; width:128px; margin:-30px 0 0 -64px; display:flex; flex-direction:column; align-items:center; gap:7px; text-align:center; border-radius:calc(14px * var(--halcyon-round, 1)); }
  .sq { width:56px; height:56px; display:grid; place-items:center; border-radius:calc(15px * var(--halcyon-round, 1)); --mdc-icon-size:24px; color:var(--halcyon-text, var(--primary-text-color));
    background:var(--halcyon-surface-2, var(--secondary-background-color)); box-shadow:0 0 0 1.5px var(--halcyon-line, var(--divider-color, rgba(127,127,127,.35))); transition:transform .15s; }
  .nd.up .sq { box-shadow:0 0 0 1.5px var(--halcyon-green, var(--success-color, #43a047)); }
  .nd.hub .sq { background:var(--halcyon-accent, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); box-shadow:0 0 0 3px var(--halcyon-surface, var(--card-background-color, #fff)), 0 0 0 4.5px color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 70%, transparent); }
  .nd.down .sq { box-shadow:0 0 0 2px var(--halcyon-red, var(--error-color, #db4437)); } .nd.hub.down .sq { box-shadow:0 0 0 3px var(--halcyon-surface, var(--card-background-color, #fff)), 0 0 0 5px var(--halcyon-red, var(--error-color, #db4437)); }
  .nd.off { opacity:.5; } .nd.off .sq { box-shadow:none; }
  .lb { display:flex; flex-direction:column; max-width:100%; padding:0 2px; border-radius:6px; background:color-mix(in srgb, var(--halcyon-surface, var(--card-background-color, #fff)) 82%, transparent); }
  .lb b { font-size:13px; line-height:1.25; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); overflow-wrap:anywhere; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
  .lb small { font-size:11.5px; line-height:1.3; color:var(--halcyon-muted, var(--secondary-text-color)); overflow-wrap:anywhere; font-variant-numeric:tabular-nums; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
  .nd.down small { color:var(--halcyon-red, var(--error-color, #db4437)); }
  @media (hover:hover) { .nd[data-act]:hover .sq { transform:scale(1.06); } }
  @media (prefers-reduced-motion:reduce) { .mv > svg path.fl { animation:none; stroke-dasharray:none; stroke-width:1.5; opacity:.55; } .sq { transition:none; } }
  /* a narrow card: each level under the one before, joined by a line down the left */
  @container dg (max-width:560px) {
    .tree, .kids { flex-direction:column; align-items:stretch; } .br { align-items:stretch; flex:none; } .box { width:100%; min-width:0; }
    .kids { margin-top:var(--gx); padding-left:16px; margin-left:18px; width:auto; gap:var(--gx); }
    .kids > .br { position:relative; }
    .kids > .br::before { content:""; position:absolute; left:-16px; top:calc(-1 * var(--gx)); height:calc(var(--gx) + 32px); width:12px; border:0 solid var(--lc); border-width:0 0 2px 2px; border-bottom-left-radius:10px; }
    .kids > .br:not(:last-child)::after { content:""; position:absolute; left:-16px; top:0; bottom:calc(-1 * var(--gx)); border-left:2px solid var(--lc); }
    .kids > .br:has(> .box.down)::before { border-color:var(--halcyon-red, var(--error-color, #db4437)); border-style:dashed; }
    .in, .in.cols { grid-template-columns:minmax(0, 1fr); }
    svg.ln { display:none; }
  }
`;
export default DiagramCard;
