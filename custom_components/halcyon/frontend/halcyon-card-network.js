// The Network card.
// halcyon-cards.js reads this file when the first one is made (cardFile there), so a page without one never does. What is asked of
// a card before that is in that file: the settings it starts with, what they need, and its size. What this file uses of it is on
// window.__halcyonShared.
const { esc, num, fmt, hm, ids, item, say, HalcyonCard, popup } = window.__halcyonShared;

// ---------- Network: download and upload now with a line of the last hours, ping, speed test and data used.
// detail: true makes it a whole page (a panel view): a range switch, peak and average, the speed test with a Run button,
// data used, devices online and any extra rows such as Pi-hole.
const RATE = { "bit/s": 1, "kbit/s": 1e3, "Mbit/s": 1e6, "Gbit/s": 1e9, "B/s": 8, "kB/s": 8e3, "MB/s": 8e6, "GB/s": 8e9,
  "KiB/s": 8192, "MiB/s": 8388608, "GiB/s": 8589934592 };
const SIZE = { B: 1, kB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1048576, GiB: 1073741824, TiB: 1099511627776 };
// a speed in bits per second, or in bytes with unit: bytes
const speed = (bps, bytes) => {
  if (!Number.isFinite(bps)) return ["–", ""];
  const v = bytes ? bps / 8 : bps, u = bytes ? ["B/s", "kB/s", "MB/s", "GB/s"] : ["bit/s", "kbit/s", "Mbit/s", "Gbit/s"];
  let i = 0, n = Math.abs(v);
  while (n >= 1000 && i < 3) { n /= 1000; i++; }
  return [fmt(Math.sign(v) * n, n < 10 && i ? 1 : 0), u[i]];
};
const size = (b) => { let i = 0, n = b; const u = ["B", "kB", "MB", "GB", "TB"]; while (n >= 1000 && i < 4) { n /= 1000; i++; } return [fmt(n, n < 10 && i ? 1 : 0), u[i]]; };
const ago = (t) => { const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 1 ? say("ago.now") : m < 60 ? say("ago.min", { n: m }) : m < 1440 ? say("ago.h", { n: Math.round(m / 60) }) : say("network.d_ago", { n: Math.round(m / 1440) }); };

