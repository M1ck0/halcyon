// For Home Assistant before 2026.12 only. Those releases can load Halcyon's scripts before they put their own element
// registry in place (the 2026.11 ones and newer wait), and whatever Halcyon registered by then was lost: now and then a
// page said "Timeout waiting for strategy element ll-strategy-dashboard-halcyon to be registered". So there Halcyon loads
// each script through this file, which waits until Home Assistant has registered its first element. ?src= is the script.
const src = new URL(import.meta.url).searchParams.get("src") || "";
if (src.startsWith("/halcyon_static/")) customElements.whenDefined("home-assistant").then(() => import(src));
