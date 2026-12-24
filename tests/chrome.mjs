// Finds Chrome, Chromium or Edge on this computer, for the tests and tools that draw in a real browser.
// Set CHROME to the browser's path if it isn't found.
import fs from "node:fs";
import path from "node:path";

export function browser() {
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
