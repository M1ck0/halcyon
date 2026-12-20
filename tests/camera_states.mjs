// Checks what a camera says while it connects and when something goes wrong, and when it tries again.
// Nothing is drawn: the taps and the pictures are in tests/browser/taps.js. Run from the repository root: node tests/camera_states.mjs
import assert from "node:assert/strict";
import { loadCards } from "./cards_node.mjs";

const reg = loadCards(), { Feed, wait, reason, key, html, why } = globalThis.Halcyon._camera;
const REASONS = ["auth", "down", "gone", "net", "stream"];

// a clock the tests move by hand
let timers = [], id = 0;
globalThis.setTimeout = (run, ms) => { timers.push({ id: ++id, run, ms }); return id; };
globalThis.clearTimeout = (x) => { timers = timers.filter((t) => t.id !== x); };
globalThis.setInterval = globalThis.setTimeout; globalThis.clearInterval = globalThis.clearTimeout;
const next = () => { assert.equal(timers.length, 1, "one timer is waiting"); const t = timers.shift(); t.run(); return t.ms; };
globalThis.document = { hidden: false };
const online = (onLine) => Object.defineProperty(globalThis, "navigator", { value: { onLine }, configurable: true });

const CAM = (token = "a", state = "idle") => ({ state, attributes: { entity_picture: `/api/camera_proxy/camera.garden?v=${token}` } });
function feed() {
  timers = [];
  const f = { starts: [], drops: 0, away: false };
  f.feed = new Feed({ start: (n, url) => f.starts.push(url), drop: () => { f.drops++; }, change: () => {}, away: () => f.away });
  f.feed.follow(CAM(), "camera.garden");
  return f;
}

const tests = {
  "the waits between tries grow to a minute and stay there"() {
    assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 50].map(wait), [2000, 4000, 8000, 16000, 30000, 60000, 60000, 60000]);
  },
  "a camera that keeps failing is tried again after each wait"() {
    const { feed: f, starts } = feed(), waits = [];
    for (let i = 0; i < 7; i++) { f.fail("down"); assert.equal(f.state, "error"); waits.push(next()); }
    assert.deepEqual(waits, [2000, 4000, 8000, 16000, 30000, 60000, 60000]); assert.equal(starts.length, 8);
  },
  "a picture that loads starts the waits over"() {
    const { feed: f } = feed();
    f.fail("down"); next(); f.fail("down"); next(); f.ok();
    assert.equal(f.state, "ok"); assert.equal(timers.length, 0);
    f.fail("down"); assert.equal(next(), 2000);
  },
  "nothing is tried while nobody can see it"() {
    const f = feed(); f.feed.fail("down"); f.away = true; next();
    assert.equal(f.starts.length, 1); f.away = false; assert.equal(next(), 5000); assert.equal(f.starts.length, 2);
  },
  "Retry tries at once, shows the loader, and starts the waits over"() {
    const { feed: f, starts } = feed();
    for (let i = 0; i < 4; i++) { f.fail("down"); next(); }
    f.fail("down"); f.again();
    assert.equal(f.state, "loading"); assert.equal(starts.length, 6); assert.equal(timers.length, 0);
    f.fail("down"); assert.equal(next(), 2000);
  },
  "a new link is tried at once, also when the last one had expired"() {
    const { feed: f, starts } = feed(); f.fail("auth"); f.follow(CAM("b"), "camera.garden");
    assert.equal(f.state, "loading"); assert.match(starts.at(-1), /v=b$/); assert.equal(timers.length, 0);
  },
  "a new link leaves live video alone while it plays"() {
    const { feed: f, starts } = feed(); f.ok(); f.follow(CAM("b"), "camera.garden", true); assert.equal(starts.length, 1);
    f.fail("stream"); f.follow(CAM("c"), "camera.garden", true); assert.equal(starts.length, 2);
  },
  "an old try that ends late changes nothing"() {
    const { feed: f } = feed(), old = f.n; f.again(); f.fail("down", old); assert.equal(f.state, "loading"); f.ok(); f.fail("down", old); assert.equal(f.state, "ok");
  },
  "an unavailable camera stops the tries, and loads when it is back"() {
    const f = feed(); f.feed.fail("down"); f.feed.follow(CAM("a", "unavailable"), "camera.garden");
    assert.equal(timers.length, 0); assert.equal(f.drops, 1); f.feed.again(); assert.equal(f.starts.length, 1);
    f.feed.follow(CAM(), "camera.garden"); assert.equal(f.starts.length, 2); assert.equal(f.feed.state, "loading");
  },
  "the reason from Home Assistant's answer"() {
    for (const [status, want] of [[401, "auth"], [403, "auth"], [404, "gone"], [500, "down"], [502, "down"], [503, "down"], [200, "down"], [null, "net"]]) assert.equal(reason(status), want, String(status));
    assert.equal(reason(500, false), "net");
  },
  async "the reason when asking fails"() {
    online(true);
    globalThis.fetch = async () => ({ status: 403 }); assert.equal(await why("/x"), "auth");
    globalThis.fetch = async () => { throw new TypeError("Failed to fetch"); }; assert.equal(await why("/x"), "net");
    globalThis.fetch = (url, { signal }) => new Promise((ok, no) => signal.addEventListener("abort", () => no(new Error("aborted"))));
    timers = []; const slow = why("/x"); assert.equal(next(), 8000); assert.equal(await slow, "down");
    online(false); globalThis.fetch = () => assert.fail("asked while offline"); assert.equal(await why("/x"), "net"); online(true);
  },
  "what shows for each state of the camera"() {
    assert.equal(key(undefined, "ok"), "missing"); assert.equal(key(CAM("a", "unavailable"), "ok"), "offline");
    for (const s of ["loading", "error", "ok"]) assert.equal(key(CAM(), s), s);
  },
  "every state has its words, and Retry where trying again can help"() {
    assert.equal(html("ok"), "");
    for (const what of ["loading", "offline", "missing", ...REASONS]) for (const tap of [false, true]) {
      const h = html(what, tap), text = h.replace(/<[^>]+>/g, " ").trim();
      assert.ok(text.length > 10, `${what} has no words`); assert.doesNotMatch(h, /camera\.\w+/, `${what} shows a key`);
      assert.equal(h.includes('data-act="camretry"'), REASONS.includes(what) && !tap, `${what}: the button`);
      assert.equal(h.includes("Tap to retry"), REASONS.includes(what) && tap, `${what}: the tap`);
    }
  },
  "the Camera card never draws a picture that hasn't loaded"() {
    for (const more of [{}, { title: "Garden" }, { live: true }]) for (const [st, state, want] of [[CAM(), "loading", "loading"], [CAM(), "error", "error"], [CAM("a", "unavailable"), "loading", "offline"], [undefined, "loading", "missing"], [CAM(), "ok", "ok"]]) {
      const card = new (reg.get("halcyon-camera-card"))(); card._c = { entity: "camera.garden", ...more }; card._h = { states: { "camera.garden": st } }; card._feed.state = state;
      const h = card._html(); assert.doesNotMatch(h, /<img|src=|camera_proxy/); assert.match(h, new RegExp(`data-s="${want}"`));
    }
  },
};

let bad = 0;
for (const [name, run] of Object.entries(tests)) { try { await run(); console.log(`ok ${name}`); } catch (e) { bad++; console.log(`FAILED ${name}\n  ${e.message}`); } }
console.log(`${Object.keys(tests).length - bad} of ${Object.keys(tests).length} tests passed`);
process.exit(bad ? 1 : 0);
