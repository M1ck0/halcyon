// The Energy tips card, and the rules behind its tips.
// halcyon-cards.js reads this file when the first one is made (cardFile there), so a page without one never does. What is asked of
// a card before that is in that file: the settings it starts with, what they need, and its size. What this file uses of it is on
// window.__halcyonShared.
const { esc, num, fmt, hm, say, carbonScale, EnergyCard, plain } = window.__halcyonShared;

// ---------- Energy tips: fixed rules that read your home's own history and say how to use less, or pay less, with the numbers behind
// each tip. No AI: each rule is a few lines of arithmetic, and a rule says nothing when the data can't back it up.
// energyTips(D, F) gives the tips, best first. D is the history, every list [[time, value]] in milliseconds and the browser's own time:
//   now, hours: the home's kWh each hour (two weeks), days: its kWh each day (two months), devices: [{ id, name, days }],
//   tariff: { day, night, from, to, sunday } (prices, and the cheap rate's start and end in minutes after midnight; night NaN for one
//   price; sunday: Sundays may be cheap, today_cheap: today is one) or null, carbon: the grid's g/kWh each hour, outdoor: each day's mean temperature, unit: °C or °F,
//   hvac: kWh each day of the heating or cooling (empty: the home's), solar: { made, sold } kWh each day, export_price, cool_base, heat_base.
// F formats numbers for the texts: kwh, money, pct (0.25 is 25%), w, time (minutes after midnight), g, temp, x (a factor).
// A tip is { id, kind: save | warn | info | good, icon, title, text, act, rank }: title and act are [key, values] or null (a key under tips. in the
// table of words), text a list of them, one for each sentence. rank is about what it is worth in a year, to put the best first. Tested in tests/test_energy_tips.mjs.
const ENERGY_TIPS = (() => {
  const DAY = 864e5;
  const ok = Number.isFinite;
  const mid = (t) => new Date(t).setHours(0, 0, 0, 0);
  const addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); }; // a day with a clock change is 23 or 25 hours
  const minOf = (t) => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes(); };
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const mean = (a) => (a.length ? sum(a) / a.length : NaN);
  const median = (a) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const clean = (rows) => (rows || []).filter((r) => Array.isArray(r) && ok(r[0]) && ok(r[1]));
  const between = (rows, a, b) => clean(rows).filter(([t]) => t >= a && t < b);
  // a day rate and a cheaper night rate
  const two = (T) => !!T && ok(T.day) && ok(T.night) && T.night < T.day && ok(T.from) && ok(T.to) && T.from !== T.to;
  const inNight = (m, T) => (T.from > T.to ? m >= T.from || m < T.to : m >= T.from && m < T.to);
  // a whole hour at the cheap rate
  const cheapHour = (h, T) => inNight(h * 60, T) && inNight(h * 60 + 59, T);
  // null when it can't be known: a past Sunday, when Sundays can be cheap (only today's switch is known)
  const cheapAt = (t, T) => (T.sunday && new Date(t).getDay() === 0 ? null : inNight(minOf(t), T));
  const nightShare = (T) => { let n = 0; for (let m = 0; m < 1440; m += 5) n += inNight(m, T) ? 1 : 0; return n / 288; };
  // the price of a kWh used evenly through the day (always-on use), and of one used the way the home used them
  const flatPrice = (T) => (!T || !ok(T.day) ? NaN : two(T) ? T.day * (1 - nightShare(T)) + T.night * nightShare(T) : T.day);
  const paidPrice = (D) => {
    const T = D.tariff; if (!two(T)) return flatPrice(T);
    let all = 0, cost = 0;
    for (const [t, v] of between(D.hours, addDays(mid(D.now), -14), D.now)) { if (v <= 0) continue; all += v; cost += v * (cheapAt(t, T) ? T.night : T.day); }
    return all > 1 ? cost / all : flatPrice(T);
  };
  // the money a rank is worth: the price when there is one, else 1 a kWh, so tips still sort by kWh
  const worth = (D) => { const p = flatPrice(D.tariff); return ok(p) && p > 0 ? p : 1; };
  // full days of hours, with at least 22 of them (a clock change gives 23 or 25): Map(day → [[t, kWh]])
  const fullDays = (hours, a, b) => {
    const m = new Map();
    for (const r of between(hours, a, b)) { const k = mid(r[0]); if (!m.has(k)) m.set(k, []); m.get(k).push(r); }
    for (const [k, rows] of m) if (rows.length < 22) m.delete(k);
    return m;
  };
  // the grid's usual g/kWh for each hour of the day, from at least three days of readings: [24 numbers] or null
  const carbonByHour = (D) => {
    const from = addDays(mid(D.now), -14), rows = between(D.carbon, from, D.now).filter(([, g]) => g >= 0);
    if (new Set(rows.map(([t]) => mid(t))).size < 3) return null;
    const by = Array.from({ length: 24 }, () => []);
    for (const [t, g] of rows) by[new Date(t).getHours()].push(g);
    const out = by.map((a) => (a.length >= 2 ? mean(a) : NaN));
    return out.every(ok) ? out : null;
  };
  const hoursOf = (s, n = 3) => Array.from({ length: n }, (_, i) => (s + i) % 24);
  // the cleanest three hours (within the cheap rate when there is one): { s, g } or null
  const bestWindow = (D, G) => {
    const T = D.tariff, isT = two(T), first = isT ? Math.ceil(T.from / 60) % 24 : 0;
    let best = null;
    for (let i = 0; i < 24; i++) {
      const s = (first + i) % 24, w = hoursOf(s);
      if (isT && !w.every((h) => cheapHour(h, T))) continue;
      const g = G ? mean(w.map((h) => G[h])) : NaN;
      if (!best || (G && g < best.g - 1e-9)) best = { s, g };
    }
    return best;
  };
  const tip = (id, kind, icon, title, text, act, rank) => ({ id, kind, icon, title, text: text.filter(Boolean), act: act || null, rank: ok(rank) ? rank : 0 });

  const RULES = {
    // what this month will come to, from the days that have readings: days without any count at the usual use, never as zero
    forecast(D, F) {
      const now = D.now, d0 = mid(now), dt = new Date(now), m1 = new Date(dt.getFullYear(), dt.getMonth(), 1).getTime();
      const next = new Date(dt.getFullYear(), dt.getMonth() + 1, 1).getTime(), last1 = new Date(dt.getFullYear(), dt.getMonth() - 1, 1).getTime();
      const recent = between(D.days, addDays(d0, -14), d0).map(([, v]) => Math.max(0, v));
      if (recent.length < 3 || !(sum(recent) > 0)) return null; // a meter that never moved isn't a forecast of nothing
      const usual = mean(recent);
      const known = between(D.days, m1, d0), today = sum(between(D.hours, d0, now + 1).map(([, v]) => Math.max(0, v)));
      let past = 0; for (let t = m1; t < d0; t = addDays(t, 1)) past++;
      let left = 0; for (let t = addDays(d0, 1); t < next; t = addDays(t, 1)) left++;
      const missing = Math.max(0, past - known.length), done = Math.min(1, Math.max(0, (now - d0) / (addDays(d0, 1) - d0)));
      const so = sum(known.map(([, v]) => Math.max(0, v))) + today;
      const total = so + usual * (missing + left + (1 - done));
      // last month, only when it has readings for nearly every day
      let lastDays = 0; for (let t = last1; t < m1; t = addDays(t, 1)) lastDays++;
      const lastRows = between(D.days, last1, m1), last = lastRows.length >= lastDays - 1 ? sum(lastRows.map(([, v]) => Math.max(0, v))) : NaN;
      const ch = ok(last) && last > 1 ? total / last - 1 : NaN, price = paidPrice(D);
      const kind = ch >= 0.1 && total - last >= 5 ? "warn" : ch <= -0.1 ? "good" : "info";
      return tip("forecast", kind, "mdi:calendar-month", ["forecast.title", { kwh: F.kwh(total) }],
        [["forecast.text", { so: F.kwh(so), usual: F.kwh(usual) }],
          ok(price) ? ["forecast.cost", { money: F.money(total * price) }] : null,
          missing ? ["forecast.missing", { n: missing }] : null,
          !ok(ch) ? null : Math.abs(ch) < 0.05 ? ["forecast.same", { last: F.kwh(last) }] : [ch > 0 ? "forecast.more" : "forecast.less", { pct: F.pct(Math.abs(ch)), last: F.kwh(last) }]],
        kind === "warn" ? ["forecast.act"] : null, kind === "warn" ? (total - last) * 12 * worth(D) : 0);
    },
    // how much of the use falls in the cheap hours, and what moving some of it would save
    cheap_rate(D, F) {
      const T = D.tariff; if (!two(T) || T.day - T.night < T.day * 0.1) return null;
      const d0 = mid(D.now); let all = 0, cheap = 0; const days = new Set();
      for (const [t, v] of between(D.hours, addDays(d0, -14), d0)) { const c = cheapAt(t, T); if (c == null || v < 0) continue; all += v; if (c) cheap += v; days.add(mid(t)); }
      if (days.size < 5 || all < 1) return null;
      const share = cheap / all, diff = T.day - T.night, vals = { share: F.pct(share), days: days.size, from: F.time(T.from), to: F.time(T.to), diff: F.money(diff) };
      if (share >= 0.6) return tip("cheap_rate", "good", "mdi:weather-night", ["cheap_rate.good_title"], [["cheap_rate.good_text", vals]], null, 0);
      // a dishwasher or a wash is one to two kWh: move up to two a day, never more than a quarter of the day-rate use
      const move = Math.min(2, ((all - cheap) / days.size) * 0.25);
      if (move < 0.3) return null;
      return tip("cheap_rate", "save", "mdi:cash-clock", ["cheap_rate.title"], [["cheap_rate.text", vals]],
        [T.today_cheap ? "cheap_rate.act_sunday" : "cheap_rate.act", { ...vals, move: F.kwh(move), money: F.money(move * diff * 30) }], move * diff * 365);
    },
    // when to start the big jobs: the cheap rate's cleanest hours, or the grid's cleanest hours
    best_time(D, F) {
      const T = D.tariff, isT = two(T), G = carbonByHour(D);
      if (!isT && !G) return null;
      const b = bestWindow(D, G); if (!b) return null;
      const avg = G ? mean(G) : NaN, pct = G ? 1 - b.g / avg : NaN;
      if (!isT && !(pct >= 0.1)) return null;
      const vals = { from: F.time(b.s * 60), to: F.time(((b.s + 3) % 24) * 60), g: F.g(b.g), pct: F.pct(pct), diff: isT ? F.money(T.day - T.night) : "" };
      const key = isT && T.today_cheap ? "sunday" : isT && pct >= 0.05 ? "both" : isT ? "cheap" : "clean";
      return tip("best_time", "info", "mdi:clock-check-outline", [key === "sunday" ? "best_time.title_sunday" : "best_time.title", vals], [[`best_time.${key}`, vals]], ["best_time.act"],
        isT ? (T.day - T.night) * 365 : 0);
    },
    // the hours the home uses most, when they are at the day rate or the grid is dirtier than usual
    peak(D, F) {
      const T = D.tariff, isT = two(T), G = carbonByHour(D), d0 = mid(D.now), days = fullDays(D.hours, addDays(d0, -14), d0);
      if (days.size < 5 || (!isT && !G) || (isT && T.today_cheap)) return null;
      const byH = Array(24).fill(0);
      for (const rows of days.values()) for (const [t, v] of rows) byH[new Date(t).getHours()] += Math.max(0, v) / days.size;
      const avg = mean(byH); if (!(avg > 0)) return null;
      let top = null;
      for (let s = 0; s < 24; s++) { const w = hoursOf(s); if (isT && w.some((h) => cheapHour(h, T))) continue; const v = mean(w.map((h) => byH[h])); if (!top || v > top.v) top = { s, v, w }; }
      if (!top || top.v < 0.3 || top.v < avg * 1.8) return null;
      const vals = { from: F.time(top.s * 60), to: F.time(((top.s + 3) % 24) * 60), kwh: F.kwh(top.v), x: F.x(top.v / avg) };
      if (isT) return tip("peak", "save", "mdi:chart-bell-curve", ["peak.title", vals], [["peak.day", vals]],
        ["peak.act_day", { diff: F.money(T.day - T.night), night: F.time(T.from) }], (T.day - T.night) * 365 * 0.5);
      const g = mean(top.w.map((h) => G[h])), all = mean(G);
      if (g < all * 1.15) return null;
      const b = bestWindow(D, G);
      return tip("peak", "info", "mdi:chart-bell-curve", ["peak.title", vals], [["peak.dirty", { ...vals, pct: F.pct(g / all - 1), g: F.g(g) }]],
        ["peak.act_dirty", { best: F.time(b.s * 60) }], 0);
    },
    // what the home uses even at its quietest hour, all year
    standby(D, F) {
      const d0 = mid(D.now), days = fullDays(D.hours, addDays(d0, -14), d0);
      if (days.size < 3) return null;
      // with solar panels the meter can read nothing by day, so only the night counts (21:00 to 05:00)
      const night = (t) => { const h = new Date(t).getHours(); return h >= 21 || h < 5; };
      // (a meter glitch below zero is not the quietest hour)
      const lows = [...days.values()].map((rows) => Math.min(...rows.filter(([t, v]) => v >= 0 && (!D.solar || night(t))).map(([, v]) => v))).filter(ok);
      if (lows.length < 3) return null;
      const w = median(lows) * 1000; // the lowest hour's kWh is its average kW
      if (!(w >= 30)) return null;
      const daily = mean([...days.values()].map((rows) => sum(rows.map(([, v]) => Math.max(0, v))))), share = daily > 0 ? Math.min(1, (w * 24) / 1000 / daily) : NaN;
      const year = (w * 8760) / 1000, price = flatPrice(D.tariff), kind = w >= 150 ? "save" : w >= 60 ? "info" : "good";
      const vals = { w: F.w(w), kwh: F.kwh(year), money: ok(price) ? F.money(year * price) : "", pct: F.pct(share) };
      if (kind === "good") return tip("standby", "good", "mdi:power-sleep", ["standby.good_title", vals], [["standby.good_text", vals]], null, 0);
      return tip("standby", kind, "mdi:power-plug-outline", ["standby.title", vals],
        [["standby.text", vals], ok(price) ? ["standby.cost", vals] : ["standby.year", vals], ok(share) ? ["standby.share", vals] : null],
        ["standby.act"], year * 0.25 * worth(D));
    },
    // yesterday against a usual day, and the device that made the difference
    high_day(D, F) {
      const d0 = mid(D.now), y = addDays(d0, -1), row = between(D.days, y, d0)[0];
      if (!row) return null;
      const base = between(D.days, addDays(y, -28), y).map(([, v]) => Math.max(0, v));
      if (base.length < 7) return null;
      const usual = median(base), yv = Math.max(0, row[1]), more = yv - usual;
      if (!(usual > 0) || yv < usual * 1.4 || more < 2) return null;
      let dev = null;
      for (const d of D.devices || []) {
        const r = between(d.days, y, d0)[0], b = between(d.days, addDays(y, -28), y).map(([, v]) => Math.max(0, v));
        if (!r || b.length < 5) continue;
        const extra = Math.max(0, r[1]) - median(b);
        if (extra >= 0.5 && extra >= more * 0.3 && (!dev || extra > dev.extra)) dev = { name: d.name, extra };
      }
      return tip("high_day", "warn", "mdi:alert-circle-outline", ["high_day.title"],
        [["high_day.text", { kwh: F.kwh(yv), pct: F.pct(more / usual), usual: F.kwh(usual) }], dev ? ["high_day.device", { name: dev.name, extra: F.kwh(dev.extra) }] : null],
        dev ? ["high_day.act_device", { name: dev.name }] : ["high_day.act"], more * 12 * worth(D));
    },
    // a device that used much more this week than in the three weeks before
    device_up(D, F) {
      const d0 = mid(D.now), wk = addDays(d0, -7), price = flatPrice(D.tariff), out = [];
      for (const d of D.devices || []) {
        const now = between(d.days, wk, d0).map(([, v]) => Math.max(0, v)), before = between(d.days, addDays(wk, -21), wk).map(([, v]) => Math.max(0, v));
        if (now.length < 5 || before.length < 10) continue;
        const a = mean(now), b = mean(before);
        if (!(b >= 0.05) || a < b * 1.5 || a - b < 0.3) continue;
        const vals = { name: d.name, now: F.kwh(a), usual: F.kwh(b), pct: F.pct(a / b - 1), money: ok(price) ? F.money((a - b) * 365 * price) : "" };
        out.push(tip("device_up", "warn", "mdi:trending-up", ["device_up.title", vals], [["device_up.text", vals], ok(price) ? ["device_up.cost", vals] : null],
          ["device_up.act", vals], (a - b) * 365 * worth(D)));
      }
      return out.sort((x, y) => y.rank - x.rank).slice(0, 2);
    },
    // heating or cooling: how much more the home uses for each degree colder or warmer outside, from a straight line through the days
    weather(D, F) {
      const d0 = mid(D.now), from = addDays(d0, -30), use = D.hvac && D.hvac.length ? D.hvac : D.days;
      const temps = new Map(between(D.outdoor, from, d0).map(([t, v]) => [mid(t), v]));
      const pairs = between(use, from, d0).filter(([t]) => temps.has(mid(t))).map(([t, v]) => [temps.get(mid(t)), Math.max(0, v)]);
      if (pairs.length < 10) return null;
      const F_ = D.unit === "°F", fit = (base, dir) => {
        const xs = pairs.map(([T]) => Math.max(0, dir * (T - base))), ys = pairs.map(([, v]) => v);
        if (xs.filter((x) => x > (F_ ? 2 : 1)).length < 4) return null;
        const mx = mean(xs), my = mean(ys), sxx = sum(xs.map((x) => (x - mx) ** 2)), sxy = sum(xs.map((x, i) => (x - mx) * (ys[i] - my))), syy = sum(ys.map((y) => (y - my) ** 2));
        if (!(sxx > 0) || !(syy > 0)) return null;
        const b = sxy / sxx, r2 = (sxy * sxy) / (sxx * syy), extra = sum(xs.map((x) => b * x));
        return b > 0 && r2 >= 0.4 && extra >= 3 ? { b, extra, base } : null;
      };
      const cool = fit(ok(D.cool_base) ? D.cool_base : F_ ? 72 : 22, 1), heat = fit(ok(D.heat_base) ? D.heat_base : F_ ? 59 : 15, -1);
      const k = cool && (!heat || cool.extra >= heat.extra) ? "cool" : heat ? "heat" : null;
      if (!k) return null;
      const f = k === "cool" ? cool : heat, price = paidPrice(D);
      const vals = { b: F.kwh(f.b), base: F.temp(f.base), n: pairs.length, extra: F.kwh(f.extra), money: ok(price) ? F.money(f.extra * price) : "" };
      return tip("weather", "info", k === "cool" ? "mdi:snowflake-thermometer" : "mdi:radiator", [`weather.${k}_title`],
        [[`weather.${k}_text`, vals], ok(price) ? ["weather.cost", vals] : null], [`weather.${k}_act`], f.extra * (365 / pairs.length) * 0.1 * worth(D));
    },
    // solar panels: how much of what they make the home uses itself
    solar(D, F) {
      const S = D.solar; if (!S) return null;
      const d0 = mid(D.now), from = addDays(d0, -14), made = new Map(between(S.made, from, d0).map(([t, v]) => [mid(t), Math.max(0, v)]));
      const sold = between(S.sold, from, d0).filter(([t]) => made.has(mid(t)));
      if (made.size < 7 || sold.length < made.size - 1) return null;
      const m = sum([...made.values()]), s = Math.min(m, sum(sold.map(([, v]) => Math.max(0, v))));
      if (m < 5) return null;
      const self = (m - s) / m, T = D.tariff, gain = T && ok(T.day) && ok(D.export_price) ? T.day - D.export_price : NaN;
      const vals = { pct: F.pct(self), n: made.size, sold: F.kwh(s), gain: ok(gain) ? F.money(gain) : "" };
      if (self >= 0.8) return tip("solar", "good", "mdi:solar-power-variant", ["solar.good_title"], [["solar.text", vals]], null, 0);
      if (self >= 0.6 || gain <= 0) return null; // selling pays as much as using it: nothing to win
      return tip("solar", "save", "mdi:solar-power-variant", ["solar.title"], [["solar.text", vals], ok(gain) ? ["solar.gain", vals] : null], ["solar.act"],
        (s / made.size) * 0.3 * 365 * (ok(gain) ? gain : worth(D) * 0.5));
    },
  };
  const ORDER = { warn: 0, save: 0, info: 1, good: 2 };
  // every rule, or only those not in hide; a rule that throws is left out rather than breaking the card
  const energyTips = (D, F, hide = []) => {
    const out = [];
    for (const [id, rule] of Object.entries(RULES)) {
      if (hide.includes(id)) continue;
      try { out.push(...[].concat(rule(D, F) || [])); } catch (e) { console.warn(`Halcyon: the energy tip ${id} could not be worked out.`, e); }
    }
    // the cheap rate's own tip already says from when, so the best time only adds to it with the grid's cleanest hours
    const cheap = out.find((t) => t.id === "cheap_rate" && t.kind === "save");
    if (cheap) { const i = out.findIndex((t) => t.id === "best_time" && ["best_time.cheap", "best_time.sunday"].includes(t.text[0][0])); if (i >= 0) out.splice(i, 1); }
    // the month first, then what is worth most
    return out.sort((a, b) => (a.id === "forecast" ? -1 : b.id === "forecast" ? 1 : 0) || ORDER[a.kind] - ORDER[b.kind] || b.rank - a.rank);
  };
  return { energyTips, paidPrice, rules: Object.keys(RULES), RULES };
})();

