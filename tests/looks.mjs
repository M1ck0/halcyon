// One picture of a card in every Halcyon theme, light and dark, drawn by your test Home Assistant
// (see "Set up a test Home Assistant" in CONTRIBUTING.md). It is where a contrast or a spacing slip shows.
//   HA_TOKEN=... node tests/looks.mjs /lovelace/0                      the first Halcyon card on that page
//   HA_TOKEN=... node tests/looks.mjs /lovelace/0 halcyon-light-card   the first match of a CSS selector, looked for through shadow roots
//   after those, any of: out=looks.png  width=1280  height=900  scale=1  wait=700  across=4  themes="Halcyon "
// HA_TOKEN is a long-lived access token of the test install (your profile there, Security). Never one of the home you live in.
// HA_URL is the test install's address, http://localhost:8123 if it isn't given.
// Home Assistant keeps the picked theme for the user, not for the browser, so the theme of the token's user changes while this runs.
// It is put back as it was at the end, also when this is stopped early.
// Needs Node 22 or newer and Chrome, Chromium or Edge, and nothing else. Set CHROME to the browser's path if it isn't found.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { browser } from "./chrome.mjs";

const stop = (text, code = 2) => { console.error(text); process.exit(code); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KNOWN = ["out", "width", "height", "scale", "wait", "across", "themes"];
const [page, ...more] = process.argv.slice(2), words = more.filter((w) => /^\w+=/.test(w));
const opt = Object.fromEntries(words.map((w) => [w.slice(0, w.indexOf("=")), w.slice(w.indexOf("=") + 1)])), selector = more.find((w) => !words.includes(w)) || "";
const token = process.env.HA_TOKEN, out = path.resolve(opt.out || "looks.png"), scale = +(opt.scale || 1), settle = +(opt.wait || 700), across = +(opt.across || 4), prefix = opt.themes ?? "Halcyon ";
let wide = +(opt.width || 1280), high = +(opt.height || 900);
if (!page?.startsWith("/")) stop("Which page? For example: node tests/looks.mjs /lovelace/0");
const odd = Object.keys(opt).find((k) => !KNOWN.includes(k));
if (odd) stop(`There is no ${odd}=. There are: ${KNOWN.join(", ")}.`);
if ([wide, high, scale, across].some((n) => !(n > 0)) || !(settle >= 0)) stop("width, height, scale, across and wait each take a number.");
if (!token) stop("Set HA_TOKEN to a long-lived access token of your test Home Assistant: your profile there, Security, Long-lived access tokens.");
if (typeof WebSocket === "undefined") stop("This needs Node 22 or newer.");
let base;
try { base = new URL(process.env.HA_URL || "http://localhost:8123").origin; } catch { stop(`HA_URL is not an address: ${process.env.HA_URL}`); }
try { await fetch(`${base}/manifest.json`, { signal: AbortSignal.timeout(8000) }); } catch { stop(`No Home Assistant answers at ${base}. Set HA_URL to your test install's address.`); }

// Home Assistant, over its own socket: it says whether the token is good, and it holds the theme this user picked
const home = new WebSocket(`${base.replace(/^http/, "ws")}/api/websocket`), answers = new Map(); let asking = 0;
await new Promise((ok) => {
  home.onerror = () => stop(`Home Assistant at ${base} did not open its socket.`);
  home.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.type === "auth_required") home.send(JSON.stringify({ type: "auth", access_token: token }));
    else if (d.type === "auth_invalid") stop("Home Assistant did not take HA_TOKEN. Make a new long-lived access token in your profile there, under Security.");
    else if (d.type === "auth_ok") ok();
    else if (answers.has(d.id)) { answers.get(d.id)(d); answers.delete(d.id); } };
});
const ask = (message) => new Promise((ok) => { answers.set(++asking, ok); home.send(JSON.stringify({ id: asking, ...message })); });
const picked = async () => JSON.stringify((await ask({ type: "frontend/get_user_data", key: "theme" })).result?.value ?? null);
const mine = await picked();
const back = async () => { if (await picked() !== mine) await ask({ type: "frontend/set_user_data", key: "theme", value: JSON.parse(mine) }); };

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "halcyon-looks-"));
const chrome = spawn(browser(), ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", "--remote-debugging-port=0", `--user-data-dir=${profile}`, ...(process.env.CI ? ["--no-sandbox"] : []), "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
// however this ends, the browser goes and so does its folder, which holds the sign-in
process.on("exit", () => { chrome.kill(); try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* the system clears its temp folder */ } });
let done = false;
const leave = (code, text) => { done = true; if (text) console.error(text); chrome.kill(); setTimeout(() => process.exit(code), 300); return new Promise(() => {}); };
// Stopped early, by Ctrl+C, the time limit or a browser that closed: the browser goes first, so that its page can't save a theme again, and then the theme is put back
const giveUp = async (code, text) => { if (done) return; done = true; chrome.kill(); await Promise.race([sleep(300).then(back).catch(() => {}), sleep(4000)]); leave(code, text); };
setTimeout(() => giveUp(1, "No picture after 3 minutes."), 180e3);
process.on("SIGINT", () => giveUp(130)); process.on("SIGTERM", () => giveUp(143));
chrome.on("error", (e) => giveUp(2, `The browser didn't start: ${e.message}`));
chrome.on("exit", () => giveUp(1, "The browser closed early."));

