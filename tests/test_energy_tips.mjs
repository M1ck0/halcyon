// Tests the Energy tips card's rules, one by one, on made-up history: what each says, and that it says nothing when the data
// can't back it up (no data, zero use, a partial month, no tariff). Run from the repository root: node tests/test_energy_tips.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { CARDS, loadCards } from "./cards_node.mjs";

const reg = loadCards(), { energyTips, RULES, rules } = globalThis.Halcyon.energyTips;
const en = JSON.parse(fs.readFileSync(path.join(path.dirname(CARDS), "languages", "en.json"), "utf8"));

// The clock: Wednesday 16 December 2026, 14:30, in this computer's own time zone, as the cards use it
const NOW = new Date(2026, 11, 16, 14, 30).getTime();
const day = (n, now = NOW) => { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d.getTime(); }; // n days from today
const at = (n, h, now = NOW) => { const d = new Date(day(n, now)); d.setHours(h); return d.getTime(); };
// rows for the n full days before today: [[start, f(days ago)]]
const days = (n, f, now = NOW) => Array.from({ length: n }, (_, i) => [day(i - n, now), f(n - i)]);
// hours for the n full days before today, and today's up to the clock: f(hour, days ago)
const hours = (n, f, now = NOW) => { const out = [];
  for (let i = n; i >= 0; i--) for (let h = 0; h < 24; h++) { const t = at(-i, h, now); if (t + 36e5 <= now) out.push([t, f(h, i)]); }
  return out; };
const F = { kwh: (x) => `${x.toFixed(2)} kWh`, money: (x) => `€${x.toFixed(3)}`, pct: (x) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : "–"), w: (x) => `${Math.round(x)} W`,
  time: (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`, g: (x) => `${Math.round(x)} g/kWh`, temp: (x) => `${x}°`, x: (x) => x.toFixed(1) };
const NIGHT = { day: 0.25, night: 0.12, from: 23 * 60, to: 7 * 60, sunday: false };
const ONE = { day: 0.25, night: NaN, from: 23 * 60, to: 7 * 60, sunday: false };
const D = (more = {}) => ({ now: NOW, hours: [], days: [], devices: [], tariff: null, carbon: [], outdoor: [], unit: "°C", hvac: null, solar: null, export_price: NaN, cool_base: NaN, heat_base: NaN, ...more });
const run = (id, more) => RULES[id](D(more), F);
const one = (x) => (Array.isArray(x) ? x[0] : x);
// the words a tip shows, as the card puts them together
const look = (key, v) => { let t = en[`tips.${key}`]; if (t == null && v?.n != null) t = en[`tips.${key}.${v.n === 1 ? "one" : "other"}`]; assert.ok(t != null, `tips.${key} is not in the English table`); return t.replace(/\{(\w+)\}/g, (m, k) => { assert.ok(v && k in v, `tips.${key} needs {${k}}`); return v[k]; }); };
const words = (t) => [look(...t.title), ...t.text.map((x) => look(...x)), t.act ? look(...t.act) : ""].join(" ");
const near = (a, b, d = 1e-6) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`);
const num = (s) => parseFloat(String(s).replace(/[^\d.-]/g, ""));