// ---------- Energy tips: your use today, this week and this month, and what the rules above make of your history. It reads the
// same history as the Energy card, with the same tariff and grid carbon, and adds two weeks of hours, the outdoor temperature and solar.
class EnergyTipsCard extends EnergyCard {
  static options = ["statistic", "price"]; // options it reads that its editor doesn't show
  static getConfigForm() {
    const T = (name, label, helper) => ({ name, label, ...(helper ? { helper } : {}), selector: { text: {} } }), E = (name, label, helper, more = {}) => ({ name, label, ...(helper ? { helper } : {}), selector: { entity: { domain: "sensor", ...more } } });
    const N = (name, label, helper, unit) => ({ name, label, helper, selector: { number: { min: -50, max: 120, step: 0.5, mode: "box", ...(unit ? { unit_of_measurement: unit } : {}) } } });
    return { schema: [
      { type: "grid", name: "", schema: [{ name: "entity", selector: { entity: { domain: "sensor", device_class: "energy" } } }, { name: "power", selector: { entity: { domain: "sensor", device_class: "power" } } }] },
      { type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "max", selector: { number: { min: 1, max: 9, mode: "box" } } }] },
      { name: "devices", selector: { entity: { multiple: true, domain: "sensor", device_class: "energy" } } },
      { type: "expandable", name: "tariff", title: "Tariff", icon: "mdi:cash-clock", schema: [
        { type: "grid", name: "", schema: [T("day_price", "Day price", "A price, such as 0.25, or a reading that holds it."), T("night_price", "Night price", "Empty: one price all day.")] },
        { type: "grid", name: "", schema: [T("night_from", "Night from", "Such as 23:00."), T("night_to", "Night until", "Such as 07:00.")] },
        { name: "cheap_sunday", label: "Cheap Sunday", helper: "A switch that is on on cheap Sundays.", selector: { entity: {} } }] },
      { type: "expandable", name: "carbon", title: "Grid carbon", icon: "mdi:molecule-co2", schema: [
        E("entity", "Carbon intensity", "In g/kWh. Empty: the one Electricity Maps gives you."),
        E("energy", "Energy from the grid", "In kWh, for a home with solar panels. Empty: the energy meter above.", { device_class: "energy" })] },
      { type: "expandable", name: "", title: "Heating and cooling", icon: "mdi:thermometer", schema: [
        E("outdoor", "Outdoor temperature", "A sensor with history. Empty: one named outdoor or outside.", { device_class: "temperature" }),
        E("hvac", "Heating or cooling energy", "In kWh, such as a heat pump's or the air conditioning's. Empty: the energy meter above.", { device_class: "energy" }),
        { type: "grid", name: "", schema: [N("heat_base", "Heating below", "Empty: 15 °C or 59 °F."), N("cool_base", "Cooling above", "Empty: 22 °C or 72 °F.")] }] },
      { type: "expandable", name: "solar", title: "Solar panels", icon: "mdi:solar-power-variant", schema: [
        E("production", "Solar production", "In kWh. Empty: the one in the Energy settings.", { device_class: "energy" }),
        E("export", "Sent to the grid", "In kWh. Empty: the one in the Energy settings.", { device_class: "energy" }),
        { name: "export_price", label: "Paid for each kWh sent", helper: "Empty: no money, only kWh.", selector: { number: { min: 0, max: 10, step: 0.001, mode: "box" } } }] },
      { name: "hide", selector: { select: { multiple: true, mode: "list", options: ENERGY_TIPS.rules.map((value) => ({ value, label: say(`tips.rule.${value}`) })) } } }],
      computeLabel: (s) => ({ entity: "Energy meter", power: "Power now", name: "Name", max: "Tips shown", devices: "Devices", hide: "Tips to leave out" })[s.name],
      computeHelper: (s) => ({ entity: "In kWh, the whole home. Empty: the grid meter in the Energy settings.", power: "Optional.", max: "Empty: 4. The rest behind a button.",
        devices: "Their own energy sensors, for the tips about one device. Empty: the devices in the Energy settings." })[s.name] };
  }
  setConfig(c) { super.setConfig(c && c.carbon === undefined ? { ...c, carbon: true } : c); } // finds Electricity Maps by itself
  _extra() { return `${this._st?.at || 0}|${this._all ? 1 : 0}|${new Date().getHours()}`; }
  _act(act, el) { if (act === "all") { this._all = !this._all; this._redraw(); } else super._act(act, el); }
  _deps() { return [...super._deps(), this._outId()].filter(Boolean); }
  // the home's meter: yours, else the grid in the Energy settings, else your devices added up
  _homeIds() { const m = this._main(); return m ? [m] : this._grid?.length ? this._grid : this._devs().map((d) => d.id); }
  _outId() {
    if (this._c.outdoor) return this._c.outdoor;
    const S = this._h?.states || {};
    return Object.keys(S).find((id) => id.startsWith("sensor.") && S[id].attributes.device_class === "temperature" && S[id].attributes.state_class === "measurement"
      && /outdoor|outside|exterior/i.test(`${id} ${S[id].attributes.friendly_name || ""}`));
  }
  _solarIds() {
    const o = this._c.solar; if (o === false) return null;
    const own = plain(o) ? o : {}, made = own.production ? [own.production] : this._sun || [], sold = own.export ? [own.export] : this._sold || [];
    return made.length && sold.length ? { made, sold } : null;
  }
  // the Energy settings: the grid meters, solar, what is sent back and the devices (older and newer ways of writing the grid)
  async _prefsLoad() {
    const p = await this._h.callWS({ type: "energy/get_prefs" }).catch(() => null); // a home without Energy settings answers with an error
    const src = p?.energy_sources || [], grid = src.filter((s) => s.type === "grid");
    this._grid = grid.flatMap((g) => [g.stat_energy_from, ...(g.flow_from || []).map((f) => f.stat_energy_from)]).filter(Boolean);
    this._sold = grid.flatMap((g) => [g.stat_energy_to, ...(g.flow_to || []).map((f) => f.stat_energy_to)]).filter(Boolean);
    this._sun = src.filter((s) => s.type === "solar").map((s) => s.stat_energy_from).filter(Boolean);
    this._prefs = (p?.device_consumption || []).filter((d) => this._s(d.stat_consumption)).map((d) => ({ entity: d.stat_consumption, name: d.name, power: d.stat_rate || this._powerOf(d.stat_consumption) }));
  }
  async _load() {
    if (!this._c || !this._h) return;
    if (!this._prefsAt) { this._prefsAt = 1; await this._prefsLoad(); }
    const home = this._homeIds(); if (!home.length) { this._st = { none: true, at: Date.now() }; this._redraw(); return; }
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    // days from the start of last month (five weeks at least), hours for two weeks, and a month of outdoor temperatures
    const dFrom = new Date(Math.min(new Date(d0.getFullYear(), d0.getMonth() - 1, 1).getTime(), d0.getTime() - 35 * 864e5)), hFrom = new Date(d0.getTime() - 14 * 864e5);
    const sol = this._solarIds(), g = this._co2(), out = this._outId();
    const days = [...new Set([...home, ...this._devs().map((d) => d.id), ...(sol ? [...sol.made, ...sol.sold] : []), this._c.hvac].filter(Boolean))];
    const q = (list, start, period, types, units) => (list.length ? this._h.callWS({ type: "recorder/statistics_during_period", start_time: start.toISOString(), statistic_ids: list, period, types, ...(units ? { units } : {}) }) : Promise.resolve({}));
    try {
      const [day, hour, co2, temp] = await Promise.all([q(days, dFrom, "day", ["change"], { energy: "kWh" }), q(home, hFrom, "hour", ["change"], { energy: "kWh" }),
        g ? q([g.id], hFrom, "hour", ["mean"]).catch(() => ({})) : {}, out ? q([out], new Date(d0.getTime() - 31 * 864e5), "day", ["mean"]).catch(() => ({})) : {}]);
      this._st = { day, hour, co2, temp, at: Date.now() };
    } catch { this._st = { day: {}, hour: {}, failed: true, at: Date.now() }; }
    this._memo = null; this._redraw();
  }
  // the history as the rules take it (see ENERGY_TIPS)
  _data() {
    const st = this._st, now = Date.now();
    // [[time, value]] for these ids, added up hour by hour or day by day; the current, unfinished hour left out
    const rows = (map, list, key = "change") => { const m = new Map();
      for (const id of list) for (const r of map?.[id] || []) { const v = num(r[key]), t = new Date(r.start).getTime(); if (Number.isFinite(v) && Number.isFinite(t) && t <= now) m.set(t, (m.get(t) || 0) + v); }
      return [...m].sort((a, b) => a[0] - b[0]); };
    const T = this._c.tariff || {}, v = (x) => (typeof x === "number" || /^\s*-?[\d.]+\s*$/.test(x ?? "") ? +x : num(this._s(x)?.state));
    const hhmm = (x, d) => String(this._s(x)?.state || x || d).slice(0, 5), mins = (t) => { const [a, b] = t.split(":").map(Number); return a * 60 + (b || 0); };
    const day = v(T.day_price ?? this._c.price), sunday = !!T.cheap_sunday;
    const tariff = Number.isFinite(day) ? { day, night: v(T.night_price), from: mins(hhmm(T.night_from, "23:00")), to: mins(hhmm(T.night_to, "07:00")), sunday,
      today_cheap: sunday && new Date().getDay() === 0 && this._s(T.cheap_sunday)?.state === "on" } : null;
    const g = this._co2(), k = g ? carbonScale(this._s(g.id)) : 1, out = this._outId(), sol = this._solarIds(), S = plain(this._c.solar) ? this._c.solar : {};
    return { now, hours: rows(st.hour, this._homeIds()), days: rows(st.day, this._homeIds()), tariff,
      devices: this._devs().map((d) => ({ id: d.id, name: d.name, days: rows(st.day, [d.id]) })),
      carbon: g ? rows(st.co2, [g.id], "mean").map(([t, x]) => [t, x * k]) : [], outdoor: out ? rows(st.temp, [out], "mean") : [],
      unit: /F/.test(this._s(out)?.attributes.unit_of_measurement || "") ? "°F" : "°C", hvac: this._c.hvac ? rows(st.day, [this._c.hvac]) : null,
      solar: sol ? { made: rows(st.day, sol.made), sold: rows(st.day, sol.sold) } : null, export_price: num(S.export_price), cool_base: num(this._c.cool_base), heat_base: num(this._c.heat_base) };
  }
  _fmts(lang) {
    const money = this._money(lang), pf = new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 0 }), unit = this._s(this._outId())?.attributes.unit_of_measurement || "°C";
    return { kwh: (x) => `${fmt(x, x < 1 ? 2 : x < 10 ? 1 : 0)} kWh`, money: (x) => money(x, Math.abs(x) < 0.1 ? 3 : Math.abs(x) < 100 ? 2 : 0), pct: (x) => (Number.isFinite(x) ? pf.format(x) : "–"),
      w: (x) => (x >= 1000 ? `${fmt(x / 1000, 2)} kW` : `${fmt(x, 0)} W`), time: (m) => new Date(2000, 0, 1, Math.floor(m / 60), m % 60).toLocaleTimeString(lang, hm(this._h)),
      g: (x) => `${fmt(x, 0)} g/kWh`, temp: (x) => `${fmt(x, 0)} ${unit}`, x: (x) => fmt(x, 1) };
  }
  _html() {
    const lang = this._h.locale?.language || navigator.language, st = this._st, title = esc(this._c.name || say("tips.title"));
    const p = this._s(this._c.power), w = num(p?.state), now = p && Number.isFinite(w) ? `<em><i></i>${w >= 1000 ? fmt(w / 1000, 2) + " kW" : fmt(w, 0) + " W"}</em>` : "";
    const head = `<div class="hd"><button class="t disp" data-act="more" data-e="${esc(this._homeIds()[0] || "")}">${title}</button>${now}</div>`;
    if (!st) return `<div class="wrap">${head}<div class="msg muted">${esc(say("tips.loading"))}</div></div>`;
    if (st.none) return `<div class="wrap">${head}<div class="msg muted">${esc(say("tips.no_meter"))}</div></div>`;
    if (st.failed) return `<div class="wrap">${head}<div class="msg muted">${esc(say("tips.failed"))}</div></div>`;
    // worked out once an hour, or when new history comes in, not on every change of the power reading
    const key = `${st.at}|${new Date().getHours()}|${lang}`;
    if (this._memo?.key !== key) { const D = this._data(), F = this._fmts(lang); this._memo = { key, D, F, tips: ENERGY_TIPS.energyTips(D, F, [].concat(this._c.hide || [])) }; }
    const { D, F, tips } = this._memo, d0 = new Date().setHours(0, 0, 0, 0), m1 = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(), wk = d0 - 6 * 864e5;
    // today, the last seven days and this month, each with what it cost at the tariff
    const price = ENERGY_TIPS.paidPrice(D), sumOf = (rows, a) => rows.filter(([t]) => t >= a).reduce((x, [, y]) => x + Math.max(0, y), 0);
    const tot = (a) => sumOf(D.days.filter(([t]) => t < d0), a) + sumOf(D.hours, Math.max(a, d0));
    const stat = (label, kwh) => `<div class="st"><small>${esc(label)}</small><b>${D.hours.length || D.days.length ? esc(F.kwh(kwh)) : "–"}</b><span>${Number.isFinite(price) && kwh > 0 ? esc(F.money(kwh * price)) : "&nbsp;"}</span></div>`;
    const stats = `<div class="sts">${stat(say("tips.today"), tot(d0))}${stat(say("tips.week"), tot(wk))}${stat(say("tips.month"), tot(m1))}</div>`;
    const line = ([k, v]) => say(`tips.${k}`, v), COL = { save: "var(--halcyon-chart-orange, #ffb36b)", warn: "var(--halcyon-chart-red, #ff7a90)", info: "var(--halcyon-chart-cyan, #6fd3ff)", good: "var(--halcyon-chart-green, #7ee2a8)" };
    const max = Math.max(1, num(this._c.max, 4)), shown = this._all ? tips : tips.slice(0, max);
    const full = new Set(D.days.filter(([t, x]) => t < d0 && x > 0).map(([t]) => new Date(t).setHours(0, 0, 0, 0))).size; // days with use
    const list = tips.length ? shown.map((t) => `<div class="tp ${t.kind}" style="--c:${COL[t.kind]}" data-tip="${t.id}"><span class="ic"><ha-icon icon="${t.icon}"></ha-icon></span><div>
        <b>${esc(line(t.title))}</b><p>${esc(t.text.map(line).join(" "))}</p>${t.act ? `<p class="act">${esc(line(t.act))}</p>` : ""}</div></div>`).join("")
      : `<div class="msg muted">${esc(full < 7 ? say("tips.learning", { n: full }) : say("tips.none"))}</div>`;
    const more = tips.length > max ? `<button class="all" data-act="all">${esc(this._all ? say("tips.fewer") : say("tips.more", { n: tips.length - max }))}</button>` : "";
    return `<div class="wrap">${head}${stats}<div class="tps">${list}</div>${more}</div>`;
  }
}
EnergyTipsCard.css = `
  .wrap { box-sizing:border-box; padding:calc(20px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; container-type:inline-size; }
  .hd { display:flex; align-items:center; justify-content:space-between; gap:12px; }
  .t { font-size:19px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); text-align:left; }
  .hd em { font-style:normal; font-size:13px; line-height:28px; height:28px; padding:0 11px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); white-space:nowrap;
    color:var(--halcyon-muted, var(--secondary-text-color)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
  .hd em i { display:inline-block; width:6px; height:6px; border-radius:50%; background:var(--success-color, #3ec46d); margin-right:6px; vertical-align:middle; position:relative; top:-1px; }
  .sts { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px; }
  .st { display:flex; flex-direction:column; gap:1px; min-width:0; padding:10px 12px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
  .st small, .st span { font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .st b { font-size:clamp(16px, 4.6cqi, 21px); font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 700) + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .tps { display:flex; flex-direction:column; gap:8px; }
  .tp { display:flex; align-items:flex-start; gap:12px; padding:12px 13px; border-radius:calc(16px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--c) 11%, var(--halcyon-surface-2, rgba(127,127,127,.08))); }
  .tp .ic { flex:none; width:36px; height:36px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--c); color:#10141c; --mdc-icon-size:20px; }
  .tp > div { display:flex; flex-direction:column; gap:3px; min-width:0; }
  .tp b { font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); line-height:1.3; }
  .tp p { margin:0; font-size:13.5px; line-height:1.45; color:var(--halcyon-text-2, var(--halcyon-muted, var(--secondary-text-color))); } /* the second text colour: the muted one is too faint on the tinted box */
  .tp p.act { color:inherit; font-weight:calc(550 + var(--halcyon-weight-shift, 0)); }
  .tp p.act::before { content:"→ "; }
  .msg { padding:14px 8px; text-align:center; font-size:13.5px; line-height:1.45; border:1px dashed color-mix(in srgb, currentColor 14%, transparent); border-radius:calc(16px * var(--halcyon-round, 1)); }
  .all { align-self:flex-start; min-height:40px; padding:6px 14px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:14px; background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
`;
window.Halcyon.energyTips = ENERGY_TIPS; // (for tests/test_energy_tips.mjs)
export default EnergyTipsCard;