// The browser is told what to do over its debugging socket: each message gets an answer with the same id
const address = await new Promise((ok) => { let said = ""; chrome.stderr.on("data", (d) => { said += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(said); if (m) ok(m[1]); }); });
const socket = new WebSocket(address), asked = new Map(); let count = 0;
await new Promise((ok) => { socket.onopen = ok; });
socket.onmessage = (m) => { const d = JSON.parse(m.data), [ok, no] = asked.get(d.id) || []; if (!ok) return; asked.delete(d.id); if (d.error) no(new Error(d.error.message)); else ok(d.result); };
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { asked.set(++count, [ok, no]); socket.send(JSON.stringify({ id: count, method, params, sessionId })); });
const { targetId } = await send("Target.createTarget", { url: "about:blank" }), { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
const tab = (method, params) => send(method, params, sessionId);
// A function run in the page. What it needs is handed over as arguments and never written into its code, so a selector or a theme's name can't change what runs
const inPage = async (fn, ...args) => {
  const { result: { objectId } } = await tab("Runtime.evaluate", { expression: "globalThis" });
  const r = await tab("Runtime.callFunctionOn", { objectId, functionDeclaration: String(fn), arguments: args.map((value) => ({ value })), awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value;
};
// The functions that run there. Each one's own text is sent over, so they can use only their arguments and what a page has
const signIn = (tokens) => localStorage.setItem("hassTokens", tokens);
const href = () => location.href;
// the card, wherever it is among the shadow roots, brought into view; gives back where it is on the page
const find = (want) => { const is = (el) => (want ? el.matches(want) : /^halcyon-.+-card$/.test(el.localName));
  const deep = (root) => { for (const el of root.querySelectorAll("*")) { if (is(el)) return el; const inside = el.shadowRoot && deep(el.shadowRoot); if (inside) return inside; } return null; };
  const el = deep(document); if (!el) return null; el.scrollIntoView({ block: "center" }); const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, name: el.localName }; };
const themesOf = (start) => Object.entries(document.querySelector("home-assistant").hass.themes.themes).filter(([name]) => name.startsWith(start)).map(([name, t]) => [name, ["light", "dark"].filter((mode) => !t.modes || mode in t.modes)]);
const setTheme = (detail) => { document.querySelector("home-assistant").dispatchEvent(new CustomEvent("settheme", { detail })); };
const show = async (html) => { document.documentElement.innerHTML = html; await Promise.all([...document.images].map((i) => i.decode())); const r = document.body.firstElementChild.getBoundingClientRect(); return { width: Math.ceil(r.width), height: Math.ceil(r.height) }; };
const size = (width, height) => tab("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });
await tab("Page.enable"); await tab("Runtime.enable"); await size(wide, high);

// Signed in the way Home Assistant's own page keeps a sign-in: left on a small page of the same site first
await tab("Page.navigate", { url: `${base}/manifest.json` }); await sleep(500);
await inPage(signIn, JSON.stringify({ access_token: token, token_type: "Bearer", expires_in: 1800, hassUrl: base, clientId: `${base}/`, expires: Date.now() + 36e5, refresh_token: "" }));
await tab("Page.navigate", { url: base + page });

let box, was = "";
for (let i = 0; i < 80; i++) { // until it is there and has stopped moving, or 40 seconds
  await sleep(500);
  try { if (/\/auth\/authorize/.test(await inPage(href))) await leave(2, "Home Assistant's page asks to sign in: it did not take HA_TOKEN."); box = await inPage(find, selector); } catch { box = null; /* the page is still loading */ }
  const now = JSON.stringify(box); if (box?.width && now === was) break; was = now;
}
if (!box?.width) await leave(1, `Nothing to draw: ${selector ? `no ${selector}` : "no Halcyon card"} on ${base}${page}`);
// a card taller than the window gets a taller window
if (box.height + 80 > high) { high = Math.ceil(box.height) + 160; await size(wide, high); await sleep(800); }

const themes = await inPage(themesOf, prefix);
if (!themes.length) await leave(1, `That Home Assistant has no theme that starts with "${prefix}". Is Halcyon set up there?`);
const tiles = []; let failed;
try {
  for (const [name, modes] of themes) for (const mode of ["light", "dark"]) {
    // a theme with one mode, like Night, leaves the other place empty, so that light stays left of dark all the way down
    if (!modes.includes(mode)) { tiles.push(null); continue; }
    await tab("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: mode }] });
    await inPage(setTheme, { theme: name, dark: mode === "dark" }); await sleep(settle);
    const at = await inPage(find, selector), pad = 12; if (!at?.width) throw new Error(`the card was gone in ${name}, ${mode}`);
    const clip = { x: Math.max(0, at.x - pad), y: Math.max(0, at.y - pad), width: at.width + 2 * pad, height: at.height + 2 * pad, scale: 1 };
    const { data } = await tab("Page.captureScreenshot", { format: "png", clip, captureBeyondViewport: true });
    tiles.push({ label: `${name.replace(/^Halcyon /, "")} ${mode}`, width: clip.width, data });
  }
} catch (e) { failed = e; }
// Home Assistant's page goes first, so that it can't save a theme again, and then the theme is put back
await tab("Page.navigate", { url: "about:blank" }); await sleep(300); await back();
if (failed) await leave(1, `It stopped: ${failed.message}`);

// The pictures side by side on a page of their own, each under its name, and one picture of that page
const sheet = `<body style="margin:0;background:#7f7f7f"><div style="padding:8px;width:max-content;display:grid;grid-template-columns:repeat(${Math.min(across, tiles.length)},max-content);gap:8px;align-items:start;justify-items:start;font:12px/1.3 system-ui,sans-serif">${
  tiles.map((t) => !t ? "<span></span>" : `<figure style="margin:0"><figcaption style="padding:3px 8px;background:#1c1c1c;color:#fff">${t.label.replace(/[<&]/g, "")}</figcaption><img src="data:image/png;base64,${t.data}" style="display:block;width:${t.width}px"></figure>`).join("")}</div></body>`;
const all = await inPage(show, sheet);
await size(all.width, all.height);
const { data } = await tab("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, ...all, scale: 1 }, captureBeyondViewport: true });
fs.writeFileSync(out, Buffer.from(data, "base64"));
console.log(`${box.name} in ${tiles.filter(Boolean).length} looks: ${out}`);
await leave(0);