class NetworkCard extends HalcyonCard {
  static options = ["hours", "lead", "style", "test_every", "traffic_title", "traffic_note", "entities_title", "entities_path"]; // options it reads that its editor doesn't show
  static getConfigForm() {
    const rate = { entity: { domain: "sensor", device_class: "data_rate" } };
    return { schema: [
      { type: "grid", name: "", schema: [{ name: "download", required: true, selector: rate }, { name: "upload", selector: rate }] },
      { name: "name", selector: { text: {} } },
      { type: "grid", name: "", schema: [{ name: "online", selector: { entity: { domain: "binary_sensor" } } }, { name: "latency", selector: { entity: { domain: "sensor" } } }] },
      { type: "grid", name: "", schema: [{ name: "detail", selector: { boolean: {} } }, { name: "bytes", selector: { boolean: {} } }] },
      { type: "expandable", name: "", title: "Speed test", icon: "mdi:speedometer", schema: [{ type: "grid", name: "", schema: [
        { name: "speedtest_download", selector: rate }, { name: "speedtest_upload", selector: rate }, { name: "speedtest_ping", selector: { entity: { domain: "sensor" } } }] }] },
      { type: "expandable", name: "", title: "More rows", icon: "mdi:format-list-bulleted", schema: [
        { name: "data", selector: { entity: { multiple: true, domain: "sensor" } } },
        { name: "devices", selector: { entity: { multiple: true, domain: ["device_tracker", "sensor"] } } },
        { name: "entities", selector: { entity: { multiple: true } } },
      ] },
      { name: "navigation_path", selector: { text: {} } },
    ], computeLabel: (s) => ({ download: "Download now", upload: "Upload now", name: "Name", online: "Internet connection",
      latency: "Ping", speedtest_download: "Download", speedtest_upload: "Upload", speedtest_ping: "Ping",
      data: "Data used", devices: "Devices online", entities: "Other rows",
      detail: "Whole page", bytes: "Show bytes", navigation_path: "Page to open" })[s.name],
    computeHelper: (s) => ({ online: "Optional.", latency: "Optional, in ms.", detail: "Put it in a panel view.", bytes: "MB/s instead of Mbit/s.",
      devices: "Empty: every device the router tracks.", entities: "Such as Pi-hole.", navigation_path: "Opens when tapped, such as your network page." })[s.name] };
  }
  _hours() { return this._range || num(this._c.hours, this._c.detail ? 24 : 6); }
  _trackers() {
    const list = ids(this._c.devices);
    if (list.length) return list;
    return this._pick(["device_tracker"], (s) => s.attributes.source_type === "router");
  }
  _deps() {
    const c = this._c;
    return [c.download, c.upload, c.online, c.latency, c.speedtest_download, c.speedtest_upload, c.speedtest_ping, ...ids(c.data), ...(c.data || []).map((x) => x?.upload).filter(Boolean), ...ids(c.entities), ...this._trackers()].filter(Boolean);
  }
  _extra() { return `${this._hours()}|${this._pts ? this._pts.n : "-"}`; }
  set hass(h) { super.hass = h; const t = Date.now(); if (!this._at || t - this._at > 5 * 60 * 1000) { this._at = t; this._load(); } }
  _bps(id, v) { const s = this._s(id); return num(v ?? s?.state) * (RATE[s?.attributes.unit_of_measurement] ?? 1e6); }
  async _load() {
    const c = this._c, list = [c.download, c.upload].filter(Boolean); if (!list.length || !this._h) return;
    const hours = this._hours(), start = new Date(Date.now() - hours * 3600e3).toISOString(), out = {};
    try {
      // five-minute statistics for a day or less (Home Assistant keeps those for ten days), hourly ones for longer
      for (const period of hours > 48 ? ["hour"] : ["5minute", "hour"]) {
        const r = await this._h.callWS({ type: "recorder/statistics_during_period", start_time: start, statistic_ids: list, period, types: ["mean", "max"] });
        for (const id of list) out[id] = (r[id] || []).map((x) => ({ t: x.start, v: this._bps(id, x.mean), m: this._bps(id, x.max ?? x.mean) })).filter((p) => Number.isFinite(p.v));
        if (list.every((id) => out[id].length >= 3)) break;
      }
      if (list.some((id) => out[id].length < 3)) {
        const hr = await this._h.callWS({ type: "history/history_during_period", start_time: start, entity_ids: list, minimal_response: true, no_attributes: true });
        for (const id of list) out[id] = (hr[id] || []).map((x) => ({ t: (x.lu ?? 0) * 1000, v: this._bps(id, x.s) })).filter((p) => Number.isFinite(p.v)).map((p) => ({ ...p, m: p.v }));
      }
    } catch { /* no history: the card still shows the speeds now */ }
    this._pts = { ...out, n: Date.now() };
    this._paint();
  }
  _act(act, el) {
    if (act === "range") { this._range = num(el.dataset.r, 24); this._pts = null; this._paint(); this._load(); }
    if (act === "period") this._period((this._c.data || []).map(item).filter((x) => x.entity)[num(el.dataset.i, 0)]);
  }
  // a period of data (today, this week): its total in the title, then what came in and what went out, each with its history
  _period(x) {
    if (!x) return;
    if (this._c.more_info === "home-assistant") return super._more(x.entity);
    const b = (id) => { const s = this._s(id), u = s?.attributes.unit_of_measurement; return SIZE[u] ? num(s.state) * SIZE[u] : NaN; };
    const name = x.name || this._name(x.entity), d = b(x.entity), u = x.upload ? b(x.upload) : NaN;
    const t = (Number.isFinite(d) ? d : 0) + (Number.isFinite(u) ? u : 0);
    // as the tiles write them: two decimals under 10, one under 100
    const dec = (v) => { let y = Math.abs(v); while (y >= 1000) y /= 1000; return y < 10 ? 2 : y < 100 ? 1 : 0; };
    const gb = (v) => { const k = ["B", "kB", "MB", "GB", "TB", "PB"]; let i = 0, y = Math.abs(v); while (y >= 1000 && i < k.length - 1) { y /= 1000; i++; } return `${fmt(y, dec(v))} ${k[i]}`; };
    const key = `${x.entity} ${x.upload || ""} ${name}`.toLowerCase(), hours = /month/.test(key) ? 24 * 31 : /week/.test(key) ? 168 : 24;
    const one = (id, v) => { const u = this._s(id)?.attributes.unit_of_measurement; return SIZE[u] ? { format: "bytes", scale: SIZE[u], unit: "", precision: Number.isFinite(v) ? dec(v) : 1 } : {}; };
    popup(x.entity, { card: "sensor", title: name, title_icon: "mdi:swap-vertical", subtitle: Number.isFinite(d) || Number.isFinite(u) ? say("network.in_all", { n: gb(t) }) : "", name: say("network.received"), icon: "mdi:arrow-down", hours, ...one(x.entity, d),
      also: x.upload ? [{ entity: x.upload, name: say("network.sent"), icon: "mdi:arrow-up", ...one(x.upload, u) }] : [], footer: false });
  }
  // download and upload as two lines on one scale
  _chart(tall) {
    const c = this._c, d = [...(this._pts?.[c.download] || [])], u = c.upload ? [...(this._pts?.[c.upload] || [])] : [];
    const nowD = this._bps(c.download), nowU = c.upload ? this._bps(c.upload) : NaN;
    if (Number.isFinite(nowD)) d.push({ v: nowD, m: nowD }); if (Number.isFinite(nowU)) u.push({ v: nowU, m: nowU });
    if (d.length < 2) return { svg: "", top: 0, d, u };
    const top = Math.max(1, ...d.map((p) => p.v), ...u.map((p) => p.v)) * 1.12, H = 40;
    const line = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${((i / (pts.length - 1)) * 100).toFixed(2)} ${(H - (p.v / top) * (H - 2)).toFixed(2)}`).join(" ");
    const ld = line(d), lu = u.length > 1 ? line(u) : "";
    const grid = tall ? [0.25, 0.5, 0.75].map((f) => `<path class="g" d="M0 ${(H - f * (H - 2)).toFixed(2)} L100 ${(H - f * (H - 2)).toFixed(2)}" vector-effect="non-scaling-stroke"/>`).join("") : "";
    return { top, d, u, svg: `<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">${grid}<path class="a" d="${ld} L100 ${H} L0 ${H} Z"/>
      ${lu ? `<path class="lu" d="${lu}" vector-effect="non-scaling-stroke"/>` : ""}<path class="l" d="${ld}" vector-effect="non-scaling-stroke"/></svg>` };
  }
  _speed(bps) { const [v, u] = speed(bps, this._c.bytes); return `${v}<small>${u}</small>`; }
  _val(id) {
    const s = this._s(id); if (!s) return "–";
    const u = s.attributes.unit_of_measurement, v = num(s.state);
    if (u in RATE) return this._speed(v * RATE[u]);
    if (u in SIZE) { const [a, b] = size(v * SIZE[u]); return `${a}<small>${b}</small>`; }
    return Number.isFinite(v) ? `${fmt(v, Math.abs(v) < 10 && v % 1 ? 1 : 0)}<small>${esc(u || "")}</small>` : esc(this._state(s));
  }
  _status() {
    const c = this._c, on = c.online ? this._s(c.online) : null, tr = this._trackers();
    const dev = ids(this._c.devices).length === 1 && tr[0]?.startsWith("sensor.") ? num(this._s(tr[0])?.state) : tr.filter((id) => this._s(id)?.state === "home").length;
    const off = on && on.state === "off";
    return { off, text: [on ? (off ? say("offline") : say("network.online")) : "", tr.length ? say("network.devices", { n: dev }) : ""].filter(Boolean).join(" · ") };
  }
  _html() {
    const c = this._c;
    if (!this._s(c.download)) return this._missing(c.download);
    this.toggleAttribute("cards", !!c.detail && c.style === "cards");
    return c.detail ? (c.style === "cards" ? this._cards() : this._page()) : c.style === "totals" ? this._totals() : this._small();
  }
  // style: totals: the speed now in a chip, then what was used in each period of data ({ entity, upload, name }), split into received and sent
  _totals() {
    const c = this._c, b = (id) => { const x = this._s(id), u = x?.attributes.unit_of_measurement || "B", v = num(x?.state); return x && Number.isFinite(v) && SIZE[u] ? v * SIZE[u] : NaN; };
    const mb = (bps) => { const m = bps / 1e6; return Number.isFinite(m) ? fmt(m, m < 1 ? 2 : m < 10 ? 1 : 0) : "–"; };
    const sz = (x) => { if (!Number.isFinite(x)) return ["–", ""]; const [u, f] = x >= 1e12 ? ["TB", 1e12] : x >= 1e9 ? ["GB", 1e9] : x >= 1e6 ? ["MB", 1e6] : ["kB", 1e3]; const y = x / f; return [fmt(y, y < 10 ? 2 : y < 100 ? 1 : 0), u]; };
    const rows = (c.data || []).map(item).filter((x) => x.entity).map((x, i) => { const d = b(x.entity), u = b(x.upload), has = Number.isFinite(d) || Number.isFinite(u), t = (Number.isFinite(d) ? d : 0) + (Number.isFinite(u) ? u : 0), [n, un] = has ? sz(t) : ["–", ""];
      return `<button class="tt" data-act="period" data-i="${i}"><span>${esc(x.name || this._name(x.entity))}</span><div class="v"><b class="disp">${n}</b><em>${un}</em></div>
        <div class="split ${!has || t <= 0 ? "none" : ""}"><i style="flex:${Number.isFinite(d) ? d : 0} 1 0"></i>${x.upload ? `<i style="flex:${Number.isFinite(u) ? u : 0} 1 0"></i>` : ""}</div>
        <div class="tdl"><span class="d"><ha-icon icon="mdi:arrow-down"></ha-icon>${sz(d).join(" ")}</span>${x.upload ? `<span class="u"><ha-icon icon="mdi:arrow-up"></ha-icon>${sz(u).join(" ")}</span>` : ""}</div></button>`; }).join("");
    const sd = this._bps(c.download), su = c.upload ? this._bps(c.upload) : NaN;
    return `<div class="wrap totals"><div class="th"><b class="disp">${esc(c.name || say("network.network"))}</b>
        <span class="nowc"><i></i><span><ha-icon icon="mdi:arrow-down"></ha-icon><b>${mb(sd)}</b></span>${c.upload ? `<span><ha-icon icon="mdi:arrow-up"></ha-icon><b>${mb(su)}</b></span>` : ""}<span>Mbit/s</span></span></div>
      <div class="tg">${rows}</div>
      ${c.navigation_path ? `<button class="lkr" data-act="nav" data-path="${esc(c.navigation_path)}"><span class="ic"><ha-icon icon="mdi:speedometer"></ha-icon></span><span class="tx"><b>${say("network.network_details")}</b><small class="muted">${say("network.details_text")}</small></span><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></button>` : ""}</div>`;
  }
  _small() {
    const c = this._c, st = this._status(), ch = this._chart(false);
    const chips = [
      c.latency && this._s(c.latency) ? ["mdi:pulse", say("network.ping"), this._val(c.latency), c.latency] : null,
      c.speedtest_download && this._s(c.speedtest_download) ? ["mdi:speedometer", say("network.speed_test"), this._val(c.speedtest_download), c.speedtest_download] : null,
      ...(c.data || []).map(item).filter((x) => x.entity).slice(0, 1).map((x) => ["mdi:swap-vertical", this._name(x.entity, x.name), this._val(x.entity), x.entity]),
    ].filter(Boolean).slice(0, 2);
    const tap = c.navigation_path ? `data-act="nav" data-path="${esc(c.navigation_path)}"` : `data-act="more" data-e="${esc(c.download)}"`;
    return `<div class="wrap small">
      <button class="head" ${tap}><span class="bubble ${st.off ? "bad" : "on"}"><ha-icon icon="${st.off ? "mdi:wifi-off" : "mdi:router-wireless"}"></ha-icon></span>
        <span class="tx"><b class="disp">${esc(c.name || say("network.network"))}</b><small class="muted">${esc(st.text || say("now"))}</small></span>
        ${c.navigation_path ? `<ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>` : ""}</button>
      <div class="now">
        <button class="rate" data-act="more" data-e="${esc(c.download)}"><span class="k"><i class="dl"></i>${say("network.download")}</span><b class="disp">${this._speed(this._bps(c.download))}</b></button>
        ${c.upload ? `<button class="rate" data-act="more" data-e="${esc(c.upload)}"><span class="k"><i class="ul"></i>${say("network.upload")}</span><b class="disp">${this._speed(this._bps(c.upload))}</b></button>` : ""}
      </div>
      <div class="chart">${ch.svg}</div>
      ${chips.length ? `<div class="chips">${chips.map(([icon, label, v, id]) => `<button class="chip" data-act="more" data-e="${esc(id)}"><ha-icon icon="${icon}"></ha-icon><span class="muted">${esc(label)}</span><b>${v}</b></button>`).join("")}</div>` : ""}
    </div>`;
  }
  // detail with style: cards: the page as separate cards: the internet line (the speed test as one big number), the traffic
  // of the download / upload sensors with a line, data used (data, with upload in each period) and the entities as tiles
  _cards() {
    const c = this._c, ch = this._chart(true), hours = this._hours(), lang = this._h.locale?.language || navigator.language;
    const mb = (id) => { const s = this._s(id), v = (num(s?.state) * (RATE[s?.attributes.unit_of_measurement] ?? 1e6)) / 1e6; return Number.isFinite(v) ? fmt(v, v < 10 ? 1 : 0) : "–"; };
    const on = this._s(c.online), lat = this._s(c.latency), lv = num(lat?.state);
    const status = on ? `<span class="n-pill"><i class="n-dot ${on.state === "on" ? "" : "off"}"></i>${on.state === "on" ? say("network.internet_online") : say("network.internet_offline")}${Number.isFinite(lv) ? ` · <b>${fmt(lv, 0)} ms</b>` : ""}</span>` : "";
    const sd = this._s(c.speedtest_download), last = sd?.last_updated;
    let line = "";
    if (sd) { const up = this._s(c.speedtest_upload), pg = this._s(c.speedtest_ping), pv = num(pg?.state), gb = num(sd.state, 0) + num(up?.state, 0);
      const chips = [up ? `<button class="n-fs" data-act="more" data-e="${esc(c.speedtest_upload)}"><span>${say("network.upload")}</span><b>${mb(c.speedtest_upload)}</b><em>Mbps</em></button>` : "",
        pg ? `<button class="n-fs" data-act="more" data-e="${esc(c.speedtest_ping)}"><span>${say("network.latency")}</span><b>${Number.isFinite(pv) ? fmt(pv, 0) : "–"}</b><em>ms</em></button>` : ""].join("");
      line = `<div class="n-card"><div class="n-head"><h2 class="disp">${say("network.internet_line")}</h2>${status}
          <button class="n-run" data-act="call" data-svc="homeassistant.update_entity" data-e="${esc(c.speedtest_download)}"><ha-icon icon="mdi:speedometer"></ha-icon><span>${say("network.run_speed_test")}</span></button></div>
        <button class="n-fast" data-act="more" data-e="${esc(c.speedtest_download)}"><span class="n-fl">${say("network.your_speed_is")}</span><span class="n-fv"><b>${mb(c.speedtest_download)}</b><em>Mbps</em></span></button>
        ${chips ? `<div class="n-fsm">${chips}</div>` : ""}
        <p class="n-note">${say("network.measured", { server: esc(sd.attributes.server || say("network.a_server")), when: last ? esc(ago(last)) : say("network.not_run_yet") })} ${c.test_every ? (gb ? say("network.runs_gb", { every: esc(c.test_every), gb: fmt(gb / 1000, 1) }) : say("network.runs", { every: esc(c.test_every) })) : ""}</p></div>`; }
    const stat = (pts) => { const v = pts.slice(0, -1); return v.length ? { peak: Math.max(...v.map((p) => p.m)), avg: v.reduce((a, p) => a + p.v, 0) / v.length } : null; };
    const sp = (b) => speed(b, c.bytes).join(" ");
    const big = (id, cls, label, st) => { const [a, b] = speed(this._bps(id), c.bytes); return `<button class="n-t" data-act="more" data-e="${esc(id)}"><span><i class="${cls}"></i>${label}</span>
      <div class="n-v"><b>${a}</b><em>${b}</em></div>${st ? `<div class="n-pa"><span>${say("network.peak", { v: sp(st.peak) })}</span><span>${say("network.average", { v: sp(st.avg) })}</span></div>` : ""}</button>`; };
    const t0 = new Date(Date.now() - hours * 3600e3), tm = new Date(Date.now() - hours * 1800e3);
    const when = (t) => hours > 48 ? t.toLocaleDateString(lang, { weekday: "short" }) : t.toLocaleTimeString(lang, { hour: "numeric", minute: "2-digit" });
    const ranges = [[1, say("range.1h")], [24, say("range.24h")], [168, say("range.7d")]].map(([r, l]) => `<button class="${r === hours ? "sel" : ""}" data-act="range" data-r="${r}">${l}</button>`).join("");
    const traffic = `<div class="n-card"><div class="n-head"><h2 class="disp">${esc(c.traffic_title || say("network.traffic"))}</h2>${sd ? "" : status}<div class="seg" role="group" aria-label="${say("network.range")}">${ranges}</div></div>
      <div class="n-grid">${big(c.download, "dl", say("network.receiving"), stat(ch.d))}${c.upload ? big(c.upload, "ul", say("network.sending"), stat(ch.u)) : ""}</div>
      <div class="plot n-plot">${ch.svg ? `<span class="max muted">${sp(ch.top / 1.12)}</span>${ch.svg}<div class="ticks muted"><span>${esc(when(t0))}</span><span>${esc(when(tm))}</span><span>${say("now")}</span></div>`
        : this._pts ? `<div class="muted nohist">${say("network.no_history")}</div>` : ""}</div>
      ${c.traffic_note ? `<p class="n-note">${esc(c.traffic_note)}</p>` : ""}</div>`;
    const used = ids(c.data).length ? `<div class="n-card">${this._totals().replace('<b class="disp">' + esc(c.name || say("network.network")) + "</b>", '<b class="disp">${say("network.data_used")}</b>')}</div>` : "";
    const ex = (c.entities || []).map(item).filter((x) => this._s(x.entity));
    const more = ex.length ? `<div class="n-card"><div class="n-head"><h2 class="disp">${esc(c.entities_title || say("more"))}</h2>${c.entities_path ? `<button class="n-pill" data-act="nav" data-path="${esc(c.entities_path)}">${say("open")}<ha-icon icon="mdi:chevron-right"></ha-icon></button>` : ""}</div>
      <div class="n-grid">${ex.map((x) => { const s = this._s(x.entity), v = num(s.state), u = s.attributes.unit_of_measurement || "";
        return `<button class="n-t" data-act="more" data-e="${esc(x.entity)}"><span>${esc(this._name(x.entity, x.name))}</span><div class="n-v"><b>${Number.isFinite(v) ? fmt(v, Math.abs(v) < 10 && v % 1 ? 1 : 0) : esc(this._state(s))}</b><em>${esc(u)}</em></div></button>`; }).join("")}</div></div>` : "";
    return `<div class="n-page">${line}${traffic}${used}${more}</div>`;
  }
  _page() {
    const c = this._c, st = this._status(), ch = this._chart(true), hours = this._hours(), lang = this._h.locale?.language || navigator.language;
    const stat = (pts) => { const v = pts.slice(0, -1).map((p) => p.v); return v.length ? { peak: Math.max(...pts.slice(0, -1).map((p) => p.m)), avg: v.reduce((a, b) => a + b, 0) / v.length } : null; };
    const sd = stat(ch.d), su = stat(ch.u);
    const big = (id, cls, label, s) => `<button class="big" data-act="more" data-e="${esc(id)}"><span class="k"><i class="${cls}"></i>${label}</span>
      <b class="disp">${this._speed(this._bps(id))}</b>${s ? `<small class="muted pa"><span>${say("network.peak", { v: this._speed(s.peak) })}</span><span>${say("network.average", { v: this._speed(s.avg) })}</span></small>` : ""}</button>`;
    const t0 = new Date(Date.now() - hours * 3600e3), tm = new Date(Date.now() - hours * 1800e3);
    const when = (t) => hours > 48 ? t.toLocaleDateString(lang, { weekday: "short" }) : t.toLocaleTimeString(lang, { ...hm(this._h), hour: "numeric" });
    const ranges = [[1, say("range.1h")], [24, say("range.24h")], [168, say("range.7d")]].map(([r, l]) => `<button class="${r === hours ? "sel" : ""}" data-act="range" data-r="${r}">${l}</button>`).join("");
    const tests = [[c.speedtest_download, say("network.download"), "mdi:download"], [c.speedtest_upload, say("network.upload"), "mdi:upload"], [c.speedtest_ping, say("network.ping"), "mdi:pulse"]].filter(([id]) => id && this._s(id));
    const last = tests.length ? this._s(tests[0][0]).last_updated : null;
    const tile = (id, label, icon) => `<button class="tile" data-act="more" data-e="${esc(id)}"><span class="bubble"><ha-icon icon="${icon}"></ha-icon></span>
      <span class="muted">${esc(label)}</span><b class="disp">${this._val(id)}</b></button>`;
    const tr = this._trackers().filter((id) => id.startsWith("device_tracker."));
    const online = tr.filter((id) => this._s(id)?.state === "home").sort((a, b) => this._name(a).localeCompare(this._name(b)));
    const extra = ids(c.entities).filter((id) => this._s(id));
    const lead = tests.length ? `<section><div class="sh"><b>${say("network.speed_test")}</b><span class="muted">${last ? esc(ago(last)) : ""}</span>
          <button class="run" data-act="call" data-svc="homeassistant.update_entity" data-e="${esc(tests[0][0])}"><ha-icon icon="mdi:play"></ha-icon>${say("network.run_test")}</button></div>
        <div class="tiles">${tests.map(([id, l, i]) => tile(id, l, i)).join("")}</div></section>` : "";
    return `<div class="wrap page">
      <div class="top">
        <div class="head"><span class="bubble ${st.off ? "bad" : "on"}"><ha-icon icon="${st.off ? "mdi:wifi-off" : "mdi:router-wireless"}"></ha-icon></span>
          <span class="tx"><b class="disp">${esc(c.name || say("network.network"))}</b><small class="muted">${esc(st.text || say("network.live_speed"))}</small></span></div>
        <div class="seg" role="group" aria-label="${say("network.range")}">${ranges}</div>
      </div>
      ${c.lead === "speedtest" ? lead : ""}
      <div class="bigs">${big(c.download, "dl", say("network.download"), sd)}${c.upload ? big(c.upload, "ul", say("network.upload"), su) : ""}
        ${c.latency && this._s(c.latency) ? `<button class="big" data-act="more" data-e="${esc(c.latency)}"><span class="k"><ha-icon icon="mdi:pulse"></ha-icon>${say("network.ping")}</span><b class="disp">${this._val(c.latency)}</b></button>` : ""}</div>
      <div class="plot">${ch.svg ? `<span class="max muted">${this._speed(ch.top / 1.12)}</span>${ch.svg}
        <div class="ticks muted"><span>${esc(when(t0))}</span><span>${esc(when(tm))}</span><span>${say("now")}</span></div>` : this._pts ? `<div class="muted nohist">${say("network.no_history")}</div>` : ""}</div>
      ${c.lead === "speedtest" ? "" : lead}
      ${ids(c.data).length ? `<section><div class="sh"><b>${say("network.data_used")}</b></div><div class="tiles">${(c.data || []).map(item).filter((x) => this._s(x.entity)).map((x) => tile(x.entity, this._name(x.entity, x.name), x.icon || "mdi:swap-vertical")).join("")}</div></section>` : ""}
      ${extra.length ? `<section><div class="sh"><b>${say("more")}</b></div><div class="tiles">${extra.map((id) => `<button class="tile" data-act="more" data-e="${esc(id)}"><span class="bubble">${this._icon(id)}</span>
        <span class="muted">${esc(this._name(id))}</span><b class="disp">${this._val(id)}</b></button>`).join("")}</div></section>` : ""}
      ${tr.length ? `<section><div class="sh"><b>${say("network.devices_online")}</b><span class="muted">${say("network.n_of", { n: online.length, all: tr.length })}</span></div>
        <div class="devs">${online.map((id) => { const a = this._s(id).attributes; return `<button class="dev" data-act="more" data-e="${esc(id)}"><ha-icon icon="${esc(a.icon || "mdi:lan-connect")}"></ha-icon>
          <span><b>${esc(this._name(id))}</b><small class="muted">${esc(a.ip || a.host_name || "")}</small></span></button>`; }).join("") || `<span class="muted">${say("network.nothing_online")}</span>`}</div></section>` : ""}
    </div>`;
  }
}
NetworkCard.css = `
  /* detail, style: cards */
  :host([cards]) ha-card { background:none; border:0; box-shadow:none; backdrop-filter:none; -webkit-backdrop-filter:none; overflow:visible; }
  .n-page { display:grid; gap:calc(16px * var(--halcyon-gap, 1)); container-type:inline-size; }
  .n-card { background:var(--ha-card-background, var(--card-background-color)); border:var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color)); box-shadow:var(--ha-card-box-shadow, none);
    backdrop-filter:var(--ha-card-backdrop-filter, none); -webkit-backdrop-filter:var(--ha-card-backdrop-filter, none);
    border-radius:var(--ha-card-border-radius, calc(28px * var(--halcyon-round, 1))); padding:calc(24px * var(--halcyon-pad, 1)); min-width:0; display:grid; gap:16px; }
  .n-card > .wrap.totals { padding:0; }
  .n-head { display:flex; align-items:center; gap:12px; flex-wrap:wrap; } .n-head h2 { margin:0; font-size:19px; font-weight:calc(620 + var(--halcyon-weight-shift, 0)); letter-spacing:-.01em; flex:1; min-width:0; }
  .n-pill { display:inline-flex; align-items:center; gap:8px; height:30px; padding:0 12px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12));
    font-size:13px; white-space:nowrap; color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:18px; } .n-pill b { color:var(--halcyon-text, var(--primary-text-color)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
  .n-dot { width:8px; height:8px; border-radius:50%; background:color-mix(in srgb, var(--halcyon-green, #7ee2a8) 55%, var(--halcyon-teal, #5ec4b6)); } .n-dot.off { background:#ff7a6b; }
  .n-run { display:inline-flex; align-items:center; gap:6px; height:36px; padding:0 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color));
    color:var(--halcyon-on-ink, #0d1016); font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:18px; }
  .n-fast { display:grid; justify-items:center; gap:4px; padding:12px 0 4px; width:100%; text-align:center; } .n-fl { font-size:15px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .n-fv { display:flex; align-items:flex-start; gap:10px; } .n-fv b { font-size:clamp(72px, 16cqi, 132px); line-height:1; font-family:var(--halcyon-number-font, inherit); font-weight:var(--halcyon-number-weight, 300); letter-spacing:-.04em; font-variant-numeric:tabular-nums; }
  .n-fv em { font-style:normal; font-size:clamp(18px, 3.5cqi, 26px); margin-top:.5em; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .n-fsm { display:flex; justify-content:center; gap:calc(12px * var(--halcyon-gap, 1)); flex-wrap:wrap; }
  .n-fs { display:flex; align-items:baseline; gap:6px; padding:10px 18px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
  .n-fs span { font-size:13px; margin-right:4px; color:var(--halcyon-muted, var(--secondary-text-color)); } .n-fs b { font-size:20px; font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 600) + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; }
  .n-fs em { font-style:normal; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .n-note { margin:0; font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .n-grid { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:calc(12px * var(--halcyon-gap, 1)); }
  .n-t { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); border-radius:calc(20px * var(--halcyon-round, 1)); padding:calc(16px * var(--halcyon-pad, 1)); min-width:0; display:grid; gap:8px; align-content:start; }
  .n-t > span { display:flex; align-items:center; gap:7px; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); } .n-t > span i { width:9px; height:9px; border-radius:50%; }
  .n-v { display:flex; align-items:baseline; gap:6px; min-width:0; } .n-v b { font-size:clamp(24px, 5.4cqi, 30px); font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 700) + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; font-variant-numeric:tabular-nums; white-space:nowrap; }
  .n-v em { font-style:normal; font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .n-pa { display:flex; flex-wrap:wrap; gap:2px 12px; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); font-variant-numeric:tabular-nums; }
  .n-t i.dl { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); } .n-t i.ul { background:var(--halcyon-teal, #5ec4b6); }
  .n-plot { height:clamp(160px, 26vh, 260px); margin:6px 0 20px; }
  @container (max-width: 560px) { .n-card { padding:calc(18px * var(--halcyon-pad, 1)); } .n-grid { grid-template-columns:1fr 1fr; gap:8px; } .n-grid > .n-t:nth-child(3):last-child { grid-column:1 / -1; }
    .n-head:has(.n-run) h2 { flex-basis:100%; } .n-head .n-run { margin-left:auto; } }
  .totals { gap:12px; container-type:inline-size; }
  /* wide: the label on top and a bigger number, three across */
  @container (min-width: 461px) { .totals .tg { grid-template-columns:repeat(3, minmax(0, 1fr)); gap:12px; } .totals .tt { grid-template-columns:1fr; gap:14px; padding:calc(16px * var(--halcyon-pad, 1)); }
    .totals .tt > span { justify-self:start; } .totals .tt .v { order:0; margin-top:4px; } .totals .tt .v b { font-size:34px; font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 600) + var(--halcyon-weight-shift, 0)); } .totals .tt .v em { font-size:15px; } } .th { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; } .th > b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
  .nowc { display:inline-flex; align-items:center; gap:8px; font-size:13px; height:28px; padding:0 11px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); white-space:nowrap;
    background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); font-variant-numeric:tabular-nums; --mdc-icon-size:16px; }
  .nowc > i { width:6px; height:6px; border-radius:50%; background:color-mix(in srgb, var(--halcyon-green, #7ee2a8) 55%, var(--halcyon-teal, #5ec4b6)); }
  .nowc b { color:var(--halcyon-text, var(--primary-text-color)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .nowc span { display:inline-flex; align-items:center; gap:2px; }
  .tg { display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:calc(8px * var(--halcyon-gap, 1)); }
  .tt { display:grid; grid-template-columns:1fr auto; align-items:baseline; gap:8px 12px; padding:calc(14px * var(--halcyon-pad, 1)); border-radius:calc(20px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); min-width:0; }
  .tt > span { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); justify-self:end; } .tt .v { order:-1; display:flex; align-items:baseline; gap:6px; min-width:0; }
  .tt .v b { font-size:24px; font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 700) + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; font-variant-numeric:tabular-nums; white-space:nowrap; } .tt .v em { font-style:normal; font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .split { grid-column:1 / -1; display:flex; height:8px; gap:3px; } .split i { min-width:3px; border-radius:999px; background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
  .split i + i { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 40%, var(--halcyon-surface-2, #1c212b)); }
  .split.none i { flex:1 !important; background:transparent; border:1.5px dashed color-mix(in srgb, currentColor 12%, transparent); } .split.none i + i { display:none; }
  .tdl { grid-column:1 / -1; display:flex; flex-wrap:wrap; gap:4px 12px; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); font-variant-numeric:tabular-nums; --mdc-icon-size:14px; }
  .tdl span { display:inline-flex; align-items:center; gap:2px; white-space:nowrap; } .tdl .d ha-icon { color:var(--halcyon-accent, var(--primary-color)); }
  /* the same quiet wash as the link rows of a device panel (All statistics), so it reads on any card colour */
  .lkr { display:flex; align-items:center; gap:12px; padding:12px; border-radius:calc(16px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 5%, transparent); text-align:left; }
  .lkr .ic { width:38px; height:38px; flex:none; display:grid; place-items:center; border-radius:calc(12px * var(--halcyon-round, 1)); background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); --mdc-icon-size:20px; }
  .lkr .tx { flex:1; display:flex; flex-direction:column; min-width:0; } .lkr .tx b { font-size:15px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .lkr .tx small { font-size:13px; } .lkr .chev { opacity:.5; }
  .wrap { height:100%; box-sizing:border-box; padding:calc(16px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:12px; }
  .head { display:flex; align-items:center; gap:12px; width:100%; min-width:0; }
  .head .bubble { width:44px; height:44px; --mdc-icon-size:22px; }
  .bubble.bad { background:color-mix(in srgb, var(--halcyon-warn, #e0aa45) 24%, transparent); color:var(--halcyon-warn-text, var(--halcyon-warn, #e0aa45)); }
  .tx { display:flex; flex-direction:column; min-width:0; flex:1; }
  .tx b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .tx small { font-size:13px; }
  .chev { --mdc-icon-size:20px; opacity:.5; }
  .k { display:flex; align-items:center; gap:7px; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:16px; }
  .k i { width:9px; height:9px; border-radius:50%; flex:none; }
  .dl { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
  .ul { background:var(--halcyon-net-up, var(--halcyon-chart-teal, #3fae9f)); }
  small { font-weight:calc(500 + var(--halcyon-weight-shift, 0)); }
  b small { font-size:.5em; margin-left:4px; opacity:.7; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); }
  .now { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  .rate { display:flex; flex-direction:column; gap:2px; min-width:0; }
  .rate b { font-size:clamp(22px, 8cqi, 30px); font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 650) + var(--halcyon-weight-shift, 0)); line-height:1.15; font-variant-numeric:tabular-nums; white-space:nowrap; }
  .chart { flex:1; min-height:40px; position:relative; }
  .chart svg, .plot svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .a { fill:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 16%, transparent); }
  .l, .lu { fill:none; stroke-width:2; stroke-linejoin:round; stroke-linecap:round; }
  .l { stroke:var(--halcyon-accent, var(--primary-color)); }
  .lu { stroke:var(--halcyon-net-up, var(--halcyon-chart-teal, #3fae9f)); }
  .g { stroke:color-mix(in srgb, currentColor 9%, transparent); stroke-width:1; stroke-dasharray:3 4; }
  .chips { display:flex; gap:8px; }
  .chip { flex:1; min-width:0; display:flex; align-items:center; gap:7px; padding:8px 12px; min-height:40px; box-sizing:border-box; border-radius:calc(14px * var(--halcyon-round, 1));
    background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:17px; font-size:13px; }
  .chip span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; flex:1; min-width:0; }
  .chip b { font-variant-numeric:tabular-nums; white-space:nowrap; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .chip b small { font-size:.8em; }
  ha-card:has(> .small) { container-type:size; }
  @container (max-width: 300px) { .chip span { display:none; } }
  /* a short card keeps the speeds and the line, and leaves the chips out */
  @container (max-height: 250px) { .small .chips { display:none; } }
  .page { gap:20px; padding:calc(22px * var(--halcyon-pad, 1)); }
  .top { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
  .top .head { flex:1 1 220px; width:auto; }
  .seg { display:flex; padding:4px; gap:2px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
  .seg button { padding:0 16px; height:36px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); text-align:center; color:var(--halcyon-muted, var(--secondary-text-color)); }
  .seg button.sel { background:var(--hx-g, none), var(--halcyon-nav-on, var(--halcyon-accent, var(--primary-color))); color:var(--halcyon-nav-on-ink, var(--halcyon-ink, #fff)); }
  .bigs { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 150px), 1fr)); gap:12px; }
  .big { display:flex; flex-direction:column; gap:4px; padding:16px 18px; border-radius:calc(20px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); min-width:0; }
  .big b { font-size:clamp(26px, 4vw, 44px); font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 650) + var(--halcyon-weight-shift, 0)); line-height:1.1; font-variant-numeric:tabular-nums; white-space:nowrap; }
  .pa { display:flex; flex-wrap:wrap; column-gap:12px; font-size:12.5px; } .pa span { white-space:nowrap; } .pa small { font-size:inherit; margin-left:2px; }
  .plot { position:relative; height:clamp(180px, 30vh, 300px); margin:4px 0 22px; }
  .plot .max { position:absolute; top:-4px; left:0; font-size:12px; z-index:1; }
  .plot .max small { font-size:inherit; margin-left:3px; }
  .ticks { position:absolute; left:0; right:0; bottom:-22px; display:flex; justify-content:space-between; font-size:12px; }
  .nohist { padding:40px 0; text-align:center; }
  section { display:flex; flex-direction:column; gap:10px; }
  .sh { display:flex; align-items:center; gap:10px; } .sh b { font-size:16px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .sh .muted { font-size:13px; flex:1; }
  .run { display:flex; align-items:center; gap:6px; height:40px; padding:0 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:18px;
    background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); color:var(--halcyon-ink, #fff); }
  .tiles { display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 210px), 1fr)); gap:10px; }
  .tile { display:grid; grid-template-columns:auto 1fr; grid-template-rows:auto auto; column-gap:12px; align-items:center; padding:14px; min-width:0;
    border-radius:calc(18px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
  .tile .bubble { grid-row:span 2; width:40px; height:40px; background:color-mix(in srgb, currentColor 8%, transparent); }
  .tile span.muted { font-size:13px; line-height:1.3; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
  .tile b { font-size:20px; font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 650) + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; white-space:nowrap; } .tile b small { font-size:.6em; }
  .devs { display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:8px; }
  .dev { display:flex; align-items:center; gap:12px; padding:10px 14px; min-height:48px; box-sizing:border-box; border-radius:calc(14px * var(--halcyon-round, 1));
    background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:20px; min-width:0; }
  .dev span { display:flex; flex-direction:column; min-width:0; } .dev b { font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .dev small { font-size:12px; font-variant-numeric:tabular-nums; }
`;
export default NetworkCard;
