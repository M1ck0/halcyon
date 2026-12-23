// Taps the cards in a headless browser and checks which service each tap calls. The tests are in tests/browser/taps.js.
//   node tests/test_cards.mjs            all of them
//   node tests/test_cards.mjs remote     only tests with "remote" in their name
// HALCYON_FRONTEND=folder takes the scripts from there, such as the smaller copies browsers get (see test_slim.py).
// Needs Node and Chrome, Chromium or Edge, and nothing else. Set CHROME to the browser's path if it isn't found.
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), FRONTEND = path.resolve(process.env.HALCYON_FRONTEND || path.join(HERE, "..", "custom_components", "halcyon", "frontend"));
const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css" };
const LIMIT = 90; // seconds
const PICTURE = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64"); // one pixel

function browser() {
  if (process.env.CHROME) return process.env.CHROME;
  const names = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "chrome"];
  const found = [
    ...(process.env.PATH || "").split(path.delimiter).flatMap((dir) => names.flatMap((n) => [path.join(dir, n), path.join(dir, `${n}.exe`)])),
    ...["Google Chrome", "Chromium", "Microsoft Edge"].map((n) => `/Applications/${n}.app/Contents/MacOS/${n}`),
    ...[process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"]].filter(Boolean).flatMap((dir) => [path.join(dir, "Google/Chrome/Application/chrome.exe"), path.join(dir, "Microsoft/Edge/Application/msedge.exe")]),
  ].find((f) => fs.existsSync(f));
  if (!found) { console.error("No Chrome, Chromium or Edge found. Set CHROME to the path of one."); process.exit(2); }
  return found;
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "halcyon-test-"));
let chrome, log = "", over = false, now = "", started = 0;
function finish(code) {
  if (over) return; over = true;
  clearTimeout(timer); server.close(); server.closeAllConnections?.();
  const leave = () => { try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* the system clears its temp folder */ } process.exit(code); };
  if (!chrome || chrome.exitCode !== null) leave(); else { chrome.once("exit", leave); chrome.kill(); }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "POST" && url.pathname === "/results") {
    let body = ""; req.on("data", (d) => { body += d; });
    req.on("end", () => {
      res.end();
      const { results, buttons } = JSON.parse(body), bad = results.filter((r) => r.problem);
      for (const r of bad) console.log(`FAILED ${r.name}\n  ${r.problem.replaceAll("\n", "\n  ")}`);
      if (!results.length) console.log("No test has that in its name.");
      else console.log(`${results.length - bad.length} of ${results.length} tests passed, ${buttons} buttons tapped one by one`);
      finish(bad.length || !results.length ? 1 : 0);
    });
    return;
  }
  // the page names each test as it starts, so a run that never ends can say where it stopped
  if (req.method === "POST" && url.pathname === "/now") { let body = ""; req.on("data", (d) => { body += d; }); req.on("end", () => { now = body; started++; res.end(); }); return; }
  if (url.pathname === "/") { res.setHeader("content-type", "text/html"); res.end('<!doctype html><meta charset="utf-8"><body><script type="module" src="/tests/taps.js"></script>'); return; }
  // made-up cameras: .ok has a picture, .wait never answers, and a number is the error Home Assistant gives
  const cam = /^\/api\/camera_proxy(_stream)?\/camera\.(\w+)$/.exec(url.pathname);
  if (cam) {
    const [, stream, kind] = cam;
    if (kind === "wait") return;
    if (kind !== "ok") { res.statusCode = +kind; res.end(); return; }
    if (!stream) { res.setHeader("content-type", "image/png"); res.end(PICTURE); return; }
    res.setHeader("content-type", "multipart/x-mixed-replace; boundary=frame");
    const frame = () => res.write(Buffer.concat([Buffer.from(`--frame\r\nContent-Type: image/png\r\nContent-Length: ${PICTURE.length}\r\n\r\n`), PICTURE, Buffer.from("\r\n")]));
    frame(); const t = setInterval(frame, 200); res.on("close", () => clearInterval(t)); return;
  }
  if (url.pathname === "/themes.yaml") { const g = path.join(HERE, "..", "docs", "themes", "gallery"); res.end(Buffer.concat([fs.readFileSync(path.join(HERE, "..", "custom_components", "halcyon", "themes", "halcyon.yaml")), ...fs.readdirSync(g).filter((f) => f.endsWith(".yaml")).map((f) => fs.readFileSync(path.join(g, f)))])); return; }
  const [, top, ...rest] = url.pathname.split("/"), root = { halcyon_static: FRONTEND, tests: path.join(HERE, "browser") }[top], file = root && path.join(root, ...rest);
  if (!file?.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream"); res.end(fs.readFileSync(file));
});
const timer = setTimeout(() => { console.error(`No result after ${LIMIT} seconds. ${started ? `Test ${started} never ended: ${now}` : "No test started."}\nWhat the browser said:\n${log.slice(-3000)}`); finish(1); }, LIMIT * 1000);

server.listen(0, "127.0.0.1", () => {
  const only = process.argv[2] ? `?only=${encodeURIComponent(process.argv[2])}` : "";
  // --expose-gc: a test asks the browser to clean up, to see that a card that left the page is let go
  chrome = spawn(browser(), ["--headless=new", "--disable-gpu", "--no-first-run", "--enable-logging=stderr", "--window-size=1280,900", "--js-flags=--expose-gc", `--user-data-dir=${profile}`,
    ...(process.env.CI ? ["--no-sandbox"] : []), `http://127.0.0.1:${server.address().port}/${only}`], { stdio: ["ignore", "ignore", "pipe"] });
  chrome.stderr.on("data", (d) => { log += d; });
  chrome.on("error", (e) => { console.error(`The browser didn't start: ${e.message}`); finish(2); });
  chrome.on("exit", (code) => { if (!over) { console.error(`The browser closed early (${code}).\n${log.slice(-3000)}`); finish(1); } });
});