const tests = {
  // ---- every rule
  "nothing at all: every rule says nothing, and nothing throws"() {
    for (const id of rules) assert.deepEqual([].concat(run(id) || []), [], id);
    assert.deepEqual(energyTips(D(), F), []);
  },
  "broken rows and a tariff without times: nothing throws"() {
    const bad = [null, [NaN, 1], [NOW, null], "x", [day(-1), Infinity]];
    const tips = energyTips(D({ hours: bad, days: bad, carbon: bad, outdoor: bad, devices: [{ name: "X", days: bad }], tariff: { day: 0.2, night: 0.1 }, solar: { made: bad, sold: bad } }), F);
    assert.deepEqual(tips, []);
  },
  "hide leaves a rule out"() {
    const more = { days: days(20, () => 10), hours: hours(14, () => 0.4) };
    assert.ok(energyTips(D(more), F).some((t) => t.id === "forecast"));
    assert.ok(!energyTips(D(more), F, ["forecast"]).some((t) => t.id === "forecast"));
  },

  // ---- the month's forecast
  "forecast: needs three full days"() {
    assert.equal(run("forecast", { days: days(2, () => 10) }), null);
    assert.ok(run("forecast", { days: days(3, () => 10) }));
  },
  "forecast: days without readings count at the usual use, not as zero"() {
    // 1 to 15 December at 10 kWh, but nothing from the 5th to the 9th; today 4 kWh so far
    const rows = days(15, () => 10).filter(([t]) => { const d = new Date(t).getDate(); return d < 5 || d > 9; });
    const t = run("forecast", { days: rows, hours: hours(0, () => 4 / 14) });
    const done = (NOW - day(0)) / (day(1) - day(0)), want = 100 + 4 + 10 * (5 + 15 + (1 - done)); // 10 days known, 5 missing, 15 still to come
    near(num(t.title[1].kwh), want, 0.01);
    assert.deepEqual(t.text.find(([k]) => k === "forecast.missing"), ["forecast.missing", { n: 5 }]);
    assert.match(words(t), /5 days without readings count as usual days/);
  },
  "forecast: a partial first day of the month uses the last weeks of last month"() {
    const now = new Date(2027, 0, 1, 10).getTime(), t = RULES.forecast(D({ now, days: days(14, () => 8, now), hours: hours(0, () => 0.3, now) }), F);
    near(num(t.title[1].kwh), 3 + 8 * (30 + 1 - 10 / 24), 0.01);
    assert.ok(!t.text.some(([k]) => k === "forecast.missing"));
  },
  "forecast: no tariff, no money; with one, the cost"() {
    const more = { days: days(10, () => 10) };
    assert.ok(!run("forecast", more).text.some(([k]) => k === "forecast.cost"));
    const t = run("forecast", { ...more, tariff: ONE }), kwh = num(t.title[1].kwh);
    near(num(t.text.find(([k]) => k === "forecast.cost")[1].money), kwh * 0.25, 0.01);
  },
  "forecast: the cost follows what was used at each rate"() {
    // every kWh at night: the month costs the night price
    const t = run("forecast", { days: days(14, () => 8), hours: hours(14, (h) => (h < 7 || h >= 23 ? 1 : 0)), tariff: NIGHT });
    near(num(t.text.find(([k]) => k === "forecast.cost")[1].money), num(t.title[1].kwh) * 0.12, 0.01);
  },
  "forecast: compared with a full last month only"() {
    const last = days(46, (n) => (n > 15 ? 8 : 10)); // November at 8 a day, December at 10
    const t = run("forecast", { days: last });
    assert.equal(t.kind, "warn"); assert.equal(t.text.at(-1)[0], "forecast.more"); near(num(t.text.at(-1)[1].last), 240);
    assert.ok(t.act);
    const gap = last.filter(([t0]) => new Date(t0).getDate() > 3 || new Date(t0).getMonth() !== 10);
    assert.ok(!run("forecast", { days: gap }).text.some(([k]) => /more|less|same/.test(k)), "last month has gaps: no comparison");
  },
  "forecast: a meter that never moved gives no forecast, a quiet day is no problem"() {
    assert.equal(run("forecast", { days: days(10, () => 0) }), null);
    const t = run("forecast", { days: days(10, (n) => (n === 2 ? 0 : 5)) });
    assert.ok(!/NaN/.test(words(t))); assert.equal(t.kind, "info");
  },

  // ---- the cheap rate
  "cheap rate: needs a day and a cheaper night price"() {
    const hrs = hours(14, () => 0.5);
    assert.equal(run("cheap_rate", { hours: hrs }), null);
    assert.equal(run("cheap_rate", { hours: hrs, tariff: ONE }), null);
    assert.equal(run("cheap_rate", { hours: hrs, tariff: { ...NIGHT, night: 0.25 } }), null);
    assert.equal(run("cheap_rate", { hours: hrs, tariff: { ...NIGHT, night: 0.24 } }), null, "4% cheaper is not worth a tip");
  },
  "cheap rate: the share at night and what moving some saves"() {
    // 0.5 kWh each hour: 8 of 24 hours are cheap, so a third; the day rate's 8 kWh a day, a quarter of it is 2 kWh to move
    const t = run("cheap_rate", { hours: hours(14, () => 0.5), tariff: NIGHT });
    assert.equal(t.kind, "save"); assert.equal(t.text[0][1].share, "33%"); assert.equal(t.text[0][1].days, 14);
    assert.equal(t.text[0][1].from, "23:00"); assert.equal(t.text[0][1].to, "07:00"); assert.equal(t.text[0][1].diff, "€0.130");
    assert.equal(t.act[1].move, "2.00 kWh"); near(num(t.act[1].money), 2 * 0.13 * 30, 0.001);
  },
  "cheap rate: little use at the day rate is not worth moving"() {
    assert.equal(run("cheap_rate", { hours: hours(14, () => 0.05), tariff: NIGHT }), null);
  },
  "cheap rate: most at night is good news"() {
    const t = run("cheap_rate", { hours: hours(14, (h) => (h >= 7 && h < 23 ? 0.1 : 1)), tariff: NIGHT });
    assert.equal(t.kind, "good"); assert.equal(t.act, null);
  },
  "cheap rate: fewer than five days, or no use, says nothing"() {
    assert.equal(run("cheap_rate", { hours: hours(4, () => 0.5), tariff: NIGHT }), null);
    assert.equal(run("cheap_rate", { hours: hours(14, () => 0), tariff: NIGHT }), null);
  },
  "cheap rate: Sundays don't count when Sundays may be cheap"() {
    const t = run("cheap_rate", { hours: hours(14, () => 0.5), tariff: { ...NIGHT, sunday: true } });
    assert.equal(t.text[0][1].days, 12); // two Sundays left out
  },
  "cheap rate: on a cheap Sunday it doesn't say to wait for the night"() {
    const t = run("cheap_rate", { hours: hours(14, () => 0.5), tariff: { ...NIGHT, sunday: true, today_cheap: true } });
    assert.equal(t.act[0], "cheap_rate.act_sunday");
  },
  "cheap rate: a cheap window within the day"() {
    const t = run("cheap_rate", { hours: hours(14, () => 0.5), tariff: { ...NIGHT, from: 13 * 60, to: 16 * 60 } });
    assert.equal(t.text[0][1].share, "13%"); // 3 of 24 hours
  },

  // ---- the best time
  "best time: needs a tariff or three days of grid carbon"() {
    assert.equal(run("best_time"), null);
    assert.equal(run("best_time", { tariff: ONE }), null);
    assert.equal(run("best_time", { carbon: hours(1, (h) => (h >= 12 && h < 15 ? 100 : 300)) }), null);
  },
  "best time: the cheap rate starts it"() {
    const t = run("best_time", { tariff: NIGHT });
    assert.equal(t.title[1].from, "23:00"); assert.equal(t.title[1].to, "02:00"); assert.equal(t.text[0][0], "best_time.cheap");
  },
  "best time: the cleanest hours of the grid"() {
    const t = run("best_time", { carbon: hours(5, (h) => (h >= 12 && h < 15 ? 100 : 300)) });
    assert.equal(t.title[1].from, "12:00"); assert.equal(t.text[0][0], "best_time.clean"); assert.equal(t.text[0][1].g, "100 g/kWh");
  },
  "best time: a grid as clean at every hour gives no tip"() {
    assert.equal(run("best_time", { carbon: hours(5, (h) => 200 + (h % 2)) }), null);
  },
  "best time: the cleanest hours within the cheap rate"() {
    const t = run("best_time", { tariff: NIGHT, carbon: hours(5, (h) => (h >= 3 && h < 6 ? 120 : 300)) });
    assert.equal(t.title[1].from, "03:00"); assert.equal(t.text[0][0], "best_time.both");
  },
  "best time: a cheap rate shorter than three hours, and no carbon"() {
    assert.equal(run("best_time", { tariff: { ...NIGHT, from: 60, to: 180 } }), null);
  },
  "best time: on a cheap Sunday it says so"() {
    const t = run("best_time", { tariff: { ...NIGHT, sunday: true, today_cheap: true } });
    assert.equal(t.title[0], "best_time.title_sunday"); assert.equal(t.text[0][0], "best_time.sunday"); assert.match(words(t), /start them from 23:00/);
  },
  "best time: left out when the cheap rate's tip already says when, kept when it adds the grid's cleanest hours"() {
    const hrs = hours(14, () => 0.5), ids = (more) => energyTips(D({ hours: hrs, tariff: NIGHT, ...more }), F).map((t) => t.id);
    assert.ok(ids().includes("cheap_rate") && !ids().includes("best_time"));
    assert.ok(ids({ carbon: hours(5, (h) => (h >= 3 && h < 6 ? 120 : 300)) }).includes("best_time"));
    assert.ok(energyTips(D({ tariff: NIGHT }), F).some((t) => t.id === "best_time"), "with no history, the best time still shows");
  },

  // ---- the busiest hours
  "peak: an evening peak at the day rate"() {
    const t = run("peak", { hours: hours(14, (h) => (h >= 18 && h < 21 ? 2 : 0.3)), tariff: NIGHT });
    assert.equal(t.kind, "save"); assert.equal(t.title[1].from, "18:00"); assert.equal(t.title[1].kwh, "2.00 kWh");
    assert.equal(t.act[1].night, "23:00");
  },
  "peak: even use, a peak in the cheap hours, or a cheap Sunday, gives no tip"() {
    assert.equal(run("peak", { hours: hours(14, () => 0.5), tariff: NIGHT }), null);
    assert.equal(run("peak", { hours: hours(14, (h) => (h >= 1 && h < 4 ? 3 : 0.3)), tariff: NIGHT }), null);
    assert.equal(run("peak", { hours: hours(14, (h) => (h >= 18 && h < 21 ? 2 : 0.3)), tariff: { ...NIGHT, sunday: true, today_cheap: true } }), null);
  },
  "peak: without a tariff, only when the grid is dirtier then"() {
    const hrs = hours(14, (h) => (h >= 18 && h < 21 ? 2 : 0.3));
    assert.equal(run("peak", { hours: hrs }), null);
    assert.equal(run("peak", { hours: hrs, carbon: hours(5, () => 200) }), null);
    const t = run("peak", { hours: hrs, carbon: hours(5, (h) => (h >= 18 && h < 21 ? 400 : h >= 11 && h < 14 ? 100 : 200)) });
    assert.equal(t.kind, "info"); assert.equal(t.text[0][0], "peak.dirty"); assert.equal(t.act[1].best, "11:00");
  },

  // ---- always on
  "standby: the quietest hour, all year, with its cost"() {
    const t = run("standby", { hours: hours(7, (h) => (h === 4 ? 0.2 : 0.6)), tariff: ONE });
    assert.equal(t.kind, "save"); assert.equal(t.title[1].w, "200 W"); near(num(t.text[0][1].kwh), 1752); near(num(t.text[0][1].money), 1752 * 0.25, 0.001);
    assert.ok(t.text.some(([k]) => k === "standby.cost"));
  },
  "standby: without a price, kWh only"() {
    const t = run("standby", { hours: hours(7, () => 0.2) });
    assert.ok(t.text.some(([k]) => k === "standby.year")); assert.ok(!t.text.some(([k]) => k === "standby.cost"));
  },
  "standby: with two rates, the price through the whole day"() {
    const t = run("standby", { hours: hours(7, () => 0.2), tariff: NIGHT });
    near(num(t.text[0][1].money), 1752 * (0.25 * 16 / 24 + 0.12 * 8 / 24), 0.001);
  },
  "standby: low is good news, nothing is no tip"() {
    assert.equal(run("standby", { hours: hours(7, () => 0.04) }).kind, "good");
    assert.equal(run("standby", { hours: hours(7, (h) => (h === 3 ? 0 : 0.4)) }), null);
  },
  "standby: needs three whole days, and a day with gaps doesn't count"() {
    assert.equal(run("standby", { hours: hours(2, () => 0.2) }), null);
    const gappy = hours(7, () => 0.2).filter(([t]) => new Date(t).getHours() % 4 !== 0 || t >= day(-2)); // only the last two days are whole
    assert.equal(run("standby", { hours: gappy }), null);
  },
  "standby: a meter glitch below zero is not the quietest hour"() {
    const t = run("standby", { hours: hours(7, (h) => (h === 13 ? -5 : 0.2)) });
    assert.equal(t.title[1].w, "200 W");
  },
  "standby: with solar panels, only the night counts"() {
    const t = run("standby", { hours: hours(7, (h) => (h >= 9 && h < 16 ? 0 : 0.15)), solar: { made: [], sold: [] } });
    assert.equal(t.title[1].w, "150 W");
  },

  // ---- a day above usual
  "high day: yesterday twice a usual day, and the device behind it"() {
    const t = run("high_day", { days: days(20, (n) => (n === 1 ? 20 : 10)), devices: [{ name: "Dryer", days: days(20, (n) => (n === 1 ? 7 : 1)) }, { name: "TV", days: days(20, () => 1) }] });
    assert.equal(t.kind, "warn"); assert.equal(t.text[0][1].pct, "100%"); assert.equal(t.text[0][1].usual, "10.00 kWh");
    assert.deepEqual(t.text[1], ["high_day.device", { name: "Dryer", extra: "6.00 kWh" }]); assert.equal(t.act[0], "high_day.act_device");
  },
  "high day: a little above, or a small home, gives no tip"() {
    assert.equal(run("high_day", { days: days(20, (n) => (n === 1 ? 13 : 10)) }), null);
    assert.equal(run("high_day", { days: days(20, (n) => (n === 1 ? 1 : 0.5)) }), null);
  },
  "high day: needs yesterday and a week before it"() {
    assert.equal(run("high_day", { days: days(20, (n) => (n === 1 ? 20 : 10)).filter(([t]) => t !== day(-1)) }), null);
    assert.equal(run("high_day", { days: days(6, (n) => (n === 1 ? 20 : 10)) }), null);
    assert.equal(run("high_day", { days: days(20, (n) => (n === 1 ? 20 : 0)) }), null, "usual is zero");
  },

  // ---- a device using more
  "device up: twice its usual this week"() {
    const [t] = run("device_up", { devices: [{ name: "Freezer", days: days(28, (n) => (n <= 7 ? 2 : 1)) }], tariff: ONE });
    assert.equal(t.title[1].name, "Freezer"); assert.equal(t.text[0][1].pct, "100%"); near(num(t.text[1][1].money), 365 * 0.25, 0.001);
  },
  "device up: a new device, a short history or a small rise gives no tip"() {
    assert.deepEqual(run("device_up", { devices: [{ name: "Heater", days: days(28, (n) => (n <= 7 ? 3 : 0)) }] }), []);
    assert.deepEqual(run("device_up", { devices: [{ name: "Fridge", days: days(14, (n) => (n <= 7 ? 2 : 1)) }] }), []);
    assert.deepEqual(run("device_up", { devices: [{ name: "Router", days: days(28, (n) => (n <= 7 ? 0.3 : 0.2)) }] }), []);
  },
  "device up: two at most, the biggest first"() {
    const dev = (name, x) => ({ name, days: days(28, (n) => (n <= 7 ? x : 1)) });
    assert.deepEqual(run("device_up", { devices: [dev("A", 2), dev("B", 4), dev("C", 3)] }).map((t) => t.title[1].name), ["B", "C"]);
  },

  // ---- heating and cooling
  "weather: cooling, kWh for each degree above 22"() {
    const temps = days(30, (n) => 18 + (n % 12)), use = temps.map(([t, T]) => [t, 5 + 1.5 * Math.max(0, T - 22)]);
    const t = run("weather", { outdoor: temps, days: use, tariff: ONE });
    assert.equal(t.title[0], "weather.cool_title"); near(num(t.text[0][1].b), 1.5, 0.01); assert.equal(t.text[0][1].base, "22°");
    assert.equal(t.act[0], "weather.cool_act");
  },
  "weather: heating, from the heating's own meter, in °F"() {
    const temps = days(30, (n) => 30 + (n % 15) * 2), use = temps.map(([t, T]) => [t, 2 + 0.8 * Math.max(0, 59 - T)]);
    const t = run("weather", { outdoor: temps, hvac: use, days: days(30, () => 100), unit: "°F" });
    assert.equal(t.title[0], "weather.heat_title"); near(num(t.text[0][1].b), 0.8, 0.01); assert.equal(t.text[0][1].base, "59°");
  },
  "weather: no link with the temperature, or too few days, gives no tip"() {
    const temps = days(30, (n) => 18 + (n % 12));
    assert.equal(run("weather", { outdoor: temps, days: temps.map(([t], i) => [t, [9, 3, 7, 1, 8, 2][i % 6]]) }), null);
    assert.equal(run("weather", { outdoor: temps.slice(-9), days: temps.map(([t, T]) => [t, 5 + 1.5 * Math.max(0, T - 22)]) }), null);
    assert.equal(run("weather", { days: days(30, () => 5) }), null, "no outdoor temperature");
  },

  // ---- solar
  "solar: little used at home, and what using it saves"() {
    const t = run("solar", { solar: { made: days(14, () => 20), sold: days(14, () => 12) }, tariff: ONE, export_price: 0.05 });
    assert.equal(t.kind, "save"); assert.equal(t.text[0][1].pct, "40%"); assert.equal(t.text[1][1].gain, "€0.200");
  },
  "solar: no export price, kWh only; most used at home is good news"() {
    assert.equal(run("solar", { solar: { made: days(14, () => 20), sold: days(14, () => 12) } }).text.length, 1);
    assert.equal(run("solar", { solar: { made: days(14, () => 20), sold: days(14, () => 2) } }).kind, "good");
  },
  "solar: selling pays as much, a short history or a cloudy fortnight gives no tip"() {
    assert.equal(run("solar", { solar: { made: days(14, () => 20), sold: days(14, () => 12) }, tariff: ONE, export_price: 0.3 }), null);
    assert.equal(run("solar", { solar: { made: days(6, () => 20), sold: days(6, () => 12) } }), null);
    assert.equal(run("solar", { solar: { made: days(14, () => 0.2), sold: days(14, () => 0.1) } }), null);
  },

  "a clock change in the last two weeks: the day of 23 or 25 hours still counts"() {
    for (const now of [new Date(2026, 2, 31, 12).getTime(), new Date(2026, 9, 27, 12).getTime(), new Date(2026, 3, 8, 12).getTime()]) {
      const more = { now, hours: hours(14, () => 0.2, now), days: days(20, () => 4.8, now), tariff: NIGHT };
      for (const id of ["standby", "forecast", "cheap_rate"]) { const t = RULES[id](D(more), F); assert.ok(t, `${id} on ${new Date(now).toDateString()}`); assert.ok(!/NaN/.test(words(t)), words(t)); }
      assert.equal(RULES.standby(D(more), F).title[1].w, "200 W");
    }
  },

  // ---- all of them together
  "a full home: the month first, every text in the English table, nothing empty"() {
    const temps = days(30, (n) => 18 + (n % 12)), hvac = temps.map(([t, T]) => [t, 2 + 1.5 * Math.max(0, T - 22)]);
    const all = energyTips(D({ days: days(46, (n) => (n === 1 ? 30 : n > 15 ? 8 : 10)), hvac,
      hours: hours(14, (h) => (h === 4 ? 0.2 : h >= 18 && h < 21 ? 2 : 0.4)), tariff: { ...NIGHT, sunday: true }, carbon: hours(5, (h) => (h >= 3 && h < 6 ? 120 : 300)),
      devices: [{ name: "Dryer", days: days(28, (n) => (n === 1 ? 9 : n <= 7 ? 3 : 1)) }], outdoor: temps, solar: { made: days(14, () => 20), sold: days(14, () => 12) }, export_price: 0.05 }), F);
    assert.equal(all[0].id, "forecast");
    for (const id of rules) assert.ok(all.some((t) => t.id === id), `${id} should show here`);
    for (const t of all) { const w = words(t); assert.ok(!/NaN|undefined|Infinity|–/.test(w), `${t.id}: ${w}`); }
    const kinds = all.slice(1).map((t) => ({ warn: 0, save: 0, info: 1, good: 2 })[t.kind]);
    assert.deepEqual(kinds, [...kinds].sort((a, b) => a - b), "warnings and savings before the rest");
  },
  "every key a rule can give is in the English table"() {
    const keys = Object.keys(en).filter((k) => k.startsWith("tips.")).map((k) => k.replace(/\.(one|other)$/, ""));
    const src = fs.readFileSync(CARDS, "utf8"), start = src.indexOf("const ENERGY_TIPS"), end = src.indexOf("class EnergyTipsCard");
    const used = new Set([...src.slice(start, end).matchAll(/"((?:forecast|cheap_rate|best_time|peak|standby|high_day|device_up|weather|solar)\.\w+)"/g)].map((m) => `tips.${m[1]}`));
    for (const k of ["best_time.title_sunday", "best_time.both", "best_time.cheap", "best_time.clean", "best_time.sunday", "weather.cool_title", "weather.heat_title", "weather.cool_text", "weather.heat_text", "weather.cool_act", "weather.heat_act"]) used.add(`tips.${k}`);
    for (const k of used) assert.ok(keys.includes(k), `${k} is not in the English table`);
    for (const id of rules) assert.ok(keys.includes(`tips.rule.${id}`), `tips.rule.${id} names it in the editor`);
  },

  // ---- the card
  "the card: in Add card, with a form that lists every rule"() {
    const Card = reg.get("halcyon-energy-tips-card");
    assert.ok(Card, "halcyon-energy-tips-card is registered");
    const hide = Card.getConfigForm().schema.find((s) => s.name === "hide");
    assert.deepEqual(hide.selector.select.options.map((o) => o.value), rules);
    const card = new Card(); card.localName = "halcyon-energy-tips-card";
    card.setConfig({ type: "custom:halcyon-energy-tips-card" }); // nothing set: it takes the Energy settings
    assert.equal(card._c.carbon, true);
  },
  async "the card: works out tips from Home Assistant's own answers"() {
    const Card = reg.get("halcyon-energy-tips-card"), card = new Card(); card.localName = "halcyon-energy-tips-card";
    card._redraw = () => {}; card._paint = () => {};
    card.setConfig({ type: "custom:halcyon-energy-tips-card", entity: "sensor.home", tariff: { day_price: 0.25, night_price: "input_number.night", night_from: "23:00", night_to: "07:00" } });
    const now = Date.now(), rows = (n, step, v) => Array.from({ length: n }, (_, i) => ({ start: now - (n - i) * step, end: now - (n - i - 1) * step, change: v }));
    const asked = [];
    card._h = { states: { "sensor.home": { state: "100", attributes: { unit_of_measurement: "kWh" } }, "input_number.night": { state: "0.12", attributes: {} } }, entities: {}, config: { currency: "EUR" }, locale: { language: "en" },
      callWS: async (m) => { asked.push(m); if (m.type === "energy/get_prefs") throw new Error("No prefs"); return m.period === "hour" ? { "sensor.home": rows(14 * 24, 36e5, 0.5) } : { "sensor.home": rows(40, 864e5, 12) }; } };
    await card._load();
    assert.deepEqual(asked.map((m) => m.type), ["energy/get_prefs", "recorder/statistics_during_period", "recorder/statistics_during_period"]);
    const D = card._data();
    assert.equal(D.tariff.night, 0.12); assert.equal(D.tariff.from, 23 * 60); assert.ok(D.hours.length > 300); assert.ok(D.days.length >= 39);
    const tips = energyTips(D, card._fmts("en"));
    assert.ok(tips.some((t) => t.id === "forecast") && tips.some((t) => t.id === "cheap_rate"), tips.map((t) => t.id).join());
  },
};
let bad = 0;
for (const [name, test] of Object.entries(tests)) { try { await test(); console.log(`ok ${name}`); } catch (e) { bad++; console.log(`FAILED ${name}\n  ${e.message}`); } }
console.log(`${Object.keys(tests).length - bad} of ${Object.keys(tests).length} tests passed`);
process.exit(bad ? 1 : 0);
