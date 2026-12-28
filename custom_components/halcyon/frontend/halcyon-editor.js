// The editors of Halcyon's cards and dashboards: the form in "Edit card", its colour field, the dashboard's settings and the
// Canvas card's studio. halcyon-cards.js loads this file the first time an editor opens (loadEditor there), so a page that
// only shows cards never reads it. What it uses of that file is on window.__halcyonShared.
(() => {
  if (window.__halcyonEditor) return;
  window.__halcyonEditor = true;
  const { cvSlide, esc, num, hexOf, inkFor, px, BUSY_DEF, isObj, PLAYERS, FAV_TYPES, word, landKey, popupHost, idOf, plain, OBJ, TXT, BOOL,
    IC, NUM, ENT, SEL, LIST, GROUP, groupOf, hex6, KINDS, CV, cvAt, cvCols, cvRow, cvBack, cvRows, cvWide, cvFree, CV_FULL, CV_COLORS, cvColor, CV_FOCUS,
    cvRowRoom, cvPoly, gradOf } = window.__halcyonShared;
  // the Canvas card's own, from halcyon-card-canvas.js: there once its studio opens, and other cards' editors do without
  let cvOn, cvHolds, cvLayer, cvRoom, cvPhone, CV_MIX, CV_TAP, CV_PARTS, cvPopTitle, cvFromEntity, cvDayNum, cvChoiceList, cvSeries, cvDevs;

  // ---------- The visual editor every Halcyon card uses: the card's own form (getConfigForm), made safe for settings the
  // form can't draw. Chips and tiles with their own options ({entity, name, icon}) show by their device and keep those
  // options when you add, remove or reorder; a value richer than its field (a background for each part of the day) gets a
  // YAML box instead of "[object Object]"; a message with a template gets a code box. Empty fields leave the YAML.
  const isTpl = (v) => typeof v === "string" && /\{[{%]/.test(v);
  const fitsAll = (fields, o) => Object.entries(fields).every(([k, f]) => o[k] == null || fits(f.selector, o[k]));
  const fits = (sel, v) => {
    // rows of a list (a plain ID stands for { entity: ID }) and a group of fields: each value has to fit its own field
    if (sel.object?.fields) return sel.object.multiple ? Array.isArray(v) && v.every((x) => (typeof x === "string" && "entity" in sel.object.fields) || (plain(x) && fitsAll(sel.object.fields, x)))
      : plain(v) && fitsAll(sel.object.fields, v);
    if (sel.object || sel.template) return true;
    if (sel.ui_action) return plain(v);
    if (sel.media) return typeof v === "string" || (plain(v) && typeof v.media_content_id === "string");
    if (sel.entity) return sel.entity.multiple ? Array.isArray(v) && v.every((x) => typeof idOf(x) === "string") : typeof v === "string";
    if (sel.text?.multiple || sel.select?.multiple) return Array.isArray(v) && v.every((x) => typeof x === "string");
    if (sel.boolean) return typeof v === "boolean";
    if (sel.number) return typeof v === "number" || (typeof v === "string" && v !== "" && !isNaN(v));
    return typeof v === "string" || typeof v === "number";
  };
  const KEY_NAMES = { up: "Up", down: "Down", left: "Left", right: "Right", ok: "OK", back: "Back", home: "Home", vol_up: "Volume up", vol_down: "Volume down", mute: "Mute", play_pause: "Play and pause" };
  const OPT = {
    fluid: ["Fluid layout", BOOL, "In a narrow space the card stands up instead of squeezing what is side by side."],
    color: ["Colour", TXT, "Any colour, for example #7cc4ff. Empty: the theme's accent."],
    color_ink: ["Text on that colour", TXT, "The colour of text and icons on it. Empty: picked to stay readable."],
    css: ["Your own styles (CSS)", { text: { multiline: true } }, "Styles added inside this card, for example ha-card { min-height: 240px; }"],
    popups: ["Pop-ups", OBJ, "Per entity, what its pop-up shows: popups: { light.desk: { name: Desk lamp } }."],
    more_info: ["Pop-up", OBJ, "This card's own pop-up options."],
    locale: ["Language", TXT, "For days and times, for example en-GB. Empty: your profile's language."],
    play: ["Play action", GROUP("mdi:play-circle-outline", [["action", "Action", TXT, "Such as script.play_title. Its data can use {title}, {season} and {episode}."], ["data", "Data", OBJ],
      ["busy", "Words while it starts", TXT], ["busy_seconds", "For how many seconds", NUM]])],
    favorites: ["Favourites", LIST([["name", "Name", TXT], ["media_content_id", "Link or ID", TXT], ["media_content_type", "What the link is", { select: { mode: "dropdown", custom_value: true, options: FAV_TYPES } }],
      ["image", "Picture", TXT, "A link to a picture."], ["icon", "Icon when there's no picture", IC], ["target", "Always play on", PLAYERS]], "name"), "What to play with one tap, on this player unless you pick another."],
    favorites_title: ["Favourites heading", TXT, "Empty: Favourites."],
    now_apps: ["Apps", LIST([["id", "App id", TXT, true], ["name", "Name", TXT], ["icon", "Icon", IC], ["logo", "Link to its logo", TXT], ["color", "Colour", TXT]], "name", "id"), "A name and a logo for each app on the TV."],
    phone_head: ["Page header on a phone", BOOL, "On a phone, where the top bar is hidden, the card starts with the page's title and buttons."],
    bell: ["Bell opens", TXT, "A page address, for example /config/repairs."],
    phone_media: ["Short list of what plays on a phone", BOOL, "On a phone, a row for each player that plays, instead of the large player. A tap opens that player."],
    phone_now: ["Phone summary", GROUP("mdi:cellphone-text", [["inside", "Inside temperature", ENT("sensor")], ["humidity", "Inside humidity", ENT("sensor")],
      ["inside_name", "Room name", TXT, "Shown when there is no humidity."],
      ["running", "Devices that count as running", LIST([["entity", "Device", ENT(), true], ["name", "Name", TXT], ["icon", "Icon", IC]], "name", "entity")],
      ["alerts", "A row when a value is low", LIST([["entity", "Reading", ENT(), true], ["name", "Name", TXT], ["below", "Below", NUM], ["unit", "Unit", TXT]], "name", "entity")],
      ["offline", "A row when off or offline", LIST([["entity", "Device or reading", ENT(), true], ["name", "Name", TXT]], "name", "entity")],
      ["comfort", "Colder or warmer than you like", { object: { fields: { climate: { label: "Thermostat", selector: ENT("climate") }, margin: { label: "By at least", selector: NUM } } } }]])],
    colors: ["A colour for each kind", BOOL, "On: a tile that is on takes its kind's colour. Off: every tile takes the theme's accent.", true],
    speakers: ["Speakers to group with", { entity: { multiple: true, filter: { domain: "media_player" } } }, "Empty: every speaker of the same integration that can play in step."],
    area: ["Room name", TXT, "Shown with the reading. Empty: the device's room."],
    humidity: ["Humidity", { entity: { domain: "sensor" } }],
    top: ["Devices listed", { number: { min: 1, max: 12, mode: "box" } }, "How many of the biggest users are listed. Empty: 4."],
    tariff: ["Tariff", GROUP("mdi:cash-clock", [["day_price", "Day price", TXT, "A price, such as 0.25, or a reading that holds the price."], ["night_price", "Night price", TXT, "Empty: one price all day."],
      ["night_from", "Night from", TXT, "Such as 23:00."], ["night_to", "Night until", TXT, "Such as 07:00."], ["cheap_sunday", "Cheap Sunday", ENT(), "A switch that is on on cheap Sundays."]])],
    cost: ["What it costs", GROUP("mdi:cash", [["today", "Today", ENT("sensor")], ["week", "This week", ENT("sensor")], ["month", "This month", ENT("sensor")]])],
    button: ["Header button", GROUP("mdi:gesture-tap-button", [["entity", "Device to switch", ENT()], ["name", "Name", TXT], ["name_on", "Name while on", TXT], ["icon", "Icon", IC],
      ["action", "Action", TXT, "Instead of a device: a script to run, such as script.tv_on."], ["data", "Data", OBJ], ["path", "Page to open", TXT]])],
    aspect: ["Shape", { select: { mode: "dropdown", custom_value: true, options: ["16/9", "21/9", "4/3", "3/2", "1/1", "3/4"] } }, "Width / height of the main card. Type your own, such as 5/4."],
    height: ["Height", TXT, "The main card's height, for example 420px or 60vh."],
    flat: ["No frame", BOOL, "The main card sits on the page without its own background."],
    more: ["More cards", OBJ, "Cards under the main one."],
    joined: ["Joined", BOOL, "The main card and the side panel as one."],
    long: ["Long side panel", BOOL, "The side panel scrolls with the page instead of inside itself."],
    detail: ["Full view", BOOL, "Everything this card can show, as in its pop-up."],
    recent: ["Recently played", { entity: {} }],
    now: ["Now playing", { entity: {} }],
    now_app: ["Only for this app", TXT, "An app id: Now playing shows only while it runs."],
    artwork: ["Artwork from", ENT(), "An image or a sensor with a picture to show in place of the player's own, such as a video's thumbnail."],
    lookup: ["Look up titles", BOOL, "Finds a film's or a series' poster and details by its title."],
    title: ["Title", TXT], subtitle: ["Subtitle", TXT],
    status_on: ["Status when on", TXT], status_off: ["Status when off", TXT], play_where: ["Plays on", TXT, "Shown under the play buttons, for example on TV."],
    actions: ["Buttons", LIST([["name", "Name", TXT], ["icon", "Icon", IC], ["action", "Action", TXT, true], ["data", "Data", OBJ], ["toast", "Message after", TXT]], "name", "action"), "More buttons beside Play."],
    commands: ["Keys", GROUP("mdi:remote", Object.entries(KEY_NAMES).map(([k, l]) => [k, l, TXT])), "The command each key sends. Empty: the TV's own."],
    apps: ["Apps", { text: { multiple: true } }, "Names from the TV's list of apps."],
    videos: ["Own videos", GROUP("mdi:video-outline", [["sun", "Sun"], ["pcloud", "Some clouds"], ["cloud", "Cloudy"], ["cloudnight", "Cloudy night"], ["night", "Clear night"], ["rain", "Rain"],
      ["snow", "Snow"], ["fog", "Fog"], ["wind", "Wind"]].map(([k, l]) => [k, l, TXT, "A link to a video."])), "A video for each kind of sky, in place of Halcyon's."],
    style: ["Look", SEL(["totals", "Totals"], ["cards", "Cards (whole page)"]), "Empty: the usual one."], lead: ["Starts with", SEL(["speedtest", "The speed test"]), "Empty: the speed now."],
    statistic: ["Statistic", TXT, "A statistic id, for energy kept as a statistic, not a sensor."], device: ["Device", TXT, "Sent with each key, for remotes with several devices (Harmony, Broadlink)."],
    icon: ["Icon", IC], status: ["Status line", { text: { multiline: true } }, "Your own words."], camera: ["Camera", ENT("camera")], apps_style: ["Apps as", SEL(["chips", "Small buttons"])],
    test_every: ["Tests run", TXT, "Shown as text, for example every 6 hours."],
    traffic_title: ["Traffic title", TXT], traffic_note: ["Traffic note", TXT], entities_title: ["List title", TXT], entities_path: ["List opens", TXT, "A page address."],
    hours_to_show: ["Hours of history", { number: { min: 1, max: 168, mode: "box" } }], hours: ["Hours", { number: { min: 1, max: 168, mode: "box" } }],
    rows_title: ["Rows heading", TXT, "Empty: Options."], status_title: ["Status heading", TXT, "Empty: Status."],
    entities: ["Devices and readings", { entity: { multiple: true } }], card: ["Main card", OBJ, "Any card, in YAML."], side: ["Side panel", OBJ, "A device panel's settings, in YAML."],
    zones: ["Zones", { entity: { multiple: true, domain: "zone" } }, "Empty: every zone."],
    kinds: ["Names of kinds", GROUP("mdi:shape-outline", [["series", "Series", TXT], ["movie", "Films", TXT]])],
  };
  const HIDDEN = new Set(["type", "grid_options", "view_layout", "layout_options", "visibility", "card_mod", "close", "color", "color_ink", "look"]);
  // The Style section of every card's editor: names, kinds and what a value means; left as the theme's, nothing is saved
  const COL = { halcyon_colour: {} }, PCT = (min, max) => ({ number: { min, max, step: 5, mode: "slider", unit_of_measurement: "%" } });
  // A colour field for the editors: a swatch that opens the colour picker, the hex code to type or paste, a row of colours one tap
  // away (the theme's own first), and the way back to the theme's colour. Home Assistant's form shows it for { halcyon_colour: {} };
  // selector.halcyon_colour.theme is the theme's colour (shown when the value is empty), .palette the theme's colours.
  const VIVID = ["#f97316", "#ef4444", "#ec4899", "#a855f7", "#3b82f6", "#06b6d4", "#22c55e", "#eab308"];
  if (!customElements.get("ha-selector-halcyon_colour")) customElements.define("ha-selector-halcyon_colour", class extends HTMLElement {
    constructor() {
      super();
      const r = this.attachShadow({ mode: "open" });
      r.innerHTML = `<style>
        :host { display: block; }
        .lab { font-size: 13.5px; font-weight: calc(550 + var(--halcyon-weight-shift, 0)); color: var(--halcyon-text, var(--primary-text-color)); margin: 0 0 8px 2px; display: flex; align-items: center; gap: 8px; }
        .lab b { font: inherit; flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .row { display: flex; gap: 8px; align-items: center; }
        .sw { position: relative; flex: 0 0 auto; inline-size: 38px; block-size: 38px; border-radius: calc(10px * var(--halcyon-round, 1)); background: var(--c, transparent); cursor: pointer;
          box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--halcyon-text, #888) 22%, transparent); }
        .sw:focus-within { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--halcyon-text, #888) 22%, transparent), 0 0 0 3px color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 35%, transparent); }
        .pick { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; opacity: 0; cursor: pointer; border: 0; padding: 0; }
        .hex { flex: 1; min-inline-size: 0; block-size: 38px; box-sizing: border-box; padding: 0 12px; border-radius: calc(10px * var(--halcyon-round, 1));
          border: var(--halcyon-line-width, 1px) solid var(--halcyon-line, var(--divider-color)); background: color-mix(in srgb, var(--halcyon-surface-2, transparent) 55%, transparent);
          color: var(--halcyon-text, var(--primary-text-color)); font: 500 14px/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace; letter-spacing: .02em; text-transform: uppercase; outline: none;
          transition: border-color .15s, box-shadow .15s; }
        .hex:hover { border-color: color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 28%, transparent); }
        .hex:focus { border-color: var(--halcyon-accent, var(--primary-color)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 24%, transparent); }
        .hex[aria-invalid=true] { border-color: var(--error-color, #e5484d); }
        .tag { flex: 0 0 auto; font-size: 11.5px; font-weight: 600; padding: 3px 8px; border-radius: 999px; border: 0; font-family: inherit;
          color: var(--halcyon-muted, var(--secondary-text-color)); background: color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 8%, transparent); }
        button.tag { cursor: pointer; color: var(--halcyon-accent-text, var(--primary-color)); background: color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 14%, transparent); }
        button.tag:hover { background: color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 22%, transparent); }
        button.tag:focus-visible, .dot:focus-visible { outline: 2px solid var(--halcyon-accent-text, var(--primary-color)); outline-offset: 2px; }
        .dots { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 10px; }
        .dot { inline-size: 18px; block-size: 18px; border-radius: 50%; border: 0; padding: 0; cursor: pointer; background: var(--c);
          box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--halcyon-text, #888) 25%, transparent); }
        .dot[aria-pressed=true] { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--halcyon-text, #888) 25%, transparent), 0 0 0 2px var(--halcyon-surface, var(--card-background-color)), 0 0 0 4px var(--halcyon-accent, var(--primary-color)); }
        .gap { inline-size: 1px; align-self: stretch; margin: 2px 2px; background: var(--halcyon-line, var(--divider-color)); }
        .help { font-size: 12.5px; color: var(--halcyon-muted, var(--secondary-text-color)); margin: 8px 2px 0; }
        .help:empty { display: none; }
      </style><div class="lab"><b></b><span class="tag" hidden>Theme</span><button type="button" class="tag back" hidden>Use theme</button></div>
      <div class="row"><label class="sw"><input class="pick" type="color" tabindex="-1" aria-hidden="true"></label><input class="hex" spellcheck="false" autocomplete="off" maxlength="7"></div>
      <div class="dots" role="group"></div><div class="help"></div>`;
      const $ = (q) => r.querySelector(q);
      this._e = { lab: $(".lab b"), tag: $("span.tag"), back: $(".back"), sw: $(".sw"), pick: $(".pick"), hex: $(".hex"), dots: $(".dots"), help: $(".help") };
      this._e.pick.addEventListener("input", () => { this._picking = true; this._set(this._e.pick.value); });
      this._e.pick.addEventListener("change", () => { this._picking = false; this._set(this._e.pick.value); });
      this._e.pick.addEventListener("blur", () => { this._picking = false; });
      this._e.hex.addEventListener("input", () => { const h = hex6(this._e.hex.value); this._e.hex.setAttribute("aria-invalid", String(!h && this._e.hex.value !== "")); if (h) this._set(h, true); });
      this._e.hex.addEventListener("blur", () => { this._e.hex.removeAttribute("aria-invalid"); this._draw(); });
      this._e.hex.addEventListener("keydown", (e) => { if (e.key === "Enter") this._e.hex.blur(); });
      this._e.sw.addEventListener("click", () => this._e.pick.click());
      this._e.back.addEventListener("click", () => this._set(""));
      this._e.dots.addEventListener("click", (e) => { const d = e.target.closest(".dot"); if (d) this._set(d.dataset.c); });
    }
    set hass(h) {} set required(v) {} set disabled(v) { this._e.hex.disabled = this._e.pick.disabled = !!v; }
    set label(v) { this._e.lab.textContent = v ?? ""; this._e.hex.setAttribute("aria-label", `${v ?? ""}, hex code`); this._e.dots.setAttribute("aria-label", `${v ?? ""}: quick colours`); }
    set helper(v) { this._e.help.textContent = v ?? ""; }
    set selector(v) { this._sel = v?.halcyon_colour || {}; this._draw(); }
    set value(v) { this._v = v; this._draw(); }
    get value() { return this._v; }
    _now() { return hex6(this._v) || hex6(this._sel?.theme) || "#000000"; }
    _draw() {
      const e = this._e; if (!e) return;
      const now = this._now(), theme = hex6(this._sel?.theme), isTheme = !hex6(this._v) || (theme && now === theme);
      e.sw.style.setProperty("--c", now); if (!this._picking && e.pick.value.toLowerCase() !== now.toLowerCase()) e.pick.value = now;
      if (this.shadowRoot.activeElement !== e.hex) e.hex.value = now.toUpperCase();
      e.tag.hidden = !isTheme || !theme; e.back.hidden = isTheme || !theme;
      // one row of eight: up to four of the theme's colours (near-twins dropped, such as two dark greys), then vivid ones
      const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), far = (a, b) => rgb(a).reduce((n, v, i) => n + Math.abs(v - rgb(b)[i]), 0) > 60;
      const pal = []; for (const c of (this._sel?.palette || []).map(hex6).filter(Boolean)) if (pal.length < 4 && pal.every((p) => far(p, c))) pal.push(c);
      const viv = VIVID.filter((c) => pal.every((p) => far(p, c))).slice(0, 8 - pal.length);
      const key = pal.join() + "|" + viv.join();
      if (e.dots._key !== key) {
        e.dots._key = key;
        const dot = (c, t) => `<button type="button" class="dot" data-c="${c}" style="--c:${c}" aria-label="${t} ${c}" title="${c.toUpperCase()}"></button>`;
        e.dots.innerHTML = pal.map((c) => dot(c, "Theme colour")).join("") + (pal.length ? '<i class="gap"></i>' : "") + viv.map((c) => dot(c, "Colour")).join("");
      }
      for (const d of e.dots.querySelectorAll(".dot")) d.setAttribute("aria-pressed", String(d.dataset.c === now));
    }
    _set(v, typing) {
      this._v = v; if (!typing) this._draw(); else { const now = this._now(); this._e.sw.style.setProperty("--c", now); if (!this._picking) this._e.pick.value = now; }
      this.dispatchEvent(new CustomEvent("value-changed", { detail: { value: v }, bubbles: true, composed: true }));
    }
  });
  const LOOK = [
    ["Colours", "mdi:palette-outline", [
      ["accent", "Accent", COL, "Buttons, bars, and tiles that are on"],
      ["accent_ink", "Text on the accent", COL, "Readable on the accent unless you pick one"],
      ["background", "Card background", COL],
      ["gradient_1", "Gradient, first colour", COL, "The card fades from this colour. One is enough: the other end is then the card's own"],
      ["gradient_2", "Gradient, second colour", COL, "The card fades to this colour"],
      ["gradient_dir", "Gradient direction", { select: { mode: "dropdown", options: [{ value: "down", label: "Downwards" }, { value: "up", label: "Upwards" }, { value: "right", label: "To the right" }, { value: "left", label: "To the left" }, { value: "diagonal", label: "Diagonal, down" }, { value: "diagonal_up", label: "Diagonal, up" }] } }],
      ["tiles", "Tiles and fields", COL, "The boxes inside the card"],
      ["tiles_ink", "Text on tiles", COL, "Text and icons on those boxes"],
      ["text", "Text", COL],
      ["secondary", "Secondary text", COL, "Labels, hints and states"],
      ["border", "Border", COL],
      ["gradients", "Gradients", { select: { mode: "dropdown", options: [{ value: "theme", label: "As in the theme menu" }, { value: "on", label: "On" }, { value: "off", label: "Off" }] } }, "A soft shine on buttons and tiles in colour"],
      // Room and Devices: a colour for each kind of device while it is on (heating, fans, ...)
      ...KINDS.map(([name, label, , help]) => [name, label, COL, help]), ...KINDS.map(([name, label, , help]) => [`${name}_off`, label, COL, help]),
    ]],
    ["Shape and spacing", "mdi:shape-outline", [
      ["corners", "Card corners", { number: { min: 0, max: 48, step: 1, mode: "slider", unit_of_measurement: "px" } }],
      ["roundness", "Inner corners", PCT(0, 200), "Tiles, buttons and fields. 100% is the theme's own"],
      ["padding", "Padding", PCT(25, 200), "Space inside the card. 100% is the theme's own"],
      ["spacing", "Spacing", PCT(0, 200), "Space between tiles and rows"],
      ["border_width", "Border width", { number: { min: 0, max: 6, step: 0.5, mode: "slider", unit_of_measurement: "px" } }],
      ["shadow", "Shadow", { select: { mode: "dropdown", options: [{ value: "theme", label: "The theme's" }, { value: "none", label: "None" }, { value: "soft", label: "Soft" }, { value: "lifted", label: "Lifted" }] } }],
    ]],
    ["Text", "mdi:format-font", [
      ["font", "Font", { select: { mode: "dropdown", options: [{ value: "theme", label: "The theme's" }, { value: "system", label: "System" }, { value: "rounded", label: "Rounded (Nunito)" }, { value: "geometric", label: "Geometric (Figtree)" }, { value: "mono", label: "Monospace (JetBrains Mono)" }, { value: "dot", label: "Dot matrix (Doto)" }] } }],
      ["weight", "Weight", { select: { mode: "dropdown", options: [{ value: "-200", label: "Light" }, { value: "-100", label: "Lighter" }, { value: "0", label: "The theme's" }, { value: "100", label: "Bolder" }, { value: "200", label: "Bold" }] } }],
      ["scale", "Size", PCT(60, 160), "The whole card, text and all"],
    ]],
  ];
  const LOOK_DEF = { gradient_dir: "down", gradients: "theme", roundness: 100, padding: 100, spacing: 100, scale: 100, shadow: "theme", font: "theme", weight: "0" };
  // Starting points for Style: each sets a few of its fields, which can be changed again after
  const PRESETS = {
    compact: ["Compact", { padding: 75, spacing: 70, roundness: 80 }],
    airy: ["Airy", { padding: 140, spacing: 135 }],
    flat: ["Flat", { shadow: "none", border_width: 0, roundness: 60, corners: 12 }],
    outlined: ["Outlined", { shadow: "none", border_width: 1.5 }],
    soft: ["Soft and round", { shadow: "soft", corners: 30, roundness: 150 }],
    bold: ["Bold", { weight: "100", scale: 105 }],
  };
  const GROUP_RESET = { Colours: "reset_colours", "Shape and spacing": "reset_shape", Text: "reset_text" };
  const optLabel = (k) => OPT[k]?.[0] || k.replace(/_/g, " ").replace(/^./, (x) => x.toUpperCase());
  const guess = (v) => (typeof v === "boolean" ? BOOL : typeof v === "number" ? { number: { mode: "box" } } : isTpl(v) ? { template: {} } : typeof v === "string" ? TXT : OBJ);
  class HalcyonCardEditor extends HTMLElement {
    setConfig(config) { this._c = config; this._render(); }
    // the Adaptive card's preview says where each entity went: "What it shows" follows it
    connectedCallback() { if (this._onLand) return; this._onLand = (e) => { if (this._c && e.detail === landKey(this._c) && this.card?.optionsFor) this._render(); };
      window.addEventListener("halcyon-landed", this._onLand);
      this._onPick = (e) => this._reveal(e.detail); window.addEventListener("halcyon-edit-field", this._onPick);
      this._onMove = (e) => this._move(e.detail); window.addEventListener("halcyon-edit-move", this._onMove); }
    disconnectedCallback() { this._part(null); window.removeEventListener("halcyon-landed", this._onLand); window.removeEventListener("halcyon-edit-field", this._onPick);
      window.removeEventListener("halcyon-edit-move", this._onMove); this._onLand = this._onPick = this._onMove = null; }
    // A device dragged onto another in the preview: it takes that one's place in the list, with all its own options
    _move(d) {
      // parts of the Adaptive card: their new order, from the preview of this very card (a stack can hold two)
      if (d?.order) {
        if (!this._c || d.card !== landKey(this._c)) return;
        // a block given as { part, visibility } keeps them
        const was = Array.isArray(this._c[d.key]) ? this._c[d.key] : [];
        this._c = { ...this._c, [d.key]: d.order.map((n) => was.find((x) => isObj(x) && x.part === n) || n) };
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._c }, bubbles: true, composed: true }));
        this._render(); return;
      }
      const list = this._c?.[d?.key];
      if (!Array.isArray(list) || this._c.type !== d.type) return;
      const from = list.findIndex((x) => idOf(x) === d.id), to = list.findIndex((x) => idOf(x) === d.to);
      if (from < 0 || to < 0 || from === to) return;
      const next = [...list]; next.splice(to, 0, ...next.splice(from, 1));
      this._c = { ...this._c, [d.key]: next };
      this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._c }, bubbles: true, composed: true }));
      this._render();
    }
    // A click on the preview: open the setting it belongs to (from Simple, showing all settings for it if needed), bring it up and mark it
    _reveal(d) {
      if (!this._f || !this.isConnected) return;
      // an entity the config doesn't name: the card may know its own field for it (the Adaptive card's row for each entity)
      const own = d.id && !d.key ? this.card.editField?.(this._c, this._h, d.id) : null;
      const key = own || [...(Array.isArray(d.key) ? d.key : [d.key]), ...(d.id || !d.key ? ["entity", "device", "entities", "favorites", "media", "alarm"] : [])].find((k) => k && this._fields?.[k]);
      if (!key) return;
      d.handled = true;
      if (!this._shown?.has(key)) { this._all = true; this._render(); }
      const find = (root) => { for (const el of root.querySelectorAll("*")) {
        if (el.schema?.name === key && /^ha-(selector|form-)/.test(el.localName)) return el;
        const f = el.shadowRoot && find(el.shadowRoot); if (f) return f; } return null; };
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const el = find(this._f.shadowRoot); if (!el) return;
        for (let n = el, i = 0; n && i < 60; i++) { if (n.localName === "ha-expansion-panel") n.expanded = true; n = n.parentNode || n.host; }
        setTimeout(() => {
          el.style.scrollMarginTop = "64px"; el.scrollIntoView({ block: "center" });
          clearTimeout(this._markT); this._marked?.style.removeProperty("outline");
          el.style.outline = "2px solid var(--halcyon-accent, var(--primary-color))"; el.style.outlineOffset = "6px"; el.style.borderRadius = "12px"; this._marked = el;
          this._markT = setTimeout(() => { el.style.removeProperty("outline"); }, 2500);
          el.querySelector?.("input, textarea") ?? el.focus?.({ preventScroll: true });
        }, 60);
      }));
    }
    set hass(h) {
      // a theme changed while editing (or still settling when the editor opened): Style's fields show the new theme's colours
      const theme = h && JSON.stringify([h.selectedTheme, h.themes?.darkMode, h.themes?.theme]), turned = this._theme !== undefined && theme !== this._theme;
      this._theme = theme; this._h = h;
      if (turned) {
        // Home Assistant lays the new theme on a little later: redraw once its colours have actually changed (looking for up to 3 s)
        if (this._f) this._f.hass = h;
        const paint = () => { const cs = getComputedStyle(this.isConnected ? this : document.documentElement); return ["--halcyon-bg", "--halcyon-accent", "--ha-card-background", "--primary-text-color"].map((n) => cs.getPropertyValue(n)).join(); };
        const was = paint(); let n = 0; clearInterval(this._themeT);
        this._themeT = setInterval(() => { if (paint() !== was || ++n > 15) { clearInterval(this._themeT); this._render(); } }, 200);
      }
      else if (this._f) {
        this._f.hass = h;
        // an integration added or ADB switched on meanwhile: check again what's missing (every 2 s at most)
        if (this._needFor && h && Date.now() - this._needFor[0] > 2000) this._needs(this._needFor[1]);
      } else this._render();
    }
    _render() {
      if (!this._h || !this._c || !this.card) return;
      const form = this.card.getConfigForm(this._c, this._h), c = this._c, data = { ...c, ...(this.card.editorData?.(this._c, this._h) || {}) };
      this._keep = {}; this._fields = {};
      this._groups = new Set();
      const adapt = (schema) => schema.map((f) => {
        // a group of fields saved as one object (tariff: {...}): shown as fields while every value fits, else as YAML
        if (f.schema && f.name && f.type === "expandable") {
          const v = c[f.name]; this._fields[f.name] = f;
          if (v != null && !(plain(v) && f.schema.every((x) => v[x.name] == null || fits(x.selector || {}, v[x.name])))) return { name: f.name, selector: OBJ, yaml: true };
          this._groups.add(f.name); return f;
        }
        if (f.schema) return { ...f, schema: adapt(f.schema) };
        // a list of devices shows a handle on each row to drag it up or down
        if (f.selector?.entity?.multiple) f = { ...f, selector: { ...f.selector, entity: { reorder: true, ...f.selector.entity } } };
        this._fields[f.name] = f;
        // editorSees: fields the card's editorData rewrites (the Favourites card's YAML shorthand), checked as rewritten
        const v = (this.card.editorSees || []).includes(f.name) ? data[f.name] : c[f.name], sel = f.selector || {};
        // a choice that stands for another value (tabs: "never" is false), and a switch that is on when left out
        if (f.values) { data[f.name] = Object.keys(f.values).find((k) => f.values[k] === v) ?? (v == null ? Object.keys(f.values)[0] : undefined); return f; }
        if (v == null && f.default !== undefined) { data[f.name] = f.default; return f; }
        if (v == null || v === "") return f;
        if (!fits(sel, v)) return { name: f.name, selector: { object: {} }, yaml: true };
        if (sel.entity?.multiple && v.some((x) => typeof x !== "string")) { this._keep[f.name] = v; data[f.name] = v.map(idOf); }
        if (sel.object?.multiple && sel.object.fields) { this._groups.add(f.name); data[f.name] = v.map((x) => (typeof x === "string" ? { entity: x } : x)); }
        // artwork takes a link or a template too: only an entity gets the list of devices
        if (f.name === "artwork" && !/^[a-z_]+\.\w+$/.test(v)) return { ...f, selector: isTpl(v) ? { template: {} } : TXT };
        if (sel.text && !sel.text.multiple && isTpl(v)) return { ...f, selector: { template: {} } };
        return f;
      });
      const schema = adapt(form.schema);
      // Style: what the card looks like, shown as it is now (the theme's colours where nothing is set)
      const now = this._lookNow(), look = { ...LOOK_DEF, ...now };
      const pal = ["accent", "background", "tiles", "text", "secondary", "border"].map((k) => now[k]).filter(Boolean);
      for (const [k, v] of Object.entries(c.look || {})) look[k] = k === "weight" ? String(v) : v;
      // a gradient is one setting in YAML (gradient: { colors, direction }) and three fields here; colours by name stay as they are
      { const g = gradOf(c.look?.gradient); if (g) { const show = (v) => (v === "card" || CV_COLORS.includes(v) ? "" : hex6(v) || hexOf(v) || ""); look.gradient_1 = show(g.list[0]); look.gradient_2 = show(g.list.at(-1)); look.gradient_dir = c.look.gradient.direction ?? "down"; } }
      if (c.color) look.accent = hex6(c.color) || hexOf(c.color) || look.accent;
      if (c.color_ink) look.accent_ink = hex6(c.color_ink) || hexOf(c.color_ink) || look.accent_ink;
      // Devices: each device's own colour (its tile while on, and while it shows a status), as the first colour of what is set
      this._devs = [];
      if (this.card.deviceColors) (Array.isArray(c.entities) ? c.entities : []).forEach((x, i) => {
        const id = idOf(x); if (!id) return;
        const own = typeof x === "object" ? (x.busy_color && String(x.busy_color).replace(/\s+/g, "") !== BUSY_DEF[id.split(".")[0]] ? x.busy_color : null) || x.color : null, first = own && (hex6(own) || (/#[0-9a-f]{6}/i.exec(String(own)) || [])[0]);
        const kind = KINDS.find((k) => k[4].includes(id.split(".")[0]));
        // the field's "theme" is what the tile shows without a colour of its own, so Use theme takes that colour off again
        const name = `dev_${i}`, def = kind && c.colors !== false ? look[kind[0]] : look.accent, shown = first ? first.toLowerCase() : def;
        const label = (typeof x === "object" && x.name) || this._h?.states[id]?.attributes.friendly_name || id;
        look[name] = shown; this._devs.push({ name, id, label, theme: def });
        // and while off: its off_color, else its kind's off colour, else the tiles'
        const offOwn = typeof x === "object" && x.off_color && (hex6(x.off_color) || (/#[0-9a-f]{6}/i.exec(String(x.off_color)) || [])[0]);
        const offName = `doff_${i}`, offDef = (kind && look[`${kind[0]}_off`]) || look.tiles, offShown = offOwn ? offOwn.toLowerCase() : offDef;
        look[offName] = offShown; this._devs.push({ name: offName, id, label, theme: offDef, off: true });
      });
      this._lookBase = { ...look };
      data.look = look;
      // Style options this card has no part for are left out (unless one is already set, so it can be cleared)
      const noLook = (typeof this.card.noLook === "function" ? this.card.noLook(c) : this.card.noLook) || [];
      if (FLUID.includes(String(c.type).replace("custom:", ""))) { this._fields.fluid = { name: "fluid" }; schema.push({ name: "fluid", selector: { boolean: {} } }); }
      schema.push({ type: "expandable", name: "look", title: "Style", icon: "mdi:brush-variant", schema: [
        // colours two to a row (Home Assistant's grid wraps them to one on a narrow screen)
        { name: "preset", selector: { select: { mode: "dropdown", options: [{ value: "", label: "Keep as it is" }, ...Object.entries(PRESETS).map(([value, [label]]) => ({ value, label }))] } } },
        ...LOOK.map(([title, icon, fields]) => [title, icon, fields.filter(([name]) => name in (c.look || {}) || (!noLook.includes(name) && !(name.startsWith("gradient_") && noLook.includes("gradient")) && (!name.startsWith("kind_") || (this.card.kindColors && (name.endsWith("_off") || c.colors !== false)))) || (name === "accent" && c.color) || (name === "accent_ink" && c.color_ink))])
          .filter(([, , fields]) => fields.length).map(([title, icon, fields]) => { const f = fields.map(([name, , selector]) => ({ name, selector: selector === COL ? { halcyon_colour: { theme: now[name], palette: pal } } : selector }));
          const grid = (x) => ({ type: "grid", name: "", column_min_width: "196px", schema: x }), reset = { name: GROUP_RESET[title], selector: { boolean: {} } };
          // a card with parts that turn on and off: its colours as the card's own, then on, then off, each pair side by side
          if (title === "Colours" && this.card.hasStates) {
            const pick = (names, labels = {}) => f.filter((x) => names.includes(x.name)).map((x) => ({ ...x, ...(labels[x.name] ? { label: labels[x.name][0], helper: labels[x.name][1] } : {}) }));
            const own = pick(["background", "gradient_1", "gradient_2", "gradient_dir", "text", "secondary", "border"]);
            const on = pick(["accent", "accent_ink", "gradients"], { accent: ["Background", this.card.kindColors && c.colors !== false
              ? "Tiles that are on. Heating, fans, vacuums, TVs and locks have their own colour under Each kind"
              : "Tiles, buttons and bars that are on"], accent_ink: ["Text and icons", "Readable on it unless you pick one"] });
            const off = pick(["tiles", "tiles_ink"], { tiles: ["Background", "Tiles and buttons that are off, and fields"], tiles_ink: ["Text and icons", "Empty: the card's text colour"] });
            const kinds = f.filter((x) => x.name.startsWith("kind_") && !x.name.endsWith("_off")), kindsOff = f.filter((x) => x.name.startsWith("kind_") && x.name.endsWith("_off"));
            const devField = (d) => ({ name: d.name, label: d.label, helper: d.off ? "Its tile while off" : "Its tile while on", selector: { halcyon_colour: { theme: d.theme, palette: pal } } });
            const devs = (this._devs || []).filter((d) => !d.off).map(devField), devsOff = (this._devs || []).filter((d) => d.off).map(devField);
            if (off[0] && (kindsOff.length || devsOff.length)) off[0] = { ...off[0], helper: "Tiles and buttons that are off, and fields. Each kind and Each device below can differ" };
            return [{ type: "expandable", name: "", title, icon, schema: [grid(own)] },
              ...(on.length ? [{ type: "expandable", name: "", title: "When on", icon: "mdi:toggle-switch", schema: [grid(on),
                ...(kinds.length ? [{ type: "expandable", name: "", title: "Each kind", icon: "mdi:shape-outline", schema: [grid(kinds)] }] : []),
                ...(devs.length ? [{ type: "expandable", name: "", title: "Each device", icon: "mdi:devices", schema: [grid(devs)] }] : [])] }] : []),
              { type: "expandable", name: "", title: off.length ? "When off" : "Colours", icon: "mdi:toggle-switch-off-outline", schema: [...(off.length ? [grid(off)] : []),
                ...(kindsOff.length ? [{ type: "expandable", name: "", title: "Each kind", icon: "mdi:shape-outline", schema: [grid(kindsOff)] }] : []),
                ...(devsOff.length ? [{ type: "expandable", name: "", title: "Each device", icon: "mdi:devices", schema: [grid(devsOff)] }] : []),
                { ...reset, helper: "Puts back every colour" }] }];
          }
          // each group can go back to the theme's on its own
          return [{ type: "expandable", name: "", title, icon, schema: [...(title === "Colours" ? [grid(f)] : f), reset] }]; }).flat(),
        { name: "reset", selector: { boolean: {} } },
      ] });
      // every other option the card reads, set or not, so nothing needs the code editor
      const extra = [...new Set([...(this.card.optionsFor?.(c, this._h) || this.card.options || []), ...Object.keys(c), "color", "css", "popups"])]
        .filter((k) => !HIDDEN.has(k) && !this._fields[k] && !(this.card.editorKeys || []).includes(k) && (k !== "detail" || k in c) && (k !== "more_info" || k in c));
      if (extra.length) schema.push({ type: "expandable", name: "", title: "More settings", icon: "mdi:tune-variant", schema: adapt(extra.map((k) => {
        const o = OPT[k], v = c[k];
        if (o?.[1]?.group) return { ...groupOf(k, o[0], o[1]), ...(o[2] ? { helper: o[2] } : {}) };
        let sel = o?.[1] || guess(v);
        if (v != null && !fits(sel, v)) sel = OBJ;
        return { name: k, selector: sel, ...(o?.[3] !== undefined ? { default: o[3] } : {}) };
      })) });
      if (!this._f) {
        this._f = document.createElement("ha-form");
        this._f.addEventListener("value-changed", (ev) => this._changed(ev.detail.value));
        // which part is open: the last one opened, until it is closed again
        this._f.addEventListener("expanded-changed", (ev) => {
          const pn = ev.composedPath()[0], t = String(pn?.getRootNode?.().host?.schema?.title || pn?.header || "").replace(/ · \d+ set$/, "");
          if (t) this._part(ev.detail?.expanded ? t : this._partT === t ? null : this._partT);
        });
        this.append(this._f);
      }
      const lk = (n) => LOOK.flatMap((x) => x[2]).find((x) => x[0] === n);
      const SPECIAL = { reset: ["Back to the theme's look", "Clears everything in Style"], reset_colours: ["The theme's colours", "Puts back the colours above"],
        reset_shape: ["The theme's shape and spacing", "Puts back the settings above"], reset_text: ["The theme's text", "Puts back the settings above"],
        preset: ["Start from", "Sets a few of the settings below; change any of them after"] };
      // a closed group says how many of its settings are set, so you know where to look ("Now playing · 3 set")
      const lookSrc = { ...(c.look || {}), accent: c.color, accent_ink: c.color_ink };
      const setIn = (sch, src) => sch.reduce((n, f) => n + (f.schema ? setIn(f.schema, f.name === "look" ? lookSrc : f.name ? src?.[f.name] : src)
        : SPECIAL[f.name] ? 0 : f.name && src?.[f.name] != null && src[f.name] !== "" ? 1 : 0), 0);
      const label = (s) => s.label ?? (SPECIAL[s.name]?.[0] ?? lk(s.name)?.[1]) ?? form.computeLabel?.(s) ?? s.title ?? optLabel(s.name);
      this._f.computeLabel = label;
      // (Home Assistant shows a group's title as it is, so the count goes into the title)
      const titled = (sch, src) => sch.map((f) => {
        if (!f.schema) return f;
        const inner = { ...f, schema: titled(f.schema, f.name === "look" ? lookSrc : f.name ? src?.[f.name] : src) };
        if (f.type !== "expandable") return inner;
        const n = f.count ?? setIn([f], src), t = f.title ?? label(f);
        return { ...inner, title: n ? `${t} · ${n} set` : t };
      });
      schema.splice(0, schema.length, ...titled(schema, c));
      // Simple: the card's main settings and Style, plus any part where something is already set; All settings: every part
      if (this._all === undefined) { try { this._all = localStorage.getItem("halcyon-editor-all") === "1"; } catch { this._all = false; } }
      const leaves = (sch) => sch.reduce((n, f) => n + (f.schema ? leaves(f.schema) : f.name ? 1 : 0), 0);
      this._hidden = 0;
      if (!this._all) {
        const keep = schema.filter((f) => f.type !== "expandable" || f.name === "look" || / · \d+ set$/.test(f.title || ""));
        this._hidden = leaves(schema) - leaves(keep);
        schema.splice(0, schema.length, ...keep);
      }
      const names = (sch, out = new Set()) => { for (const f of sch) { if (f.name) out.add(f.name); if (f.schema) names(f.schema, out); } return out; };
      this._shown = names(schema);
      this._f.computeHelper = (s) => (s.yaml ? "Set in the code editor, since it holds more than these fields can show." : s.helper ? s.helper : SPECIAL[s.name] ? SPECIAL[s.name][1] : lk(s.name) ? lk(s.name)[3] : form.computeHelper?.(s) ?? OPT[s.name]?.[2]);
      this._f.hass = this._h;
      this._f.schema = schema;
      this._f.data = data;
      this._bar(schema);
      this._notes();
      this._needs(form.schema);
    }
    // A bar of the form's parts at its top, staying in view while the form scrolls: a tap opens that group and brings it up,
    // so a long form needs no hunting. A number says how many settings a group holds.
    _bar(schema) {
      const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);
      const groups = schema.filter((f) => f.type === "expandable" && f.title).map((f) => ({ t: f.title.replace(/ · \d+ set$/, ""), n: / · (\d+) set$/.exec(f.title)?.[1] }));
      if (!this._jump) {
        const st = document.createElement("style");
        st.textContent = /* css */ `
          /* The parts bar: a rounded tray in a solid colour that stays at the top while the form scrolls. The tray's corner is the
             buttons' corner plus its padding, so the two curves sit evenly inside each other. */
          .hx-jump { position: sticky; top: -8px; z-index: 3; display: flex; align-items: center; gap: 4px; overflow-x: auto; overflow-y:hidden; scrollbar-width: none;
            padding: 5px; margin: 0 0 10px; box-sizing: border-box;
            border-radius: calc(20px * var(--halcyon-round, 1)); border: var(--halcyon-line-width, 1px) solid var(--halcyon-line, var(--divider-color));
            background: color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 6%, var(--halcyon-bg, var(--card-background-color, #1c1c1c)));
            box-shadow: 0 8px 20px -12px rgb(0 0 0 / .5); }
          .hx-jump::-webkit-scrollbar { display: none; }
          .hx-jump[hidden] { display: none; }
          .hx-jump button { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 6px; block-size: 32px; padding: 0 12px; cursor: pointer; font: inherit; font-size: 13px;
            font-weight: calc(550 + var(--halcyon-weight-shift, 0)); color: var(--halcyon-text-2, var(--halcyon-muted, var(--secondary-text-color))); background: transparent;
            border: 0; border-radius: calc(15px * var(--halcyon-round, 1)); }
          .hx-jump button:hover { color: var(--halcyon-text, var(--primary-text-color)); background: color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 8%, transparent); }
          .hx-jump button:focus-visible { outline: 2px solid var(--halcyon-accent-text, var(--primary-color)); outline-offset: 2px; }
          /* Simple | All settings: a switch of its own at the start, set off from the parts by a thin line */
          .hx-mode { flex: 0 0 auto; display: inline-flex; padding: 3px; gap: 2px; border-radius: calc(15px * var(--halcyon-round, 1));
            background: color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 7%, transparent); margin-inline-end: 6px; position: relative; }
          .hx-mode::after { content: ""; position: absolute; inset-inline-end: -6px; inset-block: 7px; inline-size: var(--halcyon-line-width, 1px); background: var(--halcyon-line, var(--divider-color)); }
          .hx-jump .hx-mode button { block-size: 26px; border-radius: calc(12px * var(--halcyon-round, 1)); }
          .hx-jump .hx-mode button[aria-pressed=true] { background: var(--halcyon-nav-on, var(--primary-color)); color: var(--halcyon-nav-on-ink, var(--text-primary-color, #fff)); }
          .hx-more { display: block; inline-size: 100%; margin: 16px 0 4px; block-size: 44px; cursor: pointer; font: inherit; font-size: 14px; font-weight: calc(600 + var(--halcyon-weight-shift, 0));
            color: var(--halcyon-accent-text, var(--primary-color)); background: transparent; border: var(--halcyon-line-width, 1px) dashed var(--halcyon-line, var(--divider-color));
            border-radius: calc(14px * var(--halcyon-round, 1)); }
          .hx-more:hover { background: color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 8%, transparent); }
          .hx-more:focus-visible { outline: 2px solid var(--halcyon-accent-text, var(--primary-color)); outline-offset: 2px; }
          .hx-more[hidden] { display: none; }
          .hx-jump span { min-inline-size: 18px; block-size: 18px; padding: 0 5px; box-sizing: border-box; border-radius: 9px; display: inline-grid; place-items: center; font-size: 11px; font-weight: 700;
            color: var(--halcyon-accent-text, var(--primary-color)); background: color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 16%, transparent); }`;
        this.style.display = "block"; // (an inline box gives the bar nothing to stick in)
        this._jump = document.createElement("nav");
        this._jump.className = "hx-jump";
        this._jump.setAttribute("aria-label", "Parts of these settings");
        this._jump.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.mode) this._mode(b.dataset.mode === "all"); else this._go(b.dataset.t); });
        this.prepend(st, this._jump);
      }
      this._jump.hidden = false;
      const mode = `<div class="hx-mode" role="group" aria-label="How many settings to show"><button type="button" data-mode="simple" aria-pressed="${!this._all}">Simple</button><button type="button" data-mode="all" aria-pressed="${!!this._all}">All settings</button></div>`;
      const html = mode + (groups.length < 2 ? "" : `<button type="button" data-t="">Basics</button>` + groups.map((g) => `<button type="button" data-t="${esc(g.t)}">${esc(g.t)}${g.n ? `<span aria-label="${g.n} set">${g.n}</span>` : ""}</button>`).join("")) + "";
      if (this._jump._html !== html) this._jump.innerHTML = this._jump._html = html;
      // under the form: the way to the rest, while Simple hides some
      if (!this._moreBtn) {
        this._moreBtn = document.createElement("button"); this._moreBtn.type = "button"; this._moreBtn.className = "hx-more";
        this._moreBtn.addEventListener("click", () => this._mode(true)); this._f.after(this._moreBtn);
      }
      this._moreBtn.hidden = !this._hidden;
      this._moreBtn.textContent = `Show all settings (${this._hidden} more)`;
    }
    // a part opened in the form: the preview outlines it and, for one that changes with the devices, offers its states
    _part(t) {
      this._partT = t;
      let dlg = this; for (let i = 0; dlg && i < 60 && dlg.localName !== "hui-dialog-edit-card"; i++) dlg = dlg.parentNode || dlg.host;
      if (!dlg) return;
      const p = t && this.card?.previewParts?.[t] ? t : null;
      if (dlg._hxPart === p) return;
      if (!p && dlg._hxPart && !this.card?.hasStates) dlg._hxState = ""; // back to how things are, when the card has no states switch of its own
      dlg._hxPart = p;
      window.dispatchEvent(new CustomEvent("halcyon-preview-part", { detail: dlg }));
    }
    _mode(all) { this._all = all; try { localStorage.setItem("halcyon-editor-all", all ? "1" : "0"); } catch { /* no storage: for this visit only */ } this._render(); }
    // a card can warn about what its settings need (ADB, a player that can't do it) above the form
    _notes() {
      const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);
      let n = []; try { n = this.card?.editorNotes?.(this._c, this._h) || []; } catch {}
      if (!this._note) { if (!n.length) return; this._note = document.createElement("div"); this._note.className = "hx-notes"; this._note.style.cssText = "display:grid;gap:8px"; this._f.before(this._note); }
      const html = n.map((x) => `<ha-alert alert-type="${x.type === "warning" ? "warning" : "info"}"${x.title ? ` title="${esc(x.title)}"` : ""}>${esc(x.text)}${x.link ? ` <a href="${esc(x.link)}" target="_blank" rel="noreferrer">How to set it up</a>` : ""}</ha-alert>`).join("");
      if (this._note._html !== html) { this._note.innerHTML = this._note._html = html; this._note.style.marginBottom = n.length ? "16px" : "0"; }
    }
    // What this card needs to work (an integration, a setting on the TV, a permission on the phone), checked against this home.
    // Open while something is missing; once you open or close it, it stays that way until you close the editor.
    _needs(schema) {
      const h = this._h, esc = (t) => String(t).replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);
      this._needFor = [Date.now(), schema];
      let n = []; try { n = this.card?.editorNeeds?.(this._c, h) || []; } catch {}
      // any card: the kind of device its first choice asks for, when this home has none
      const req = (schema || []).find((f) => f.required && f.selector?.entity?.domain), doms = req ? [].concat(req.selector.entity.domain) : [];
      if (doms.length && !this._c[req.name] && !Object.keys(h.states).some((id) => doms.includes(id.split(".")[0])))
        n = [{ ok: false, name: "A device", text: `This card shows a ${doms.map((d) => d.replace(/_/g, " ")).join(" or ")}, and Home Assistant has none yet. Add its integration first.` }, ...n];
      if (!n.length) { this._need?.remove(); this._need = null; return; }
      if (!this._need) {
        this._need = document.createElement("details"); this._need.className = "hx-need";
        this._need.addEventListener("click", (e) => { if (e.target.closest?.("summary")) this._needSet = true; });
      }
      if (this._need.nextElementSibling !== this._f) this._f.before(this._need);
      const miss = n.filter((x) => x.ok === false).length, ask = n.filter((x) => x.ok == null && !x.fyi).length, admin = h.user?.is_admin;
      const ICON = { true: ["mdi:check-circle", "Ready"], false: ["mdi:alert-circle-outline", "Missing"], null: ["mdi:information-outline", "Check"] };
      const html = `<style>
        .hx-need { margin: 0 0 16px; border-radius: calc(14px * var(--halcyon-round, 1)); font-size: 13px; line-height: 1.4; color: var(--halcyon-text, var(--primary-text-color)); --mdc-icon-size: 20px;
          background: color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 5%, transparent); border: var(--halcyon-line-width, 1px) solid var(--halcyon-line, var(--divider-color)); }
        .hx-need summary { display: flex; align-items: center; gap: 10px; min-block-size: 44px; box-sizing: border-box; padding: 8px 14px; cursor: pointer; list-style: none; border-radius: inherit; }
        .hx-need summary::-webkit-details-marker { display: none; }
        .hx-need summary:focus-visible, .hx-need a:focus-visible { outline: 2px solid var(--halcyon-accent-text, var(--primary-color)); outline-offset: 2px; }
        .hx-need summary b { flex: 1; font-weight: calc(600 + var(--halcyon-weight-shift, 0)); }
        .hx-need summary small, .hx-need li span { color: var(--halcyon-text-2, var(--secondary-text-color)); font-size: inherit; }
        .hx-need[open] .hx-nc { transform: rotate(180deg); }
        .hx-need ul { list-style: none; margin: 0; padding: 0 14px 12px; display: grid; gap: 12px; }
        .hx-need li { display: grid; grid-template-columns: 20px 1fr; gap: 10px; }
        .hx-need li b { display: block; font-weight: calc(600 + var(--halcyon-weight-shift, 0)); }
        .hx-need li > ha-icon { color: var(--halcyon-text-2, var(--secondary-text-color)); }
        .hx-need li.ok > ha-icon { color: color-mix(in srgb, var(--halcyon-green, var(--success-color, #2e9e5b)) 70%, var(--halcyon-text, var(--primary-text-color))); }
        .hx-need li.no > ha-icon { color: var(--halcyon-warn-text, var(--warning-color, #c77700)); }
        .hx-need a { display: inline-block; margin-block-start: 4px; margin-inline-end: 14px; color: var(--halcyon-accent-text, var(--primary-color)); font-weight: calc(600 + var(--halcyon-weight-shift, 0)); }
      </style><summary><ha-icon icon="mdi:clipboard-check-outline"></ha-icon><b>What this card needs</b><small>${miss ? `${miss} missing` : ask ? `${ask} to check` : "All set"}</small><ha-icon class="hx-nc" icon="mdi:chevron-down"></ha-icon></summary>
      <ul>${n.map((x) => { const [icon, say] = x.fyi ? [ICON.null[0], "Good to know"] : ICON[x.ok ?? null]; return `<li class="${x.ok ? "ok" : x.ok === false ? "no" : ""}"><ha-icon icon="${icon}" role="img" aria-label="${say}"></ha-icon><div><b>${esc(x.name)}</b><span>${esc(x.text)}</span>${
        (x.add && admin) || x.link ? `<div>${x.add && admin ? `<a href="/_my_redirect/config_flow_start?domain=${esc(x.add)}" target="_blank" rel="noreferrer">Add the integration</a>` : ""}${x.link ? `<a href="${esc(x.link)}" target="_blank" rel="noreferrer">${esc(x.linkText || "How to set it up")}</a>` : ""}</div>` : ""}</div></li>`; }).join("")}</ul>`;
      if (this._need._html !== html) { this._need.innerHTML = this._need._html = html; }
      if (!this._needSet) this._need.open = miss > 0;
    }
    _go(title) {
      if (!title) { this.scrollIntoView({ block: "start" }); return; }
      const x = [...(this._f?.shadowRoot?.querySelectorAll("ha-form-expandable") || [])].find((el) => el.schema?.title?.replace(/ · \d+ set$/, "") === title);
      if (!x) return;
      const p = x.shadowRoot?.querySelector("ha-expansion-panel");
      if (p) p.expanded = true;
      this._part(title);
      x.style.scrollMarginTop = "56px";
      requestAnimationFrame(() => x.scrollIntoView({ block: "start" }));
    }
    // the colours this card has now, from the theme (the editor shows them in its colour fields)
    _lookNow() {
      const cs = getComputedStyle(this.isConnected ? this : document.documentElement), v = (n) => cs.getPropertyValue(n).trim();
      // each colour as it shows: see-through ones laid over the card (the card over the page)
      const page = hexOf(v("--halcyon-bg")) || hexOf(v("--primary-background-color")) || "#ffffff";
      const background = hexOf(v("--ha-card-background"), page) || hexOf(v("--card-background-color"), page) || page, g = (n) => hexOf(v(n), background);
      const accent = g("--halcyon-accent") || g("--primary-color");
      const text = g("--halcyon-text") || g("--primary-text-color");
      return { ...Object.fromEntries(KINDS.map(([name, , def]) => [name, def])), ...Object.fromEntries(KINDS.map(([name]) => [`${name}_off`, g("--halcyon-surface-2")])), accent, accent_ink: g("--halcyon-on-ink") || inkFor(accent), background, tiles: g("--halcyon-surface-2"), tiles_ink: text,
        text, secondary: g("--halcyon-muted") || g("--secondary-text-color"), border: g("--halcyon-line") || g("--divider-color"),
        // the sliders start where the theme is, not at 0
        ...this._measure() };
    }
    // a card's corners and border as the theme draws them (its values may be calc() sums, so the browser works them out)
    _measure() {
      if (this._measured) return this._measured;
      // best: a card of this kind on the page, as the theme and Halcyon's styles draw it
      const tag = String(this._c?.type || "").replace(/^custom:/, ""), find = (root) => {
        for (const el of root.querySelectorAll("*")) {
          if (el.localName === tag && el.shadowRoot?.querySelector("ha-card") && !el._c?.look) return el.shadowRoot.querySelector("ha-card");
          const f = el.shadowRoot && find(el.shadowRoot); if (f) return f;
        }
        return null;
      };
      const real = tag && find(document.body);
      if (real) { const cs = getComputedStyle(real); return (this._measured = { corners: px(cs.borderTopLeftRadius, 12), border_width: px(cs.borderTopWidth, 0) }); }
      const p = document.createElement("div");
      p.style.cssText = "position:absolute;visibility:hidden;width:0;height:0;border-style:solid;border-radius:var(--ha-card-border-radius, 12px);border-width:var(--ha-card-border-width, 1px)";
      (this.isConnected ? this : document.body).append(p);
      const cs = getComputedStyle(p), out = { corners: px(cs.borderTopLeftRadius, 12), border_width: px(cs.borderTopWidth, 1) };
      p.remove(); return out;
    }
    _changed(value) {
      const config = { ...value }, devPick = {};
      this.card.editorSave?.(config, this._c, this._h); // a card's own fields that save into another option (the Adaptive card's "What it shows")
      // Style: keep only what differs from how the card looked when the editor opened (the theme's, or what was set)
      if (config.look) {
        const l = { ...config.look }, base = this._lookBase || {}, was = { ...(this._c.look || {}) };
        delete config.look;
        for (const d of this._devs || []) { const v = l[d.name]; delete l[d.name]; if (v != null && v !== base[d.name]) (devPick[d.id] ||= {})[d.off ? "off" : "on"] = v; }
        if (l.preset && PRESETS[l.preset]) Object.assign(l, PRESETS[l.preset][1]);
        delete l.preset;
        // the three gradient fields back into one setting; a colour that wasn't touched keeps how it was written
        { const old = gradOf(was.gradient), had = [old?.list[0], old?.list.at(-1)], pick = ["gradient_1", "gradient_2"].map((k, n) => (l[k] === base[k] ? had[n] : l[k] || undefined)), moved = ["gradient_1", "gradient_2", "gradient_dir"].some((k) => (l[k] || "") !== (base[k] || ""));
          if (moved) { const o = isObj(was.gradient) ? was.gradient : {}, both = pick[0] || pick[1] ? [pick[0] || "card", ...(old?.list.length === 3 ? [old.list[1]] : []), pick[1] || "card"] : null;
            if (both && !both.every((v) => v === "card")) { l.gradient = { ...o, colors: both, direction: l.gradient_dir || "down" }; if (l.gradient.direction === "down") delete l.gradient.direction; } else { delete l.gradient; delete was.gradient; } }
          delete l.gradient_1; delete l.gradient_2; delete l.gradient_dir; }
        // a group put back: its settings return to the theme's (dropped from what was set, and from what the fields hold)
        for (const [title, key] of Object.entries(GROUP_RESET)) {
          if (!l[key]) continue;
          if (title === "Colours") { delete l.gradient; delete was.gradient; }
          for (const [name] of LOOK.find((x) => x[0] === title)[2]) { l[name] = base[name]; delete was[name]; if (name === "accent") delete config.color; if (name === "accent_ink") delete config.color_ink; }
        }
        if (l.accent === "") delete config.color;
        if (l.accent_ink === "") delete config.color_ink;
        if (l.reset) { delete config.color; delete config.color_ink; }
        else {
          const keep = {};
          for (const [k, v] of Object.entries(l)) {
            if (k === "reset" || k.startsWith("reset_") || v == null || v === "") continue;
            const changed = v !== base[k], before = k === "accent" ? config.color : k === "accent_ink" ? config.color_ink : was[k];
            if (!changed && before == null) continue; // still the theme's
            if (LOOK_DEF[k] !== undefined && String(v) === String(LOOK_DEF[k])) continue;
            if (k === "accent") config.color = changed ? v : config.color;
            else if (k === "accent_ink") config.color_ink = changed ? v : config.color_ink;
            else keep[k] = k === "weight" ? Number(v) : changed ? v : was[k];
          }
          if (Object.keys(keep).length) config.look = keep;
        }
      }
      for (const [k, was] of Object.entries(this._keep)) {
        if (Array.isArray(config[k])) config[k] = config[k].map((id) => was.find((x) => idOf(x) === id) ?? id);
      }
      if (Object.keys(devPick).length && Array.isArray(config.entities)) config.entities = config.entities.map((x) => {
        const id = idOf(x), v = devPick[id]; if (!v) return x;
        const o = { ...(typeof x === "object" ? x : { entity: id }) };
        // an empty value (Use theme) takes the device's own colour off
        if (v.on === "") { delete o.color; delete o.busy_color; delete o.color_ink; } else if (v.on) Object.assign(o, { color: v.on, busy_color: v.on, color_ink: inkFor(v.on) });
        if (v.off === "") { delete o.off_color; delete o.off_color_ink; } else if (v.off) Object.assign(o, { off_color: v.off, off_color_ink: inkFor(v.off) });
        return Object.keys(o).length === 1 ? id : o;
      });
      for (const [k, f] of Object.entries(this._fields)) {
        if (f.values && k in config) config[k] = f.values[config[k]];
        if (f.default !== undefined && config[k] === f.default) delete config[k]; // left out means the same
      }
      const bare = (o) => Object.fromEntries(Object.entries(o).filter(([, x]) => !(x === "" || x == null || (Array.isArray(x) && !x.length))));
      for (const k of this._groups || []) {
        if (plain(config[k])) { config[k] = bare(config[k]); if (!Object.keys(config[k]).length) delete config[k]; }
        else if (Array.isArray(config[k])) config[k] = config[k].map((x) => (plain(x) ? bare(x) : x));
      }
      for (const k of Object.keys(config)) if (config[k] === "" || config[k] == null || (Array.isArray(config[k]) && !config[k].length)
        || (config[k] && typeof config[k] === "object" && !Array.isArray(config[k]) && !Object.keys(config[k]).length && !(k in this._c))) delete config[k];
      this._c = config;
      this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    }
  }
  if (!customElements.get("halcyon-card-editor")) customElements.define("halcyon-card-editor", HalcyonCardEditor);

  // ---------- The layout's own settings in Edit dashboard: no YAML needed
  class HalcyonStrategyEditor extends HTMLElement {
    connectedCallback() { window.__halcyonArrange?.usual(this); } // the page behind it shows the layout everyone gets, which is what Take control writes out
    setConfig(config) { this._c = { ...config }; this._render(); }
    set hass(h) { this._h = h; this._render(); }
    _render() {
      if (!this._h || !this._c) return;
      if (!this._form) {
        this._form = document.createElement("ha-form");
        this._form.computeLabel = (s) => ({ title: "Title", layout: "Layout", columns: "Columns on a wide screen", areas: "Rooms",
          hide: "Leave out", name: "Name in the greeting", right_now: "Right now at the top", health: "Health check at the top", today: "Today at home, at the top" })[s.name];
        this._form.computeHelper = (s) => ({ layout: "Home: a greeting and every device, with weather, modes and climate beside them. Rooms: a card for each room.",
          areas: "Shown in this order: drag a room by its handle to move it. Empty: every room. Rooms come from Settings > Areas.", hide: "Devices to keep off the dashboard. Or give a device, an entity or a whole area the label halcyon-hide.",
          name: "Empty: the person who is signed in.", right_now: "A line with only what matters at this moment: a door left open, a washing machine, the lights that are on.", health: "A line that says whether everything is working. A tap lists devices that are offline and batteries that run low.", today: "A short list of what happened: who came home, doors that opened, a washing machine that finished. Everyone who opens the dashboard sees it." })[s.name];
        this._form.addEventListener("value-changed", (ev) => {
          const config = { ...this._c, ...ev.detail.value };
          for (const k of Object.keys(config)) if (config[k] === "" || config[k] == null || (Array.isArray(config[k]) && !config[k].length)) delete config[k];
          for (const k of ["right_now", "health", "today"]) if (config[k] === false) delete config[k];
          if (config.name) config.cards = { ...(config.cards || {}), welcome: { ...(config.cards?.welcome || {}), name: config.name } };
          else if (config.cards?.welcome) { const { name, ...rest } = config.cards.welcome; config.cards = { ...config.cards, welcome: rest }; }
          delete config.name;
          this._c = config;
          this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
        });
        this.append(this._form);
      }
      const home = this._c.type === "custom:halcyon-home";
      this._form.hass = this._h;
      this._form.schema = [
        { name: "title", selector: { text: {} } },
        ...(home ? [] : [{ name: "layout", selector: { select: { mode: "list", options: [{ value: "rooms", label: "Rooms" }, { value: "home", label: "Home" }] } } }]),
        { name: "columns", selector: { number: { min: 2, max: 4, mode: "slider" } } },
        { name: "name", selector: { text: {} } },
        ...(this._c.sections ? [] : [{ name: "right_now", selector: { boolean: {} } }, { name: "health", selector: { boolean: {} } }, { name: "today", selector: { boolean: {} } }]), // your own sections name the block themselves
        { name: "areas", selector: { area: { multiple: true, reorder: true } } },
        { name: "hide", selector: { entity: { multiple: true } } },
      ];
      this._form.data = { layout: "rooms", columns: 3, ...this._c, name: this._c.cards?.welcome?.name || "" };
    }
  }
  if (!customElements.get("halcyon-strategy-editor")) customElements.define("halcyon-strategy-editor", HalcyonStrategyEditor);

  // ---------- The Canvas card's editor in Home Assistant's dialog: one big button that opens the studio
  class CanvasEditor extends HTMLElement {
    setConfig(c) { this._c = c; this._draw(); }
    set hass(h) { this._h = h; if (this._st) this._st.hass = h; if (!this._drawn) this._draw(); }
    connectedCallback() { this._onOpen = (e) => this._open(e.detail?.piece); window.addEventListener("halcyon-canvas-open", this._onOpen); }
    disconnectedCallback() { window.removeEventListener("halcyon-canvas-open", this._onOpen); }
    _draw() {
      if (!this._c) return; this._drawn = !!this._h;
      if (!this.shadowRoot) {
        this.attachShadow({ mode: "open" }).innerHTML = `<style>
          :host { display:block; } .wrap { display:flex; flex-direction:column; align-items:center; gap:12px; padding:20px 8px; text-align:center; }
          button { font:inherit; font-size:16px; font-weight:600; border:0; border-radius:999px; padding:14px 26px; cursor:pointer; display:inline-flex; gap:10px; align-items:center;
            background:var(--halcyon-accent, var(--primary-color)); color:var(--halcyon-on-ink, var(--text-primary-color, #fff)); --mdc-icon-size:22px; }
          button:focus-visible { outline:3px solid color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 40%, transparent); outline-offset:3px; }
          p { margin:0; color:var(--secondary-text-color); font-size:14px; line-height:1.5; max-width:420px; }
        </style><div class="wrap"><button type="button"><ha-icon icon="mdi:gesture-tap-hold"></ha-icon><span>Arrange the card</span></button><p class="n"></p>
        <p>Drag pieces where you want them, change what each one shows and how it looks. Then press <b>Save</b>.</p></div>`;
        this.shadowRoot.querySelector("button").addEventListener("click", () => this._open(null));
      }
      const n = (this._c.pieces || []).length;
      this.shadowRoot.querySelector(".n").textContent = n ? `This card has ${n} piece${n === 1 ? "" : "s"}. You can also tap a piece in the preview.` : "This card is empty.";
    }
    _open(piece) {
      if (!this.isConnected || !this._c || this._st) return;
      const st = document.createElement("halcyon-canvas-studio"); this._st = st;
      st.hass = this._h;
      st.open(this._c, piece, (cfg) => {
        this._st = null;
        if (!cfg) return;
        this._c = cfg; this._draw();
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: cfg }, bubbles: true, composed: true }));
      });
    }
  }
  if (!customElements.get("halcyon-canvas-editor")) customElements.define("halcyon-canvas-editor", CanvasEditor);

  // ---------- The studio: the Canvas card's full screen editor. The card itself is drawn in the middle with live data, and a
  // layer over it takes the drags: move a piece, pull a corner to resize, snap to the grid, pink lines where edges line up.
  // Settings for the picked piece are plain choices on the right (a sheet from the bottom on a phone). Undo and redo keep
  // every step. Nothing is saved until Done, which hands the new config back to Home Assistant's dialog (and its Save).
  const CV_KINDS = [["name", "Name", "mdi:format-title"], ["reading", "Reading", "mdi:numeric"], ["button", "Button", "mdi:gesture-tap-button"], ["switch", "Switch", "mdi:toggle-switch-outline"], ["slider", "Slider", "mdi:tune-variant"],
    ["weather", "Weather", "mdi:weather-partly-cloudy"], ["icon", "Icon", "mdi:emoticon-outline"], ["graph", "Graph", "mdi:chart-bell-curve-cumulative"], ["bars", "Bars", "mdi:align-horizontal-left"], ["picture", "Picture", "mdi:image-outline"],
    ["clock", "Clock", "mdi:clock-outline"], ["ring", "Ring", "mdi:circle-slice-5"], ["stages", "Stages", "mdi:format-list-numbered"], ["days", "Days", "mdi:chart-bar"], ["timeline", "Timeline", "mdi:chart-gantt"], ["field", "Field", "mdi:form-textbox"], ["list", "List", "mdi:format-list-bulleted"], ["choice", "Choice", "mdi:format-list-checks"], ["player", "Player", "mdi:music-circle-outline"], ["switcher", "Device switcher", "mdi:arrow-left-right"], ["callout", "Callout", "mdi:tooltip-text-outline"], ["part", "Device panel", "mdi:view-dashboard-outline"],
    ["room", "Room", "mdi:floor-plan"], ["spot", "Spot", "mdi:map-marker-radius-outline"]];
  // the basic elements: shapes, progress, loaders, tables, words and lines, to build a card from nothing. "kind:look" is a kind
  // that starts with that look, so a circle is one tap away and still a shape that can become anything else
  const CV_ELEMENTS = [["text", "Text", "mdi:text"], ["line", "Line", "mdi:vector-line"], ["shape", "Rectangle", "mdi:rectangle-outline"], ["shape:circle", "Circle", "mdi:circle-outline"], ["shape:half_circle", "Half circle", "mdi:circle-half"], ["shape:arc", "Arc", "mdi:vector-radius"],
    ["shape:triangle", "Triangle", "mdi:triangle-outline"], ["shape:star", "Star", "mdi:star-outline"], ["progress", "Progress bar", "mdi:minus-thick"], ["progress:ring", "Progress ring", "mdi:progress-helper"], ["progress:gauge", "Gauge", "mdi:gauge"], ["loader", "Loader", "mdi:loading"], ["table", "Table", "mdi:table"], ["effect", "Moving weather", "mdi:weather-pouring"], ["media", "Your own file", "mdi:image-plus-outline"]];
  // the weather an effect can show
  const CV_FX = [["rain", "Rain"], ["snow", "Snow"], ["clouds", "Clouds"], ["sun", "Sun"], ["stars", "Stars"], ["lightning", "Lightning"], ["fog", "Fog"]];
  const CV_START = { "shape:circle": { shape: "circle" }, "shape:half_circle": { shape: "half_circle" }, "shape:arc": { shape: "arc" }, "shape:triangle": { shape: "triangle" }, "shape:star": { shape: "star" }, "progress:ring": { look: "ring" }, "progress:gauge": { look: "gauge" },
    table: { columns: ["Room", "Now"], rows: ["Living room | 21 °C", "Bedroom | 19 °C"] } };
  const CV_SHAPES = [["box", "Rectangle"], ["circle", "Circle"], ["half_circle", "Half circle"], ["quarter_circle", "Quarter circle"], ["ring", "Ring"], ["arc", "Arc"], ["triangle", "Triangle"], ["diamond", "Diamond"], ["pentagon", "Pentagon"], ["hexagon", "Hexagon"], ["octagon", "Octagon"], ["star", "Star"], ["arrow", "Arrow"]];
  const cvBase = (kind) => kind.split(":")[0];
  // the pieces that change their layout with their size, and the cards that can (halcyon-shapes.js has how)
  const CV_FLUID = ["button", "switch", "slider", "reading", "clock", "weather", "choice", "progress", "player", "switcher", "name", "text"];
  const FLUID = ["media-card", "modes-card", "energy-card", "energy-tips-card", "security-card", "vacuum-card", "light-card", "weather-card", "weather-backdrop-card", "compact-weather", "welcome-card", "welcome-glass-card", "network-totals"].map((n) => "halcyon-" + n);
  const cvList = (v) => (Array.isArray(v) ? v : typeof v === "string" ? [v] : []).filter((x) => typeof x === "string" && x.includes("."));
  const CV_KIND = Object.fromEntries([...CV_ELEMENTS, ["shape", "Shape", "mdi:shape-outline"], ["progress", "Progress", "mdi:progress-helper"], ...CV_KINDS].map(([k, n, i]) => [k, { n, i }]));
  const CV_ABOUT = { effect: "Rain, snow, clouds, sun, stars, lightning or fog that move, and can follow your weather", media: "Anything of yours: a picture, an animation, a video or a drawing, from a file, a web address or Figma", shape: "A box, a circle, a star and more, in any colour. Other pieces can lie on it", progress: "How far something is, as a bar, a ring or a gauge", loader: "Something that moves, always or while a device is on", table: "Rows and columns of words and readings", name: "A title, or a device's name", reading: "A number or state, such as a temperature", button: "Switches a device, or opens something", slider: "Brightness, volume, how far a blind is open", icon: "Just an icon, in the device's colour", graph: "A reading over time", bars: "Readings side by side as bars, such as power per device",
    text: "Your own words", picture: "A camera, a person or your own picture", clock: "The time and date", ring: "Progress toward a goal, or a timer since something started", stages: "Words that change as a number or a timer moves on", days: "A bar a day of how long something was on, or of a number", timeline: "Every stretch of time something was on, such as a fast or the heating, from its start to its end over the days", field: "A box to type a number or words into", list: "Rows of words, with a value on the right", weather: "The weather now, or the next hours or days", choice: "Pills to pick a mode, a preset or an option", part: "A ready-made block for a device, such as a thermostat dial",
    switch: "A track and a knob, for anything that turns on and off", player: "What plays, its artwork in a ring that shows how far it is", switcher: "Arrows and a list to pick which device the card shows", callout: "A label with a thin line to a point on a picture",
    room: "A room on your home map or in a list, lit with its lights", spot: "One device on your home map", line: "Joins pieces, or draws a wall" };
  const CV_SIZEOF = { shape: [6, 3], "shape:circle": [4, 3], "shape:half_circle": [6, 2], "shape:arc": [4, 3], "shape:triangle": [4, 3], "shape:star": [4, 3], progress: [12, 1], "progress:ring": [4, 3], "progress:gauge": [4, 3], loader: [3, 2], effect: [12, 5], media: [6, 4], table: [12, 4], name: [12, 1], text: [12, 1], reading: [4, 2], button: [6, 2], slider: [12, 1], icon: [2, 2], graph: [12, 3], picture: [6, 4], clock: [6, 2], ring: [6, 5], stages: [12, 5], days: [12, 4], timeline: [12, 5], field: [6, 2], list: [6, 4], choice: [12, 1], weather: [6, 3], bars: [6, 3], part: [12, 5], room: [6, 4], spot: [2, 2], line: [6, 1], switch: [12, 1], player: [6, 6], switcher: [12, 1], callout: [6, 3] };
  // what a ring or stages piece can count: a number, or the time since something started
  const CV_COUNTS = ["sensor", "number", "input_number", "counter"], CV_SINCE = ["input_datetime", "sensor", "input_boolean", "switch", "binary_sensor", "timer", "light", "media_player", "vacuum"];
  const CV_STAGES = [{ from: 0, name: "Getting started", icon: "mdi:sprout", text: "What happens at the start." }, { from: 50, name: "Halfway", icon: "mdi:run", text: "What happens from halfway." },
    { from: 100, name: "Done", icon: "mdi:flag-checkered", text: "What happens once it is done." }];
  // which devices fit each kind of piece, for its picker and for a good first pick
  const CV_FOR = { shape: null, loader: null, effect: null, progress: ["sensor", "number", "input_number", "light", "cover", "media_player", "fan", "climate", "humidifier", "valve", "counter"], reading: ["sensor", "climate", "weather", "binary_sensor", "number", "input_number", "input_datetime"], graph: ["sensor"], button: ["light", "switch", "fan", "input_boolean", "cover", "lock", "scene", "script", "media_player", "climate", "button", "vacuum"],
    slider: ["light", "cover", "media_player", "fan", "number", "input_number", "climate", "humidifier", "valve", "water_heater"], icon: ["light", "switch", "binary_sensor", "lock", "cover", "sensor"],
    part: ["climate", "media_player", "fan", "vacuum", "cover", "light", "humidifier", "water_heater", "lock", "remote", "sensor"], picture: ["camera", "image", "person", "media_player"], field: ["input_number", "input_text", "number", "text"], name: null,
    switch: ["light", "switch", "input_boolean", "fan", "automation", "siren", "humidifier", "cover", "valve", "climate", "media_player", "lock"], player: ["media_player"], callout: ["sensor", "binary_sensor", "vacuum", "light", "climate", "media_player", "number", "input_number"],
    choice: ["input_select", "select", "climate", "fan", "humidifier", "water_heater"], weather: ["weather"],
    spot: ["light", "switch", "binary_sensor", "sensor", "fan", "lock", "cover", "media_player", "climate", "vacuum", "camera", "person", "device_tracker", "input_boolean"],
    line: ["binary_sensor", "switch", "light", "sensor", "input_boolean", "device_tracker"] };
  const CV_SWATCH = ["", ...CV_COLORS];
  const CV_ICONS = ["lightbulb", "lamp", "ceiling-light", "floor-lamp", "led-strip", "fan", "air-conditioner", "radiator", "thermometer", "water-percent", "snowflake", "fire", "sofa", "bed",
    "television", "speaker", "music", "play", "pause", "power", "home", "door", "door-open", "garage", "window-open", "blinds", "lock", "lock-open", "shield-home", "cctv", "bell", "robot-vacuum",
    "washing-machine", "dishwasher", "stove", "coffee", "kettle", "fridge", "flower", "leaf", "sprinkler", "pool", "car", "ev-station", "solar-power", "flash", "battery", "weather-sunny",
    "weather-night", "weather-rainy", "clock-outline", "calendar", "account", "account-group", "heart", "star", "alert", "information-outline", "check-circle", "cog", "gamepad-variant"];
  const CV_TAPS = [["none", "Do nothing"], ["toggle", "Switch it on or off"], ["more-info", "Show more about it"], ["popup", "Open a pop-up you design"], ["navigate", "Open another page"], ["url", "Open a website"], ["step", "Step up or down"], ["perform-action", "Do something else…"]];
  const CV_SHOW = [["always", "Always"], ["on", "Only while a device is on"], ["off", "Only while a device is off"], ["above", "Only while a reading is above…"], ["below", "Only while a reading is below…"], ["is", "Only while a device says…"],
    ["phone", "Only on phones"], ["big", "Only on bigger screens"]];
  const two = (n) => Math.round(n * 100) / 100;
  // what makes up a look: the first ones mean the same on every piece, the others only on one of the same kind
  const CV_LOOKS = ["color", "background", "background_strength", "corners", "padding", "opacity", "border", "border_color", "shadow", "font", "bold", "weight", "letter_spacing", "italic", "caps", "size", "text_size", "label_size", "align"];
  const CV_LOOKS_OWN = ["look", "layout", "thickness", "thin", "style", "line", "icons", "circle", "color_2", "color_done", "track", "rounded", "fill", "gradient", "stage_colors", "fluid", "arrows", "dividers", "outline", "motion_color", "box_color", "scale", "small_size", "stripes"];
  const CV_NOBACK = ["slider", "picture", "room", "spot", "line", "choice", "callout", "shape", "effect", "media", "loader"], CV_CHIPS = ["name", "text", "reading", "button", "clock"];
  // the pieces that say a name of their own, to write it right on the card
  const CV_NAMED = ["reading", "button", "slider", "graph", "field", "choice", "weather", "switch", "callout", "progress", "ring", "stages", "room", "spot", "days", "timeline", "bars"];
  // the piece a device starts as, when it is added from the search
  const CV_BEST = { weather: "weather", camera: "picture", image: "picture", person: "picture", media_player: "player", climate: "part", vacuum: "part", humidifier: "part", water_heater: "part", input_number: "slider", number: "slider", input_select: "choice", select: "choice", input_text: "field", text: "field", light: "button", switch: "button", fan: "button", input_boolean: "button", cover: "button", lock: "button", scene: "button", script: "button", button: "button" };
  // whole-card looks. The theme's own colours, so they fit every theme, light and dark; the last ones bring their own
  const CV_STYLES = [["Theme's", {}], ["Glow", { gradient: { colors: ["accent", "card"] } }], ["Ocean", { gradient: { colors: ["cyan", "card", "blue"], direction: "diagonal" } }], ["Forest", { gradient: { colors: ["green", "card", "teal"], direction: "diagonal" } }], ["Berry", { gradient: { colors: ["purple", "card", "red"], direction: "diagonal" } }],
    ["Sunset", { gradient: { colors: ["orange", "red", "purple"], direction: "diagonal" } }], ["Night", { gradient: { colors: ["#141a33", "#2f3a66"] } }], ["Dusk", { gradient: { colors: ["#3a1c55", "#7a2f55"], direction: "diagonal" } }], ["Paper", { background: "#f5efe3" }], ["Glass", { see_through: 40, glass: "light" }]];
  const CV_STYLED = ["background", "gradient", "see_through", "glass"];
  const CV_MOVES = [["spin", "Spins"], ["swing", "Swings"], ["float", "Floats up and down"], ["slide", "Slides from side to side"], ["pulse", "Pulses"], ["shake", "Shakes now and then"], ["blink", "Fades in and out"]];
  const CV_OFF = ["off", "unavailable", "unknown"]; // "on" is anything but these, so a heating that heats counts too
  const CV_PHONE_Q = "(max-width: 767px)", CV_BIG_Q = "(min-width: 768px)";
  // "Show it" from Home Assistant's conditions, when they are one of the simple kinds the studio offers
  const cvShowOf = (v) => {
    if (v == null || (Array.isArray(v) && !v.length)) return { k: "always" };
    const c = Array.isArray(v) && v.length === 1 ? v[0] : null; if (!isObj(c)) return { k: "custom" };
    if (c.condition === "screen") return { k: c.media_query === CV_PHONE_Q ? "phone" : c.media_query === CV_BIG_Q ? "big" : "custom" };
    if ((c.condition === "state" || c.condition == null) && (c.state === "on" || String(c.state_not) === String(CV_OFF))) return { k: "on", e: c.entity };
    if ((c.condition === "state" || c.condition == null) && c.state === "off") return { k: "off", e: c.entity };
    if (c.condition === "numeric_state" && c.above != null && c.below == null) return { k: "above", e: c.entity, n: c.above };
    if (c.condition === "numeric_state" && c.below != null && c.above == null) return { k: "below", e: c.entity, n: c.below };
    if ((c.condition === "state" || c.condition == null) && c.state != null && c.state_not == null && c.attribute == null && c.for == null) return { k: "is", e: c.entity, n: [].concat(c.state).map(String) };
    return { k: "custom" };
  };
  const cvShowTo = (k, e, n) => k === "always" ? undefined : k === "phone" ? [{ condition: "screen", media_query: CV_PHONE_Q }] : k === "big" ? [{ condition: "screen", media_query: CV_BIG_Q }]
    : k === "on" ? [{ condition: "state", entity: e || "", state_not: [...CV_OFF] }] : k === "off" ? [{ condition: "state", entity: e || "", state: "off" }] : k === "is" ? [{ condition: "state", entity: e || "", state: [].concat(n ?? []) }] : [{ condition: "numeric_state", entity: e || "", [k]: num(n, 0) }];
  const CV_STUDIO_CSS = `
    :host { all:initial; } dialog { --ac:var(--halcyon-accent, var(--primary-color)); --rd:color-mix(in srgb, var(--halcyon-red, var(--error-color, #d33)) 84%, var(--tx)); --cd:var(--ha-card-background, var(--card-background-color, #fff)); --ln:var(--halcyon-line, var(--divider-color, #e2e6ec));
      --mu:var(--halcyon-muted, var(--secondary-text-color)); --s2:var(--halcyon-surface-2, rgba(127,127,127,.12)); --tx:var(--halcyon-text, var(--primary-text-color, #1c2430)); --bg:var(--halcyon-bg, var(--primary-background-color, #f2f4f7));
      position:fixed; inset:0; width:100vw; height:100dvh; max-width:none; max-height:none; margin:0; padding:0; border:0; overflow:hidden; overflow:clip; background:var(--bg); color:var(--tx); accent-color:var(--ac); caret-color:var(--ac);
      font-family:var(--halcyon-font, var(--ha-font-family-body, Roboto, system-ui, sans-serif)); font-size:14px; line-height:1.4; -webkit-font-smoothing:antialiased; }
    dialog::backdrop { background:rgb(0 0 0 / .4); } [hidden] { display:none !important; }
    button, input, select, textarea { font:inherit; color:inherit; } h1, h2, p { margin:0; }
    :is(button, summary, select, input, textarea, label):focus-visible { outline:2px solid var(--ac); outline-offset:2px; } [tabindex="-1"]:focus { outline:none; }
    .app { position:relative; display:grid; grid-template-rows:auto auto minmax(0, 1fr); height:100%; }
    /* the bar on top: leave on the left, the screen size in the middle, undo and Done on the right */
    .top { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:8px; padding:8px 16px; background:var(--cd); border-bottom:1px solid var(--ln); }
    .top > div { display:flex; align-items:center; gap:8px; min-width:0; } .top > div:last-child { justify-content:flex-end; }
    h1 { font-size:16px; font-weight:650; white-space:nowrap; } .dirty { font-size:13px; color:var(--mu); white-space:nowrap; display:flex; align-items:center; gap:6px; margin-left:8px; } .dirty::before { content:""; width:7px; height:7px; border-radius:50%; background:var(--ac); }
    .b { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:40px; padding:0 16px; border-radius:999px; border:1px solid var(--ln); background:transparent; cursor:pointer; --mdc-icon-size:18px; white-space:nowrap; box-sizing:border-box; transition:background .15s; }
    .b:hover { background:color-mix(in srgb, currentColor 8%, transparent); } .b:active { background:color-mix(in srgb, currentColor 14%, transparent); } .b:disabled { opacity:.35; cursor:default; background:none; }
    .b.ic { width:40px; padding:0; border-color:transparent; --mdc-icon-size:20px; flex:none; }
    .b.p { background:var(--ac); border-color:transparent; color:var(--ink, #fff); font-weight:600; } .b.p:hover { background:color-mix(in srgb, var(--ac) 88%, var(--tx)); } .b.red { color:var(--rd); }
    .mid { gap:12px !important; } .seg { display:inline-flex; background:var(--s2); border-radius:999px; padding:3px; gap:2px; }
    .seg button { border:0; background:none; border-radius:999px; min-height:34px; padding:0 14px; cursor:pointer; display:inline-flex; gap:8px; align-items:center; justify-content:center; --mdc-icon-size:18px; transition:background .15s; }
    .seg button:hover { background:color-mix(in srgb, currentColor 7%, transparent); }
    .seg button[aria-pressed="true"] { background:color-mix(in srgb, var(--ac) 24%, var(--cd)); box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--ac) 55%, transparent); font-weight:600; }
    .crumb { display:flex; align-items:center; gap:12px; padding:8px 16px; background:color-mix(in srgb, var(--ac) 12%, var(--cd)); border-bottom:1px solid var(--ln); } .crumb .b { flex:none; background:var(--cd); } .where { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .main { grid-row:3; display:grid; grid-template-columns:256px minmax(0, 1fr) 344px; min-height:0; }
    .pal, .props { background:var(--cd); overflow:auto; min-height:0; scrollbar-width:thin; scrollbar-color:color-mix(in srgb, var(--tx) 25%, transparent) transparent; } .pal { border-right:1px solid var(--ln); padding:16px; } .props { border-left:1px solid var(--ln); }
    /* the left side: what can be added, and what is on the card */
    .pal h2 { font-size:14px; font-weight:650; margin:0 0 8px; } .pal section + section { margin-top:24px; }
    .pal .which { display:flex; margin-bottom:10px; } .pal .which button { flex:1 1 auto; white-space:nowrap; padding-inline:7px; font-size:13px; } .kinds[hidden] { display:none; }
    .kinds { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px; }
    .multi { display:grid; grid-template-columns:minmax(0, 1fr); gap:6px; } .multi > .acts { display:flex; align-items:center; gap:8px; } .multi .mi { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:14px; }
    .t { display:flex; align-items:center; gap:6px; min-width:0; overflow-wrap:anywhere; min-height:44px; padding:6px 8px; border-radius:12px; border:0; background:var(--s2); cursor:grab; font-size:13px; line-height:1.15; text-align:left; touch-action:none; user-select:none; -webkit-user-select:none; --mdc-icon-size:20px; transition:background .15s; }
    .t ha-icon { flex:none; color:var(--mu); } .t:hover { background:color-mix(in srgb, var(--ac) 18%, transparent); } .t:hover ha-icon { color:inherit; } .dev { margin-top:8px; }
    @media (min-width:901px) { .pal { display:grid; grid-template-rows:minmax(160px, 1fr) fit-content(45%); padding:0; overflow:hidden; } .pal section { overflow:auto; padding:16px; min-height:0; scrollbar-width:thin; scrollbar-color:inherit; } .pal section + section { margin:0; border-top:1px solid var(--ln); max-height:calc((100dvh - 60px) * .45); box-sizing:border-box; } }
    .rows { display:flex; flex-direction:column; gap:2px; margin:0 -8px; }
    .r { display:flex; align-items:center; gap:10px; min-height:40px; padding:4px 8px; border:0; border-radius:10px; background:none; text-align:left; cursor:pointer; --mdc-icon-size:18px; min-width:0; transition:background .15s; }
    .r.in { margin-left:20px; } .r ha-icon { flex:none; color:var(--mu); } .r span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .r ha-icon.lk { --mdc-icon-size:15px; }
    .r:hover { background:var(--s2); } .r[aria-current="true"] { background:color-mix(in srgb, var(--ac) 20%, transparent); font-weight:600; } .r[aria-current="true"] ha-icon { color:inherit; }
    /* the middle: the card as it will look; lines and outlines only show when they help */
    .stage { position:relative; overflow:auto; padding:72px 24px 96px; display:flex; justify-content:safe center; align-items:flex-start; background-image:radial-gradient(circle, color-mix(in srgb, var(--tx) 11%, transparent) 1px, transparent 1.5px); background-size:20px 20px; }
    .frame { position:relative; width:var(--fw, 560px); max-width:100%; flex:none; transition:width .2s; transform-origin:0 0; }
    .ph { display:none; } .frame.pop { border-radius:28px; box-shadow:0 16px 50px rgb(0 0 0 / .22); background:var(--halcyon-dialog, var(--halcyon-surface, var(--ha-dialog-surface-background, var(--card-background-color, #fff)))); }
    .pop .host { padding:4px 8px; } .pop .ph { display:flex; align-items:center; gap:12px; padding:16px 16px 4px 20px; min-height:40px; font-size:18px; } .ph b { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .px { width:40px; height:40px; border-radius:50%; display:grid; place-items:center; background:var(--s2); --mdc-icon-size:20px; opacity:.6; }
    .lbl { padding:12px 4px 0; font-size:13px; color:var(--mu); text-align:center; text-wrap:balance; }
    .hello { margin-top:24px; text-align:center; } .hello h2 { font-size:18px; font-weight:650; } .hello p { margin:4px auto 16px; max-width:40ch; color:var(--mu); text-wrap:pretty; }
    .hello .acts { justify-content:center; margin:0; } .hello .b { background:var(--cd); } .hello .b[aria-pressed="true"] { border-color:var(--ac); background:color-mix(in srgb, var(--ac) 20%, var(--cd)); } .hello .pick { max-width:360px; margin:16px auto 0; text-align:left; }
    .ov { position:absolute; isolation:isolate; touch-action:pan-y; }
    .ov.grid::before { content:""; position:absolute; inset:0; pointer-events:none; border-radius:4px; opacity:0; transition:opacity .15s;
      background-image:linear-gradient(to right, color-mix(in srgb, var(--ac) 10%, transparent) 0 var(--cw), transparent var(--cw)), linear-gradient(to bottom, color-mix(in srgb, var(--ac) 10%, transparent) 0 var(--rh), transparent var(--rh)); background-size:var(--sx) var(--sy); }
    .ov.lines::before { opacity:1; }
    .box { --sp:.28s cubic-bezier(.3, 1.2, .4, 1); position:absolute; left:0; top:0; border-radius:12px; cursor:grab; transition:translate var(--sp), width var(--sp), height var(--sp), scale .15s ease-out; touch-action:none; outline:1.5px solid transparent; outline-offset:2px; }
    .box:hover, .box.hint { outline-color:color-mix(in srgb, var(--ac) 65%, transparent); } .lines .box { outline:1px dashed color-mix(in srgb, var(--ac) 40%, transparent); }
    .box.sel, .lines .box.sel { outline:2px solid var(--ac); } .box .h { z-index:6; } .box.locked { cursor:default; }
    .ov.still .box { transition:none; } .box.lift.up { scale:1.03; } .box.lift { transition:scale .15s ease-out; will-change:translate; z-index:5; box-shadow:0 12px 28px rgb(0 0 0 / .22); cursor:grabbing; background:color-mix(in srgb, var(--ac) 10%, transparent); }
    .box .h { position:absolute; width:28px; height:28px; display:none; touch-action:none; } .box.sel:not(.locked) .h { display:block; }
    .box .h::after { content:""; position:absolute; inset:7px; border-radius:50%; background:var(--cd); border:2px solid var(--ac); box-sizing:border-box; transition:inset .12s; } .box .h:hover::after { inset:5px; }
    .h.hnw { left:-14px; top:-14px; cursor:nwse-resize; } .h.hne { right:-14px; top:-14px; cursor:nesw-resize; } .h.hsw { left:-14px; bottom:-14px; cursor:nesw-resize; } .h.hse { right:-14px; bottom:-14px; cursor:nwse-resize; }
    /* placed freely: a round handle under the piece turns it, and there is no grid to show */
    .ov.free::before { display:none; } .box.sel .h.hrot { display:none !important; } .ov.free .box.sel:not(.locked, .multi) .h.hrot { display:block !important; } .box .h.hrot { left:calc(50% - 14px); bottom:-40px; cursor:grab; } .box .h.hrot::before { content:""; position:absolute; left:50%; top:-12px; height:19px; border-left:2px solid var(--ac); margin-left:-1px; }
    /* several picked at once: one outline around them all, whose corners resize them together */
    .box.sel.multi .h { display:none !important; } .box.all { pointer-events:none; border-radius:4px; outline:calc(1.5px / var(--z, 1)) solid var(--ac); outline-offset:calc(5px / var(--z, 1)); z-index:6; transition:none; } .box.all .h { pointer-events:auto; display:none; } .ov.free .box.all .h:not(.hrot) { display:block; }
    .box .h, .tag, .gap b { scale:calc(1 / var(--z, 1)); } .bar { scale:calc(1 / var(--z, 1)); transform-origin:0 100%; }
    .sweep { position:fixed; z-index:9; pointer-events:none; border:1px solid var(--ac); background:color-mix(in srgb, var(--ac) 14%, transparent); border-radius:3px; }
    .flow { position:absolute; left:0; top:0; transition:translate .2s ease-out, width .2s ease-out, height .2s ease-out; border-radius:14px; border:1.5px dashed var(--ac); background:color-mix(in srgb, var(--ac) 7%, transparent); }
    .gap { position:absolute; display:grid; place-items:center; background:rgb(229 72 155 / .2); } .gap b { font-size:11px; font-weight:650; line-height:1; padding:2px 5px; border-radius:5px; background:#c2307a; color:#fff; font-variant-numeric:tabular-nums; }
    .zoom { position:absolute; left:272px; bottom:16px; z-index:6; display:flex; align-items:center; padding:3px; border-radius:999px; background:var(--cd); border:1px solid var(--ln); box-shadow:0 4px 14px rgb(0 0 0 / .14); --mdc-icon-size:18px; }
    .zoom button { border:0; background:none; min-width:34px; height:34px; border-radius:999px; cursor:pointer; display:grid; place-items:center; } .zoom button:hover { background:var(--s2); } .zoom .pct { min-width:54px; font-size:13px; font-variant-numeric:tabular-nums; }
    .stage.pan, .stage.pan .box { cursor:grab; } .stage.pan:active, .stage.pan:active .box { cursor:grabbing; }
    .tl { display:flex; flex-wrap:wrap; gap:4px; } .tl button { width:38px; height:38px; border:1px solid var(--ln); border-radius:10px; background:none; cursor:pointer; display:grid; place-items:center; --mdc-icon-size:19px; transition:background .15s; } .tl button:hover { background:var(--s2); }
    .xy { display:grid; grid-template-columns:1fr 1fr; gap:8px; } .xy label { display:flex; align-items:center; gap:8px; font-size:13px; color:var(--mu); } .xy input { color:var(--tx); }
    .r.to { box-shadow:0 -2px 0 var(--ac); } .r.under { box-shadow:0 2px 0 var(--ac); } .r.held { opacity:.5; }
    .tag { position:absolute; left:0; top:0; transform:translateX(-50%); font-size:12px; font-weight:650; white-space:nowrap; padding:3px 9px; border-radius:999px; background:var(--ac); color:var(--ink, #fff); font-variant-numeric:tabular-nums; }
    .guide, .gap { left:0; top:0; } .guide { position:absolute; background:#e5489b; pointer-events:none; z-index:4; } .guide.v { width:2px; margin-left:-1px; } .guide.hz { height:2px; margin-top:-1px; }
    .fx { position:absolute; inset:0; pointer-events:none; } .drop { position:absolute; display:grid; place-items:center; border-radius:12px; border:2px dashed var(--ac); background:color-mix(in srgb, var(--ac) 12%, transparent); pointer-events:none; left:0; top:0; transition:translate .14s ease-out, width .14s ease-out, height .14s ease-out; }
    .drop b { align-self:end; margin-bottom:6px; font-size:12px; font-weight:650; white-space:nowrap; padding:3px 9px; border-radius:999px; background:var(--ac); color:var(--ink, #fff); }
    /* what can be done with the picked piece, right above it */
    .bar { position:absolute; z-index:7; display:flex; align-items:center; gap:2px; padding:4px; border-radius:14px; background:color-mix(in srgb, var(--tx) 7%, var(--cd)); box-shadow:0 6px 22px rgb(0 0 0 / .28); --mdc-icon-size:19px; max-width:100%; box-sizing:border-box; }
    .bar b { font-size:13px; font-weight:600; padding:0 8px; max-width:150px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .bar button { width:36px; height:36px; border:0; border-radius:10px; background:none; cursor:pointer; display:grid; place-items:center; flex:none; transition:background .15s; }
    .bar button:hover { background:var(--s2); } .bar button[aria-pressed="true"] { background:color-mix(in srgb, var(--ac) 22%, transparent); } .bar .red { color:var(--rd); } .bar .ed { display:none; }
    .ghost { left:0; top:0; will-change:translate; position:fixed; z-index:10; pointer-events:none; padding:10px 14px; border-radius:14px; background:var(--ac); color:var(--ink, #fff); font-weight:600; display:flex; gap:8px; align-items:center; box-shadow:0 12px 30px rgb(0 0 0 / .3); transform:translate(-50%, -50%); }
    /* the right side: the settings, in tabs */
    .hd { position:sticky; top:0; z-index:3; background:var(--cd); padding:12px 16px 0; border-bottom:1px solid var(--ln); } .who { display:flex; align-items:center; gap:12px; min-height:44px; --mdc-icon-size:22px; } .who > ha-icon { color:var(--mu); flex:none; }
    .who > span { flex:1; min-width:0; display:flex; flex-direction:column; } .who b { font-size:15px; font-weight:650; } .who small { font-size:13px; color:var(--mu); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .tabs { display:flex; gap:4px; margin:4px -8px 0; } .tabs button { flex:1; border:0; background:none; min-height:40px; padding:0 6px; cursor:pointer; color:var(--mu); border-radius:8px 8px 0 0; box-shadow:inset 0 0 0 var(--ac); transition:color .15s, box-shadow .15s; }
    .tabs button:hover { color:inherit; } .tabs button[aria-selected="true"] { color:inherit; font-weight:650; box-shadow:inset 0 -2px 0 var(--ac); }
    .cho { display:flex; align-items:center; gap:10px; } .cho input { flex:1; min-width:0; } .swk { flex:none; width:84px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--mu); }
    .stg { margin:0 0 16px; padding:14px 14px 0; border:1px solid var(--ln); border-radius:14px; } .stg textarea { min-height:72px; }
    .pane { padding:16px 16px 24px; } .f { margin:0 0 16px; } .f > .lab { display:block; font-size:13px; font-weight:600; margin:0 0 6px; }
    .f.line { display:flex; align-items:center; gap:12px; min-height:36px; margin-bottom:8px; } .f.line > .lab { flex:1; margin:0; } .f.line + .f:not(.line) { margin-top:16px; }
    .swt { position:relative; width:44px; height:26px; flex:none; border:0; padding:0; border-radius:999px; background:color-mix(in srgb, var(--tx) 24%, transparent); cursor:pointer; transition:background .15s; } .swt::before { content:""; position:absolute; inset:-9px 0; }
    .swt::after { content:""; position:absolute; left:3px; top:3px; width:20px; height:20px; border-radius:50%; background:#fff; box-shadow:0 1px 3px rgb(0 0 0 / .35); transition:transform .15s; } .swt[aria-checked="true"] { background:var(--ac); } .swt[aria-checked="true"]::after { transform:translateX(18px); }
    .f input:is([type=text], [type=number], [type=url]), .f select, .f textarea, .list input { width:100%; box-sizing:border-box; min-height:42px; padding:8px 12px; border-radius:10px; border:1px solid var(--ln); background:var(--cd); } ::placeholder { color:var(--mu); opacity:1; }
    .f:not(.line) > :not(.lab, small, dialog) + :not(small) { margin-top:8px; } .f textarea { min-height:70px; resize:vertical; } .f small { display:block; color:var(--mu); margin-top:6px; font-size:12.5px; }
    .sws { display:grid; grid-template-columns:repeat(auto-fill, minmax(28px, 1fr)); gap:8px 0; align-items:center; }
    .sw { width:24px; height:24px; border-radius:50%; border:0; cursor:pointer; background:var(--c); box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--tx) 22%, transparent); padding:0; display:grid; place-items:center; --mdc-icon-size:14px; transition:transform .12s; } .sw:hover { transform:scale(1.12); }
    .sw[aria-pressed="true"] { outline:2px solid var(--ac); outline-offset:2px; }
    .sw.none { background:repeating-linear-gradient(45deg, transparent 0 5px, rgb(127 127 127 / .25) 5px 7px); }
    .sw.own { position:relative; overflow:hidden; background:conic-gradient(red, yellow, lime, cyan, blue, magenta, red); } .sw.own input { position:absolute; inset:0; opacity:0; cursor:pointer; }
    .sev .b { min-height:36px; padding:0 12px; font-size:13px; } .sev .b[aria-pressed="true"] { border-color:var(--ac); background:color-mix(in srgb, var(--ac) 20%, var(--cd)); font-weight:600; } .f > .lab + .sev { margin-top:0; }
    .acts { display:flex; flex-wrap:wrap; gap:8px; margin-top:8px; }
    .grp { border-top:1px solid var(--ln); } .grp > summary { list-style:none; cursor:pointer; display:flex; align-items:center; gap:8px; font-weight:600; min-height:48px; --mdc-icon-size:18px; border-radius:8px; }
    .grp > summary::-webkit-details-marker { display:none; } .grp > summary ha-icon:last-child { margin-left:auto; color:var(--mu); transition:transform .15s; } .grp[open] > summary ha-icon:last-child { transform:rotate(180deg); }
    .props .seg { display:grid; grid-template-columns:repeat(auto-fit, minmax(66px, 1fr)); width:100%; box-sizing:border-box; border-radius:12px; padding:4px; gap:4px; }
    .props .seg button { border-radius:9px; text-align:center; min-height:36px; padding:4px 6px; font-size:13px; line-height:1.2; } .props .seg.two { grid-template-columns:1fr 1fr; } .props .seg.many { grid-template-columns:repeat(auto-fit, minmax(84px, 1fr)); }
    .rng { display:grid; grid-template-columns:minmax(0, 1fr) auto auto; align-items:center; gap:10px; min-height:36px; }
    .rng input { width:100%; margin:0; } .rv { min-width:48px; font-size:13px; text-align:right; font-variant-numeric:tabular-nums; color:var(--mu); }
    .lnk { border:0; background:none; padding:6px 4px; font-size:13px; font-weight:600; color:var(--ac); cursor:pointer; border-radius:6px; } .lnk:hover { text-decoration:underline; text-underline-offset:3px; } .rng .lnk[hidden] { display:block !important; visibility:hidden; }
    .focus { position:relative; display:grid; grid-template-columns:repeat(3, 1fr); grid-template-rows:repeat(3, 1fr); width:144px; height:96px; border-radius:12px; overflow:hidden; background:color-mix(in srgb, var(--ac) 16%, transparent); box-shadow:inset 0 0 0 1px var(--ln); }
    .focus button { border:0; background:none; cursor:pointer; display:grid; place-items:center; padding:0; } .focus button:focus-visible { outline-offset:-3px; border-radius:10px; }
    .focus button::after { content:""; width:9px; height:9px; border-radius:50%; background:color-mix(in srgb, currentColor 35%, transparent); transition:transform .12s; }
    .focus button:hover::after { transform:scale(1.4); } .focus button[aria-pressed="true"]::after { width:16px; height:16px; background:var(--ac); box-shadow:0 0 0 3px var(--cd); }
    .f > .b.up { display:flex; } .b.up { position:relative; } .b.up:focus-within { outline:2px solid var(--ac); outline-offset:2px; } .up .off { position:absolute; opacity:0; width:1px; height:1px; pointer-events:none; } .stage.over { box-shadow:inset 0 0 0 3px var(--ac); } .hint { margin:12px 0 0; color:var(--mu); font-size:12px; line-height:1.4; } .pick { position:relative; }
    .cur, .o { width:100%; display:flex; align-items:center; gap:10px; text-align:left; min-height:46px; padding:6px 12px; box-sizing:border-box; cursor:pointer; --mdc-icon-size:20px; border:1px solid var(--ln); border-radius:10px; background:var(--cd); transition:background .15s; } .cur:hover { background:var(--s2); }
    .cur > span, .o > span { flex:1; min-width:0; display:flex; flex-direction:column; } .cur b, .o b { font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .cur small, .o small { font-size:12px; margin:0; color:var(--mu); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .list { margin-top:6px; border:1px solid var(--ln); border-radius:12px; padding:8px; background:var(--cd); } .list input { margin-bottom:6px; }
    .opts { max-height:260px; overflow:auto; display:flex; flex-direction:column; gap:2px; } .o { border:0; min-height:44px; flex:none; } .o:hover, .o[aria-selected="true"] { background:color-mix(in srgb, var(--ac) 14%, transparent); } .o:focus-visible { outline-offset:-2px; }
    .nil { margin:8px; color:var(--mu); } .row.icon { display:flex; gap:10px; align-items:center; } .row.icon > ha-icon { flex:none; --mdc-icon-size:26px; } .row.icon > input { flex:1; min-width:0; }
    /* the menu of a piece, words written right on the card, the search, saved pieces and the card's styles */
    .menu { position:fixed; z-index:25; min-width:224px; max-width:min(300px, calc(100vw - 16px)); max-height:calc(100dvh - 16px); overflow:auto; box-sizing:border-box; padding:6px; border-radius:14px; background:var(--cd); border:1px solid var(--ln); box-shadow:0 12px 36px rgb(0 0 0 / .28); --mdc-icon-size:18px; }
    .menu button { width:100%; display:flex; align-items:center; gap:10px; min-height:36px; padding:4px 10px; border:0; border-radius:9px; background:none; text-align:left; cursor:pointer; } .menu button > ha-icon { flex:none; color:var(--mu); } .menu button > span { flex:1; min-width:0; }
    .menu button:is(:hover, :focus-visible) { background:color-mix(in srgb, var(--ac) 16%, transparent); outline-offset:-2px; } .menu small { color:var(--mu); font-size:12px; white-space:nowrap; } .menu .red, .menu .red > ha-icon { color:var(--rd); } .menu hr { border:0; border-top:1px solid var(--ln); margin:6px 4px; } .menu b { display:block; padding:6px 10px; font-size:13px; }
    .inl { position:absolute; z-index:8; box-sizing:border-box; margin:0; padding:4px 8px; border:0; border-radius:10px; outline:2px solid var(--ac); background:var(--cd); color:var(--tx); resize:none; overflow:auto; line-height:1.25; cursor:text; touch-action:auto; }
    .find { position:relative; margin-bottom:10px; --mdc-icon-size:18px; } .find ha-icon { position:absolute; left:11px; top:50%; transform:translateY(-50%); color:var(--mu); pointer-events:none; } .find input { width:100%; box-sizing:border-box; min-height:40px; padding:8px 12px 8px 36px; border-radius:12px; border:1px solid var(--ln); background:var(--cd); }
    .found { display:flex; flex-direction:column; gap:2px; margin:0 -8px; } .found .o { touch-action:pan-y; user-select:none; -webkit-user-select:none; } .found h3 { font-size:12px; font-weight:600; color:var(--mu); margin:10px 12px 4px; } .found .o ha-icon { flex:none; color:var(--mu); }
    .kinds.mine:not([hidden]) { display:block; } .kept { display:flex; align-items:center; } .kept .o { flex:1; min-width:0; } .none { color:var(--mu); font-size:13px; margin:8px 0; text-wrap:pretty; }
    .stl { display:grid; grid-template-columns:repeat(5, minmax(0, 1fr)); gap:10px 8px; } .stl button { border:0; background:none; padding:0; cursor:pointer; font-size:12px; line-height:1.3; display:grid; gap:4px; justify-items:center; border-radius:10px; } .stl i { display:block; width:100%; height:38px; border-radius:10px; box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--tx) 18%, transparent); }
    .stl button:hover i { box-shadow:inset 0 0 0 1px var(--ac); } .stl button[aria-pressed="true"] { font-weight:650; } .stl button[aria-pressed="true"] i { box-shadow:0 0 0 2px var(--cd), 0 0 0 4px var(--ac); }
    .live { display:none; } .trying .live { display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:8px 16px; padding:8px 16px; background:color-mix(in srgb, var(--ac) 14%, var(--cd)); border-bottom:1px solid var(--ln); grid-row:2; }
    .trying .main { grid-template-columns:minmax(0, 1fr); } .trying :is(.pal, .props, .zoom, .ov, .bar, .add, .lbl, .crumb), .trying .top :is(.lay, [data-do]:not([data-do="close"], [data-do="done"])) { display:none !important; } .trying .main::after { display:none !important; }
    .toast { position:absolute; left:50%; bottom:24px; transform:translateX(-50%); background:var(--tx); color:var(--bg); border-radius:12px; padding:8px 8px 8px 16px; min-height:28px; display:flex; gap:8px; align-items:center; z-index:20; box-shadow:0 8px 24px rgb(0 0 0 / .3); }
    .toast span { padding-right:8px; } .toast button { background:color-mix(in srgb, currentColor 14%, transparent); border:0; border-radius:8px; font-weight:650; cursor:pointer; min-height:32px; padding:0 12px; }
    .ask { position:absolute; inset:0; background:rgb(0 0 0 / .45); display:grid; place-items:center; z-index:30; }
    .ask > :is(div, form) { background:var(--cd); border-radius:16px; padding:24px; max-width:420px; max-height:calc(100dvh - 32px); overflow:auto; box-sizing:border-box; margin:16px; box-shadow:0 20px 50px rgb(0 0 0 / .3); } .ask .f { margin-bottom:20px; } .ask h2 { font-size:17px; font-weight:650; margin-bottom:12px; }
    .ask p { margin:0 0 20px; font-size:16px; } .ask .acts { justify-content:flex-end; } .ask dl { display:grid; grid-template-columns:auto 1fr; gap:10px 16px; margin:0 0 20px; align-items:center; } .ask dd { margin:0; } kbd { font:inherit; font-size:13px; font-weight:600; padding:3px 8px; border-radius:7px; background:var(--s2); white-space:nowrap; }
    .add, .shut { display:none; }
    @media (max-width:900px) {
      .main { grid-template-columns:minmax(0, 1fr); } .top { grid-template-columns:auto 1fr auto; padding:8px; gap:4px; } .top > div { gap:0; } .top > .mid { justify-self:center; } .top .seg button { width:44px; padding:0; min-height:38px; } .top .pw { display:none; } h1, .dirty, .w, .help, .top .lay, .zoom { display:none; } .menu button { min-height:44px; } .menu small:not(:has(ha-icon)) { display:none; } .top .try { width:40px; padding:0; border-color:transparent; } .find input { font-size:16px; } .tl button { width:44px; height:44px; } .b.ic { width:44px; } .b { min-height:44px; } .top .b.p { margin-left:4px; }
      .stage { padding:64px 12px 120px; } .sheet .stage { padding-bottom:62dvh; } .toast { bottom:88px; width:max-content; max-width:calc(100% - 32px); box-sizing:border-box; } .sheet .toast { bottom:auto; top:72px; }
      .pal, .props { position:absolute; left:0; right:0; bottom:0; z-index:8; border-radius:20px 20px 0 0; box-shadow:0 -8px 30px rgb(0 0 0 / .24); border:0; overscroll-behavior:contain; }
      .pal { max-height:72%; box-sizing:border-box; transform:translateY(105%); visibility:hidden; transition:transform .2s ease-out, visibility .2s; } .pal.open { transform:none; visibility:visible; } .props { max-height:56%; transform:translateY(105%); visibility:hidden; transition:transform .24s cubic-bezier(.2, .8, .2, 1), visibility .24s; } .props.open { transform:none; visibility:visible; }
      .add { display:inline-flex; position:absolute; right:16px; bottom:20px; z-index:6; box-shadow:0 8px 20px rgb(0 0 0 / .25); min-height:48px; padding:0 20px; font-size:15px; } .add.whole { right:auto; left:16px; background:var(--cd); } .sheet .add { display:none; }
      .main::after { content:""; position:absolute; left:0; right:0; bottom:0; height:96px; z-index:5; pointer-events:none; background:linear-gradient(to bottom, transparent, var(--bg) 35%); }
      .shut { display:inline-flex; } .pal .shut { position:absolute; right:8px; top:6px; } .pal h2 { margin-bottom:12px; } .kinds { grid-template-columns:repeat(auto-fill, minmax(104px, 1fr)); } .t { min-height:48px; }
      .bar button { width:44px; height:44px; } .bar b { display:none; } .bar .ed { display:flex; align-items:center; gap:6px; width:auto; padding:0 12px; font-weight:600; }
      .r, .props .seg button, .tabs button, .f.line { min-height:44px; } .sws { grid-template-columns:repeat(auto-fill, 36px); gap:8px; justify-content:start; } .sw { width:36px; height:36px; --mdc-icon-size:18px; } .box .h { width:40px; height:40px; } .box .h::after, .box .h:hover::after { inset:12px; }
      .h.hnw, .h.hsw { left:-20px; } .h.hne, .h.hse { right:-20px; } .h.hnw, .h.hne { top:-20px; } .h.hsw, .h.hse { bottom:-20px; } .box .h.hrot { left:calc(50% - 20px); bottom:-48px; } .f input:is([type=text], [type=number], [type=url]), .f select, .f textarea, .list input { font-size:16px; }
    }
    @media (prefers-reduced-motion:reduce) { * { transition:none !important; } }
  `;
  // a device panel with nothing in it
  const cvBlank = (el) => !el?.shadowRoot?.querySelector("ha-card .ctl")?.childElementCount;
  class CanvasStudio extends HTMLElement {
    constructor() { super(); ({ cvOn, cvHolds, cvLayer, cvRoom, cvPhone, CV_MIX, CV_TAP, CV_PARTS, cvPopTitle, cvFromEntity, cvDayNum, cvChoiceList, cvSeries, cvDevs } = window.__halcyonShared); }
    set hass(h) {
      this._h = h; for (const el of this._live || []) el.hass = h;
      if (!this._card) return; if (this._card._drag) { this._card.hass = h; return; } const cv = this._card.shadowRoot?.querySelector(".cv"); this._inks(); this._hold(); this._card.hass = h;
      // drawn again with new readings: the same room below the last piece, and a piece being dragged stays under the pointer
      if (this._g && this._card.shadowRoot?.querySelector(".cv") !== cv) { this._boxes(); this._follow(); }
    }
    get hass() { return this._h; }
    // the page going away (or loading again) with changes not kept: the browser asks first
    connectedCallback() { this._leaving = (e) => { if (this._dirty()) { e.preventDefault(); e.returnValue = ""; } }; window.addEventListener("beforeunload", this._leaving); this._lost = (e) => { if (e.target === document.body) this._key(e); }; window.addEventListener("keydown", this._lost);
      // something copied in another window is newer than the pieces copied here
      this._gone = () => { this._away = true; }; window.addEventListener("blur", this._gone); this._onPaste = (e) => this._pasted(e); window.addEventListener("paste", this._onPaste); }
    disconnectedCallback() { window.removeEventListener("beforeunload", this._leaving); window.removeEventListener("keydown", this._lost); window.removeEventListener("blur", this._gone); window.removeEventListener("paste", this._onPaste); }
    _dirty() { return !!this._all && JSON.stringify(this._all) !== this._start; }
    // one piece is picked (_sel), or several at once (_many). Picking one lets go of the others
    get _sel() { return this._one ?? null; }
    set _sel(i) { this._one = i; this._many = null; }
    get _z() { return this._zoom || 1; }
    get _small() { return window.matchMedia("(max-width:900px)").matches; }
    open(cfg, piece, done) {
      this._path = []; this._all = JSON.parse(JSON.stringify(cfg)); this._all.pieces ||= [];
      this._zoom = 1; this._inside = null; this._start = JSON.stringify(this._all); this._done = done; this._undo = []; this._redo = [];
      this._sel = piece != null && this._c.pieces[piece] ? piece : null; this._mode = window.innerWidth < 700 ? "phone" : "wide"; // on a phone, start with the phone layout
      const r = this.attachShadow({ mode: "open" });
      const ib = (d, icon, label, cls = "", tip = label) => `<button class="b ic ${cls}" data-do="${d}" aria-label="${label}" title="${tip}"><ha-icon icon="${icon}"></ha-icon></button>`;
      const kinds = (list) => list.map(([k, n, i]) => `<button class="t" data-kind="${k}" title="${esc(CV_ABOUT[cvBase(k)])}"><ha-icon icon="${i}"></ha-icon>${esc(n)}</button>`).join("");
      r.innerHTML = `<style>${CV_STUDIO_CSS}</style><dialog aria-label="Edit card"><div class="app">
        <div class="top"><div>${ib("close", "mdi:close", "Close")}<h1>Edit card</h1><span class="dirty" hidden>Unsaved changes</span></div>
          <div class="mid"><span class="seg" role="group" aria-label="Screen size"><button data-mode="wide" aria-label="Big screens" title="How it looks on a computer or tablet"><ha-icon icon="mdi:monitor"></ha-icon><span class="w">Big screens</span></button><button data-mode="phone" aria-label="Phones" title="How it looks on a phone"><ha-icon icon="mdi:cellphone"></ha-icon><span class="w">Phones</span></button></span><span class="seg lay" role="group" aria-label="Placement"><button data-lay="grid" title="Pieces sit in cells and make room for each other"><ha-icon icon="mdi:view-grid-outline"></ha-icon>Grid</button><button data-lay="free" title="Pieces go anywhere, also on top of each other"><ha-icon icon="mdi:layers-outline"></ha-icon>Free</button></span><span class="seg pw" role="group" aria-label="Width of the preview"><button data-pw="full" title="A card across the whole dashboard, as on a big screen"><ha-icon icon="mdi:arrow-expand-horizontal"></ha-icon><span class="w">Full width</span></button><button data-pw="half" title="A card that shares the row with another"><ha-icon icon="mdi:arrow-collapse-horizontal"></ha-icon><span class="w">Half</span></button></span></div>
          <div>${ib("keys", "mdi:help-circle-outline", "Help and keyboard shortcuts", "help")}${ib("undo", "mdi:undo", "Undo", "", "Undo (Ctrl + Z)")}${ib("redo", "mdi:redo", "Redo", "", "Redo (Ctrl + Shift + Z)")}<button class="b try" data-do="try" title="Use the card for real, without leaving the editor"><ha-icon icon="mdi:gesture-tap"></ha-icon><span class="w">Try it</span></button><button class="b p" data-do="done">Done</button></div></div>
        <div class="live" role="status"><span>This is the real card. Its buttons switch your real devices.</span><button class="b" data-do="untry"><ha-icon icon="mdi:pencil-outline"></ha-icon>Keep editing</button></div>
        <div class="crumb" hidden><button class="b" data-do="up"><ha-icon icon="mdi:arrow-left"></ha-icon><span class="to"></span></button><b class="where"></b></div>
        <div class="main">
          <div class="pal">${ib("pal", "mdi:close", "Close", "shut")}<section><h2 class="addto">Add to the card</h2><div class="find"><ha-icon icon="mdi:magnify"></ha-icon><input type="search" placeholder="Find a piece or device" aria-label="Search pieces and devices"></div><div class="found" hidden></div><div class="seg which" role="group" aria-label="What to add"><button type="button" data-pal="0" aria-pressed="true">Pieces</button><button type="button" data-pal="1" aria-pressed="false">Basic elements</button><button type="button" data-pal="2" aria-pressed="false">Saved</button></div><div class="kinds">${kinds(CV_KINDS)}</div><div class="kinds" hidden>${kinds(CV_ELEMENTS)}</div><div class="kinds mine" hidden></div><p class="hint">Drop a picture, a video or a drawing of yours on the card, or paste it.</p><div class="dev"></div></section>
            <section><h2 class="onit">On the card</h2><div class="rows"></div></section></div>
          <div class="stage" tabindex="-1" autofocus><div class="frame"><div class="ph"></div><div class="host"></div><div class="ov grid"></div><div class="bar" role="toolbar" aria-label="The picked piece" hidden></div><div class="lbl" hidden></div><div class="hello" hidden></div></div></div>
          <div class="props"></div>
          <div class="zoom" role="group" aria-label="Zoom"><button data-do="out" aria-label="Zoom out" title="Zoom out"><ha-icon icon="mdi:minus"></ha-icon></button><button class="pct" data-do="fit" aria-label="Actual size" title="Actual size">100%</button><button data-do="in" aria-label="Zoom in" title="Zoom in"><ha-icon icon="mdi:plus"></ha-icon></button></div>
          <button class="b p add" data-do="pal"><ha-icon icon="mdi:plus"></ha-icon>Add</button><button class="b add whole" data-do="whole"><ha-icon icon="mdi:palette-outline"></ha-icon><span></span></button>
        </div></div></dialog>`;
      this._dlg = r.querySelector("dialog"); this._ov = r.querySelector(".ov"); this._frame = r.querySelector(".frame"); this._stage = r.querySelector(".stage");
      this._card = document.createElement("halcyon-canvas-card"); this._card._studio = true;
      r.querySelector(".host").append(this._card);
      // inside Home Assistant's own page, so its pickers find its translations; on the page itself where it isn't there
      popupHost().append(this);
      r.addEventListener("click", (e) => this._click(e));
      this._dlg.addEventListener("cancel", (e) => { e.preventDefault(); const up = r.querySelector(".ask") || r.querySelector(".menu") || r.querySelector(".inl") || r.querySelector(".list"); if (up) { up.remove(); if (up.className === "menu") this._stage.focus({ preventScroll: true }); } else if (this._trying) this._try(false); else if (r.querySelector(".find input").value) this._find(""); else if (r.querySelector(".pal.open")) this._do("pal"); else if (this._sheet && this._small) this._do("shut"); else if (this._sel != null || this._many) { this._pick(null); } else if (this._path.length) this._leave(); else this._close(); });
      this._dlg.addEventListener("keydown", (e) => this._key(e)); this._drops();
      this._ov.addEventListener("pointerdown", (e) => this._down(e));
      // a tap beside the card lets go of the picked piece, as one on an empty spot of it does
      const st = this._stage; st.addEventListener("pointerdown", (e) => { if (e.button === 1 || (this._space && e.button === 0)) { e.preventDefault(); e.stopPropagation(); this._pan(e); } }, true);
      st.addEventListener("pointerdown", (e) => { if (!this._trying && !e.target.closest?.(".box, .bar, .hello, .lbl, .inl") && e.button === 0) this._sweep(e); });
      st.addEventListener("scroll", () => { this._at = [st.scrollLeft, st.scrollTop]; }, { passive: true });
      st.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); this._zoomGo((this._zGo?.to || this._z) * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) / 120), e.clientX, e.clientY); }, { passive: false });
      this._dlg.addEventListener("keyup", (e) => { if (e.key === " ") { this._space = false; st.classList.remove("pan"); } });
      r.querySelector(".rows").addEventListener("pointerdown", (e) => this._rowDown(e));
      for (const b of r.querySelectorAll("[data-pal]")) b.onclick = () => r.querySelectorAll("[data-pal]").forEach((x, n) => { x.setAttribute("aria-pressed", String(x === b)); r.querySelectorAll(".kinds")[n].hidden = x !== b; });
      for (const t of r.querySelectorAll(".t")) this._gives(t, t.dataset.kind);
      this._finds(); this._mine();
      this._ov.addEventListener("dblclick", (e) => { if (this._sel != null && !this._small && !e.shiftKey) this._write(this._sel); });
      this._dlg.addEventListener("contextmenu", (e) => this._onMenu(e));
      // (while the frame changes its width, the boxes go with it instead of trailing behind)
      this._ro = new ResizeObserver(() => { const w = this._frame.clientWidth; if (this._fw && w !== this._fw) { this._ov.classList.add("still"); clearTimeout(this._stT); this._stT = setTimeout(() => this._ov.classList.remove("still"), 120); } this._fw = w; this._zoomed(); this._boxes(); }); this._ro.observe(this._frame);
      // pointing at a piece in the list shows which one it is on the card
      r.querySelector(".rows").addEventListener("pointerover", (e) => this._hint(e.target.closest?.("[data-row]")?.dataset.row)); r.querySelector(".rows").addEventListener("pointerleave", () => this._hint());
      this._devPick();
      this._dlg.showModal();
      this._sync(true);
    }
    // What is being edited (_c) is the card, or the pop-up of one of its pieces: _path holds the pieces that lead to it, so a
    // piece in a pop-up can have a pop-up as well. Everything below works the same on either
    get _c() { return this._path.reduce((c, i) => c.pieces[i].popup, this._all); }
    set _c(v) { if (!this._path.length) { this._all = v; return; } this._parent().popup = v; }
    _parent() { return this._path.length ? this._path.slice(0, -1).reduce((c, i) => c.pieces[i].popup, this._all).pieces[this._path.at(-1)] : null; }
    _enter(i) { const p = this._c.pieces[i]; if (!isObj(p?.popup)) return; if (!Array.isArray(p.popup.pieces)) p.popup.pieces = []; this._path = [...this._path, i]; this._sel = null; this._whole = this._sheet = false; this._group = null; this._sync(); this._top(); }
    _leave() { if (!this._path.length) return; const i = this._path.at(-1); this._path = this._path.slice(0, -1); this._sel = i; this._group = null; this._sync(); this._top(); }
    _top() { const st = this.shadowRoot.querySelector(".stage"); if (st) st.scrollTop = 0; }
    // ----- changes, with undo. Each step knows where it was made, so undoing one made in a pop-up shows that pop-up
    _snap() { return JSON.stringify(this._c); }
    _step(s = this._snap()) { return { path: this._path, s }; }
    _back(from, to) { if (!from.length) return; const e = from.pop(), here = e.path.join() === this._path.join(); if (!here) this._sel = null; to.push(this._step()); this._path = e.path;
      const go = () => { const many = this._many, n = this._c.pieces.length; this._c = JSON.parse(e.s); this._group = null; if (many && this._c.pieces.length !== n) this._many = null; if (this._sel != null && !this._c.pieces[this._sel]) this._sel = null; this._sync(true); }; if (here) this._morph(go); else go(); }
    _commit(before) { if (before === this._snap()) return; this._undo.push(this._step(before)); if (this._undo.length > 200) this._undo.shift(); this._redo = []; this._sync(true, true); }
    _edit(fn, { panel = true, group } = {}) {
      const before = this._snap();
      // typing in one field is one step to undo, not one per letter
      if (!(group && this._group === group && Date.now() - this._groupT < 1500)) { this._undo.push(this._step(before)); if (this._undo.length > 200) this._undo.shift(); }
      this._group = group; this._groupT = Date.now(); this._redo = [];
      const was = this._spots(); this._morph(() => { fn(this._c); this._reflow(this._c, was); this._sync(panel); });
    }
    // after a change every piece slides from where it was to where it is now, and one that is new pops in
    _morph(change) {
      if (!this._g) { change(); return; }
      const key = (p) => JSON.stringify({ ...p, at: 0, phone: 0 }), had = this._c.pieces.map((p, i) => ({ k: key(p), i })), seen = this._seen(); this._draft = null;
      change(); this._g = this._geo() || this._g; const now = this._c.pieces, same = now.length === had.length, from = now.map((p) => { const n = had.findIndex((x) => x.k === key(p)); return n < 0 ? null : had.splice(n, 1)[0].i; });
      this._glide(now.map((_, i) => seen[from[i] ?? (same && had.some((x) => x.i === i) ? i : -1)] || null));
    }
    _undoIt() { this._back(this._undo, this._redo); }
    _redoIt() { this._back(this._redo, this._undo); }
    // the preview is as wide as the card really is on a big screen, shrunk to fit the stage, so what you see is what the dashboard shows
    _viewFit(w) {
      const f = this._frame, st = this._stage; if (this._fitW === w) return; f.style.setProperty("--fw", w + "px");
      if (this._small || !st.clientWidth) { this._fitW = null; this._zoom = 1; f.style.maxWidth = ""; return; }
      this._fitW = w; f.style.maxWidth = "none"; f.style.transition = "none"; this._zoom = Math.max(0.25, Math.min(1, (st.clientWidth - 48) / w)); if (this._zoom > 0.97) this._zoom = 1;
      this._zoomed(); void f.offsetWidth; f.style.transition = ""; st.scrollLeft = 0;
    }
    _sync(panel = true, soon) {
      const r = this.shadowRoot, phone = this._mode === "phone";
      this._card.toggleAttribute("force-phone", phone); const up = this._parent(), title = up ? cvPopTitle(up, this._h) : "";
      this._viewFit(phone ? 380 : up ? (this._c.width === "wide" ? 800 : 560) : this._pw === "half" ? 560 : 1180);
      const pw = r.querySelector(".top .pw"); pw.hidden = phone || !!up; for (const b of pw.querySelectorAll("[data-pw]")) b.setAttribute("aria-pressed", String(b.dataset.pw === (this._pw === "half" ? "half" : "full")));
      // on phones pieces stack by themselves until one is moved there
      const own = this._c.pieces.some((p) => cvAt(p.phone)), lbl = r.querySelector(".lbl"), empty = this._c.pieces.every(cvBack); lbl.hidden = !phone || empty;
      const free = cvFree(this._c); this._ov.classList.toggle("free", free); for (const b of r.querySelectorAll(".top [data-lay]")) b.setAttribute("aria-pressed", String((b.dataset.lay === "free") === free));
      if (phone) lbl.innerHTML = own ? `This is your own phone layout. <button class="lnk" data-do="auto">${free ? "Use the big screen's again" : "Let pieces stack by themselves"}</button>` : free ? "On phones the card looks the same, only smaller. Move a piece to make your own phone layout." : "On phones the pieces stack by themselves. Move one to make your own phone layout.";
      r.querySelector(".dirty").hidden = !this._dirty(); this._hello(empty);
      // a pop-up is drawn as a pop-up, with its title, and the way back to the card above it
      this._card.toggleAttribute("in-pop", !!up); this._frame.classList.toggle("pop", !!up); r.querySelector(".crumb").hidden = !up; r.querySelector(".addto").textContent = up ? "Add to the pop-up" : "Add to the card"; r.querySelector(".onit").textContent = up ? "On the pop-up" : "On the card"; r.querySelector(".whole span").textContent = up ? "Whole pop-up" : "Whole card";
      if (up) { r.querySelector(".crumb .where").textContent = `Pop-up${title ? ` of ${title}` : ""}`; r.querySelector(".crumb .to").textContent = this._path.length > 1 ? "Back to the pop-up before" : "Back to the card";
        r.querySelector(".ph").innerHTML = `${this._c.icon ? `<ha-icon icon="${esc(this._c.icon)}"></ha-icon>` : ""}<b>${esc(title)}</b><span class="px"><ha-icon icon="mdi:close"></ha-icon></span>`; }
      for (const b of r.querySelectorAll("[data-mode]")) b.setAttribute("aria-pressed", String(b.dataset.mode === this._mode));
      r.querySelector('[data-do="undo"]').disabled = !this._undo.length; r.querySelector('[data-do="redo"]').disabled = !this._redo.length;
      const kept = this._patch(); if (!kept) { this._inks(); this._hold(); this._card.setConfig(this._c); this._card._late = false; if (this._h) this._card.hass = this._h; }
      requestAnimationFrame(() => this._boxes());
      // the settings are built again only when there is something new in them
      // (after a drag, a moment later: the piece starts to settle first)
      if (panel && !(kept && this._sameFor())) { if (soon && kept) { this._rows(); clearTimeout(this._panT); requestAnimationFrame(() => { this._panT = setTimeout(() => { if (this.isConnected && !this._drag) this._panel(); }); }); } else this._panel(); } else { this._numbers(); this._rows(); }
    }
    // Moving, resizing or turning pieces changes nothing in them, so the card isn't drawn again for that: the pieces it has go
    // to their new places, and pictures, graphs and panels stay as they are. True when that was enough
    _patch() {
      const c = this._c, card = this._card, cv = card.shadowRoot?.querySelector(".cv"), key = JSON.stringify([this._path, this._mode, { ...c, groups: undefined, pieces: c.pieces.map((p) => ({ ...p, at: undefined, phone: undefined, group: undefined, locked: undefined, rotate: undefined })) }]), same = key === this._drawn && !!cv; this._drawn = key;
      if (!same || c.pieces.some((p) => p.edges)) return false; const at = this._placesOf(c), free = cvFree(c), els = c.pieces.map((p, i) => this._pc(i));
      if (c.pieces.some((p, i) => !cvBack(p) && !els[i])) return false;
      const on = c.pieces.map((_, i) => { const k = cvOn(c.pieces, at, i), q = c.pieces[k]; return k >= 0 && (!free || k < i) && q.type === "picture" && q.shape !== "cutout" && !Array.isArray(q.shape); }); if (String(on) !== String(card._on)) return false; // (text on a picture has a look of its own)
      const cols = cvCols(c), G = "var(--cvg)", rows = cvRows(c, at); cv.style.gridTemplateRows = free ? `calc(${rows} * (var(--row) + ${G}) - ${G})` : `repeat(${rows}, var(--row))`;
      els.forEach((el, i) => { if (!el) return; const [x, y, w, h] = at[i], p = c.pieces[i], turn = p.rotate ? `${Math.max(-180, Math.min(180, num(p.rotate, 0)))}deg` : "";
        Object.assign(el.style, { translate: "", scale: "", transition: "", zIndex: "", willChange: "", rotate: turn, ...(free ? { left: `calc(${x / cols} * (100% + ${G}))`, top: `calc(${y} * (var(--row) + ${G}))`, width: `calc(${w / cols} * (100% + ${G}) - ${G})`, height: `calc(${h} * (var(--row) + ${G}) - ${G})` } : { width: "", height: "", gridArea: `${y + 1} / ${x + 1} / span ${h} / span ${w}` }) }); });
      card._c = { ...c }; card._given = c;
      // readings that came in meanwhile are drawn once the pieces have settled
      if (card._late) { clearTimeout(this._lateT); const go = () => { if (!this.isConnected || !card._late) return; if (card._drag) { this._lateT = setTimeout(go, 400); return; } card._late = false; this._hold(); card._paint(); this._boxes(); }; this._lateT = setTimeout(go, 400); }
      return true;
    }
    // whether the settings on the right are about the same thing as before, apart from places
    _about() { const c = this._c; return JSON.stringify([this._path, this._mode, this._one, this._many, this._whole, c.groups, c.pieces.map((p) => [p.group, p.locked, p.rotate])]); }
    _sameFor() { return (this._sel != null || !!this._many) && this._aboutWas === this._about(); }
    _numbers() { const i = this._sel, box = this.shadowRoot.querySelector(".props .xy"); if (!box || i == null || !this._c.pieces[i]) return; const q = this._unitsOf(this._c).of(this._places()[i]); for (const n of box.querySelectorAll("input")) n.value = Math.round(q[n.dataset.k]); }
    // what a piece is called in the list and above it
    _called(p) { const own = p.name || (p.text && !/\{[{%]/.test(p.text) ? String(p.text).replace(/\{([a-z_]+\.\w+)[^{}]*\}/g, (all, id) => this._h?.states[id]?.attributes.friendly_name || all) : "") || (p.type === "room" ? cvRoom(this._h, p).name : ""); return own || this._h?.states[p.entity]?.attributes.friendly_name || CV_KIND[p.type]?.n || "Piece"; }
    // ----- everything on the card, top to bottom, with the pieces on a picture under it
    _rows() {
      const r = this.shadowRoot, box = r.querySelector(".rows"), all = this._c.pieces, at = this._places(), kept = box.contains(r.activeElement) ? r.activeElement.dataset.row : null, up = this._path.length;
      const order = (l) => l.sort((a, b) => at[a][1] - at[b][1] || at[a][0] - at[b][0]), on = all.map((_, i) => cvOn(all, at, i)), out = [];
      const cur1 = [], row = (key, icon, name, cur, deep, lock) => (cur1.push(cur), `<button class="r${deep ? " in" : ""}" data-row="${key}" aria-current="false"><ha-icon icon="${esc(icon)}"></ha-icon><span>${esc(name)}</span>${lock ? `<ha-icon class="lk" icon="mdi:lock" title="Locked in place"></ha-icon>` : ""}</button>`);
      const put = (i, deep) => { const p = all[i]; out.push(row(i, CV_KIND[p.type]?.i || "mdi:shape", this._called(p), i === this._sel, deep, p.locked)); order(all.map((_, k) => k).filter((k) => on[k] === i)).forEach((k) => put(k, true)); };
      out.push(row("card", up ? "mdi:card-text-outline" : "mdi:card-outline", up ? "The whole pop-up" : "The whole card", this._sel == null && !this._many && !(this._tabC === "pic" && all.some(cvBack)), false));
      if (all.some(cvBack)) out.push(row("bg", "mdi:image-area", "Background picture", this._sel == null && this._tabC === "pic", false));
      // placed freely, the list is the order they lie in, the top one first, and can be dragged; groups are together under their name
      const heads = (list) => { const seen = new Set(); for (const i of list) { const id = all[i].group; if (!id) { put1(i, false); continue; } if (seen.has(id)) continue; seen.add(id); const mine = list.filter((k) => all[k].group === id);
        out.push(row(`g:${id}`, this._groupIcon(id), this._groupName(id), !!this._many && mine.every((k) => this._many.includes(k)), false)); mine.forEach((k) => put1(k, true)); } };
      const put1 = (i, deep) => { const p = all[i]; out.push(row(i, CV_KIND[p.type]?.i || "mdi:shape", this._called(p), i === this._sel || !!this._many?.includes(i), deep, p.locked)); };
      if (cvFree(this._c)) heads(all.map((_, i) => i).filter((i) => !cvBack(all[i])).reverse());
      else if (all.some((p) => p.group)) heads(order(all.map((_, i) => i).filter((i) => !cvBack(all[i]))));
      else order(all.map((_, i) => i).filter((i) => !cvBack(all[i]) && on[i] < 0)).forEach((i) => put(i, false));
      const html = out.join(""), fresh = html !== this._rowsWas; if (fresh) box.innerHTML = this._rowsWas = html; [...box.children].forEach((b, n) => { const v = String(!!cur1[n]); if (b.getAttribute("aria-current") !== v) b.setAttribute("aria-current", v); }); if (fresh && kept != null) box.querySelector(`[data-row="${kept}"]`)?.focus({ preventScroll: true });
    }
    _hint(i) { (this._els || []).forEach((el, k) => el.classList.toggle("hint", String(k) === i)); }
    // add a device with everything it has at once: its name, reading and controls
    _devPick() { const w = this._entity("", null, (v) => { this._fill(v); this._devPick(); }, false, "Whole device", "mdi:creation-outline"); w.title = "A device's name, reading and controls at once"; this.shadowRoot.querySelector(".dev").replaceChildren(w); }
    _fill(id, kind) {
      const n = this._c.pieces.length; this.shadowRoot.querySelector(".pal").classList.remove("open"); this._sel = null;
      this._edit((c) => { const cols = cvCols(c), wide = cvWide(c.pieces, cols, cvFree(c)), top = wide.reduce((m, a) => Math.max(m, a[1] + a[3]), 0), own = c.pieces.some((p) => cvAt(p.phone)), low = cvPhone(c.pieces, wide, cols, cvFree(c)).reduce((m, a) => Math.max(m, a[1] + a[3]), 0);
        const list = kind === "camera" ? [{ type: "picture", entity: id, at: [0, top, cols, 5] }, { type: "name", entity: id, at: [0, top, cols, 1] }] : cvFromEntity(this._h, id, top, cols);
        if (own) list.forEach((p) => { p.phone = [p.at[0], p.at[1] - top + low, p.at[2], p.at[3]]; });
        c.pieces.push(...list); });
      if (this._c.pieces.length > n) this._toast("Added. Move, change or remove anything.", true);
    }
    // an empty card offers a start: pick a device and change what comes
    _hello(show) {
      const h = this.shadowRoot.querySelector(".hello"); if (h.hidden === !show) return; h.hidden = !show; h.replaceChildren(); if (!show) return;
      const has = (d) => Object.keys(this._h?.states || {}).some((id) => id.startsWith(d + "."));
      h.innerHTML = `<h2>Start with a device</h2><p>Pick one and its name, reading and controls are added. Change anything you like after that.</p><div class="acts">${[["light", "A light", "mdi:lightbulb-outline"], ["climate", "A thermostat", "mdi:thermostat"], ["camera", "A camera", "mdi:cctv"], ["", "Any device", "mdi:magnify"]]
        .filter(([d]) => !d || has(d)).map(([d, n, i]) => `<button class="b" data-with="${d}" aria-pressed="false"><ha-icon icon="${i}"></ha-icon>${n}</button>`).join("")}</div>${Object.keys(this._h?.areas || {}).length && !this._path.length
          ? `<p>Or start a home map: a room for each of your areas, lit with its lights. Then drag them to where they are in your home.</p><div class="acts"><button class="b" data-map><ha-icon icon="mdi:floor-plan"></ha-icon>A map of my rooms</button></div>` : ""}`;
      // whole cards to start from, for what this home has
      const cards = [["weather", "The weather, on video", "mdi:weather-pouring", has("weather") && !cvFree(this._c)], ["photo", "A room with its photo", "mdi:image-text", Object.keys(this._h?.areas || {}).length], ["rooms", "A list of rooms", "mdi:format-list-bulleted-square", Object.keys(this._h?.areas || {}).length], ["vacuum", "A robot vacuum", "mdi:robot-vacuum", has("vacuum")], ["lamp", "Lamps", "mdi:lamps-outline", has("light")], ["speaker", "A speaker", "mdi:speaker", has("media_player")]].filter((x) => x[3]);
      if (cards.length && !this._path.length) { const box = document.createElement("div"); box.innerHTML = `<p>Or start with a whole card, made for your devices.</p><div class="acts">${cards.map(([k, n, i]) => `<button class="b" data-ready="${k}"><ha-icon icon="${i}"></ha-icon>${n}</button>`).join("")}</div>`; h.append(box);
        for (const b of box.querySelectorAll("[data-ready]")) b.onclick = () => this._ready(b.dataset.ready); }
      const mb = h.querySelector("[data-map]"); if (mb) mb.onclick = () => this._map();
      for (const b of h.querySelectorAll("[data-with]")) b.onclick = () => { const d = b.dataset.with; h.querySelector(".pick")?.remove(); this.shadowRoot.querySelector(".toast")?.remove(); for (const x of h.querySelectorAll("[data-with]")) x.setAttribute("aria-pressed", String(x === b));
        const w = this._entity("", d ? [d] : null, (v) => this._fill(v, d), false); h.append(w); w.querySelector(".cur").click(); };
    }
    // a whole card to start from: a room's photo with its readings, a list of rooms, a robot vacuum, lamps or a speaker
    _ready(kind) {
      const st = this._h?.states || {}, of = (d) => Object.keys(st).filter((id) => id.startsWith(d + ".") && st[id].state !== "unavailable"), areas = Object.values(this._h?.areas || {}).sort((a, b) => String(a.name).localeCompare(String(b.name)));
      const rooms = areas.map((a) => ({ a, r: cvRoom(this._h, { area: a.area_id }) })), full = [...rooms.filter((x) => x.r.lights.length), ...rooms.filter((x) => !x.r.lights.length && x.r.own.length)], card = { columns: 12, rows: "compact" }; let P = [], say = "Added. Move, change or remove anything.", pic = false;
      if (kind === "photo") {
        const x = [...rooms].sort((p, q) => !!q.a.picture - !!p.a.picture || !!q.r.temp - !!p.r.temp)[0]; if (!x) return;
        const one = (dc) => x.r.own.find((id) => st[id]?.attributes.device_class === dc && Number.isFinite(parseFloat(st[id].state))), reads = [x.r.temp, one("humidity"), one("illuminance") || one("power")].filter(Boolean).slice(0, 3); card.min_rows = 8; pic = !x.a.picture;
        P = [{ type: "picture", card_background: true, shade: "bottom", ...(x.a.picture ? { image: x.a.picture } : {}) }, { type: "text", text: x.a.name, background: "chip_light", at: [0, 0, 6, 1] }, ...reads.map((id, n) => ({ type: "reading", entity: id, label: false, with_icon: true, background: "chip_light", at: [n * 4, 7, 4, 1] }))];
        if (pic) say = "Now put your own photo of the room behind it: upload one under Picture.";
      } else if (kind === "rooms") {
        card.gradient = { colors: ["accent", "card", "blue"] };
        P = [{ type: "text", text: "Rooms", size: "xl", bold: true, at: [0, 0, 12, 1] }, ...full.slice(0, 6).map((x, n) => ({ type: "room", area: x.a.area_id, layout: "row", show: ["name", "lights"], at: [0, 1 + n * 2, 12, 2] }))];
      } else if (kind === "vacuum") {
        const id = of("vacuum")[0]; if (!id) return; const dev = this._h?.entities?.[id]?.device_id, bat = Object.keys(st).find((x) => x.startsWith("sensor.") && st[x].attributes.device_class === "battery" && dev && this._h?.entities?.[x]?.device_id === dev);
        const go = (name, icon, service, x, look) => ({ type: "button", entity: id, name, icon, state: false, look, tap_action: { action: "perform-action", perform_action: `vacuum.${service}`, target: { entity_id: id } }, at: [x, 9, 4, 2], size: "m" });
        P = [{ type: "name", entity: id, bold: true, at: [0, 0, 12, 1] }, { type: "icon", entity: id, icon: "mdi:robot-vacuum", tap_action: { action: "more-info" }, at: [3, 3, 6, 5] }, { type: "callout", entity: id, label: false, place: "top left", point: [90, 90], at: [0, 1, 5, 4] },
          ...(bat ? [{ type: "callout", entity: bat, name: "Battery", place: "top right", point: [10, 90], at: [7, 1, 5, 4] }] : []), go("Clean", "mdi:play", "start", 0, "pill"), go("Dock", "mdi:home-import-outline", "return_to_base", 4, "soft_pill"), go("Find", "mdi:map-marker-outline", "locate", 8, "soft_pill")];
      } else if (kind === "lamp") {
        const l = of("light").slice(0, 5), id = l[0]; if (!id) return;
        P = [...(l.length > 1 ? [{ type: "switcher", entities: l, at: [0, 0, 12, 1] }] : [{ type: "name", entity: id, bold: true, at: [0, 0, 12, 1] }]), { type: "icon", entity: id, icon: "mdi:lamp", tap_action: { action: "toggle" }, at: [3, 2, 6, 5] }, { type: "slider", entity: id, look: "solid", at: [0, 8, 12, 2] }, { type: "switch", entity: id, name: "Power", at: [0, 10, 12, 1] }];
      } else if (kind === "speaker") {
        const l = [...of("media_player")].sort((a, b) => (st[b].state === "playing") - (st[a].state === "playing")).slice(0, 5), id = l[0]; if (!id) return;
        P = [...(l.length > 1 ? [{ type: "switcher", entities: l, at: [0, 0, 12, 1] }] : [{ type: "name", entity: id, bold: true, at: [0, 0, 12, 1] }]), { type: "player", entity: id, controls: true, at: [0, 1, 12, 8] }, { type: "slider", entity: id, look: "solid", icon: "mdi:volume-high", at: [0, 10, 12, 1] }];
      }
      if (kind === "weather") {
        const id = of("weather")[0]; if (!id) return; const white = { color: "#ffffff", align: "center" }; card.outline = false;
        P = [{ type: "media", src: "weather", entity: id, fit: "fill", dim: 20, edges: true, at: [0, 0, 12, 9] },
          { type: "text", text: `{${id}}`, ...white, bold: true, shadow: "soft", at: [0, 1, 12, 2] }, { type: "reading", entity: id, attribute: "temperature", precision: 0, unit: "°", label: false, ...white, size: "xl", bold: true, shadow: "soft", at: [3, 3, 6, 4] },
          { type: "weather", entity: id, show: "days", layout: "rows", icons: "color", count: 3, at: [0, 9, 12, 5] }];
        const place = this._h?.config?.location_name; if (place) P.splice(-3, 0, { type: "text", text: place, ...white, size: "s", bold: true, shadow: "strong", at: [0, 0, 12, 1] });
      }
      if (!P.length) return; this.shadowRoot.querySelector(".pal").classList.remove("open"); this._sel = null; if (pic) { this._tabC = "pic"; this._sheet = true; }
      this._edit((c) => { Object.assign(c, card); delete c.row_height; c.pieces.push(...P); }); this._toast(say, true);
    }
    // a home map to start from: a room for each area, three to a row on a finer grid, with nothing else to set
    _map() {
      const areas = Object.values(this._h?.areas || {}).sort((a, b) => String(a.name).localeCompare(String(b.name))).slice(0, 24); if (!areas.length) return;
      this._edit((c) => { c.columns = 24; c.rows = "compact"; delete c.row_height;
        c.pieces.push(...areas.map((a, n) => ({ type: "room", area: a.area_id, at: [(n % 3) * 8, Math.floor(n / 3) * 4, 8, 4] }))); });
      this._toast("Your rooms are on the card. Drag them to where they are in your home, or put a floor plan behind them.", true);
    }
    // ----- the little bar above the picked piece
    _tools(g, at) {
      const bar = this.shadowRoot.querySelector(".bar"), i = this._sel, p = this._c.pieces[i]; if (this._many) { this._toolsMany(bar, g, at); return; } if (!p || cvBack(p) || this._drag?.moved) { bar.hidden = this._barOff = true; return; }
      const all = this._c.pieces, a = at[i], hit = (b) => b[2] && a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
      // "to the front" and "to the back" only where pieces really overlap; a picture and what lies on it keep their order
      const over = all.map((q, k) => k).filter((k) => k !== i && !cvBack(all[k]) && hit(at[k]) && (g.free || cvLayer(all[k]) === cvLayer(p)));
      const t = (d, icon, label, cls = "", more = "") => `<button data-do="${d}" class="${cls}" aria-label="${label}" title="${label}" ${more}><ha-icon icon="${icon}"></ha-icon></button>`;
      const html = `<b>${esc(this._called(p))}</b><button data-do="edit" class="ed"><ha-icon icon="mdi:tune-variant"></ha-icon>Edit</button>${p.tap_action?.action === "popup" ? t("popup", "mdi:pencil-ruler", "Design its pop-up") : ""}${over.some((k) => k > i) ? t("front", "mdi:arrange-bring-to-front", "To the front") : ""}${over.some((k) => k < i) ? t("back", "mdi:arrange-send-to-back", "To the back") : ""}
        ${t("copy", "mdi:content-copy", "Make a copy")}${t("lock", p.locked ? "mdi:lock" : "mdi:lock-open-variant-outline", p.locked ? "Unlock" : "Lock in place", "", `aria-pressed="${!!p.locked}"`)}${t("remove", "mdi:delete-outline", "Remove", "red")}${t("menu", "mdi:dots-horizontal", "More", "", 'aria-haspopup="menu"')}`;
      if (this._barWas !== html) { bar.innerHTML = this._barWas = html; } bar.hidden = false;
      const q = this._rect(g, a), turn = g.free ? (num(p.rotate, 0) * Math.PI) / 180 : 0; // above a turned piece, clear of its highest corner
      q.t -= (Math.abs(q.w * Math.sin(turn)) + Math.abs(q.h * Math.cos(turn)) - q.h) / 2; this._barAt(bar, g, q);
    }
    _barAt(bar, g, q) { if (this._barOff) { this._barOff = false; if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) bar.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: "ease-out" }); } const max = this._frame.clientWidth - bar.offsetWidth / this._z; Object.assign(bar.style, { left: Math.max(0, Math.min(g.x + q.l - 4, max)) + "px", top: g.y + q.t - bar.offsetHeight - 14 / this._z + "px" }); }
    _toolsMany(bar, g, at) {
      if (this._drag?.moved || this._pull) { bar.hidden = this._barOff = true; return; }
      const all = this._c.pieces, id = this._groupOf(this._many), lock = this._many.every((k) => all[k].locked), t = (d, icon, label, cls = "", more = "") => `<button data-do="${d}" class="${cls}" aria-label="${label}" title="${label}" ${more}><ha-icon icon="${icon}"></ha-icon></button>`;
      const html = `<b>${esc(id ? this._groupName(id) : `${this._many.length} pieces`)}</b><button data-do="edit" class="ed"><ha-icon icon="mdi:tune-variant"></ha-icon>Edit</button>${id ? t("ungroup", "mdi:ungroup", "Take the group apart") : t("group", "mdi:group", "Make a group")}${t("copy", "mdi:content-copy", "Make a copy")}${t("lock", lock ? "mdi:lock" : "mdi:lock-open-variant-outline", lock ? "Unlock" : "Lock in place", "", `aria-pressed="${lock}"`)}${t("remove", "mdi:delete-outline", "Remove", "red")}${t("menu", "mdi:dots-horizontal", "More", "", 'aria-haspopup="menu"')}`;
      if (this._barWas !== html) bar.innerHTML = this._barWas = html; bar.hidden = false; const q = this._around(this._many.map((k) => this._rect(g, at[k]))); this._barAt(bar, g, { ...q, t: q.t - 5 });
    }
    // on a phone the settings cover the lower half: the piece they are for moves up into view
    _reveal() { if (!this._small || !this._sheet || this._sel == null) return; requestAnimationFrame(() => { const g = this._g, a = this._places()[this._sel]; if (!g || !a) return;
      this.shadowRoot.querySelector(".stage").scrollTo({ top: Math.max(0, this._frame.offsetTop + g.y + this._rect(g, a).t - 76), behavior: "smooth" }); }); }
    // ----- where things are: each piece's cells in the arrangement being edited
    _places() { return this._draft || this._placesOf(this._c); }
    _geo() {
      const cv = this._card.shadowRoot?.querySelector(".cv"); if (!cv) return null;
      const z = this._z, by = (q) => ({ left: q.left / z, top: q.top / z, width: q.width / z }), fr = by(this._frame.getBoundingClientRect()), b = by(cv.getBoundingClientRect()), cs = getComputedStyle(cv);
      const pl = parseFloat(cs.paddingLeft) || 0, pt = parseFloat(cs.paddingTop) || 0, cols = cvCols(this._c), free = cvFree(this._c), u = free ? (b.width ? b.width / CV_FULL : this._g?.u || 1) : 1, row = cvRow(this._c) * u, gap = parseFloat(cs.columnGap) || CV.gap * u; // (a theme can have tighter or wider spacing; placed freely, everything grows with the card)
      // just after the card is drawn again it has no size yet (ha-card lays out its contents a moment later): where things
      // were still holds then, and it is measured again on the next frame
      if (!b.width) { if (this._g && !this._again) this._again = requestAnimationFrame(() => { this._again = 0; if (this.isConnected) this._boxes(); }); if (!this._g) return null; const cw = (this._g.w - (cols - 1) * gap) / cols; return { ...this._g, cols, row, gap, free, u, cw, sx: cw + gap, sy: row + gap }; }
      const w = b.width - pl * 2, cw = (w - (cols - 1) * gap) / cols;
      return { x: b.left - fr.left + pl, y: b.top - fr.top + pt, w, cw, row, gap, cols, sx: cw + gap, sy: row + gap, pl, pt, free, u };
    }
    // white or black on the accent, whichever reads better: themes say what goes on a switched on tile, not on their accent
    _inks() {
      const ac = getComputedStyle(this._dlg).accentColor; if (!ac || ac === this._acWas) return; this._acWas = ac;
      const x = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d"); if (!x) return; x.fillStyle = ac; x.fillRect(0, 0, 1, 1);
      const [r, g, b] = [...x.getImageData(0, 0, 1, 1).data].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      this._dlg.style.setProperty("--ink", 1.05 / (l + 0.05) >= 4.5 ? "#fff" : "#10131c");
    }
    _hold() { const host = this.shadowRoot.querySelector(".host"); if (host.offsetHeight) host.style.minHeight = host.offsetHeight + "px"; cancelAnimationFrame(this._holdRaf);
      let n = 0; const let1 = () => { if (++n < 3 || (n < 30 && !this._card.shadowRoot?.querySelector(".cv")?.offsetHeight)) { this._holdRaf = requestAnimationFrame(let1); return; } host.style.minHeight = ""; }; this._holdRaf = requestAnimationFrame(let1); }
    _rect(g, [x, y, w, h]) { return { l: x * g.sx, t: y * g.sy, w: w * g.cw + (w - 1) * g.gap, h: h * g.row + (h - 1) * g.gap }; }
    // The layer over the card: a box per piece (kept from one draw to the next, so a box under the pointer never goes away
    // while it is dragged), the pink guide lines and the outline where a dragged piece will land
    _boxes() {
      const g = this._geo(); if (!g) return; this._g = g;
      const ov = this._ov, at = this._places(), d = this._drag, own = cvRows(this._c, at), empty = this._c.pieces.every(cvBack), rows = (empty ? Math.max(3, own) : own) + (d?.moved || this._dropAt ? 2 : 0);
      Object.assign(ov.style, { left: g.x + "px", top: g.y + "px", width: g.w + "px", height: (this._ovH = rows * g.sy - g.gap) + "px" });
      ov.style.setProperty("--cw", g.cw + "px"); ov.style.setProperty("--rh", g.row + "px"); ov.style.setProperty("--sx", g.sx + "px"); ov.style.setProperty("--sy", g.sy + "px");
      // an empty card is three rows tall here, so there is something to drop on
      const cv = this._card.shadowRoot.querySelector(".cv"); if (cv && empty && own < 3) { cv.style.gridTemplateRows = "repeat(3, var(--row))"; const no = cv.querySelector(".none"); if (no) no.style.gridRow = "1 / span 3"; }
      this._els ||= [];
      while (this._els.length > this._c.pieces.length) this._els.pop().remove();
      this._c.pieces.forEach((p, i) => {
        let el = this._els[i];
        if (!el) { el = document.createElement("div"); el.innerHTML = `${["nw", "ne", "sw", "se", "rot"].map((c) => `<span class="h h${c}" data-h="${c}"></span>`).join("")}`; ov.append(el); this._els[i] = el; }
        const k = CV_KIND[p.type] || { n: "Piece" }, who = p.entity && this._h?.states[p.entity] ? ` · ${this._h.states[p.entity].attributes.friendly_name || p.entity}` : "";
        el.className = "box" + (i === this._sel ? " sel" : this._many?.includes(i) ? " sel multi" : "") + (d?.i === i && d.moved ? ` lift${d.h ? "" : " up"}` : "") + (p.locked ? " locked" : ""); el.dataset.i = i; el.hidden = cvBack(p); if (!(d?.i === i && d.moved)) el.style.rotate = g.free && p.rotate ? `${num(p.rotate, 0)}deg` : "";
        el.setAttribute("aria-label", k.n + who + (p.locked ? ", locked in place" : ""));
        // the dragged box follows the pointer itself (see _move); every other box goes to its cells
        if ((d?.i === i || d?.ride.includes(i)) && d.moved) return;
        const r = this._rect(g, at[i]); Object.assign(el.style, { translate: `${r.l}px ${r.t}px`, width: r.w + "px", height: r.h + "px", borderRadius: this._round(i) });
      });
      { let el = this._allEl; const on = this._many && !d?.moved; if (!el) { el = this._allEl = document.createElement("div"); el.className = "box all"; el.innerHTML = ["nw", "ne", "sw", "se"].map((c) => `<span class="h h${c}" data-h="${c}"></span>`).join(""); } if (el.parentNode !== ov) ov.append(el); el.hidden = !on;
        if (on) { const q = this._around(this._many.map((k) => this._rect(g, at[k]))); Object.assign(el.style, { translate: `${q.l}px ${q.t}px`, width: q.w + "px", height: q.h + "px" }); } }
      ov.classList.toggle("lines", !!(d?.moved || this._dropAt || empty)); this._tools(g, at);
      this._marks(g, at);
    }
    // the lines, spaces and outlines shown during a drag. Each keeps its element from one step to the next, so an outline slides
    // to its next place, and a step that changes nothing costs nothing
    _marks(g = this._g, at = this._places()) {
      const ov = this._ov, d = this._drag; let fx = this._fx; if (!fx) { fx = this._fx = document.createElement("div"); fx.className = "fx"; }
      if (fx.parentNode !== ov || ov.lastChild !== fx) ov.append(fx);
      const land = d?.moved && d.now && !g.free ? d.now : d?.moved && d.join && !d.h ? at[d.i] : this._dropAt, had = this._fxEls || new Map(), now = this._fxEls = new Map();
      const put = (key, cls, l, t, w, h, text) => { let el = had.get(key); const sig = [l, t, w, h, text].join(), n = !el; if (n) { el = document.createElement("div"); el.className = cls; } if (el._sig !== sig) { el._sig = sig; Object.assign(el.style, { translate: `${l}px ${t}px`, width: w == null ? "" : w + "px", height: h == null ? "" : h + "px" }); if (el._text !== text) { el._text = text; if (cls === "tag") el.textContent = text; else el.innerHTML = text ? `<b>${esc(text)}</b>` : ""; } } if (n) fx.append(el); now.set(key, el); had.delete(key); };
      if (d?.moved && d.join) { const q = this._around(at.filter((_, k) => (d.flow || this._c).pieces[k]?.group === d.join).map((a) => this._rect(g, a))); put("flow" + d.join, "flow", q.l - 8, q.t - 8, q.w + 16, q.h + 16); }
      (this._lines || []).forEach(([dir, v, t, w, h, gap], n) => { if (dir === "gap") put("gap" + n, "gap", v, t, w, h, String(gap)); else if (dir === "v") put("v" + n, "guide v", v, -12, null, this._ovH + 24); else put("hz" + n, "guide hz", -12, v, g.w + 24, null); });
      if (land) { const q = this._rect(g, land); put("drop", "drop", q.l, q.t, q.w, q.h, d?.h && !g.free ? `${land[2]} wide × ${land[3]} tall` : ""); }
      if (d?.moved && d.tag) put("tag", "tag", d.px.l + d.px.w / 2, d.px.t + d.px.h + 48, null, null, d.tag);
      for (const el of had.values()) el.remove();
    }
    // ----- the card's own pieces, moved without drawing the card again, so a drag stays smooth however much is on the card
    // a piece's own corners, for its outline. Read once for each piece the card draws, so a drag doesn't ask again
    _round(i) {
      const pc = this._pc(i); if (!pc) return ""; const was = (this._rounds ||= new WeakMap()).get(pc); if (was != null) return was;
      const own = pc.querySelector(":scope > .rm.round") ? "50%" : getComputedStyle(pc).borderRadius; this._rounds.set(pc, own); return own;
    }
    _pc(i) { return this._card.shadowRoot?.querySelector(`.cv > .pc[data-i="${i}"]`); }
    // while something is dragged, new readings wait: the card draws them once it is let go
    _quiet(on) { this._card._drag = on ? { on: true } : null; }
    _lay(at) {
      const cv = this._card.shadowRoot?.querySelector(".cv"), g = this._g; if (!cv || !g) return;
      if (g.free) { const was = this._placesOf(this._c); at.forEach((a, i) => { const el = a[2] && i !== this._drag?.i && !this._drag?.ride.includes(i) && this._pc(i), q = el && this._rect(g, a); if (!el) return;
        if (this._c.pieces[i]?.edges && String(a) === String(was[i])) { Object.assign(el.style, { left: "", top: "", width: "", height: "" }); return; } // (one that reaches the card's edges is where the card drew it)
        Object.assign(el.style, { left: q.l + "px", top: q.t + "px", width: q.w + "px", height: q.h + "px" }); }); return; }
      cv.style.gridTemplateRows = `repeat(${cvRows(this._c, at)}, var(--row))`;
      at.forEach(([x, y, w, h], i) => { const el = w && i !== this._drag?.i && !this._drag?.ride.includes(i) && this._pc(i); if (el) el.style.gridArea = `${y + 1} / ${x + 1} / span ${h} / span ${w}`; });
    }

    // a piece's place in the arrangement being edited; on phones the first change fixes every piece's phone place, as it shows now
    _setAt(c, i, at) {
      if (this._mode === "phone") { if (!c.pieces.some((p) => cvAt(p.phone))) { const now = this._places(); c.pieces.forEach((p, j) => { if (!cvBack(p)) p.phone = now[j]; }); } c.pieces[i].phone = at; }
      else c.pieces[i].at = at;
    }
    // a piece put in a new place: pieces it now covers move down out of its way (and the ones they then cover, in turn),
    // so pieces never sit on top of each other by accident. A picture takes the pieces lying on it along, as one group
    _place(c, i, at, ride = this._riders(c, i)) {
      const old = this._placesOf(c), on = this._rooms(c).map((k) => [k, this._riders(c, k)]), from = old[i], moves = from[2] === at[2] && from[3] === at[3];
      this._setAt(c, i, at);
      if (moves) ride.forEach((k) => { const a = old[k]; this._setAt(c, k, [a[0] + at[0] - from[0], a[1] + at[1] - from[1], a[2], a[3]].map((n) => Math.round(n * 100) / 100)); });
      else if (!cvFree(c)) this._keepOn(c, at, ride);
      if (cvFree(c)) return; // placed freely, nothing makes room
      this._roomsMake(c, i, on, moves ? from : null, moves ? ride : []);
      const all = this._placesOf(c), group = new Set(ride), done = new Set([i, ...ride]);
      const end = (k) => (group.has(k) ? Math.max(at[1] + at[3], all[k][1] + all[k][3]) : all[k][1] + all[k][3]); // out from under the whole group
      const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
      for (let n = 0; n < 400; n++) {
        let moved = false;
        for (const j of all.map((_, k) => k).sort((a, b) => all[a][1] - all[b][1])) {
          if (j === i || group.has(j) || cvBack(c.pieces[j])) continue;
          if (cvLayer(c.pieces[j])) continue;
          const over = [...done].filter((k) => k !== j && !cvLayer(c.pieces[k]) && hit(all[j], all[k]));
          if (!over.length) { done.add(j); continue; }
          all[j] = [all[j][0], Math.max(...over.map(end)), all[j][2], all[j][3]]; this._setAt(c, j, all[j]); done.add(j); moved = true;
        }
        if (!moved) break;
      }
    }
    // rooms of a home map, as boxes: they make room for each other on the grid. One with a shape of its own may reach into
    // another's box (an L around a hall), so those are left alone
    _rooms(c) { return c.pieces.flatMap((p, k) => (p.type === "room" && !cvBack(p) && !cvRowRoom(p) && !Array.isArray(p.shape) ? [k] : [])); }
    // room i was moved or resized. A room it now reaches into gives way: made larger, the wall between them moves (as long as
    // at least half of the other is left), moved onto one, that one takes the place it left, if it fits there. Otherwise the other goes below. What lies on a room
    // comes along. from: where a moved room was; on: what lay on each room before
    _roomsMake(c, i, on, from, ride = [], all = false) {
      const lies = new Map(on); if (!lies.has(i)) return;
      const at = this._placesOf(c), hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3], within = (a, b) => a[0] >= b[0] && a[1] >= b[1] && a[0] + a[2] <= b[0] + b[2] && a[1] + a[3] <= b[1] + b[3];
      // a room that lay in a larger one and still does (a bathroom in a bedroom) only minds the others in there
      const host = [...lies.keys()].filter((k) => k !== i && lies.get(k).includes(i) && within(at[i], at[k])).sort((a, b) => at[a][2] * at[a][3] - at[b][2] * at[b][3])[0], inner = new Set([...lies].flatMap(([k, r]) => (host != null && (k === host || lies.get(k).includes(host)) ? [] : r)));
      const rest = [...lies.keys()].filter((k) => k !== i && !ride.includes(k) && !lies.get(i).includes(k) && (host == null ? !inner.has(k) : lies.get(host).includes(k) && !inner.has(k)));
      const set = (k, a) => { const b = at[k]; at[k] = a; this._setAt(c, k, a); if (a[2] !== b[2] || a[3] !== b[3]) this._keepOn(c, a, lies.get(k)); else for (const q of lies.get(k)) { const p = this._placesOf(c)[q]; this._setAt(c, q, [p[0] + a[0] - b[0], p[1] + a[1] - b[1], p[2], p[3]]); } };
      const [x, y, w, h] = at[i];
      if (from) { const k = rest.find((q) => hit(at[i], at[q])); if (k != null) { const a = [from[0], from[1], at[k][2], at[k][3]]; if (a[0] + a[2] <= cvCols(c) && !hit(a, at[i]) && !rest.some((q) => q !== k && hit(a, at[q]))) set(k, a); } }
      else if (!all) for (const k of rest) { const b = at[k]; if (!hit(at[i], b)) continue;
        const cuts = [[x + w, b[1], b[0] + b[2] - x - w, b[3]], [b[0], b[1], x - b[0], b[3]], [b[0], y + h, b[2], b[1] + b[3] - y - h], [b[0], b[1], b[2], y - b[1]]].filter((a) => a[2] >= b[2] / 2 && a[3] >= b[3] / 2);
        if (cuts.length) set(k, cuts.sort((p, q) => q[2] * q[3] - p[2] * p[3])[0]); }
      const moved = new Set([i]);
      for (let n = 0, more = true; more && n < 400; n++) { more = false;
        for (const j of [...rest].sort((a, b) => at[a][1] - at[b][1] || at[a][0] - at[b][0])) {
          const over = [...moved].filter((k) => k !== j && hit(at[j], at[k])); if (!over.length) { if (all) moved.add(j); continue; }
          set(j, [at[j][0], Math.max(...over.map((k) => at[k][1] + at[k][3])), at[j][2], at[j][3]]); moved.add(j); more = true; } }
    }
    // the pieces lying on a picture: above it, and wholly inside it
    _riders(c, i) {
      const p = c.pieces[i]; if (!cvHolds(p)) return [];
      const at = this._placesOf(c), [x, y, w, h] = at[i];
      return at.flatMap((b, k) => (k > i && b[2] && b[0] >= x && b[1] >= y && b[0] + b[2] <= x + w && b[1] + b[3] <= y + h && (!cvHolds(c.pieces[k]) || b[2] * b[3] < w * h) ? [k] : []));
    }
    // a picture made smaller keeps its pieces on it: the ones that would stick out come in, to a free spot if there is one
    _keepOn(c, [x, y, w, h], ride) {
      const all = this._placesOf(c), fit = (a) => { const aw = Math.min(a[2], w), ah = Math.min(a[3], h); return [Math.min(Math.max(a[0], x), x + w - aw), Math.min(Math.max(a[1], y), y + h - ah), aw, ah]; };
      const out = ride.filter((k) => fit(all[k]).join() !== all[k].join()), solid = (k) => !cvLayer(c.pieces[k]);
      const taken = all.filter((a, k) => a[2] && solid(k) && !out.includes(k));
      for (const k of out) {
        const free = (a) => !taken.some((b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]);
        let a = fit(all[k]);
        if (solid(k) && !free(a)) { const spots = []; for (let v = y; v + a[3] <= y + h; v++) for (let u = x; u + a[2] <= x + w; u++) if (free([u, v, a[2], a[3]])) spots.push([u, v, a[2], a[3]]);
          const far = (q) => Math.abs(q[0] - a[0]) + Math.abs(q[1] - a[1]); if (spots.length) a = spots.sort((p, q) => far(p) - far(q))[0]; }
        this._setAt(c, k, a); if (solid(k)) taken.push(a);
      }
    }
    // a piece dropped on a picture lies on it, and a picture dropped on pieces goes behind them (of two pictures, the smaller
    // is on top). Returns the piece's new number
    _layer(c, i) {
      const me = c.pieces[i], ride = this._riders(c, i).map((k) => c.pieces[k]);
      this._layer1(c, i); for (const p of ride.reverse()) this._layer1(c, c.pieces.indexOf(p)); // its own pieces stay above a picture
      return c.pieces.indexOf(me);
    }
    _layer1(c, i) {
      const at = this._placesOf(c), a = at[i], me = cvHolds(c.pieces[i]), size = (b) => b[2] * b[3]; let lo = -1, hi = c.pieces.length;
      at.forEach((b, k) => { if (k === i || !b[2] || !(a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3])) return;
        const pic = cvHolds(c.pieces[k]); if (!me && !pic) return;
        if (!me || (pic && size(a) < size(b))) lo = Math.max(lo, k); else hi = Math.min(hi, k); });
      const to = i < lo ? lo : i > hi ? hi : i; if (to !== i) c.pieces.splice(to, 0, ...c.pieces.splice(i, 1));
    }
    // ----- several pieces: picked together, and groups. A piece names its group (group: a); what the group is called and how
    // it lays its pieces out is with the card (groups: { a: { layout: row, gap: 8 } }). The editor works the places out and
    // writes them down like any other, so the card itself draws them with nothing more to know
    _members(id) { return this._c.pieces.flatMap((p, k) => (p.group === id && !cvBack(p) ? [k] : [])); }
    _unit(i) { const id = this._c.pieces[i].group; return id && id !== this._inside ? this._members(id) : [i]; }
    _groupOf(list) { const id = this._c.pieces[list[0]]?.group; return id && list.length === this._members(id).length && list.every((k) => this._c.pieces[k].group === id) ? id : null; }
    _groupName(id) { return this._c.groups?.[id]?.name || { row: "Row", column: "Column", grid: "Grid" }[this._c.groups?.[id]?.layout] || "Group"; }
    _groupIcon(id) { return { row: "mdi:view-column-outline", column: "mdi:view-agenda-outline", grid: "mdi:view-grid-outline" }[this._c.groups?.[id]?.layout] || "mdi:group"; }
    _newGroup(c) { const used = new Set([...c.pieces.map((p) => String(p.group ?? "")), ...Object.keys(c.groups || {})]); for (let n = 0; ; n++) { const id = n < 26 ? String.fromCharCode(97 + n) : `g${n}`; if (!used.has(id)) return id; } }
    _pickMany(list) { list = [...new Set(list)].filter((k) => this._c.pieces[k] && !cvBack(this._c.pieces[k])); if (list.length < 2) { const keep = this._choose; this._pick(list[0] ?? null); this._choose = keep && list.length > 0; return; } this._sel = null; this._many = list; this._whole = this._sheet = false; this._panel(); this._boxes(); }
    _pickUnit(i) { const u = this._unit(i); if (u.length > 1) this._pickMany(u); else { if (this._c.pieces[i].group !== this._inside) this._inside = null; this._pick(i); } }
    _around(list) { const l = Math.min(...list.map((q) => q.l)), t = Math.min(...list.map((q) => q.t)); return { l, t, w: Math.max(...list.map((q) => q.l + q.w)) - l, h: Math.max(...list.map((q) => q.t + q.h)) - t }; }
    // places as pixels on a card of its normal width, and back
    _unitsOf(c) { const cols = cvCols(c), sx = (CV_FULL - 2 * CV.pad + CV.gap) / cols, sy = cvRow(c) + CV.gap, G = CV.gap, two = (n) => Math.round(n * 100) / 100;
      return { of: (a) => ({ l: a[0] * sx, t: a[1] * sy, w: a[2] * sx - G, h: a[3] * sy - G }), to: (q) => [two(q.l / sx), two(q.t / sy), two((q.w + G) / sx), two((q.h + G) / sy)], right: CV_FULL - CV.pad }; }
    _with(mode, fn) { const m = this._mode; this._mode = mode; try { return fn(); } finally { this._mode = m; } }
    // where the pieces of each group are, to know after a change whether the group moved or something in it did
    _spots(c = this._c) { return cvFree(c) && c.groups ? { ids: c.pieces.map((p) => p.group), wide: this._with("wide", () => this._placesOf(c)), phone: this._with("phone", () => this._placesOf(c)) } : null; }
    // a group of one is no group
    _tidy(c) { const n = {}; for (const p of c.pieces || []) if (p.group) n[p.group] = (n[p.group] || 0) + 1; for (const p of c.pieces || []) if (p.group && n[p.group] < 2) delete p.group;
      if (c.groups) { for (const id of Object.keys(c.groups)) if (!(n[id] > 1) || !Object.keys(c.groups[id] || {}).length) delete c.groups[id]; if (!Object.keys(c.groups).length) delete c.groups; } }
    // groups with a layout put their pieces in line again: in the order they lie, from the group's own corner
    _reflow(c, was, lead) {
      this._tidy(c); if (!cvFree(c) || !c.groups) return; const px = this._unitsOf(c), draft = this._draft; this._draft = null;
      for (const mode of c.pieces.some((p) => cvAt(p.phone, true)) ? ["wide", "phone"] : ["wide"]) this._with(mode, () => {
        const at = this._placesOf(c), old = was?.[mode];
        for (const [id, L] of Object.entries(c.groups)) {
          if (!L.layout) continue; const idx = c.pieces.flatMap((p, k) => (p.group === id && !cvBack(p) ? [k] : [])), before = old ? was.ids.flatMap((g, k) => (g === id ? [k] : [])) : [];
          const [k0] = idx, moved = old && was.ids.length === c.pieces.length && before.join() === idx.join() && idx.every((k) => Math.abs(at[k][0] - old[k][0] - at[k0][0] + old[k0][0]) < 0.02 && Math.abs(at[k][1] - old[k][1] - at[k0][1] + old[k0][1]) < 0.02);
          const from = this._around((before.length && !moved ? before.map((k) => old[k]) : idx.map((k) => at[k])).map(px.of));
          for (const [k, q] of this._flow(L, idx.map((k) => [k, px.of(at[k])]), from, px.right, lead, this._fresh === id)) { const a = px.to(q); if (a.join() !== at[k].join()) this._setAt(c, k, a); }
        } });
      this._draft = draft;
    }
    _flow(L, list, { l, t }, right, lead, fresh) {
      const gap = num(L.gap, CV.gap), room = right - l, first = list.find(([k]) => k === lead)?.[1], W = Math.max(...list.map(([, q]) => q.w)), H = Math.max(...list.map(([, q]) => q.h)), mx = ([, q]) => q.l + q.w / 2, my = ([, q]) => q.t + q.h / 2;
      if (L.layout === "grid") { // equal cells, filled row by row
        const n = Math.max(1, Math.min(list.length, Math.round(num(L.columns, 2)))), w = Math.max(20, Math.min(first?.w ?? W, (room - gap * (n - 1)) / n)), h = first?.h ?? H, rows = []; let top = null;
        for (const x of [...list].sort((a, b) => my(a) - my(b))) { if (top == null || my(x) - top > H / 2) { rows.push([]); top = my(x); } rows.at(-1).push(x); }
        return rows.flatMap((x) => x.sort((a, b) => mx(a) - mx(b))).map(([k], i) => [k, { l: l + (i % n) * (w + gap), t: t + Math.floor(i / n) * (h + gap), w, h }]);
      }
      const across = L.layout === "row", far = (m) => Math.max(...list.map(m)) - Math.min(...list.map(m)), by1 = fresh ? far(mx) >= far(my) : across, // a new layout: in the order they were read before
        put = [...list].sort((a, b) => (by1 ? mx(a) - mx(b) : my(a) - my(b))), side = L.align || "start", size = across ? "h" : "w", all = side === "stretch" && first ? first[size] : across ? H : Math.min(W, room);
      const sum = put.reduce((n, [, q]) => n + q.w, 0), f = across && sum + gap * (put.length - 1) > room ? Math.max(0.1, (room - gap * (put.length - 1)) / sum) : 1; let go = across ? l : t;
      return put.map(([k, q]) => { const o = { ...q, w: across ? q.w * f : Math.min(q.w, all) }; if (side === "stretch") o[size] = all; const by = side === "center" ? (all - o[size]) / 2 : side === "end" ? all - o[size] : 0;
        if (across) { o.l = go; o.t = t + by; go += o.w + gap; } else { o.t = go; o.l = l + by; go += o.h + gap; } return [k, o]; });
    }
    // the group with a layout at a spot of the card, if there is one
    _flowAt(c, x, y, not) { if (!cvFree(c)) return null; const at = this._placesOf(c); for (const [id, L] of Object.entries(c.groups || {})) { if (!L.layout) continue; const m = c.pieces.flatMap((p, k) => (p.group === id && k !== not ? [at[k]] : [])); if (!m.length) continue;
      if (x > Math.min(...m.map((a) => a[0])) - 0.3 && x < Math.max(...m.map((a) => a[0] + a[2])) + 0.3 && y > Math.min(...m.map((a) => a[1])) - 0.3 && y < Math.max(...m.map((a) => a[1] + a[3])) + 0.3) return id; } return null; }
    // a single piece dragged over a group with a layout goes in line there, the others make room; dragged out, it leaves
    _flowAlong(d, g) {
      if (d.set || d.ride.length || !this._c.groups) return; const base = (d.start ||= JSON.parse(d.base)), own = base.pieces[d.i].group, lays = (id) => !!base.groups?.[id]?.layout; if (d.h && !lays(own)) return;
      const o = this._ov.getBoundingClientRect(), x = (d.ev.clientX - o.left) / this._z / g.sx, y = (d.ev.clientY - o.top) / this._z / g.sy, seen = this._seen(), had = this._draft; this._draft = null;
      const inside = own && lays(own) && !d.h ? this._flowAt(base, x, y) : null, to = d.h ? own : d.ev.loose ? null : inside === own ? own : this._flowAt(base, x, y, d.i), c = JSON.parse(d.base), p = c.pieces[d.i];
      if (to) p.group = to; else if (lays(own)) delete p.group;
      this._place(c, d.i, d.now.map((n) => Math.round(n * 100) / 100), []); this._reflow(c, d.spots, d.h ? d.i : undefined);
      if (d.join !== (to || null)) this._tick(); d.join = to || null; if (to) { this._lines = null; } d.flow = to || lays(own) ? c : null;
      const now = this._placesOf(c); this._draft = now; if (String(had || this._placesOf(base)) !== String(now)) { this._lay(now); this._glide(seen); return true; }
    }
    // Alt: what is dragged is a copy, and the piece itself stays
    _twin(d) {
      const c = this._c, list = [d.i, ...d.ride].sort((a, b) => a - b), at = this._places(), to = this._clones(c, list, at, 0); this._quiet(false); this._sync(false); this._g = this._geo() || this._g; d.twin = true; d.base = this._snap();
      const n = (k) => to[list.indexOf(k)]; d.i = n(d.i); d.ride = d.ride.map(n); if (d.set) this._many = d.set = d.set.map((k) => n(k) ?? k); else this._one = d.i; this._boxes(); d.rects = this._rects();
    }
    // copies of pieces go on top, a little aside, in groups of their own. Returns their numbers
    _clones(c, list, at, by) {
      const ids = {}, whole = new Set(list.map((k) => c.pieces[k].group).filter((id) => id && this._members(id).every((k) => list.includes(k)))), own = c.pieces.some((p) => cvAt(p.phone)), wide = this._with("wide", () => this._placesOf(c)), ph = this._with("phone", () => this._placesOf(c)), off = (a) => [Math.round((a[0] + by) * 100) / 100, Math.round((a[1] + by) * 100) / 100, a[2], a[3]];
      return list.map((k) => { const p = JSON.parse(JSON.stringify(c.pieces[k])), id = p.group; delete p.locked; if (id && whole.has(id)) { if (!ids[id]) { ids[id] = this._newGroup(c); (c.groups ||= {})[ids[id]] = { ...c.groups[id] }; } p.group = ids[id]; } else if (id && !c.groups?.[id]?.layout) delete p.group;
        p.at = off(wide[k]); if (own) p.phone = off(ph[k]); else delete p.phone; return c.pieces.push(p) - 1; });
    }
    // ----- a corner of the outline around several: they all grow or shrink together, Shift keeps the shape
    _stretch(e, h) {
      const g = this._g, list = this._many, was = this._rects(), at0 = this._places(), u = this._around(list.map((k) => was[k])), before = this._snap(), sx = h.includes("e") ? 1 : -1, sy = h.includes("s") ? 1 : -1, x0 = e.clientX, y0 = e.clientY, spots = this._spots(); e.preventDefault(); e.stopPropagation();
      if (!g?.free) return; const low = Math.min(...list.map((k) => was[k].w)), lowH = Math.min(...list.map((k) => was[k].h));
      const move = (ev) => { if (ev.pointerId !== e.pointerId) return; if (!this._pull && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return; if (!this._pull) { this._pull = true; this._quiet(true); this._ov.classList.add("still"); }
        let w = u.w + (sx * (ev.clientX - x0)) / this._z, hh = u.h + (sy * (ev.clientY - y0)) / this._z; w = Math.min(w, sx > 0 ? g.w + g.pl - u.l : u.l + u.w + g.pl); if (sy < 0) hh = Math.min(hh, u.t + u.h + g.pt);
        let fx = Math.max(w / u.w, 16 / low), fy = Math.max(hh / u.h, 16 / lowH); if (ev.shiftKey) fx = fy = Math.max(16 / low, 16 / lowH, Math.min(fx, fy)); const L = sx > 0 ? u.l : u.l + u.w - u.w * fx, T = sy > 0 ? u.t : u.t + u.h - u.h * fy;
        this._draft = at0.map((a, k) => { if (!list.includes(k)) return a; const q = was[k], n = { l: L + (q.l - u.l) * fx, t: T + (q.t - u.t) * fy, w: q.w * fx, h: q.h * fy }; return [n.l / g.sx, n.t / g.sy, (n.w + g.gap) / g.sx, (n.h + g.gap) / g.sy].map((v) => Math.round(v * 100) / 100); });
        this._lay(this._draft); this._boxes(); };
      const up = (ev) => { if (ev.pointerId !== e.pointerId) return; for (const [t, fn] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]]) this._ov.removeEventListener(t, fn); if (!this._pull) return;
        const now = this._draft, seen = this._seen(); this._pull = false; this._draft = null; this._quiet(false); this._ov.classList.remove("still"); if (ev.type !== "pointercancel" && now) { for (const k of list) this._setAt(this._c, k, now[k]); this._reflow(this._c, spots); }
        if (this._snap() === before) this._sync(); else this._commit(before); this._glide(seen); };
      try { this._ov.setPointerCapture(e.pointerId); } catch { /* the pointer is gone already */ }
      for (const [t, fn] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]]) this._ov.addEventListener(t, fn);
    }
    // ----- beside the pieces: a tap lets go, and a drag with a mouse or pen picks what it goes around (a finger scrolls)
    _sweep(e) {
      const keep = e.shiftKey ? this._many || (this._sel != null ? [this._sel] : []) : []; if (e.pointerType === "touch") { if (this._sel != null || this._many || this._sheet) this._pick(null); return; }
      e.preventDefault(); this._stage.focus({ preventScroll: true }); let el = null, now = keep, rs = null, was = "";
      const move = (ev) => { if (!el && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 4) return; if (!el) { el = document.createElement("div"); el.className = "sweep"; this.shadowRoot.querySelector(".app").append(el); const st = this._stage; rs = { x: st.scrollLeft, y: st.scrollTop, q: (this._els || []).map((x, k) => (x.hidden || this._c.pieces[k].locked ? null : x.getBoundingClientRect())) }; }
        const l = Math.min(ev.clientX, e.clientX), t = Math.min(ev.clientY, e.clientY), r = Math.max(ev.clientX, e.clientX), b = Math.max(ev.clientY, e.clientY); Object.assign(el.style, { left: l + "px", top: t + "px", width: r - l + "px", height: b - t + "px" });
        this._inside = null; now = [...new Set([...keep, ...rs.q.flatMap((q, k) => { const mx = rs.x - this._stage.scrollLeft, my = rs.y - this._stage.scrollTop; return q && q.left + mx < r && l < q.right + mx && q.top + my < b && t < q.bottom + my ? this._unit(k) : []; })])];
        if (String(now) === was) return; was = String(now); (this._els || []).forEach((x, k) => x.classList.toggle("hint", now.includes(k))); };
      const up = () => { for (const [t, fn] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]]) window.removeEventListener(t, fn); if (!el) { if (!e.shiftKey && (this._sel != null || this._many || this._sheet)) this._pick(null); return; } el.remove(); this._hint(); this._pickMany(now); };
      for (const [t, fn] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]]) window.addEventListener(t, fn);
    }
    // ----- closer and further away, and moving around
    _zoomTo(z, x, y, on) {
      if (!on && this._zGo) { this._zGo = null; this._frame.style.willChange = ""; }
      const st = this._stage, b = st.getBoundingClientRect(), f = this._frame; if (this._small) z = 1; z = Math.min(4, Math.max(0.25, z)); if (!on && Math.abs(z - 1) < 0.03) z = 1; x ??= b.left + b.width / 2; y ??= b.top + b.height / 2;
      const o = f.getBoundingClientRect(), px = (x - o.left) / this._z, py = (y - o.top) / this._z; this._zoom = z; this._zoomed(); const n = f.getBoundingClientRect(); st.scrollLeft += n.left + px * z - x; st.scrollTop += n.top + py * z - y; if (this._zGo) this._tools(this._g, this._places()); else this._boxes();
    }
    // on its way to a zoom step by step, around the pointer; another turn of the wheel only moves the goal
    _zoomGo(to, x, y) {
      to = this._small ? 1 : Math.min(4, Math.max(0.25, to)); if (Math.abs(to - 1) < 0.03) to = 1;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !this._g) { this._zoomTo(to, x, y); return; }
      if (this._zGo) { Object.assign(this._zGo, { to, x, y }); return; } const go = (this._zGo = { to, x, y, t: performance.now() }); this._frame.style.willChange = "scale";
      const step = (t) => { if (this._zGo !== go) return; const dt = Math.min(64, Math.max(1, t - go.t)); go.t = t; const left = Math.log(go.to / this._z), done = Math.abs(left) < 0.004 || !this.isConnected;
        if (done) { this._zGo = null; this._frame.style.willChange = ""; this._zoomTo(go.to, go.x, go.y); return; } this._zoomTo(this._z * Math.exp(left * (1 - Math.exp(-dt / 55))), go.x, go.y, true); requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    _zoomed() { const z = this._small ? (this._zoom = 1) : this._z, f = this._frame; f.style.scale = z === 1 ? "" : String(z); this._ov.style.setProperty("--z", z); this.shadowRoot.querySelector(".bar").style.setProperty("--z", z); f.style.marginRight = z === 1 ? "" : f.offsetWidth * (z - 1) + "px"; f.style.marginBottom = z === 1 ? "" : f.offsetHeight * (z - 1) + "px"; this.shadowRoot.querySelector(".pct").textContent = Math.round(z * 100) + "%"; }
    _pan(e) { const st = this._stage, l = st.scrollLeft, t = st.scrollTop, move = (ev) => { st.scrollLeft = l - ev.clientX + e.clientX; st.scrollTop = t - ev.clientY + e.clientY; }, up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); }
    // ----- the list, placed freely: dragging a row up or down changes what lies on top of what
    _rowDown(e) {
      const b = e.target.closest?.("[data-row]"), box = b?.parentNode; this._slid = false; if (!b || e.button || !cvFree(this._c) || e.pointerType === "touch" || !/^(\d+|g:.*)$/.test(b.dataset.row)) return;
      const list = b.dataset.row.startsWith("g:") ? this._members(b.dataset.row.slice(2)) : [+b.dataset.row]; let to = null, on = false;
      const clear = () => box.querySelectorAll(".to, .under").forEach((x) => x.classList.remove("to", "under"));
      const move = (ev) => { if (!on && Math.abs(ev.clientY - e.clientY) < 6) return; on = true; b.classList.add("held"); clear(); to = null; { const sec = box.parentNode, q = sec.getBoundingClientRect(); if (ev.clientY > q.bottom - 24) sec.scrollTop += 10; else if (ev.clientY < q.top + 24) sec.scrollTop -= 10; }
        for (const x of box.querySelectorAll("[data-row]")) { if (!/^\d+$/.test(x.dataset.row) || list.includes(+x.dataset.row)) continue; const q = x.getBoundingClientRect(); if (ev.clientY < q.top - 4 || ev.clientY > q.bottom + 4) continue; const over = ev.clientY < q.top + q.height / 2; to = { k: +x.dataset.row, over }; clear(); x.classList.add(over ? "to" : "under"); } };
      const up = (ev) => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); clear(); b.classList.remove("held"); if (!on) return; this._slid = true; setTimeout(() => { this._slid = false; }, 50);
        if (to && ev.type === "pointerup") this._order(list, (rest, mine) => { const n = rest.indexOf(this._c.pieces[to.k]); rest.splice(to.over ? n + 1 : n, 0, ...mine); }); };
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    }
    // pieces in another order, with the same ones picked after it
    _order(list, put) { const picked = (this._many || (this._sel != null ? [this._sel] : [])).map((k) => this._c.pieces[k]), one = !this._many;
      this._edit((c) => { const at = this._mode === "wide" || !c.pieces.some((p) => cvAt(p.phone)) ? this._with("wide", () => this._placesOf(c)) : null; if (at) c.pieces.forEach((p, k) => { if (!cvBack(p) && !cvAt(p.at)) p.at = at[k]; }); const mine = list.map((k) => c.pieces[k]).sort((a, b) => c.pieces.indexOf(a) - c.pieces.indexOf(b)), rest = c.pieces.filter((p) => !mine.includes(p)); put(rest, mine); c.pieces = rest;
        const now = picked.map((p) => c.pieces.indexOf(p)); if (one) this._one = now[0] ?? null; else this._many = now; }); }
    // ----- what can be done with several
    _doMany(d) {
      const list = this._many, all = this._c.pieces, id = this._groupOf(list);
      if (d === "group") { this._edit((c) => { const n = this._newGroup(c); for (const k of list) c.pieces[k].group = n; }); this._toast("They are a group now. Tap it again to pick one piece in it.", true); }
      else if (d === "ungroup") { this._edit((c) => { for (const k of list) delete c.pieces[k].group; }); this._toast("Taken apart.", true); }
      else if (d === "copy") { this._edit((c) => { const at = this._places(), low = cvFree(c) ? 0.5 : 0, to = this._clones(c, list, at, low); if (!low) this._below(c, to); this._sel = null; this._many = to; }); this._toast("Copied.", true); }
      else if (d === "remove") { this._sel = null; this._edit((c) => { c.pieces = c.pieces.filter((_, k) => !list.includes(k)); }); this._pick(null); this._toast("Removed.", true); }
      else if (d === "lock") { const on = !list.every((k) => all[k].locked); this._edit((c) => { for (const k of list) if (on) c.pieces[k].locked = true; else delete c.pieces[k].locked; }); }
      else if (d === "front") this._order(list, (rest, mine) => rest.push(...mine)); else if (d === "back") this._order(list, (rest, mine) => rest.unshift(...mine));
      else return false; return true;
    }
    // on the grid, copies go under everything instead of over it
    _below(c, to) { for (const [key, mode] of [["at", "wide"], ["phone", "phone"]]) { if (key === "phone" && !c.pieces.some((p) => cvAt(p.phone))) continue; this._with(mode, () => { const at = this._placesOf(c), rest = at.filter((_, k) => !to.includes(k)), low = Math.max(0, ...rest.map((a) => a[1] + a[3])), top = Math.min(...to.map((k) => at[k][1])); for (const k of to) c.pieces[k][key] = [at[k][0], at[k][1] - top + low, at[k][2], at[k][3]]; }); } }
    // lining up: groups among what is picked move as one; within a single group, its pieces do
    _align(how) {
      const list = this._many; this._edit((c) => {
        const px = this._unitsOf(c), at = this._places(), one = this._groupOf(list), seen = new Set(), units = []; for (const k of list) { const id = one ? null : c.pieces[k].group; if (!id) { units.push([k]); continue; } if (seen.has(id)) continue; seen.add(id); units.push(list.filter((x) => c.pieces[x].group === id)); }
        const box = units.map((u) => this._around(u.map((k) => px.of(at[k])))), all = this._around(box), go = (n, dl, dt) => units[n].forEach((k) => { const q = px.of(at[k]); this._setAt(c, k, px.to({ ...q, l: q.l + dl, t: q.t + dt })); });
        const [p, s] = "left center right across width".split(" ").includes(how) ? ["l", "w"] : ["t", "h"], by = (n, v) => (p === "l" ? go(n, v, 0) : go(n, 0, v));
        if (how === "width" || how === "height") { const big = Math.max(...list.map((k) => px.of(at[k])[s])); for (const k of list) this._setAt(c, k, px.to({ ...px.of(at[k]), [s]: big })); return; }
        if (how === "across" || how === "down") { const order = box.map((_, n) => n).sort((a, b) => box[a][p] - box[b][p]), sum = box.reduce((n, q) => n + q[s], 0), gap = (all[s] - sum) / Math.max(1, box.length - 1); let v = all[p]; for (const n of order) { by(n, v - box[n][p]); v += box[n][s] + gap; } return; }
        box.forEach((q, n) => by(n, how === "left" || how === "top" ? all[p] - q[p] : how === "right" || how === "bottom" ? all[p] + all[s] - q[p] - q[s] : all[p] + all[s] / 2 - q[p] - q[s] / 2));
      });
    }
    // a row, a column or a grid of what is picked: they become a group that keeps itself in line
    _layout(kind) {
      const list = this._many; this._edit((c) => { const id = this._fresh = this._groupOf(list) || this._newGroup(c), had = c.groups?.[id] || {}; for (const k of list) c.pieces[k].group = id;
        c.groups = { ...c.groups, [id]: { ...had, layout: kind || undefined } }; if (!kind) { delete c.groups[id].layout; delete c.groups[id].gap; delete c.groups[id].align; delete c.groups[id].columns; } }); this._fresh = null;
    }
    _panelMany(tabs) {
      const c = this._c, list = this._many, id = this._groupOf(list), L = (id && c.groups?.[id]) || {}, free = cvFree(c), pane = tabs(id ? this._groupIcon(id) : "mdi:select-group", id ? this._groupName(id) : `${list.length} pieces`, id ? `${list.length} pieces. Tap one to change just that one` : "Picked together", [["many", "Arrange"], ["look", "Look"]], "_tabM"), add = pane("many"); this._lookMany(pane("look"), list);
      const put = (patch, opt) => this._edit((x) => { x.groups = { ...x.groups, [id]: { ...x.groups?.[id], ...patch } }; for (const [k, v] of Object.entries(patch)) if (v === undefined || v === "") delete x.groups[id][k]; }, opt), note = (t) => Object.assign(document.createElement("small"), { textContent: t });
      if (id) { const n = this._text(L.name, (v) => put({ name: v }, { panel: false, group: "gname" + id })); n.placeholder = this._groupName(id); add(this._field("Name", n)); }
      if (free) {
        add(this._field("Layout", this._seg([["", "None"], ["row", "Row"], ["column", "Column"], ["grid", "Grid"]], L.layout || "", (v) => this._layout(v)), note(L.layout ? "They keep in line by themselves. Drag one to change the order, drag it out to take it away, or drop another one in." : "A layout keeps them in line, also when you add, resize or remove one.")));
        if (L.layout) { const sp = this._range(L.gap ?? null, 0, 48, 1, "px", "Normal (8px)", (v) => put({ gap: v }, { panel: false, group: "ggap" + id }), () => put({ gap: undefined })); if (L.gap == null) sp.firstChild.value = CV.gap; add(this._field("Space between", sp));
          if (L.layout === "grid") add(this._field("Columns", this._range(L.columns ?? 2, 1, 6, 1, "", "", (v) => put({ columns: v }, { panel: false, group: "gcol" + id }), () => put({ columns: undefined }))));
          else add(this._field(L.layout === "row" ? "Up and down" : "Side to side", this._seg([["", L.layout === "row" ? "Top" : "Left"], ["center", "Middle"], ["end", L.layout === "row" ? "Bottom" : "Right"], ["stretch", "Same size"]], L.align || "", (v) => put({ align: v || undefined })))); }
        else { const b = (how, icon, label) => { const x = document.createElement("button"); x.type = "button"; x.title = label; x.setAttribute("aria-label", label); x.innerHTML = `<ha-icon icon="mdi:${icon}"></ha-icon>`; x.onclick = () => this._align(how); return x; }, bar = (...x) => { const d = document.createElement("div"); d.className = "tl"; d.append(...x); return d; };
          add(this._field("Line up", bar(b("left", "align-horizontal-left", "Left edges"), b("center", "align-horizontal-center", "Middles, side to side"), b("right", "align-horizontal-right", "Right edges"), b("top", "align-vertical-top", "Top edges"), b("middle", "align-vertical-center", "Middles, up and down"), b("bottom", "align-vertical-bottom", "Bottom edges"))),
            this._field("Same space and size", bar(...(list.length > 2 ? [b("across", "distribute-horizontal-center", "Same space side to side"), b("down", "distribute-vertical-center", "Same space up and down")] : []), b("width", "arrow-expand-horizontal", "Same width"), b("height", "arrow-expand-vertical", "Same height")))); }
      } else add(this._field("Line up", note("On the grid, pieces line up by themselves. Choose Free to give several a layout of their own or to line them up exactly.")));
      const acts = document.createElement("div"), lock = list.every((k) => c.pieces[k].locked); acts.className = "acts"; acts.innerHTML = `<button class="b" data-do="${id ? "ungroup" : "group"}"><ha-icon icon="mdi:${id ? "ungroup" : "group"}"></ha-icon>${id ? "Take apart" : "Make a group"}</button><button class="b" data-do="copy"><ha-icon icon="mdi:content-copy"></ha-icon>Copy</button><button class="b" data-do="lock"><ha-icon icon="mdi:${lock ? "lock-open-variant-outline" : "lock"}"></ha-icon>${lock ? "Unlock" : "Lock"}</button>${free ? `<button class="b" data-do="front"><ha-icon icon="mdi:arrange-bring-to-front"></ha-icon>To the front</button><button class="b" data-do="back"><ha-icon icon="mdi:arrange-send-to-back"></ha-icon>To the back</button>` : ""}<button class="b red" data-do="remove"><ha-icon icon="mdi:delete-outline"></ha-icon>Remove</button>`; add(acts);
    }
    // where a piece is and how big, in pixels on a card of its normal width
    _xy(i) {
      const c = this._c, px = this._unitsOf(c), q = px.of(this._places()[i]), d = document.createElement("div"); d.className = "xy";
      for (const [k, short, name] of [["l", "X", "From the left"], ["t", "Y", "From the top"], ["w", "W", "Width"], ["h", "H", "Height"]]) { const l = document.createElement("label"), n = document.createElement("input"); n.type = "number"; n.dataset.k = k; n.value = Math.round(q[k]); n.title = name; n.setAttribute("aria-label", name); l.append(short, n); d.append(l);
        n.onchange = () => { if (n.value === "" || !Number.isFinite(+n.value)) { this._numbers(); return; } this._edit((x) => { const now = { ...px.of(this._places()[i]), [k]: Math.max(k === "w" || k === "h" ? 8 : -CV.pad, +n.value) }; this._setAt(x, i, px.to(now)); }); }; }
      return d;
    }
    // ----- the menu of a piece: a right-click, the three dots, or the menu key
    _onMenu(e) {
      if (this._trying || e.composedPath().some((n) => /^(INPUT|TEXTAREA)$/.test(n.tagName || "")) || !e.target.closest?.(".stage, .rows, .menu")) return; e.preventDefault();
      if (e.pointerType === "touch" || e.target.closest(".menu") || Date.now() - (this._keyed || 0) < 600) return; // (a long press picks several)
      if (this._drag) { this._drag.cancel = true; this._up(); }
      const row = e.target.closest("[data-row]")?.dataset.row, i = e.target.closest(".box")?.dataset.i ?? (/^\d+$/.test(row || "") ? row : null);
      if (i != null) { if (!this._picks().includes(+i)) { if (row != null) { this._inside = this._c.pieces[+i].group || null; this._pick(+i); } else this._pickUnit(+i); } } else if (row?.startsWith("g:")) { this._inside = null; this._pickMany(this._members(row.slice(2))); } else this._pick(null);
      this._menu(e.clientX, e.clientY);
    }
    _menu(x, y, list = this._menuList(), title) {
      const app = this.shadowRoot.querySelector(".app"), key = (k) => (/Mac/.test(navigator.platform) ? k.replace("Ctrl + ", "⌘").replace("Alt + ", "⌥") : k); app.querySelector(".menu")?.remove();
      const m = document.createElement("div"); m.className = "menu"; m.setAttribute("role", "menu"); m.setAttribute("aria-label", title || "What you can do"); if (title) m.append(Object.assign(document.createElement("b"), { textContent: title }));
      const shut = () => { m.remove(); window.removeEventListener("pointerdown", away, true); };
      const away = (e) => { if (!m.isConnected || !e.composedPath().includes(m)) shut(); };
      for (const it of list) {
        if (!it) { if (m.lastChild && m.lastChild.localName !== "hr") m.append(document.createElement("hr")); continue; }
        const [icon, name, go, hint = "", cls = ""] = it, b = document.createElement("button"); b.type = "button"; b.className = cls; b.tabIndex = -1; b.setAttribute("role", "menuitem"); b.innerHTML = `<ha-icon icon="${icon}"></ha-icon><span>${esc(name)}</span>${hint ? `<small aria-hidden="true">${hint === ">" ? `<ha-icon icon="mdi:chevron-right"></ha-icon>` : esc(key(hint))}</small>` : ""}`;
        b.onclick = () => { shut(); if (hint !== ">") this._stage.focus({ preventScroll: true }); go(x, y); }; m.append(b);
      }
      if (m.lastChild?.localName === "hr") m.lastChild.remove();
      m.onkeydown = (e) => { const all = [...m.querySelectorAll("button")], at = all.indexOf(this.shadowRoot.activeElement), to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[e.key]; e.stopPropagation(); if (e.key === "Tab") { e.preventDefault(); shut(); this._stage.focus({ preventScroll: true }); } if (to == null) return; e.preventDefault(); all[(to + all.length) % all.length].focus(); };
      app.append(m); const w = m.offsetWidth, h = m.offsetHeight; m.style.left = `${Math.max(8, Math.min(x, window.innerWidth - w - 8))}px`; m.style.top = `${Math.max(8, Math.min(y, window.innerHeight - h - 8))}px`;
      window.addEventListener("pointerdown", away, true); m.querySelector("button")?.focus({ preventScroll: true });
    }
    _menuList() {
      const list = this._picks(), c = this._c, i = this._sel, p = c.pieces[i], paste = CanvasStudio._clip ? ["mdi:content-paste", "Paste", () => this._paste(), "Ctrl + V"] : null;
      if (!list.length) return [paste, ["mdi:select-all", "Pick everything", () => this._pickMany(c.pieces.map((_, n) => n).filter((n) => !c.pieces[n].locked)), "Ctrl + A"], ["mdi:gesture-tap", "Try the card", () => this._try(true)], ["mdi:palette-outline", "The whole card's look", () => { this._tabC = "look"; this._do("whole"); }]].filter(Boolean);
      const many = list.length > 1, id = many && this._groupOf(list), all = list.every((k) => c.pieces[k].locked), into = p ? this._intos(p) : [], look = CanvasStudio._look, alike = p ? c.pieces.map((_, k) => k).filter((k) => c.pieces[k].type === p.type && !c.pieces[k].locked) : [];
      return [
        ...(p && this._wordKey(p) ? [["mdi:pencil-outline", "Write its words", () => this._write(i), "Enter"]] : []),
        ...(into.length ? [["mdi:swap-horizontal", "Change into", (x, y) => this._menu(x, y, into.map((k) => [CV_KIND[k].i, CV_KIND[k].n, () => this._turnInto(i, k)]), "Change into"), ">"]] : []), null,
        ["mdi:content-duplicate", "Make a copy", () => this._do("copy"), "Ctrl + D"], ["mdi:content-copy", "Copy", () => this._take(list), "Ctrl + C"], ...(paste ? [paste] : []), null,
        ...(p ? [["mdi:eyedropper", "Copy its look", () => this._lookOf(i), "Ctrl + Alt + C"]] : []), ...(look ? [["mdi:format-paint", many ? "Give them the copied look" : "Give it the copied look", () => this._wear(list), "Ctrl + Alt + V"]] : []),
        ...(alike.length > 1 ? [["mdi:select-multiple", `Pick all ${alike.length} of this kind`, () => { this._inside = null; this._pickMany(alike); }]] : []), ["mdi:bookmark-outline", "Save to use again", () => this._keep(list)], null,
        ...(many ? [id ? ["mdi:ungroup", "Take the group apart", () => this._do("ungroup")] : ["mdi:group", "Make a group", () => this._do("group"), "Ctrl + G"]] : []),
        ...(cvFree(c) ? [["mdi:arrange-bring-to-front", "To the front", () => this._do("front")], ["mdi:arrange-send-to-back", "To the back", () => this._do("back")]] : []),
        [all ? "mdi:lock-open-variant-outline" : "mdi:lock-outline", all ? "Unlock" : "Lock in place", () => this._do("lock")], ["mdi:delete-outline", "Remove", () => this._do("remove"), "Delete", "red"]];
    }
    // ----- words written right on the card. Enter keeps them, Esc leaves them as they were
    _wordKey(p) { return p.type === "text" || p.type === "name" || (p.type === "callout" && !p.entity) ? "text" : CV_NAMED.includes(p.type) && p.label !== false ? "name" : ""; }
    _write(i) {
      const p = this._c.pieces[i], key = p && this._wordKey(p), g = this._g; if (!p || cvBack(p)) return;
      if (!key) { this._tab = "what"; this._sheet = true; this._panel(); this.shadowRoot.querySelector(".pane:not([hidden]) :is(input, select, textarea, button)")?.focus({ preventScroll: true }); return; }
      if (!g) return; this._ov.querySelector(".inl")?.remove(); const q = this._rect(g, this._places()[i]), box = document.createElement("textarea"), was = String(p[key] ?? ""), pc = this._pc(i);
      let el = pc; if (key === "text" && pc) { const w = document.createTreeWalker(pc, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.trim()) { el = w.currentNode.parentElement; break; } }
      const cs = el && getComputedStyle(el), big = key === "text" && cs ? Math.max(14, Math.min(56, parseFloat(cs.fontSize) || 16)) : 15;
      box.className = "inl"; box.rows = 1; box.value = was; box.setAttribute("aria-label", key === "text" ? "Its words" : "Its name"); box.placeholder = key === "name" || p.type === "name" ? this._called({ ...p, [key]: undefined }) : "Your text";
      Object.assign(box.style, { left: `${q.l}px`, top: `${q.t}px`, width: `${Math.min(Math.max(q.w, 180), Math.max(180, g.cols * g.sx - q.l))}px`, height: `${key === "text" ? Math.max(q.h, big * 1.25 + 10) : 38}px`, fontSize: `${big}px`, ...(key === "text" && cs ? { fontWeight: cs.fontWeight, fontFamily: cs.fontFamily, textAlign: p.align || "left" } : {}) });
      let over = false; const end = (keep) => { if (over) return; over = true; const v = box.value.trim(); box.remove(); if (keep && v !== was.trim()) this._edit((c) => { const o = c.pieces[i]; if (v || key === "text") o[key] = v; else delete o[key]; if (key === "text" && !v && (o.type === "name" && o.entity)) delete o.text; }); };
      box.onkeydown = (e) => { e.stopPropagation(); if (e.isComposing) return; if (e.key === "Enter" && !(e.shiftKey && p.type === "text")) { e.preventDefault(); end(true); this._stage.focus({ preventScroll: true }); } else if (e.key === "Escape") { e.preventDefault(); end(false); this._stage.focus({ preventScroll: true }); } };
      box.onblur = () => end(true); box.onpointerdown = (e) => e.stopPropagation(); box.ondblclick = (e) => e.stopPropagation();
      this._ov.append(box); box.focus({ preventScroll: true }); if (was === "Your text" || was === "Name" || was === "Label") box.select(); else box.setSelectionRange(was.length, was.length);
    }
    // ----- another kind of piece for the same device, in the same place
    _intos(p) {
      const s = this._h?.states[p.entity]; if (!s) return []; const d = p.entity.split(".")[0], number = Number.isFinite(parseFloat(s.state));
      return ["button", "switch", "slider", "reading", "icon", "progress", "ring", "graph", "callout", "choice", "player", "weather", "picture", "part", "field", "name", "spot"].filter((k) => k !== p.type && (k === "ring" ? CV_COUNTS.includes(d) && number : !CV_FOR[k] || CV_FOR[k].includes(d))
        && (k !== "graph" || number) && (k !== "progress" || number || !!cvSlide(s)) && (k !== "slider" || !!cvSlide(s)) && (k !== "choice" || !!cvChoiceList({ entity: p.entity }, s)) && (k !== "part" || this._partsOf(p.entity).length > 0));
    }
    _turnInto(i, kind) {
      this._edit((c) => { const p = c.pieces[i], q = { type: kind, entity: p.entity }, name = p.type === "name" ? p.text : p.name, keep = ["at", "phone", "group", "locked", "visibility", "rotate", ...(["part", "slider", "choice", "field"].includes(kind) ? [] : ["tap_action", "popup", "confirm"])]; if (name) q[kind === "name" ? "text" : "name"] = name; if (kind === "part") q.part = this._firstPart(p.entity);
        for (const k of keep) if (p[k] !== undefined) q[k] = p[k]; this._dress(q, p); c.pieces[i] = q; });
      this._toast(`It is a ${CV_KIND[kind].n.toLowerCase()} now.`, true); if (kind === "part") this._fit(i);
    }
    // ----- a look, taken from one piece and given to others
    _dress(q, from) {
      const same = q.type === from.type, keys = [...CV_LOOKS, ...(same ? CV_LOOKS_OWN : [])];
      for (const k of keys) {
        if (k === "background" && !same && CV_NOBACK.includes(q.type)) continue;
        let v = from[k]; if (k === "background" && !same && String(v).startsWith("chip") && !CV_CHIPS.includes(q.type)) v = "tile";
        if (v === undefined) delete q[k]; else q[k] = JSON.parse(JSON.stringify(v));
      }
    }
    _lookOf(i) { const p = this._c.pieces[i]; if (!p) return; CanvasStudio._look = JSON.parse(JSON.stringify(p)); this._toast("Look copied. Pick other pieces and give it to them from their menu."); }
    _wear(list) { const from = CanvasStudio._look; if (!from) { this._toast("Copy a look first, from a piece's menu."); return; } this._edit((c) => { for (const k of list) this._dress(c.pieces[k], from); }); this._toast(list.length > 1 ? `${list.length} pieces have the look now.` : "It has the look now.", true); }
    // several at once: what they share, changed on all of them
    _lookMany(add, list) {
      const F = (l, ...e) => this._field(l, ...e), P = list.map((k) => this._c.pieces[k]), can = { color: (t) => !["part", "picture", "table"].includes(t), background: (t) => !CV_NOBACK.includes(t), size: (t) => !["part", "picture", "line", "shape", "loader", "effect", "media"].includes(t), font: (t) => !["picture", "slider", "graph", "line", "shape", "loader", "effect", "media"].includes(t) }, fits = (key, p) => (can[key] || (key === "bold" ? can.font : () => true))(p.type);
      const mine = (key) => P.filter((p) => fits(key, p)), now = (key) => { const v = mine(key).map((p) => p[key]); return v.every((x) => x === v[0]) ? v[0] : null; }; // (null: not the same on all)
      const set = (key, v, opt) => this._edit((c) => { for (const k of list) { const p = c.pieces[k]; if (!fits(key, p)) continue; if (v === undefined) delete p[key]; else p[key] = v; if (key === "bold") delete p.weight; } }, opt);
      const seg = (key, opts, to = (v) => v || undefined, is = (v) => v ?? "") => this._seg(opts, now(key) === null ? "\0" : is(now(key)), (v) => set(key, to(v))), rng = (key, ...a) => this._range(now(key) ?? null, ...a, (v) => set(key, v, { panel: false, group: "all" + key }), () => set(key, undefined));
      if (mine("color").length) add(F("Colour", this._swatches(now("color") === null ? "\0" : now("color"), (v) => set("color", v || undefined))));
      if (mine("background").length) add(F("Background", seg("background", [["", "None"], ["tile", "Soft box"], ["accent", "A colour"]])));
      if (mine("size").length) add(F("Size of text and icon", seg("size", [["s", "S"], ["m", "M"], ["", "L"], ["xl", "XL"]])));
      if (mine("font").length) add(F("Font", this._select([...(now("font") === null ? [["\0", "Not the same"]] : []), ["", "The theme's"], ["rounded", "Rounded"], ["serif", "Classic (serif)"], ["mono", "Typewriter"], ["narrow", "Narrow"], ["hand", "Handwritten"]], now("font") === null ? "\0" : now("font") || "", (v) => { if (v !== "\0") set("font", v || undefined); })),
        F("Weight", seg("bold", [["", "Normal"], ["light", "Light"], ["bold", "Bold"]], (v) => (v === "bold" ? true : v === "light" ? false : undefined), (v) => (v === true ? "bold" : v === false ? "light" : ""))));
      add(F("Corners", rng("corners", 0, 60, 1, "px", "Theme")), F("Space inside", rng("padding", 0, 40, 1, "px", "Normal")), F("Shadow", seg("shadow", [["", "None"], ["soft", "Soft"], ["strong", "Strong"]])));
      const d = document.createElement("div"); d.className = "acts"; const b = document.createElement("button"); b.type = "button"; b.className = "b"; b.innerHTML = `<ha-icon icon="mdi:format-paint"></ha-icon>All like ${esc(this._called(P[0]))}`; b.onclick = () => { CanvasStudio._look = JSON.parse(JSON.stringify(P[0])); this._wear(list.slice(1)); }; d.append(b); add(d);
    }
    // ----- a whole look for the card in one tap
    _styles() {
      const w = document.createElement("div"), c = this._c, key = (x) => JSON.stringify(CV_STYLED.map((k) => (k === "gradient" && x[k] ? { ...x[k], direction: x[k].direction ?? "down" } : x[k]))), now = key(c); w.className = "stl"; w.setAttribute("role", "group"); w.setAttribute("aria-label", "Style");
      for (const [n, st] of CV_STYLES) {
        const b = document.createElement("button"), g = st.gradient, mix = (v) => (v[0] === "#" ? v : v === "card" ? "var(--cd)" : `color-mix(in srgb, ${cvColor(v)} 34%, var(--cd))`); b.type = "button"; b.setAttribute("aria-pressed", String(key(st) === now)); b.innerHTML = "<i></i>"; b.append(n);
        b.firstChild.style.background = g ? `linear-gradient(${g.direction === "diagonal" ? "135deg" : "180deg"}, ${g.colors.map(mix).join(", ")})` : st.background || (st.glass ? "linear-gradient(135deg, color-mix(in srgb, var(--cd) 35%, transparent), color-mix(in srgb, var(--tx) 14%, transparent))" : "var(--cd)");
        b.onclick = () => this._edit((x) => { for (const k of CV_STYLED) delete x[k]; Object.assign(x, JSON.parse(JSON.stringify(st))); }); w.append(b);
      }
      return w;
    }
    // ----- the card as it is on the dashboard, to use it for real
    _try(on) {
      if (!!this._trying === on) return; const r = this.shadowRoot, card = this._card; if (on) { this._ov.querySelector(".inl")?.remove(); this._pick(null); r.querySelector(".pal").classList.remove("open"); r.querySelector(".toast")?.remove(); }
      this._trying = on; r.querySelector(".app").classList.toggle("trying", on); card._studio = !on; card._picked = null;
      // other pages would close the editor, and what isn't kept with it
      if (on) card._hassAction = (a) => { if (["navigate", "url"].includes(a?.action)) { this._toast(`On your dashboard this opens ${a.navigation_path || a.url_path || "another page"}.`); return; } delete card._hassAction; try { card._hassAction(a); } finally { card._hassAction = keep; } }; else delete card._hassAction;
      const keep = card._hassAction; card._sig = null; card._redraw?.(); this._stage.classList.remove("pan"); if (on) r.querySelector('[data-do="untry"]').focus(); else { this._stage.focus({ preventScroll: true }); this._sync(true); }
    }
    // ----- the search: pieces, saved ones and devices. A tap or a drag adds one, "/" goes to it and Enter adds the first
    _gives(t, kind, more) { t.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch" && t.classList.contains("o")) return; this._palDown(e, kind, more); }); t.addEventListener("click", (e) => { if (e.detail === 0 || (e.pointerType === "touch" && t.classList.contains("o"))) this._add(kind, undefined, more); }); }
    _finds() {
      const q = this.shadowRoot.querySelector(".find input"), box = this.shadowRoot.querySelector(".found"); q.oninput = () => this._find(q.value);
      const go = (e) => { const all = [...box.querySelectorAll(".o")], at = all.indexOf(this.shadowRoot.activeElement); if (e.key === "Enter" && e.currentTarget === q && all[0] && !e.isComposing) { e.preventDefault(); all[0].click(); this._stage.focus({ preventScroll: true }); return; } const to = { ArrowDown: at + 1, ArrowUp: at - 1 }[e.key]; if (to == null || !all.length) return; e.preventDefault(); e.stopPropagation(); (to < 0 ? q : all[Math.min(to, all.length - 1)]).focus(); };
      q.onkeydown = go; box.onkeydown = go;
    }
    _find(text) {
      const r = this.shadowRoot, q = r.querySelector(".find input"), box = r.querySelector(".found"), words = text.toLowerCase().split(/\s+/).filter(Boolean), on = words.length > 0, tab = [...r.querySelectorAll("[data-pal]")].findIndex((b) => b.getAttribute("aria-pressed") === "true"); if (q.value !== text) q.value = text;
      box.hidden = !on; r.querySelector(".which").hidden = on; r.querySelectorAll(".kinds").forEach((k, n) => { k.hidden = on || n !== tab; }); for (const x of r.querySelectorAll(".pal .hint, .dev")) x.hidden = on; box.replaceChildren(); if (!on) return;
      const has = (...t) => { const all = t.join(" ").toLowerCase(); return words.every((w) => all.includes(w)); }, head = (t) => box.append(Object.assign(document.createElement("h3"), { textContent: t })), row = (icon, name, sub) => { const b = document.createElement("button"); b.type = "button"; b.className = "o"; b.innerHTML = `<ha-icon icon="${esc(icon)}"></ha-icon><span><b>${esc(name)}</b><small>${esc(sub)}</small></span>`; box.append(b); return b; };
      const named = (l) => l.sort((a, b) => !has(...[a[1]]) - !has(...[b[1]])), kinds = named([...CV_KINDS, ...CV_ELEMENTS].filter(([k, n]) => has(n, CV_ABOUT[cvBase(k)] || ""))).slice(0, 6), mine = (CanvasStudio._kept || []).filter((x) => has(x.name)).slice(0, 6);
      if (kinds.length) { head("Pieces"); for (const [k, n, i] of kinds) this._gives(row(i, n, CV_ABOUT[cvBase(k)] || ""), k); }
      if (mine.length) { head("Saved"); for (const x of mine) row("mdi:bookmark-outline", x.name, this._keptSays(x)).onclick = () => this._useKept(x); }
      const E = this._h?.entities || {}, D = this._h?.devices || {}, A = this._h?.areas || {}, room = (id) => A[E[id]?.area_id || D[E[id]?.device_id]?.area_id]?.name || "";
      const dev = Object.values(this._h?.states || {}).filter((s) => !E[s.entity_id]?.hidden && has(s.attributes.friendly_name || "", s.entity_id, room(s.entity_id))).sort((a, b) => !has(a.attributes.friendly_name || "") - !has(b.attributes.friendly_name || "") || (a.state === "unavailable") - (b.state === "unavailable")).slice(0, 30);
      if (dev.length) { head("Devices"); for (const s of dev) { const id = s.entity_id, k = CV_BEST[id.split(".")[0]] || "reading"; this._gives(row(CV_KIND[k].i, s.attributes.friendly_name || id, `${CV_KIND[k].n}${room(id) ? ` · ${room(id)}` : ""} · ${this._fmtState(s, s.state)}`), k, { entity: id }); } }
      if (!box.children.length) box.append(Object.assign(document.createElement("p"), { className: "nil", textContent: "Nothing found. Try another word." }));
    }
    // ----- pieces of your own to use again, on any card. Home Assistant keeps them with your user
    async _mine(fresh) {
      if (!CanvasStudio._kept || fresh) { try { const v = (await this._h.callWS({ type: "frontend/get_user_data", key: "halcyon_pieces" }))?.value; CanvasStudio._kept = Array.isArray(v) ? v.filter((x) => isObj(x) && typeof x.clip === "string") : []; } catch { if (fresh) throw new Error("Home Assistant didn't answer"); CanvasStudio._kept = null; } }
      const box = this.shadowRoot?.querySelector(".mine"); if (!box) return; box.replaceChildren(); const l = CanvasStudio._kept || [];
      if (!l.length) box.append(Object.assign(document.createElement("p"), { className: "none", textContent: "Nothing here yet. Right-click a piece, or several, and choose Save to use again. They are here on every card you edit." }));
      for (const x of l) { const d = document.createElement("div"); d.className = "kept"; d.innerHTML = `<button type="button" class="o"><ha-icon icon="mdi:bookmark-outline"></ha-icon><span><b>${esc(x.name)}</b><small>${esc(this._keptSays(x))}</small></span></button><button type="button" class="b ic" aria-label="Forget ${esc(x.name)}" title="Forget it"><ha-icon icon="mdi:close"></ha-icon></button>`;
        d.firstChild.onclick = () => this._useKept(x); d.lastChild.onclick = () => this._ask(`Forget "${x.name}"? Cards that use it stay as they are.`, "Forget it", () => this._store1((all) => all.filter((y) => y.id !== x.id)), "Keep it"); box.append(d); }
    }
    _keptSays(x) { try { const l = JSON.parse(x.clip).pieces; return l.length > 1 ? `${l.length} pieces` : CV_KIND[l[0].type]?.n || "Piece"; } catch { return ""; } }
    _useKept(x) { this.shadowRoot.querySelector(".pal").classList.remove("open"); this._paste(x.clip, `${x.name} added.`); this._els?.[this._picks()[0]]?.scrollIntoView({ block: "nearest" }); }
    // (read again first, so what was saved in another window stays)
    async _store1(change) { try { await this._mine(true); const l = change(CanvasStudio._kept); await this._h.callWS({ type: "frontend/set_user_data", key: "halcyon_pieces", value: l }); CanvasStudio._kept = l; await this._mine(); return true; } catch (e) { this._toast(`That couldn't be saved: ${e?.message || e}`); return false; } }
    _keep(list) {
      const clip = this._clipOf(list), id = this._groupOf(list), a = document.createElement("div"); a.className = "ask"; a.innerHTML = `<form role="dialog" aria-label="Save to use again"><h2>Save to use again</h2><p>You find it under Saved, on every card you edit.</p><div class="f"><label class="lab" for="kn">Name</label><input id="kn" type="text" maxlength="60" autocomplete="off"></div><div class="acts"><button type="button" class="b">Cancel</button><button class="b p">Save</button></div></form>`;
      const f = a.firstChild, n = f.querySelector("input"); n.value = id && this._c.groups?.[id]?.name ? this._c.groups[id].name : this._called(this._c.pieces[list[0]]).slice(0, 60); const shut = () => { a.remove(); this._stage.focus({ preventScroll: true }); }; f.querySelector("button").onclick = shut; a.onclick = (e) => { if (e.target === a) shut(); };
      f.onsubmit = async (e) => { e.preventDefault(); const name = n.value.trim(); if (!name) { n.focus(); return; } shut(); if (await this._store1((all) => [...all, { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name, clip }])) { this.shadowRoot.querySelector('[data-pal="2"]').click(); this._toast(`${name} is saved.`); } };
      this.shadowRoot.querySelector(".app").append(a); n.focus(); n.select();
    }
    // ----- keys for all that. True when the key was one of them
    _keyMore(e, mod) {
      const k = e.key.toLowerCase(), done = () => { e.preventDefault(); return true; }, list = this._picks(), free = cvFree(this._c);
      if (mod && e.altKey && (e.code === "KeyC" || e.code === "KeyV")) { if (list.length) { if (e.code === "KeyC") this._lookOf(list[0]); else this._wear(list); } return done(); }
      if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) { this._keyed = Date.now(); const q = (this._els?.[list[0]] || this._stage).getBoundingClientRect(); this._menu(q.left + 16, q.top + 16); return done(); }
      if (e.key === "/" && !this._small) { this.shadowRoot.querySelector(".find input").focus(); return done(); }
      if (e.key === " " && !e.composedPath()[0]?.closest?.("button, summary, [role=switch]")) { this._space = true; this._stage.classList.add("pan"); return done(); }
      if (mod && (k === "=" || k === "+")) { this._do("in"); return done(); } if (mod && k === "-") { this._do("out"); return done(); } if (mod && k === "0") { this._do("fit"); return done(); }
      if (mod && k === "a") { this._inside = null; this._pickMany(this._c.pieces.map((_, n) => n).filter((n) => !this._c.pieces[n].locked)); return done(); }
      if (mod && k === "v" && CanvasStudio._clip && !this._away) { this._paste(); return done(); }
      if (!list.length || list.some((n) => cvBack(this._c.pieces[n]))) return false;
      if (mod && (k === "c" || k === "x") && !String(window.getSelection() || "")) { this._take(list, k === "x"); return done(); }
      if (mod && k === "g") { if (this._many) this._do(e.shiftKey ? "ungroup" : "group"); return done(); }
      if (free && !mod && (k === "]" || k === "[")) { this._order(list, (rest, mine) => (k === "]" ? rest.push(...mine) : rest.unshift(...mine))); return done(); }
      if (!this._many) return false;
      if (mod && k === "d") { this._do("copy"); return done(); } if (k === "delete" || k === "backspace") { this._do("remove"); return done(); }
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!step || e.shiftKey) return false;
      const n = free ? (e.altKey ? 0.02 : 0.1) : 1, at = this._places(), set = list.filter((x) => !this._c.pieces[x].locked), ex = free ? CV.pad / ((CV_FULL - 2 * CV.pad + CV.gap) / cvCols(this._c)) : 0, lo = Math.min(...set.map((x) => at[x][0])), hi = Math.max(...set.map((x) => at[x][0] + at[x][2])), top = Math.min(...set.map((x) => at[x][1])), two = (v) => Math.round(v * 100) / 100;
      const dx = Math.max(-ex - lo, Math.min(step[0] * n, cvCols(this._c) + ex - hi)), dy = Math.max((free ? -0.45 : 0) - top, step[1] * n), [a, ...ride] = set; if (a == null || (!dx && !dy)) return done();
      this._edit((c) => this._place(c, a, [two(at[a][0] + dx), two(at[a][1] + dy), at[a][2], at[a][3]], ride), { panel: false, group: "keys" }); return done();
    }
    // the pieces picked, and a copy of some with their places and groups
    _picks() { return this._many || (this._sel != null ? [this._sel] : []); }
    _clipOf(list) { const c = this._c, at = this._placesOf(c), ids = new Set(list.map((n) => c.pieces[n].group).filter(Boolean)); return JSON.stringify({ free: cvFree(c), pieces: list.slice().sort((a, b) => a - b).map((n) => ({ ...c.pieces[n], at: at[n], phone: undefined })), groups: Object.fromEntries(Object.entries(c.groups || {}).filter(([id]) => ids.has(id))) }); }
    _take(list, cut) { this._away = false; CanvasStudio._clip = this._clipOf(list); if (cut) this._do("remove"); else this._toast(list.length > 1 ? `${list.length} pieces copied.` : "Copied."); }
    _paste(text = CanvasStudio._clip, say = "Pasted.") {
      const clip = JSON.parse(text); this._edit((c) => {
        const free = cvFree(c), ids = {}, cols = cvCols(c), from = c.pieces.length, own = c.pieces.some((p) => cvAt(p.phone)), low = own ? this._with("phone", () => this._placesOf(c)).reduce((m, a) => Math.max(m, a[1] + a[3]), 0) : 0;
        for (const p of clip.pieces) { const q = { ...p }; delete q.phone; delete q.locked; if (q.group) { const id = q.group; if (!ids[id]) { ids[id] = this._newGroup(c); if (clip.groups[id]) c.groups = { ...c.groups, [ids[id]]: { ...clip.groups[id] } }; } q.group = ids[id]; } const a = q.at || [0, 0, 6, 2]; q.at = free ? [a[0] + 0.5, a[1] + 0.5, a[2], a[3]].map((v) => Math.round(v * 100) / 100) : a.map(Math.round); if (q.at[2] > cols) q.at[2] = cols; if (own) q.phone = [q.at[0], q.at[1] + low, q.at[2], q.at[3]]; c.pieces.push(q); }
        const to = c.pieces.map((_, k) => k).slice(from); if (!free) this._below(c, to); this._sel = null; if (to.length > 1) this._many = to; else this._one = to[0]; });
      this._toast(say, true);
    }
    // rows with nothing in them, and closing them up
    _gaps(c) { if (cvFree(c)) return []; const at = this._placesOf(c), n = cvRows(c, at), out = []; if (c.pieces.every(cvBack)) return out; for (let y = 0; y < n; y++) if (!at.some((a) => a[1] <= y && y < a[1] + a[3])) out.push(y); return out; }
    _tighten(c, gaps = this._gaps(c)) { const at = this._placesOf(c); delete c.min_rows; at.forEach((a, i) => { const up = gaps.filter((y) => y < a[1]).length; if (up && !cvBack(c.pieces[i])) this._setAt(c, i, [a[0], a[1] - up, a[2], a[3]]); }); }
    // a picture made the background leaves its place: the rows only it was in close up, on big screens and on phones
    _behind(c, i) {
      const q = c.pieces[i], mode = this._mode, modes = c.pieces.some((x) => cvAt(x.phone)) ? ["wide", "phone"] : ["wide"], tall = c.min_rows;
      const was = modes.map((m) => { this._mode = m; return this._placesOf(c)[i]; }); q.card_background = true; delete q.phone;
      modes.forEach((m, k) => { this._mode = m; const [, y, , h] = was[k]; this._tighten(c, this._gaps(c).filter((g) => g >= y && g < y + h)); }); this._mode = mode; if (tall != null) c.min_rows = tall;
    }
    _placesOf(c) { const cols = cvCols(c), free = cvFree(c), wide = cvWide(c.pieces, cols, free); return this._mode === "phone" ? cvPhone(c.pieces, wide, cols, free) : wide; }
    // ----- dragging a piece, a corner of it, or the handle that turns it
    _down(e) {
      if (e.button > 0 || this._drag) return;
      let box = e.target.closest?.(".box"), h = e.target.dataset?.h || "", under = null;
      // pieces may cover each other when placed freely: the picked one can still be dragged by what shows of its outline and
      // handles, and a tap picks the one on top
      if (cvFree(this._c) && this._sel != null) { const all = this.shadowRoot.elementsFromPoint(e.clientX, e.clientY), mine = this._els?.[this._sel], grip = all.find((n) => n.dataset?.h && n.parentNode === mine);
        if (grip) { box = mine; h = grip.dataset.h; } else if (box && box !== mine && all.includes(mine) && !this._riders(this._c, this._sel).includes(+box.dataset.i)) { under = +box.dataset.i; box = mine; h = ""; } }
      if (box?.classList.contains("all")) { if (h) this._stretch(e, h); return; }
      if (!box) return; // (beside the pieces: see _sweep)
      e.preventDefault(); e.stopPropagation(); this._stage.focus({ preventScroll: true });
      const i = +box.dataset.i, all = this._c.pieces, p = all[i], unit = this._unit(i), touch = e.pointerType === "touch";
      // Shift (or, after a long press on a touch screen, a tap) adds a piece to what is picked, or takes it out again
      if ((e.shiftKey || (touch && this._choose)) && !h) { const had = this._many || (this._sel != null ? this._unit(this._sel) : []), now = had.includes(i) ? had.filter((k) => !unit.includes(k)) : [...had, ...unit]; this._pickMany(now); return; }
      const inSet = this._many?.includes(i), set = h ? null : inSet ? this._many : unit.length > 1 ? unit : null;
      if (set ? set.every((k) => all[k].locked) : p?.locked) { if (set) this._pickMany(set); else this._pick(under ?? i); if (under == null) this._toast("This piece is locked in place. Unlock it to move it."); return; }
      const again = set ? inSet : this._sel === i; if (!set) { this._sel = i; if (p.group !== this._inside) this._inside = null; } else if (!inSet) { this._sel = null; this._many = set; this._inside = null; }
      this._boxes(); // its settings open once the pointer is up, so on a phone the sheet never covers a drag
      const ride = h ? [] : [...new Set((set || [i]).flatMap((k) => [k, ...this._riders(this._c, k)]))].filter((k) => k !== i && !(set && all[k].locked)), at = this._places()[i], before = this._snap();
      const d = this._drag = { i, h, set, id: e.pointerId, x: e.clientX, y: e.clientY, sc: (this._at = [this._stage.scrollLeft, this._stage.scrollTop])[1], sl: this._at[0], at, before, base: before, moved: false, again, under, ride, turn: this._g?.free ? num(p.rotate, 0) : 0 }; this._ov.classList.add("busy");
      if (touch && !h) d.hold = setTimeout(() => { if (this._drag !== d || d.moved) return; d.cancel = true; this._tick(); this._choose = true; this._up(); this._pickMany(set || [i]); this._toast("Tap more pieces to pick them too."); }, 500);
      d.rects = this._rects();
      try { this._ov.setPointerCapture(e.pointerId); } catch { /* the pointer is gone already */ }
      const move = (ev) => { if (ev.pointerId !== d.id) return; if (d.moved) d.next = ev; else this._move(ev); }, up = (ev) => { if (ev.pointerId !== d.id) return; if (d.next && ev.type === "pointerup") this._move(d.next); d.next = null; this._ov.removeEventListener("pointermove", move); this._ov.removeEventListener("pointerup", up); this._ov.removeEventListener("pointercancel", up); this._up(ev); };
      this._ov.addEventListener("pointermove", move); this._ov.addEventListener("pointerup", up); this._ov.addEventListener("pointercancel", up);
    }
    _move(e) {
      const d = this._drag, g = this._g; if (!d || !g) return;
      d.ev = { clientX: e.clientX, clientY: e.clientY, altKey: e.altKey, shiftKey: e.shiftKey, loose: e.ctrlKey || e.metaKey };
      const z = this._z, [sl, st] = this._at || [d.sl, d.sc], dx = (e.clientX - d.x + sl - d.sl) / z, dy = (e.clientY - d.y + st - d.sc) / z;
      if (!d.moved && Math.hypot(dx, dy) * z < 4) return;
      if (!d.moved) { clearTimeout(d.hold); if (d.ev.altKey && !d.h) this._twin(d); d.spots = this._spots(); d.u = this._around([d.i, ...d.ride].map((k) => d.rects[k]).filter((q) => q.w > 0)); d.moved = true; d.px = { ...d.rects[d.i] }; this._sheet = false; this._quiet(true); this._calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; this._open1(); this._boxes(); this._edge(d); }
      if (g.free) this._moveFree(d, g, dx, dy); else this._moveGrid(d, g, dx, dy);
      this._follow();
    }
    _moveGrid(d, g, dx, dy) {
      const cx = Math.round(dx / g.sx), cy = Math.round(dy / g.sy); let [x, y, w, h] = d.at;
      if (!d.h) { const old = d.cells ||= this._placesOf(JSON.parse(d.base)), set = [d.i, ...d.ride].map((k) => old[k]).filter((a) => a[2]), lo = Math.min(...set.map((a) => a[0])), hi = Math.max(...set.map((a) => a[0] + a[2])), top = Math.min(...set.map((a) => a[1]));
        x += Math.min(Math.max(-lo, cx), g.cols - hi); y += Math.max(-top, cy); }
      else {
        if (d.h.includes("e")) w = Math.min(Math.max(1, w + cx), g.cols - x);
        if (d.h.includes("s")) h = Math.max(1, h + cy);
        if (d.h.includes("w")) { const nx = Math.min(Math.max(0, x + cx), x + w - 1); w += x - nx; x = nx; }
        if (d.h.includes("n")) { const ny = Math.min(Math.max(0, y + cy), y + h - 1); h += y - ny; y = ny; }
      }
      // the box follows the pointer smoothly, in pixels; the others move only when the cells it would land on change
      let { l, t, w: wd, h: ht } = d.rects[d.i];
      if (!d.h) { l += dx; t += dy; }
      else { if (d.h.includes("e")) wd = Math.max(g.cw, wd + dx); if (d.h.includes("s")) ht = Math.max(g.row, ht + dy);
        if (d.h.includes("w")) { const m = Math.min(dx, wd - g.cw); l += m; wd -= m; } if (d.h.includes("n")) { const m = Math.min(dy, ht - g.row); t += m; ht -= m; } }
      d.px = { l, t, w: wd, h: ht };
      const at = [x, y, w, h]; if ((d.now || d.at).join() === at.join()) { if (!d.now) { d.now = at; this._boxes(); } return; }
      if (d.now) this._tick(); d.now = at;
      // from where everything was when the drag began: this piece in its new place, and any piece it lands on pushed down
      const seen = this._seen(); this._c = JSON.parse(d.base); this._place(this._c, d.i, at, d.h ? undefined : d.ride);
      this._lines = this._guides(d.i, at); this._lay(this._places()); this._boxes(); this._glide(seen);
    }
    // placed freely: the piece goes where the pointer goes. Close to another piece's edge or middle, or the card's, it lines
    // up with it; with Alt held down it doesn't
    _moveFree(d, g, dx, dy) {
      const r0 = d.rects[d.i], a = (d.turn * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a), snap = !d.ev.loose, min = 16; let { l, t, w, h } = r0, lines = [];
      if (d.h === "rot") {
        // the handle is under the piece, so straight down from its middle is no turn at all
        const o = this._ov.getBoundingClientRect(), cx = o.left + (l + w / 2) * this._z, cy = o.top + (t + h / 2) * this._z; let deg = (Math.atan2(d.ev.clientY - cy, d.ev.clientX - cx) * 180) / Math.PI - 90;
        if (d.ev.shiftKey) deg = Math.round(deg / 15) * 15; else if (snap && Math.abs(deg - Math.round(deg / 45) * 45) < 4) deg = Math.round(deg / 45) * 45;
        deg = Math.round(deg); deg = ((((deg + 180) % 360) + 360) % 360) - 180; if (deg !== d.deg && deg % 45 === 0 && d.deg != null) this._tick(); d.deg = deg; d.tag = `${deg}°`;
      } else if (!d.h) {
        // everything that moves lines up as one
        const u = d.u; let ul = u.l + dx, ut = u.t + dy, sx = 0, sy = 0; const raw = [ul, ut];
        if (snap && !d.join) { const s = this._near(d, g, [ul, ul + u.w / 2, ul + u.w], [ut, ut + u.h / 2, ut + u.h], { l: ul, t: ut, w: u.w, h: u.h }); ul += sx = s.x; ut += sy = s.y; lines = s.lines; }
        { const off = [sx, sy], to = off.map((v, n) => (v ? Math.round(raw[n] + v) : null)), was = d.snap; d.snap = { off, to }; if (was && !this._calm) off.forEach((v, n) => { if (to[n] !== was.to[n]) { d.slip ||= [0, 0]; d.slip[n] += was.off[n] - v; } }); }
        ul = Math.max(-g.pl, Math.min(ul, g.w + g.pl - u.w)); ut = Math.max(-g.pt, ut); l += ul - u.l; t += ut - u.t;
      } else {
        // a corner: along the piece's own sides, also when it is turned, with the corner across from it staying where it is
        const sx = d.h.includes("e") ? 1 : -1, sy = d.h.includes("s") ? 1 : -1; let mx = dx * cos + dy * sin, my = dy * cos - dx * sin;
        if (snap && !d.turn && !d.ev.shiftKey) { const s = this._near(d, g, [(sx > 0 ? l + w : l) + mx], [(sy > 0 ? t + h : t) + my]); mx += s.x; my += s.y; lines = s.lines; }
        if (!d.turn) { mx = sx > 0 ? Math.min(mx, g.w + g.pl - l - w) : Math.max(mx, -g.pl - l); if (sy < 0) my = Math.max(my, -g.pt - t); }
        let nw = Math.max(min, w + sx * mx), nh = Math.max(min, h + sy * my);
        if (d.ev.shiftKey) { const f = Math.max(nw / w, nh / h, min / Math.min(w, h)); nw = w * f; nh = h * f; }
        const kx = (sx * (nw - w)) / 2, ky = (sy * (nh - h)) / 2, mid = [l + w / 2 + kx * cos - ky * sin, t + h / 2 + kx * sin + ky * cos];
        l = mid[0] - nw / 2; t = mid[1] - nh / 2; w = nw; h = nh; d.tag = `${Math.round(w)} × ${Math.round(h)}`;
      }
      d.px = { l, t, w, h }; d.now = [l / g.sx, t / g.sy, (w + g.gap) / g.sx, (h + g.gap) / g.sy];
      this._stretchTo(g, this._places().map((q, k) => (k === d.i ? d.now : d.ride.includes(k) ? [q[0], q[1] + (t - r0.t) / g.sy, q[2], q[3]] : q)));
      const key = lines.join("|"); if (key && key !== d.lk) this._tick(); d.lk = key; this._lines = lines; if (d.h === "rot" || !this._flowAlong(d, g)) this._marks(g); else this._boxes();
    }
    _stretchTo(g, at) { const rows = Math.round(cvRows(this._c, at) * 100) / 100, cv = this._card.shadowRoot?.querySelector(".cv"); if (!cv || rows === this._drag.rows) return; this._drag.rows = rows; cv.style.gridTemplateRows = `calc(${rows} * (var(--row) + var(--cvg)) - var(--cvg))`; }
    // the closest line to line up with, across and down: how far it is, and the lines to show
    _near(d, g, xs, ys, me) {
      const at = this._places(), H = cvRows(this._c, at) * g.sy - g.gap, X = [-g.pl, 0, g.w / 2, g.w, g.w + g.pl], Y = [-g.pt, 0, H / 2, H], rest = [], tol = 6 / this._z;
      at.forEach((a, k) => { if (k === d.i || !a[2] || d.ride.includes(k)) return; const r = this._rect(g, a); rest.push(r); X.push(r.l, r.l + r.w / 2, r.l + r.w); Y.push(r.t, r.t + r.h / 2, r.t + r.h); });
      const best = (vals, to) => { let b = null; for (const v of vals) for (const u of to) if (Math.abs(u - v) < tol && (!b || Math.abs(u - v) < Math.abs(b.by))) b = { by: u - v, to: u }; return b; };
      const x = best(xs, X), y = best(ys, Y), out = { x: x?.by || 0, y: y?.by || 0, lines: [...(x ? [["v", x.to]] : []), ...(y ? [["hz", y.to]] : [])] };
      // or keep the same space on both sides, or the space two others beside it have between them
      if (me) { if (!x) this._even(rest, me, "l", "w", "t", "h", tol, out, "x"); if (!y) this._even(rest, me, "t", "h", "l", "w", tol, out, "y"); }
      return out;
    }
    _even(rest, me, p, s, q, z, tol, out, by) {
      const row = rest.filter((r) => r[q] < me[q] + me[z] && me[q] < r[q] + r[z]).sort((a, b) => a[p] - b[p]), end = (r) => r[p] + r[s], mid = me[p] + me[s] / 2;
      const left = row.filter((r) => end(r) <= mid && end(r) <= me[p] + tol).sort((a, b) => end(b) - end(a)), right = row.filter((r) => r[p] >= mid && r[p] >= me[p] + me[s] - tol), L = left[0], R = right[0], L2 = L && left.find((r) => end(r) <= L[p]), R2 = R && right.find((r) => r[p] >= end(R)), can = [];
      if (L && R) { const n = (R[p] - end(L) - me[s]) / 2; can.push([end(L) + n, n, [[L, "me"], ["me", R]]]); }
      if (L && L2) { const n = L[p] - end(L2); can.push([end(L) + n, n, [[L2, L], [L, "me"]]]); }
      if (R && R2) { const n = R2[p] - end(R); can.push([R[p] - n - me[s], n, [["me", R], [R, R2]]]); }
      const hit = can.filter(([v, n]) => n > 1 && Math.abs(v - me[p]) < tol).sort((a, b) => Math.abs(a[0] - me[p]) - Math.abs(b[0] - me[p]))[0]; if (!hit) return;
      out[by] = hit[0] - me[p]; const now = { ...me, [p]: hit[0] };
      for (const pair of hit[2]) { const [a, b] = pair.map((r) => (r === "me" ? now : r)), from = Math.max(a[q], b[q]), to = Math.min(a[q] + a[z], b[q] + b[z]), o = { [p]: end(a), [s]: b[p] - end(a), [q]: to > from ? from : a[q], [z]: Math.max(8, to - from) }; out.lines.push(["gap", o.l, o.t, o.w, o.h, Math.round(hit[1])]); }
    }
    // a small tap under the finger as a piece falls into line (phones with Home Assistant's app)
    _tick() { this.dispatchEvent(new CustomEvent("haptic", { detail: "selection", bubbles: true, composed: true })); }
    // one step a frame, however often the pointer reports. Held near an edge, the page scrolls along
    _edge(d) {
      let last = performance.now(); const near = (v, lo, hi) => { const by = v < lo + 44 ? v - lo - 44 : v > hi - 44 ? v - hi + 44 : 0; return Math.sign(by) * Math.min(14, Math.abs(by) / 4); };
      const go = (t) => { if (this._drag !== d || !this.isConnected) return; const st = this._stage, dt = Math.min(64, Math.max(0, t - last)), ev = d.next; last = t; d.next = null;
        if (d.slip) { const k = Math.exp(-dt / 45); d.slip = d.slip.map((v) => v * k); if (Math.abs(d.slip[0]) + Math.abs(d.slip[1]) < 0.3) d.slip = null; if (!ev) this._follow(); }
        if (ev) this._move(ev);
        if (d.h !== "rot") { const b = (d.stage ||= st.getBoundingClientRect()), y = near(d.ev.clientY, b.top, b.bottom), x = this._z > 1 ? near(d.ev.clientX, b.left, b.right) : 0;
          if (x || y) { const l = st.scrollLeft, n = st.scrollTop, f = dt / 16.7; st.scrollLeft += x * f; st.scrollTop += y * f; this._at = [st.scrollLeft, st.scrollTop]; if (this._at[0] !== l || this._at[1] !== n) this._move(d.ev); } }
        requestAnimationFrame(go); };
      requestAnimationFrame(go);
    }
    // the dragged piece itself goes with its box, and grows, shrinks or turns with it
    _follow() {
      const d = this._drag; if (!d?.moved || !d.px) return;
      const r = d.rects[d.i], [ox, oy] = d.slip || [0, 0], x = d.px.l - r.l + ox, y = d.px.t - r.t + oy, by = `${x}px ${y}px`, el = this._pc(d.i), box = this._els?.[d.i], turn = d.deg != null ? { rotate: `${d.deg}deg` } : {};
      if (el) Object.assign(el.style, { translate: by, willChange: "translate", zIndex: this._g.free ? "" : 3, transition: "scale .15s ease-out", scale: d.h ? "" : "1.03", ...(d.h ? { width: d.px.w + "px", height: d.px.h + "px" } : {}), ...turn });
      if (box) Object.assign(box.style, { translate: `${d.px.l + ox}px ${d.px.t + oy}px`, ...(d.h ? { width: d.px.w + "px", height: d.px.h + "px" } : {}), ...turn });
      // the pieces on a picture go with it
      for (const k of d.ride) { const q = this._pc(k), b = this._els?.[k], o = d.rects[k]; if (q) Object.assign(q.style, { transition: "none", translate: by, zIndex: this._g.free ? "" : 4 }); if (b) Object.assign(b.style, { transition: "none", translate: `${o.l + x}px ${o.t + y}px` }); }
    }
    // where every piece is, and where it shows right now if it is still on its way there
    _rects() { return this._g ? this._places().map((a) => this._rect(this._g, a)) : []; }
    _seen() {
      return this._rects().map((r, i) => { const an = this._ans?.get(i), on = { ...r, to: r }; if (an?.playState !== "running" || !an.effect?.target?.isConnected) return on;
        const by = getComputedStyle(an.effect.target).translate, [x, y = 0] = by === "none" ? [0] : by.split(" ").map(parseFloat); return { ...on, l: r.l + x, t: r.t + y }; });
    }
    // pieces slide from where they were seen to their place instead of jumping there. One already on its way there carries on
    _glide(was) {
      const now = this._rects(), had = this._ans || new Map(), d = this._drag; this._ans = new Map(); if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      now.forEach((r, i) => {
        const a = was[i], el = r.w > 0 && a !== undefined && i !== d?.i && !d?.ride.includes(i) && this._pc(i), old = had.get(i); if (!el) return;
        if (!a) { el.animate([{ opacity: 0, scale: 0.85, offset: 0 }], { duration: 180, easing: "ease-out" }); return; }
        const there = (q) => Math.abs(q.l - r.l) < 1 && Math.abs(q.t - r.t) < 1, size = Math.abs(a.w - r.w) > 1 || Math.abs(a.h - r.h) > 1;
        if (old?.playState === "running" && old.effect.target === el) { if (a.to && there(a.to)) { this._ans.set(i, old); return; } old.cancel(); }
        if (!a.up && there(a) && (!size || this._c.pieces[i]?.edges)) return; // (one at the card's edges is larger than its place)
        const kf = (q, up) => ({ translate: `${q.l - r.l}px ${q.t - r.t}px`, ...(a.up ? { scale: up ? 1.03 : 1 } : {}), ...(size ? { width: q.w + "px", height: q.h + "px" } : {}) });
        this._ans.set(i, el.animate([kf(a, true), kf(r)], { duration: 280, easing: "cubic-bezier(.3, 1.2, .4, 1)" }));
      });
    }
    _up(e) {
      const d = this._drag, g = this._g; if (!d) return; clearTimeout(d.hold);
      // a tap, or a drag: either way the piece's settings show now
      // (on a phone, the first tap picks it and the second opens its settings, so they don't cover what you are placing)
      if (!d.moved || !d.now) { this._drag = null; this._lines = null; this._ov.classList.remove("busy"); if (d.moved) { this._quiet(false); this._sync(); return; }
        if (d.cancel) return; if (d.under != null) { this._pickUnit(d.under); return; }
        // a tap on a picked group picks the piece in it; on one of several picked pieces, just that one
        if (d.set) { const id = this._c.pieces[d.i].group; if (d.again && id && this._groupOf(d.set) === id) { this._inside = id; this._pick(d.i); } else if (d.again) this._pickUnit(d.i); else { this._sheet = false; this._panel(); this._boxes(); } return; } this._sheet = !!d.again && !d.h; this._boxes(); this._panel(); this._reveal(); return; }
      let was = this._seen(); this._drag = null; this._lines = null; this._draft = null; this._ov.classList.remove("busy"); this._quiet(false);
      for (const k of d.ride) { const o = d.rects[k]; was[k] = { ...o, l: o.l + d.px.l - d.rects[d.i].l, t: o.t + d.px.t - d.rects[d.i].t }; if (this._els[k]) this._els[k].style.transition = ""; }
      was[d.i] = { ...d.px, l: d.px.l + (d.slip?.[0] || 0), t: d.px.t + (d.slip?.[1] || 0), up: !d.h };
      if (e?.type === "pointercancel") this._c = JSON.parse(d.before); // taken away by the system: as it was
      else if (g.free) { this._c = JSON.parse(d.base); if (d.deg != null) { const p = this._c.pieces[d.i]; if (d.deg) p.rotate = d.deg; else delete p.rotate; } else if (d.flow) this._c = d.flow; else { this._place(this._c, d.i, d.now.map((n) => Math.round(n * 100) / 100), d.ride); this._reflow(this._c, d.spots); } }
      else if (!d.set) {
        const then = [...this._c.pieces]; this._layer(this._c, d.i);
        const order = this._c.pieces.map((p) => then.indexOf(p)), sort = (l) => order.map((k) => l[k]);
        if (order.some((k, n) => k !== n)) { this._els = sort(this._els); was = sort(was); this._els.forEach((el) => this._ov.insertBefore(el, this._fx)); this._sel = order.indexOf(d.i); }
      }
      if (d.twin && e?.type === "pointercancel") this._sel = null;
      if (d.join && d.join !== JSON.parse(d.before).pieces[d.i]?.group) this._inside = d.join;
      // the box and its piece glide into the cells they landed on
      if (this._snap() === d.before) this._sync(); else this._commit(d.before);
      this._glide(was);
    }
    // from cells to anywhere, and back. Back on the grid each piece takes the cells it is closest to, and those that then
    // cover each other make room
    _setFree(on) {
      if (on === cvFree(this._c)) return;
      this._edit((c) => {
        if (on) { const at = cvWide(c.pieces, cvCols(c)); c.pieces.forEach((p, i) => { if (!cvBack(p)) p.at = at[i]; }); c.layout = "free"; return; }
        this._toGrid(c);
      });
      this._toast(on ? "Pieces go anywhere now, also on top of each other." : "Back on the grid. Pieces that covered each other made room.", true);
    }
    // back to the grid takes the free arrangement apart, so it asks first, unless every piece already sits where the grid would put it
    _wantFree(on) {
      if (on || !cvFree(this._c)) { this._setFree(on); return; }
      const c = JSON.parse(this._snap()), modes = c.pieces.some((p) => cvAt(p.phone)) ? ["wide", "phone"] : ["wide"], all = (x) => String(modes.map((m) => this._with(m, () => this._placesOf(x)))), was = all(c), lays = Object.values(c.groups || {}).some((L) => L?.layout);
      this._toGrid(c); if (!lays && all(c) === was) { this._setFree(false); return; }
      this._ask(`Switch to Grid? The layout you made in Free will be lost: pieces go to whole cells and move apart where they overlap${lays ? ", and rows, columns and grids no longer keep in line" : ""}.`, "Switch to Grid", () => this._setFree(false), "Stay in Free");
    }
    _toGrid(c) {
        delete c.layout; const mode = this._mode;
        for (const m of c.pieces.some((p) => cvAt(p.phone)) ? ["wide", "phone"] : ["wide"]) { this._mode = m; const at = this._placesOf(c); let top = -1;
          c.pieces.forEach((p, i) => { if (cvBack(p)) return; p[m === "phone" ? "phone" : "at"] = at[i]; if (!cvLayer(p) && (top < 0 || at[i][1] < at[top][1])) top = i; });
          if (top >= 0) this._place(c, top, at[top], []);
          const rooms = this._rooms(c); if (rooms.length) this._roomsMake(c, rooms.reduce((a, b) => (at[b][1] < at[a][1] ? b : a)), rooms.map((k) => [k, this._riders(c, k)]), null, [], true); }
        this._mode = mode;
    }
    // pink lines where the piece's edges or middle line up with another piece's
    _guides(i, at) {
      const g = this._g, all = this._places(), r = this._rect(g, at), out = [];
      const xs = (q) => [q.l, q.l + q.w, q.l + q.w / 2], ys = (q) => [q.t, q.t + q.h, q.t + q.h / 2];
      for (const [j, a] of all.entries()) { if (j === i || !a[2] || this._drag?.ride.includes(j)) continue; const q = this._rect(g, a);
        for (const v of xs(r)) if (xs(q).some((u) => Math.abs(u - v) < 1)) out.push(["v", v]);
        for (const v of ys(r)) if (ys(q).some((u) => Math.abs(u - v) < 1)) out.push(["hz", v]); }
      return out;
    }
    // ----- the pieces on the left: drag one onto the card, or tap it to add it where there is room
    _palDown(e, kind, more) {
      if (e.button > 0) return; e.preventDefault();
      const sx = e.clientX, sy = e.clientY, t = e.currentTarget; let ghost = null;
      t.setPointerCapture(e.pointerId);
      const cell = (ev) => { const g = this._g, o = this._ov.getBoundingClientRect(), st = this.shadowRoot.querySelector(".stage").getBoundingClientRect();
        if (!g || ev.clientX < st.left || ev.clientX > st.right || ev.clientY < st.top || ev.clientY > st.bottom) return null;
        const [w, h] = this._sizeOf(kind), to = g.free ? (n) => Math.round(n * 100) / 100 : Math.round; return [Math.min(Math.max(0, to((ev.clientX - o.left) / this._z / g.sx - w / 2)), g.cols - w), Math.max(0, to((ev.clientY - o.top) / this._z / g.sy - h / 2)), w, h]; };
      // the pieces on the card make room while the new one is held over it, and go back when it leaves
      const room = (at) => { const seen = this._seen(); this._draft = null;
        if (at && !cvFree(this._c)) { const c = JSON.parse(this._snap()), n = c.pieces.push({ type: cvBase(kind) }) - 1; this._place(c, n, at); this._draft = this._placesOf(c).slice(0, n); }
        this._lay(this._places()); this._boxes(); this._glide(seen); };
      const move = (ev) => {
        if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
        if (!ghost) { ghost = document.createElement("div"); ghost.className = "ghost"; ghost.innerHTML = `<ha-icon icon="${CV_KIND[kind].i}"></ha-icon>${esc(CV_KIND[kind].n)}`; this.shadowRoot.querySelector(".app").append(ghost); this._quiet(true); this.shadowRoot.querySelector(".pal").classList.remove("open"); }
        ghost.style.translate = `${ev.clientX}px ${ev.clientY}px`;
        const at = cell(ev); if (String(at) !== String(this._dropAt)) { if (at && this._dropAt && !cvFree(this._c)) this._tick(); this._dropAt = at; room(at); }
      };
      const up = (ev) => {
        t.removeEventListener("pointermove", move); t.removeEventListener("pointerup", up); t.removeEventListener("pointercancel", up);
        const at = ghost ? cell(ev) : undefined; if (ghost) { ghost.remove(); this._quiet(false); } this._dropAt = null;
        if (ev.type === "pointercancel" || (ghost && !at)) { if (ghost) { room(null); this._card._redraw(); } return; }
        this._add(kind, at, more);
      };
      t.addEventListener("pointermove", move); t.addEventListener("pointerup", up); t.addEventListener("pointercancel", up);
    }
    _sizeOf(kind) { const [w, h] = CV_SIZEOF[kind] || CV_SIZEOF[cvBase(kind)] || [6, 2], cols = cvCols(this._c); return [Math.max(1, Math.round((w * cols) / 12)), h]; }
    // a good first device for a new piece: the picked piece's, if it fits, else the first of a kind that fits
    // the devices a new switcher starts with: the one the card is about, then others of its kind
    _likeFirst() {
      const st = this._h?.states || {}, on = (d) => Object.keys(st).filter((id) => id.startsWith(d + ".") && st[id].state !== "unavailable"), first = this._c.pieces.map((p) => p.entity).find((id) => id && st[id]);
      const d = first ? first.split(".")[0] : ["light", "media_player", "climate"].find((x) => on(x).length > 1) || "light";
      return [...new Set([first, ...on(d)].filter(Boolean))].slice(0, 5);
    }
    _firstFor(kind) {
      const want = CV_FOR[kind]; if (want === undefined) return undefined;
      const fits = (id) => id && this._h?.states[id] && (!want || want.includes(id.split(".")[0]));
      const sel = this._c.pieces[this._sel]?.entity; if (fits(sel)) return sel;
      const of = this._parent()?.entity; if (fits(of)) return of;
      const used = this._c.pieces.map((p) => p.entity).find(fits); if (used) return used;
      if (!want) return undefined;
      const st = Object.values(this._h?.states || {});
      for (const d of want) { const s = st.find((x) => x.entity_id.startsWith(d + ".") && x.state !== "unavailable" && (kind !== "graph" && kind !== "reading" || d !== "sensor" || Number.isFinite(parseFloat(x.state)))); if (s) return s.entity_id; }
      return undefined;
    }
    _add(kind, at, more) {
      const [w, h] = this._sizeOf(kind), start = CV_START[kind], called = CV_KIND[kind].n; kind = cvBase(kind);
      const p = { type: kind, ...JSON.parse(JSON.stringify(start || {})), ...more }, e = ["line", "shape", "loader", "effect", "media"].includes(kind) ? null : more?.entity || this._firstFor(kind); this.shadowRoot.querySelector(".pal").classList.remove("open"); this._sheet = false; this._tab = "what";
      if (e) p.entity = e;
      if (kind === "text") p.text = "Your text";
      if (kind === "effect") { const w = Object.keys(this._h?.states || {}).find((x) => x.startsWith("weather.")); if (w) p.entity = w; else p.look = "rain"; }
      if (kind === "part") p.part = this._firstPart(e);
      if (kind === "callout" && !e) p.text = "Label";
      if (kind === "switcher") p.entities = this._likeFirst();
      if (kind === "name" && !e) p.text = "Name";
      if (kind === "stages") p.stages = CV_STAGES.map((x) => ({ ...x }));
      if (kind === "list") p.items = ["First row | 1", "Second row | 2"];
      if (kind === "bars") { const st = this._h?.states || {}, u = (x) => st[x]?.attributes?.unit_of_measurement, nums = Object.keys(st).filter((x) => x.startsWith("sensor.") && Number.isFinite(parseFloat(st[x].state)) && u(x));
        const first = nums.find((x) => ["W", "kW", "%"].includes(u(x))) || nums[0]; if (first) p.entities = nums.filter((x) => u(x) === u(first)).slice(0, 4); }
      if (kind === "timeline") { const on = Object.keys(this._h?.states || {}).find((x) => /^(input_boolean|binary_sensor|switch)\./.test(x)); if (on) p.entity = on; }
      if (kind === "days") { const on = Object.keys(this._h?.states || {}).find((x) => /^(input_boolean|binary_sensor|switch)\./.test(x)); if (on) p.entity = on; }
      this._edit((c) => {
        c.pieces.push(p); const i = c.pieces.length - 1, cols = cvCols(c);
        if (at) { const to = this._flowAt(c, at[0] + at[2] / 2, at[1] + at[3] / 2); if (to) { p.group = to; this._inside = to; } this._place(c, i, at); this._sel = cvFree(c) ? i : this._layer(c, i); return; }
        else { const spot = (list) => { const t = cvWide([...list.map((a) => ({ at: a })), { type: kind, at: null }], cols); const s = t.at(-1); return [s[0], s[1], w, h].map((v, j) => (j === 2 ? Math.min(w, cols) : v)); };
          const wide = cvWide(c.pieces.slice(0, i), cols, cvFree(c)); p.at = spot(wide); this._fixFree(p, wide, cols);
          if (c.pieces.slice(0, i).some((q) => cvAt(q.phone))) { const ph = cvPhone(c.pieces.slice(0, i), wide, cols, cvFree(c)); p.phone = [0, ph.reduce((m, a) => Math.max(m, a[1] + a[3]), 0), cols, h]; } }
        this._sel = i;
      });
      this._toast(`${called} added.`, true); this._els?.[this._sel]?.scrollIntoView({ block: "nearest" });
      if (kind === "part") this._fit(this._sel);
    }
    // the parts a device's panel really has, by drawing each one out of sight; looked at again when the device's state changes.
    // An alert only shows while it holds, so it stays
    _partsOf(id) {
      const s = this._h?.states[id], now = s?.state, had = (this._has ||= new Map()).get(id); if (had && had.now === now) return had.list;
      const list = CV_PARTS.filter(([part]) => {
        if (part === "alert") return true; if (!s) return false;
        try { const k = document.createElement("halcyon-adaptive-card"); k.setConfig({ type: "custom:halcyon-adaptive-card", entity: id, sections: [part] }); k.hass = this._h; return !cvBlank(k); } catch { return false; }
      });
      this._has.set(id, { now, list }); return list;
    }
    _firstPart(id) {
      const want = ({ climate: "target", water_heater: "target", humidifier: "target", media_player: "now", fan: "speed", vacuum: "actions", cover: "actions", valve: "actions", lock: "actions", remote: "remote", sensor: "tiles" })[(id || "").split(".")[0]];
      return this._partsOf(id).some(([k]) => k === want) ? want : "head";
    }
    // a part of a device's panel gets the rows it needs, once it's drawn: no gap under it and nothing cut off. It belongs to the
    // step before it, so one undo takes both back
    async _fit(i) {
      const p = this._c.pieces[i], key = p && `${p.entity}|${p.part}`, path = this._path;
      await new Promise((ok) => setTimeout(ok, 400)); if (path.join() !== this._path.join()) return;
      const q = this._c.pieces[i]; if (!this.isConnected || this._drag || !q || `${q.entity}|${q.part}` !== key) return;
      const kid = this._card.shadowRoot?.querySelector(`.slot[data-slot="${i}"]`)?.firstElementChild, g = this._geo(); if (!g || cvBlank(kid)) return;
      const was = this._spots(), at = this._places()[i], h = Math.max(1, Math.ceil((kid.offsetHeight + g.gap - 2) / g.sy)); if (h === at[3]) return;
      // pieces that still stack by themselves on a phone keep doing so: the rows go to the piece's own place
      if (this._mode === "phone" && !this._c.pieces.some((x) => cvAt(x.phone))) { const a = cvWide(this._c.pieces, cvCols(this._c), cvFree(this._c))[i]; this._mode = "wide"; this._place(this._c, i, [a[0], a[1], a[2], h]); this._mode = "phone"; }
      else this._place(this._c, i, [at[0], at[1], at[2], h]);
      this._reflow(this._c, was); this._sync(false);
    }
    // the first spot where a piece of its own size fits
    _fixFree(p, taken, cols) {
      const [, , w, h] = p.at, free = (x, y) => !taken.some(([a, b, c, d]) => x < a + c && a < x + w && y < b + d && b < y + h);
      for (let y = 0; y < 200; y++) for (let x = 0; x + w <= cols; x++) if (free(x, y)) { p.at = [x, y, w, h]; return; }
    }
    // ----- picking a piece shows its settings
    _pick(i, panel = true) {
      this._sel = i; if (i == null) { this._inside = null; this._choose = false; } this._whole = false; this._sheet = false; if (panel) this._panel(); this._boxes(); this._open1();
    }
    // the settings of a small screen are a sheet, open or not
    _open1() { const on = !!this._sheet && (this._sel != null || !!this._many || !!this._whole); this.shadowRoot.querySelector(".props").classList.toggle("open", on); this.shadowRoot.querySelector(".app").classList.toggle("sheet", on); }
    _click(e) {
      const b = e.target.closest?.("[data-do], [data-mode], [data-row], .top [data-lay], .top [data-pw]"); if (!b) return; if (this._slid) { this._slid = false; return; } if (b.dataset.pw) { if (b.dataset.pw !== this._pw) { this._pw = b.dataset.pw; this._sync(false); } return; } if (b.dataset.lay) { this._wantFree(b.dataset.lay === "free"); return; }
      if (b.dataset.row) { const k = b.dataset.row; this.shadowRoot.querySelector(".pal").classList.remove("open"); if (k === "card" || k === "bg") { this._tabC = k === "bg" ? "pic" : "look"; this._do("whole"); } else if (k.startsWith("g:")) { this._inside = null; this._pickMany(this._members(k.slice(2))); } else if (e.shiftKey) { const had = this._many || (this._sel != null ? [this._sel] : []); this._pickMany(had.includes(+k) ? had.filter((x) => x !== +k) : [...had, +k]); } else { this._inside = this._c.pieces[k].group || null; this._pick(+k); this._els[k]?.scrollIntoView({ block: "nearest", behavior: "smooth" }); } return; }
      if (b.dataset.mode) { if (b.dataset.mode !== this._mode) { this._mode = b.dataset.mode; this._sync(true); } return; }
      this._do(b.dataset.do);
    }
    _do(d) {
      if (d === "in" || d === "out" || d === "fit") { const z = this._zGo?.to || this._z; this._zoomGo(d === "fit" ? 1 : z * (d === "in" ? 1.25 : 0.8)); return; }
      if (d === "try" || d === "untry") { this._try(d === "try"); return; }
      if (d === "menu") { const q = this.shadowRoot.querySelector('.bar [data-do="menu"]').getBoundingClientRect(); this._menu(q.left, q.bottom + 6); return; }
      if (this._many && this._doMany(d)) return;
      if (d === "undo") this._undoIt(); else if (d === "redo") this._redoIt();
      else if (d === "done") this._finish(JSON.parse(JSON.stringify(this._all)));
      else if (d === "keys") this._help(); else if (d === "edit") { this._sheet = true; this._panel(); this._reveal(); }
      else if (d === "up") this._leave(); else if (d === "popup") this._enter(this._sel);
      else if (d === "roompop") { const i = this._sel; this._edit((c) => { const q = c.pieces[i], r = cvRoom(this._h, q);
        q.tap_action = { action: "popup" }; q.popup = { title: r.name || undefined, pieces: [...(r.temp ? [{ type: "reading", entity: r.temp, at: [0, 0, 12, 2] }] : []), ...r.lights.map((e, n) => ({ type: "button", entity: e, at: [(n % 2) * 6, (r.temp ? 2 : 0) + Math.floor(n / 2) * 2, 6, 2] }))] }; }); this._enter(i); }
      else if (d === "bg") { const e = this._firstFor("picture"); this._whole = true; this._tabC = "pic"; this._edit((c) => { c.pieces.unshift({ type: "picture", ...(e ? { entity: e } : {}), card_background: true }); }); }
      else if (d === "bgdel") { this._edit((c) => { c.pieces = c.pieces.filter((p) => !cvBack(p)); }); this._toast("Removed.", true); }
      else if (d === "bgout") this._edit((c) => { // back to a piece of its own, in the first free place
        const i = c.pieces.findIndex(cvBack), q = c.pieces[i], cols = cvCols(c), [w, h] = this._sizeOf("picture"), a = cvAt(q.at, cvFree(c)); delete q.card_background; delete q.phone;
        q.at = [0, 0, Math.min(cols, a ? a[2] : w), a ? a[3] : h]; this._fixFree(q, cvWide(c.pieces.filter((x) => x !== q), cols, cvFree(c)), cols); this._sel = i; });
      else if (d === "apart") this._apart(this._sel);
      else if (d === "tight") { this._edit((c) => this._tighten(c)); }
      else if (d === "close") this._close();
      else if (d === "pal") this.shadowRoot.querySelector(".pal").classList.toggle("open");
      else if (d === "shut") { if (this._small) { this._sheet = this._whole = false; this._panel(); } else this._pick(null); } else if (d === "whole") { this._pick(null); this._whole = this._sheet = true; this._panel(); }
      else if (d === "reset") { this._sel = null; this._whole = this._sheet = false; this._edit((c) => { c.pieces = []; }); this._toast("Everything is removed.", true); }
      else if (d === "auto") this._edit((c) => { for (const p of c.pieces) delete p.phone; });
      else if (d === "copy" && this._sel != null) { const i = this._sel; this._edit((c) => { const p = JSON.parse(JSON.stringify(c.pieces[i])); const a = this._places()[i], free = cvFree(c), ph = free && cvAt(p.phone, true), by = (q) => [q[0] + (q[0] + q[2] + 0.5 > cvCols(c) ? -0.5 : 0.5), q[1] + 0.5, q[2], q[3]]; delete p.phone;
          if (free) { p.at = by(cvWide(c.pieces, cvCols(c), true)[i]); if (ph) p.phone = by(ph); c.pieces.push(p); this._sel = c.pieces.length - 1; return; }
        p.at = [a[0], a[1] + a[3], a[2], a[3]]; c.pieces.splice(i + 1, 0, p); this._sel = i + 1; }); this._toast(cvFree(this._c) ? "Copied. The copy is on top." : "Copied. The copy is just below.", true); }
      else if (d === "remove" && this._sel != null) { const i = this._sel; this._sel = null; this._edit((c) => { c.pieces.splice(i, 1); }); this._pick(null); this._toast("Removed.", true); }
      else if (d === "back" && this._sel != null) { const i = this._sel; this._edit((c) => { c.pieces.unshift(...c.pieces.splice(i, 1)); this._sel = 0; }); }
      else if (d === "lock" && this._sel != null) { const i = this._sel; this._edit((c) => { if (c.pieces[i].locked) delete c.pieces[i].locked; else c.pieces[i].locked = true; }); }
      else if (d === "front" && this._sel != null) { const i = this._sel; this._edit((c) => { c.pieces.push(...c.pieces.splice(i, 1)); this._sel = c.pieces.length - 1; }); }
    }
    _key(e) {
      if (this._trying || this.shadowRoot.querySelector(".menu, .inl")) return;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.composedPath()[0]?.tagName || "") || e.composedPath().some((n) => n.localName?.startsWith?.("ha-selector") || n.localName === "ha-textfield");
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z" && !typing) { e.preventDefault(); e.shiftKey ? this._redoIt() : this._undoIt(); return; }
      if (mod && e.key.toLowerCase() === "y" && !typing) { e.preventDefault(); this._redoIt(); return; }
      if (!typing && e.key === "?") { e.preventDefault(); this._help(); return; }
      if (!typing && !this.shadowRoot.querySelector(".ask") && this._keyMore(e, mod)) return;
      if (typing || this._sel == null || this.shadowRoot.querySelector(".ask")) return;
      if (e.key === "Enter" && [this._stage, this._dlg].includes(e.composedPath()[0])) { e.preventDefault(); this._write(this._sel); return; }
      if (mod && e.key.toLowerCase() === "d") { e.preventDefault(); this._do("copy"); return; }
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); this._do("remove"); return; }
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!step || cvBack(this._c.pieces[this._sel])) return;
      e.preventDefault();
      const i = this._sel, cols = cvCols(this._c);
      let [x, y, w, h] = this._places()[i];
      if (cvFree(this._c)) { const g = this._g, n = e.altKey ? 0.02 : 0.1, ex = g ? g.pl / g.sx : 0, ey = g ? g.pt / g.sy : 0; // a few pixels at a time, with Alt just one
        if (e.shiftKey) { w = Math.min(Math.max(0.3, w + step[0] * n), cols + ex - x); h = Math.max(0.3, h + step[1] * n); } else { x = Math.min(Math.max(-ex, x + step[0] * n), cols + ex - w); y = Math.max(-ey, y + step[1] * n); }
        x = Math.round(x * 100) / 100; y = Math.round(y * 100) / 100; w = Math.round(w * 100) / 100; h = Math.round(h * 100) / 100; }
      else if (e.shiftKey) { w = Math.min(Math.max(1, w + step[0]), cols - x); h = Math.max(1, h + step[1]); } else { x = Math.min(Math.max(0, x + step[0]), cols - w); y = Math.max(0, y + step[1]); }
      const p = this._c.pieces[i], run = this._run; // a run of key presses takes along what lay on the picture at its start, not what it passes over
      const ride = run?.p === p && this._group === "key" && Date.now() - run.t < 1500 ? run.ride : this._riders(this._c, i).map((k) => this._c.pieces[k]); this._run = { p, ride, t: Date.now() };
      this._edit((c) => { this._place(c, i, [x, y, w, h], ride.map((q) => c.pieces.indexOf(q)).filter((k) => k >= 0)); if (!cvFree(c)) this._sel = this._layer(c, i); }, { panel: false, group: "key" });
    }
    _toast(msg, undo) {
      const app = this.shadowRoot.querySelector(".app"); app.querySelector(".toast")?.remove(); clearTimeout(this._tt);
      const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button data-do="undo">Undo</button>` : ""}`;
      app.append(t); this._tt = setTimeout(() => t.remove(), 4000);
    }
    _ask(msg, yes, then, stay = "Keep editing") {
      const a = document.createElement("div"); a.className = "ask"; a.innerHTML = `<div role="alertdialog" aria-label="${esc(msg)}"><p>${esc(msg)}</p><div class="acts"><button class="b">${esc(stay)}</button><button class="b red">${esc(yes)}</button></div></div>`;
      const [no, ok] = a.querySelectorAll("button"); no.onclick = () => a.remove(); ok.onclick = () => { a.remove(); then(); };
      this.shadowRoot.querySelector(".app").append(a); no.focus();
    }
    _help() {
      if (this.shadowRoot.querySelector(".ask")) return; const a = document.createElement("div"); a.className = "ask";
      a.innerHTML = `<div role="dialog" aria-label="Help"><h2>How it works</h2><p>Drag pieces where you want them and pull a round corner to resize. Drop a piece on a picture and it stays on it. ${cvFree(this._c) ? "The handle under a piece turns it." : "Choose Free to put pieces anywhere, also on top of each other."}</p><dl>${[["Arrows", "Move the picked piece"], ["Shift + arrows", "Make it bigger or smaller"], ["Delete", "Remove it"], ["Double-click", "Write its words right on the card. Enter does too"], ["Right-click", "Everything you can do with it"], ["/", "Find a piece or a device"], ["Ctrl + D", "Make a copy"], ["Ctrl + Alt + C, V", "Copy a look, and give it to another piece"], ["Alt while dragging", "Drag a copy"], ["Ctrl + C, X, V", "Copy, cut and paste, also into another card"], ["Ctrl + Z", "Undo"], ["Shift + tap", "Pick several. Or drag a box around them"], ["Ctrl + A", "Pick everything"], ["Ctrl + G", "Make a group. With Shift: take it apart"], ...(cvFree(this._c) ? [["Ctrl while dragging", "Don't line up, and stay out of layouts"], ["Shift on a corner", "Keep the shape"], ["] and [", "To the front, to the back"]] : []), ["Ctrl + scroll", "Zoom. Ctrl + 0 for actual size"], ["Space + drag", "Move around"], ["Esc", "Let go of it, then close"]]
        .map(([k, v]) => `<dt><kbd>${/Mac/.test(navigator.platform) ? k.replace("Ctrl", "⌘") : k}</kbd></dt><dd>${/Mac/.test(navigator.platform) ? v.replace("Ctrl", "⌘") : v}</dd>`).join("")}</dl><div class="acts"><button class="b p">Got it</button></div></div>`;
      const ok = a.querySelector("button"); ok.onclick = () => a.remove(); a.onclick = (e) => { if (e.target === a) a.remove(); }; this.shadowRoot.querySelector(".app").append(a); ok.focus();
    }
    _close() { if (!this._dirty()) this._finish(null); else this._ask("Close without keeping your changes?", "Close anyway", () => this._finish(null)); }
    _finish(cfg) {
      if (cfg) { const sweep = (c) => { this._tidy(c); for (const p of c.pieces || []) if (isObj(p.popup) && p.popup.pieces) sweep(p.popup); }; sweep(cfg); }
      // empty settings go, and so does the pop-up of a piece that no longer opens one
      const clean = (c) => ({ ...c, pieces: (c.pieces || []).map((p) => { const q = { ...p }; for (const k of Object.keys(q)) if (q[k] === undefined || q[k] === "") delete q[k];
        if (q.popup) { if (q.tap_action?.action === "popup") q.popup = clean(q.popup); else delete q.popup; } return q; }) });
      if (cfg) cfg = clean(cfg);
      this._ro?.disconnect(); this._dlg.close(); this.remove(); this._done?.(cfg);
    }
    // ----- the settings, in plain words
    _panel() {
      clearTimeout(this._panT);
      // drawn again after each change: the control in use keeps the focus, and a new piece starts at the top
      const box = this.shadowRoot.querySelector(".props"), act = this.shadowRoot.activeElement, CTL = "button, input, select, textarea, summary", lab = (f) => f?.querySelector(".lab")?.textContent;
      const f0 = act && box.contains(act) ? act.closest(".f, .tabs, .grp") : null, kept = f0 && { tabs: f0.classList.contains("tabs"), grp: f0.classList.contains("grp"), lab: lab(f0), n: [...f0.querySelectorAll(CTL)].indexOf(act) };
      box.replaceChildren(); this._live = []; queueMicrotask(() => { if (!kept) return; const f1 = kept.tabs ? box.querySelector(".tabs") : kept.grp ? box.querySelector(".grp") : [...box.querySelectorAll(".pane:not([hidden]) .f")].find((x) => lab(x) === kept.lab); f1?.querySelectorAll(CTL)[kept.n]?.focus({ preventScroll: true }); });
      // the background picture is part of the whole card: its settings are there
      if (cvBack(this._c.pieces[this._sel])) { this._sel = null; this._whole = true; }
      const p = this._c.pieces[this._sel], i = this._sel, many = this._many;
      if (this._card._try && this._card._try.split(":")[0] !== String(i)) { this._card._try = null; this._card._redraw(); }
      if (p || many) this._whole = false; // on a phone the settings are a sheet: open for a picked piece, or for the whole card when asked
      this._open1(); this._rows(); this._aboutWas = this._about(); const key = `${this._path}|${this._sel}|${many || ""}`; if (this._for !== key) { this._for = key; box.scrollTop = 0; }
      // a heading that stays in view, with the settings in tabs under it
      const tabs = (icon, name, sub, list, key) => {
        const now = list.some(([k]) => k === this[key]) ? this[key] : list[0][0], hd = document.createElement("div"), out = {}; hd.className = "hd";
        hd.innerHTML = `<div class="who"><ha-icon icon="${esc(icon)}"></ha-icon><span><b>${esc(name)}</b><small>${esc(sub)}</small></span><button class="b ic${p || many ? "" : " shut"}" data-do="shut" aria-label="Close" title="Close"><ha-icon icon="mdi:close"></ha-icon></button></div><div class="tabs" role="tablist">${list.map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${k === now}" tabindex="${k === now ? 0 : -1}">${esc(n)}</button>`).join("")}</div>`;
        const go = (k) => { this[key] = k; box.scrollTop = 0; for (const b of hd.querySelectorAll("[data-tab]")) { b.setAttribute("aria-selected", String(b.dataset.tab === k)); b.tabIndex = b.dataset.tab === k ? 0 : -1; } for (const [q, el] of Object.entries(out)) el.hidden = q !== k; this._rows(); };
        for (const b of hd.querySelectorAll("[data-tab]")) { b.onclick = () => go(b.dataset.tab);
          b.onkeydown = (e) => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!s) return; e.preventDefault(); e.stopPropagation(); const l = list.map(([k]) => k), k = l[(l.indexOf(b.dataset.tab) + s + l.length) % l.length]; go(k); hd.querySelector(`[data-tab="${k}"]`).focus(); }; }
        box.append(hd); for (const [k, n] of list) { const d = out[k] = document.createElement("div"); d.className = "pane"; d.dataset.pane = k; d.setAttribute("role", "tabpanel"); d.setAttribute("aria-label", n); d.hidden = k !== now; box.append(d); }
        return (k) => (...els) => out[k].append(...els.filter(Boolean)); };
      const set = (patch, opt) => this._edit((c) => { Object.assign(c.pieces[i], patch); for (const [k, v] of Object.entries(patch)) if (v === undefined) delete c.pieces[i][k]; }, opt);
      // the rarely used ones fold away
      const group = (title, icon, open, to) => { const d = document.createElement("details"); d.className = "grp"; d.open = this._open?.[title] ?? open;
        d.innerHTML = `<summary><ha-icon icon="${icon}"></ha-icon>${esc(title)}<ha-icon icon="mdi:chevron-down"></ha-icon></summary>`; d.ontoggle = () => { (this._open ||= {})[title] = d.open; }; to(d);
        return (...els) => d.append(...els.filter(Boolean)); };
      if (many) { this._panelMany(tabs, group); return; }
      if (!p) {
        const up = this._parent(), whole = (k, opt) => (v) => this._edit((c) => { if (v) c[k] = v; else delete c[k]; }, opt);
        const pane = tabs(up ? "mdi:card-text-outline" : "mdi:card-outline", up ? "The whole pop-up" : "The whole card", "Tap a piece to change just that one", [["look", "Look"], ["pic", "Picture"], ["size", "Layout"]], "_tabC"), add = pane("look"), pg = pane("pic"), size = pane("size");
        if (up) { const t = this._text(this._c.title, whole("title", { panel: false, group: "title" })); t.placeholder = cvPopTitle({ ...up, popup: null }, this._h);
          add(this._field("Title", t), this._field("Icon by the title", this._icon(this._c.icon, whole("icon"))), this._field("Width on big screens", this._seg([["", "Normal"], ["wide", "Wide"]], this._c.width || "", whole("width")))); }
        const wc = this._c, bare = wc.background === "none"; if (!up) add(this._field("Style", this._styles()));
        add(this._field("Background", this._swatches(bare && !up ? "" : wc.background, (v) => this._edit((c) => { if (v) c.background = v; else delete c.background; }), !!up)));
        if (!bare) { const g = gradOf(wc.gradient), old = isObj(wc.gradient) ? wc.gradient : {}, put = (patch) => this._edit((c) => { c.gradient = { ...old, colors: g ? g.list : [], ...patch }; });
          add(this._field("Gradient", this._seg([["", "None"], ["2", "Two colours"], ["3", "Three colours"]], g ? String(g.list.length) : "", (v) => (v ? put({ colors: v === "3" ? [g?.list[0] || "accent", "card", g?.list.at(-1) || "blue"] : [g?.list[0] || "accent", g?.list.at(-1) || "card"] }) : this._edit((c) => { delete c.gradient; })))));
          if (g) { g.list.forEach((v, n) => add(this._field(n === 0 ? "First colour" : n === g.list.length - 1 ? "Last colour" : "Middle colour", this._swatches(v === "card" ? "" : v, (x) => put({ colors: g.list.map((y, k) => (k === n ? x || "card" : y)) })))));
            add(this._field("Its direction", this._select([["down", "Downwards"], ["up", "Upwards"], ["right", "To the right"], ["left", "To the left"], ["diagonal", "Diagonal, down"], ["diagonal_up", "Diagonal, up"]], String(old.direction ?? "down"), (v) => put({ direction: v === "down" ? undefined : v }))));
            const sr = this._range(old.strength ?? null, 5, 100, 5, "%", "Soft (25%)", (v) => this._edit((c) => { c.gradient = { ...old, colors: g.list, strength: v }; }, { panel: false, group: "grk" }), () => put({ strength: undefined })); add(this._field("How strong the theme's colours are", sr)); } }
        // the picture behind everything: a picture piece with card_background, set here as it has no place of its own
        { const bi = wc.pieces.findIndex(cvBack), b = wc.pieces[bi];
          if (!b) pg(Object.assign(document.createElement("div"), { className: "f", innerHTML: `<button class="b" data-do="bg"><ha-icon icon="mdi:image-plus-outline"></ha-icon>Put a picture behind everything</button><small>A camera, or your own picture. Pieces go on top of it.</small>` }));
          else { const setB = (patch, opt) => this._edit((c) => { Object.assign(c.pieces[bi], patch); for (const [k, v] of Object.entries(patch)) if (v === undefined) delete c.pieces[bi][k]; }, opt);
            pg(this._field("Camera, person or player", this._entity(b.entity, CV_FOR.picture, (v) => setB({ entity: v || undefined }))), this._picOwn(b, bi, setB), ...this._picLooks(b, bi, setB), this._showField(b, setB),
              Object.assign(document.createElement("div"), { className: "acts f", innerHTML: `<button class="b" data-do="bgout"><ha-icon icon="mdi:image-move"></ha-icon>Make it a piece again</button><button class="b red" data-do="bgdel"><ha-icon icon="mdi:delete-outline"></ha-icon>Remove the background picture</button>` })); } }
        // how the card sits on the page (a pop-up has a window of its own, so it has none of this)
        if (!up) {
          const kind = bare ? "none" : wc.glass ? "glass" : wc.see_through != null ? "clear" : "", def = kind === "glass" ? 40 : 50;
          add(this._field("Blend with the page behind", this._seg([["", "Solid"], ["clear", "See-through"], ["glass", "Frosted glass"], ["none", "No card at all"]], kind, (v) => this._edit((c) => {
            delete c.glass; if (c.background === "none") delete c.background;
            if (v === "clear" || v === "glass") c.see_through ??= v === "glass" ? 40 : 50; else delete c.see_through;
            if (v === "glass") c.glass = "light"; if (v === "none") c.background = "none"; }))));
          if (kind === "clear" || kind === "glass") { const rg = this._range(wc.see_through ?? def, 0, 95, 5, "%", "", (v) => this._edit((c) => { c.see_through = v; }, { panel: false, group: "clear" }), () => this._edit((c) => { c.see_through = def; }));
            rg.lastChild.hidden = (wc.see_through ?? def) === def; add(this._field("How much shows through", rg)); }
          if (kind === "glass") add(this._field("Frost", this._seg([["light", "Light"], ["strong", "Strong"]], wc.glass === "strong" ? "strong" : "light", (v) => this._edit((c) => { c.glass = v; }))));
          if (kind !== "none") add(this._field("Outline and shadow", this._seg([["", "Theme's"], ["off", "None"]], wc.outline === false ? "off" : "", (v) => this._edit((c) => { if (v) c.outline = false; else delete c.outline; }))));
        }
        add(this._field("Colour of buttons and sliders", this._swatches(this._c.accent, (v) => this._edit((c) => { if (v) c.accent = v; else delete c.accent; }))));
        { const free = cvFree(wc); size(this._field("Placement", this._seg([["", "On a grid"], ["free", "Free"]], free ? "free" : "", (v) => this._wantFree(v === "free")),
          Object.assign(document.createElement("small"), { textContent: free ? "Pieces go anywhere, also on top of each other. The card keeps its proportions at any width." : "Pieces sit in cells and make room for each other." }))); }
        size(this._field("Fluid", this._switch(!!wc.fluid, (v) => whole("fluid")(v)), Object.assign(document.createElement("small"), { textContent: "Pieces change their layout with their size: a button puts its icon above its name in a tall space, a slider stands up, a week of weather becomes a list. A piece can differ, in its Look." })));
        size(this._field("Row height", this._seg([["compact", "Small"], ["", "Normal"], ["roomy", "Tall"]], this._c.rows || "", (v) => this._edit((c) => { if (v) c.rows = v; else delete c.rows; delete c.row_height; }))));
        { const r = this._range(wc.min_rows ?? null, 1, 20, 1, " rows", "As needed", (v) => this._edit((c) => { c.min_rows = v; }, { panel: false, group: "tall" }), () => this._edit((c) => { delete c.min_rows; }));
          if (wc.min_rows == null) r.firstChild.value = cvRows(wc, this._places()); size(this._field("At least this tall", r, this._gaps(wc).length ? this._tight() : null)); }
        if (wc.pieces.length) size(this._field("Start over", Object.assign(document.createElement("div"), { innerHTML: `<button class="b red" data-do="reset"><ha-icon icon="mdi:delete-sweep-outline"></ha-icon>Remove everything</button>` })));
        return;
      }
      const t = p.type, k = CV_KIND[t] || { n: "Piece", i: "mdi:shape" };
      const dev = this._h?.states[p.entity]?.attributes.friendly_name || "", taps = !["slider", "part", "field", "choice", "switcher"].includes(t);
      const pane = tabs(k.i, k.n, this._called(p) === k.n ? dev : this._called(p), [["what", "Content"], ["look", "Look"], ...(taps ? [["tap", "Tap"]] : []), ["show", "Visibility"]], "_tab");
      const F = (l, ...e) => this._field(l, ...e), S = (o, now, on) => this._seg(o, now, on), R = (key, ...a) => this._range(p[key], ...a, (v) => set({ [key]: v }, { panel: false, group: key + i }), () => set({ [key]: undefined }));
      const yesNo = (key, def = false) => this._switch(p[key] ?? def, (v) => set({ [key]: v ? (def ? undefined : true) : def ? false : undefined }));
      const what = pane("what"), own = (el) => { if (dev) el.placeholder = dev; return el; }; // an empty name is the device's own
      if (t === "name") what(F("Text", own(this._text(p.text, (v) => set({ text: v }, { panel: false, group: "text" + i })))));
      if (t === "text") what(...this._words(p, i, set));
      const lines = t === "graph" && Array.isArray(p.entities) && p.entities.length > 0;
      if ((CV_FOR[t] !== undefined || t === "picture") && !lines) what(F(t === "name" ? "Name of" : t === "effect" ? "Follow your weather, or a rain sensor (optional)" : t === "shape" || t === "loader" ? "Follow a device (optional)" : t === "picture" ? "Camera, person or player" : "Device", this._entity(p.entity, CV_FOR[t], (v) => {
        const patch = { entity: v || undefined }; if (t === "part" && v && !this._partsOf(v).some(([x]) => x === p.part)) patch.part = this._firstPart(v);
        if (p.attribute && ["reading", "callout", "progress"].includes(t) && this._h?.states[v]?.attributes[p.attribute] == null) patch.attribute = undefined; set(patch); if (t === "part") this._fit(i); })));
      if (["reading", "callout", "graph"].includes(t) && !lines && p.value == null) { const w = this._which(p, set, { nums: t === "graph", attrs: t !== "graph" }); if (w) what(F("What it shows", w)); }
      if (t === "part") { const cur = p.part || "head", has = this._partsOf(p.entity); what(F("Which part", this._select(CV_PARTS.filter(([k]) => k === cur || has.some(([x]) => x === k)), cur, (v) => { set({ part: v }); this._fit(i); }))); }
      if (["reading", "button", "slider", "graph", "field", "choice", "weather", "switch", "callout", "progress", "media"].includes(t)) what(F("Name", own(this._text(p.name, (v) => set({ name: v || undefined }, { panel: false, group: "name" + i })))));
      if (t === "picture") {
        what(this._picOwn(p, i, set));
        what(F("Use it as the card's background", this._switch(false, () => { this._tabC = "pic"; this._edit((c) => this._behind(c, i)); this._toast("The picture fills the card now. Drag pieces anywhere on it.", true); })));
      }
      if (t === "reading") {
        what(F("Name", S([["", "Under it"], ["top", "Above it"], ["no", "Hide"]], p.label === false ? "no" : p.label_on_top ? "top" : "", (v) => set({ label: v === "no" ? false : undefined, label_on_top: v === "top" ? true : undefined }))));
        what(F("Unit (°C, %, kW)", yesNo("unit", true)));
        what(F("Icon in front", yesNo("with_icon")));
        what(F("Decimals", S([["", "Auto"], ["0", "0"], ["1", "1"], ["2", "2"]], p.precision == null ? "" : String(p.precision), (v) => set({ precision: v === "" ? undefined : +v }))));
        what(F("Show it as", S([["", "The value"], ["time", "A time (Tomorrow 1:00 PM)"]], p.format === "time" ? "time" : "", (v) => set({ format: v || undefined }))));
        what(F("Value from a template (instead of the device)", Object.assign(this._text(p.value == null ? "" : String(p.value), (v) => set({ value: v || undefined }, { panel: false, group: "val" + i }), true), { placeholder: "{{ states('sensor.x') }}" })));
      }
      if (t === "graph" || t === "bars") what(...this._seriesFields(p, i, set));
      if (t === "graph" && p.style === "bars") {
        what(F("Each bar is", S([["hour", "An hour"], ["", "A day"], ["week", "A week"], ["month", "A month"]], ["hour", "week", "month"].includes(p.period) ? p.period : "", (v) => set({ period: v || undefined, count: undefined }))));
        const per = ["hour", "week", "month"].includes(p.period) ? p.period : "day";
        what(F("Bars", this._range(p.count ?? null, 2, 60, 1, "", String({ hour: 24, day: 7, week: 8, month: 12 }[per]), (v) => set({ count: v }, { panel: false, group: "gbn" + i }), () => set({ count: undefined }))));
        what(F("A bar shows", S([["", "Auto"], ["sum", "The total"], ["mean", "The average"], ["max", "The highest"]], p.stat || "", (v) => set({ stat: v || undefined })),
          Object.assign(document.createElement("small"), { textContent: "Auto: for a meter that counts up, such as energy, how much it went up in each; for anything else the average." })));
        what(F("Times under the bars", yesNo("labels", true)), F("Names and values on top", yesNo("label", true)));
      }
      if (t === "graph" && p.style !== "bars") { what(F("Time it covers", S([["6", "6 h"], ["12", "12 h"], ["", "Day"], ["48", "2 days"], ["168", "Week"]], p.hours ? String(p.hours) : "", (v) => set({ hours: v ? +v : undefined }))));
        what(F("Name and value on top", yesNo("label", true))); }
      if (t === "button") { what(F("State under the name", yesNo("state", true))); what(F("Icon", yesNo("show_icon", true))); what(F("Tap twice to be sure", this._switch(p.confirm === "twice", (v) => set({ confirm: v ? "twice" : undefined })))); }
      if (t === "switch") what(F("Its name in front", yesNo("label", true)), F("State under the name", yesNo("state")), F("Icon in front", yesNo("with_icon")));
      if (t === "callout") {
        if (!p.entity) what(F("Text", this._text(p.text, (v) => set({ text: v || undefined }, { panel: false, group: "ctext" + i }))));
        else what(F("Name under the value", yesNo("label", true)), F("Unit (°C, %, kW)", yesNo("unit", true)));
        const at = Array.isArray(p.point) ? p.point : [95, 95], put = (n) => (v) => set({ point: [0, 1].map((k) => (k === n ? v : num(at[k], 95))) }, { panel: false, group: "pt" + n + i });
        what(F("Where the label sits", this._focus(p.place || "top left", (v) => set({ place: v === "top left" ? undefined : v }))),
          F("The point, from the left", this._range(num(at[0], 95), 0, 100, 1, "%", "", put(0), () => set({ point: undefined }))), F("The point, from the top", this._range(num(at[1], 95), 0, 100, 1, "%", "", put(1), () => set({ point: undefined }))),
          Object.assign(document.createElement("small"), { className: "f", textContent: "The line runs from the label to the point, inside this piece. Drag a corner of the piece to make the line longer." }));
      }
      if (t === "player") what(F("What plays, under it", yesNo("label", true)), F("Time played and the whole length", yesNo("times", true)), F("Previous, play and next", yesNo("controls")));
      if (t === "switcher") what(...this._switchFields(p, i, set));
      if (t === "icon" || t === "button" || (t === "switch" && p.with_icon) || (t === "slider" && p.look === "solid" && p.show_icon !== false) || (t === "reading" && p.with_icon)) what(F("Which icon", this._icon(p.icon, (v) => set({ icon: v || undefined }))));
      if (t === "slider") { what(F("Direction", S([["", "Across"], ["up", "Up and down"]], p.direction || "", (v) => set({ direction: v || undefined }))));
        what(F("Name and value on it", yesNo("values", true))); }
      if (t === "ring" || t === "stages") what(...this._countFields(p, i, set));
      if (t === "ring") {
        what(F("Name", this._text(p.name, (v) => set({ name: v || undefined }, { panel: false, group: "name" + i }))));
        if (p.since != null) { what(F("Count", S([["", "Up from the start"], ["down", "Down to the goal"]], p.count || "", (v) => set({ count: v || undefined }))));
          what(F("Seconds", yesNo("seconds", true))); }
        what(F("Line under it", Object.assign(this._text(p.text, (v) => set({ text: v || undefined }, { panel: false, group: "rtext" + i })), { placeholder: p.since != null ? "How long to go" : "The goal" })));
        const marks = Object.assign(this._text((Array.isArray(p.marks) ? p.marks : []).map((m) => (isObj(m) ? m.at : m)).join(", "), (v) => {
          const old = Object.fromEntries((Array.isArray(p.marks) ? p.marks : []).filter(isObj).map((m) => [String(m.at), m]));
          const list = String(v).split(/[,;\s]+/).map(Number).filter((x) => Number.isFinite(x) && x > 0).map((x) => old[String(x)] || x);
          set({ marks: list.length ? list : undefined }, { panel: false, group: "marks" + i }); }), { placeholder: "12, 16" });
        what(F("Marks on the ring, at", marks));
        what(F("Name once it reaches the goal", Object.assign(this._text(p.name_done, (v) => set({ name_done: v || undefined }, { panel: false, group: "nd" + i })), { placeholder: p.name || "" })));
      }
      if (t === "stages") { what(F("Show", S([["", "All stages"], ["now", "Only now and next"]], p.view || "", (v) => set({ view: v || undefined })))); what(...this._stageFields(p, i, set)); }
      if (t === "days") {
        const nums = cvDayNum(p, this._h?.states[p.entity]);
        what(F("Device", this._entity(p.entity, ["input_boolean", "binary_sensor", "switch", "light", "fan", "climate", "media_player", "timer", "sensor", "input_number", "number", "counter"], (v) => set({ entity: v || undefined, per_day: undefined }))));
        what(F("Days", S([["", "7"], ["14", "14"], ["30", "30"]], p.days ? String(p.days) : "", (v) => set({ days: v ? +v : undefined }))));
        if (nums) what(F("A day's bar is", S([["", "Its last value"], ["max", "Its highest"], ["min", "Its lowest"]], ["max", "min"].includes(p.per_day) ? p.per_day : "", (v) => set({ per_day: v || undefined }))));
        else what(F("A day's bar is", S([["", "Its longest stretch on"], ["total", "All the time on"]], p.per_day || "", (v) => set({ per_day: v || undefined }))));
        if (nums) what(F("A day reaches the goal when it is", S([["", "At or over it"], ["under", "At or under it"]], p.under_goal ? "under" : "", (v) => set({ under_goal: v ? true : undefined }))));
        what(F(nums ? "Goal (a number or a helper)" : "Goal in hours (a number or a helper)", Object.assign(this._text(p.goal == null ? "" : String(p.goal), (v) => { const n = Number(v); set({ goal: v === "" ? undefined : Number.isFinite(n) && v.trim() !== "" ? n : v }, { panel: false, group: "dgoal" + i }); }), { placeholder: "16" })));
        what(F(nums ? "Streak, average and highest" : "Streak, average and longest", yesNo("stats", true)));
        what(F("Bars in the colour of the stage reached", this._switch(p.stage_colors === true, (v) => set({ stage_colors: v ? true : undefined }))));
      }
      if (t === "timeline") {
        const fromT = p.template != null;
        what(F("Where the stretches come from", S([["", "A device's history"], ["t", "A template"]], fromT ? "t" : "", (v) => set(v ? { template: "[]", entity: undefined, since: undefined } : { template: undefined }))));
        if (fromT) what(F("Template (a JSON list of start and end)", Object.assign(this._text(String(p.template), (v) => set({ template: v }, { panel: false, group: "tlt" + i })), { placeholder: "[{\"start\": 1766300000, \"end\": 1766360000}]" })));
        else {
          what(F("Device", this._entity(p.entity, ["input_boolean", "binary_sensor", "switch", "light", "fan", "climate", "media_player", "timer"], (v) => set({ entity: v || undefined }))));
          what(F("The one running began at (a date and time helper)", this._entity(p.since, ["input_datetime", "sensor"], (v) => set({ since: v || undefined }))));
        }
        what(F("Days", S([["", "7"], ["14", "14"]], p.days ? String(p.days) : "", (v) => set({ days: v ? +v : undefined }))));
        what(F("Goal in hours (a number or a helper)", Object.assign(this._text(p.goal == null ? "" : String(p.goal), (v) => { const n = Number(v); set({ goal: v === "" ? undefined : Number.isFinite(n) && v.trim() !== "" ? n : v }, { panel: false, group: "tgoal" + i }); }), { placeholder: "16" })));
        what(F("Bars in the colour of the stage reached", this._switch(p.stage_colors === true, (v) => set({ stage_colors: v ? true : undefined }))));
        what(F("Average and longest", yesNo("stats", true)));
      }
      if (t === "field") {
        what(F("Name above the box", yesNo("label", true)));
        what(F("Hint in the empty box", this._text(p.placeholder, (v) => set({ placeholder: v || undefined }, { panel: false, group: "ph" + i }))));
        what(F("Empty the box once it is set", yesNo("clear")));
        what(F("A button to set it", yesNo("send")));
      }
      if (t === "list") {
        const from = p.template != null ? "tpl" : p.entity && p.items == null ? "ent" : "";
        what(F("Rows from", S([["", "Rows I write"], ["tpl", "A template"], ["ent", "A device's attribute"]], from, (v) => set(v === "tpl" ? { template: p.template ?? "", items: undefined } : v === "ent" ? { template: undefined, items: undefined } : { template: undefined, items: p.items ?? ["First row | 1"] }))));
        if (from === "") { const rows = this._text((Array.isArray(p.items) ? p.items : []).map((x) => (typeof x === "string" ? x : isObj(x) ? `${x.text ?? ""}${x.value != null ? ` | ${x.value}` : ""}` : "")).join("\n"),
          (v) => set({ items: String(v).split("\n").filter((x) => x.trim()) }, { panel: false, group: "rows" + i }), true); rows.placeholder = "Milk | 2";
          what(F("Rows, one a line (words | value)", rows)); }
        if (from === "tpl") what(F("Template: a row a line, words | value", Object.assign(this._text(p.template, (v) => set({ template: v }, { panel: false, group: "tpl" + i }), true), { placeholder: "{% for s in states.sensor %}{{ s.name }} | {{ s.state }}\n{% endfor %}" })));
        if (from === "ent") { what(F("Device", this._entity(p.entity, null, (v) => set({ entity: v || undefined }))));
          const attrs = Object.keys(this._h?.states[p.entity]?.attributes || {}).map((k) => [k, k]);
          what(F("Attribute with the list", attrs.length ? this._select([["", "Pick one"], ...attrs], p.attribute || "", (v) => set({ attribute: v || undefined })) : this._text(p.attribute, (v) => set({ attribute: v || undefined }, { panel: false, group: "attr" + i })))); }
        what(F("Newest first (the last row on top)", yesNo("reverse")));
        what(F("Most rows", this._range(p.max ?? null, 1, 50, 1, "", "All", (v) => set({ max: v }, { panel: false, group: "max" + i }), () => set({ max: undefined }))));
        what(F("Icon on each row", this._icon(p.icon, (v) => set({ icon: v || undefined }))));
        what(F("When there are none", Object.assign(this._text(p.empty, (v) => set({ empty: v || undefined }, { panel: false, group: "empty" + i })), { placeholder: "Nothing here yet" })));
      }
      if (t === "choice") what(...this._choiceFields(p, i, set));
      if (t === "reading" || t === "button") what(...this._stateWords(p, i, set));
      if (t === "room") {
        const areas = Object.values(this._h?.areas || {}).sort((a, b) => String(a.name).localeCompare(String(b.name))), r = cvRoom(this._h, p);
        what(F("Room in Home Assistant", this._select([["", "None, I pick its devices"], ...areas.map((a) => [a.area_id, a.name]), ...(p.area && !areas.some((a) => a.area_id === p.area) ? [[p.area, p.area]] : [])], p.area || "", (v) => set({ area: v || undefined })),
          Object.assign(document.createElement("small"), { textContent: p.area ? `It finds its own lights (${r.lights.length}), motion sensors (${r.motion.length}) and temperature.` : "Pick one and the room finds its lights, motion and temperature by itself." })));
        what(F("Name", Object.assign(this._text(p.name, (v) => set({ name: v || undefined }, { panel: false, group: "name" + i })), { placeholder: r.name || "Living room" })));
        what(F("Icon before the name", this._icon(p.icon, (v) => set({ icon: v || undefined }))));
        what(F("Colour it by", S([["lights", "Its lights"], ["temperature", "Temperature"], ["state", "A device"], ["none", "Nothing"]], p.color_by || (r.lights.length ? "lights" : p.entity ? "state" : "none"), (v) => set({ color_by: v }))));
        what(F("Drawn as", S([["", "A place on a map"], ["row", "A row in a list"]], p.layout === "row" ? "row" : "", (v) => set({ layout: v || undefined }))));
        if (p.color_by === "state" || (!p.color_by && p.entity)) what(F("Device that colours it (on, off or down)", this._entity(p.entity, null, (v) => set({ entity: v || undefined }))));
        if (!p.area || p.lights != null) what(F("Lights", this._multi(cvList(p.lights), ["light", "switch"], (v) => set({ lights: v.length ? v : undefined }))));
        if (!p.area || p.motion != null) what(F("Motion sensors", this._multi(cvList(p.motion), ["binary_sensor"], (v) => set({ motion: v.length ? v : undefined }))));
        if (!p.area || p.temperature != null) what(F("Temperature", this._entity(p.temperature, ["sensor", "climate"], (v) => set({ temperature: v || undefined }))));
        const show = Array.isArray(p.show) ? p.show : ["name", "temperature", "lights", "motion"], tog = (k) => this._switch(show.includes(k), (v) => { const n = ["name", "temperature", "lights", "motion"].filter((x) => (x === k ? v : show.includes(x))); set({ show: n.length === 4 ? undefined : n }); });
        what(F("Its name", tog("name")), F("Temperature", tog("temperature")), F("How many lights are on", tog("lights")), F("Motion", tog("motion")));
      }
      if (t === "spot") {
        what(F("Name", own(this._text(p.name, (v) => set({ name: v || undefined }, { panel: false, group: "name" + i })))));
        what(F("Name under it", yesNo("label")));
        what(F("Show", S([["", "Its icon"], ["value", "Its value"], ["dot", "Only a dot"]], p.show === "icon" ? "" : p.show || "", (v) => set({ show: v || undefined }))));
        if (p.show !== "value" && p.show !== "dot") what(F("Which icon", this._icon(p.icon, (v) => set({ icon: v || undefined }))));
        what(F("Pulse while on", this._switch(p.pulse ?? ["motion", "occupancy", "presence", "moving"].includes(this._h?.states[p.entity]?.attributes.device_class), (v) => set({ pulse: v }))));
      }
      if (t === "line") {
        what(F("Direction", S([["", "Across"], ["down", "Down"], ["diagonal", "Corner to corner ↘"], ["diagonal_up", "Corner to corner ↗"]], p.direction || "", (v) => set({ direction: v || undefined }))));
        what(F("Moves while on (a flow)", S([["", "No"], ["1", "Forward"], ["reverse", "Backward"]], p.flow === "reverse" ? "reverse" : p.flow ? "1" : "", (v) => set({ flow: v === "1" ? true : v || undefined }))));
        what(Object.assign(document.createElement("small"), { className: "f", textContent: "With a device, the line is coloured while it is on, dashed while it is off, and red while it is down." }));
      }
      if (t === "bars") {
        what(F("Order", S([["", "As listed"], ["desc", "Largest first"], ["asc", "Smallest first"]], p.sort || "", (v) => set({ sort: v || undefined }))));
        what(F("Full bar at (a number or a helper)", Object.assign(this._text(p.max == null ? "" : String(p.max), (v) => { const n = Number(v); set({ max: v.trim() === "" ? undefined : Number.isFinite(n) ? n : v }, { panel: false, group: "bmax" + i }); }), { placeholder: "The largest, or 100 for %" })));
        what(F("Most rows", this._range(p.count ?? null, 1, 20, 1, "", "All", (v) => set({ count: v }, { panel: false, group: "bcnt" + i }), () => set({ count: undefined }))));
        what(F("Names", yesNo("label", true)));
      }
      if (t === "weather") {
        what(F("Show", S([["", "Now"], ["hours", "Hours"], ["days", "Days"]], p.show || "", (v) => set({ show: v || undefined, count: undefined }))));
        if (p.show === "hours" || p.show === "days") { what(F(p.show === "hours" ? "Hours" : "Days", this._range(p.count ?? null, 2, p.show === "hours" ? 24 : 10, 1, "", p.show === "hours" ? "6" : "5", (v) => set({ count: v }, { panel: false, group: "wxn" + i }), () => set({ count: undefined }))));
          what(F("Lie", S([["", "Beside each other"], ["rows", "Under each other"]], p.layout === "rows" ? "rows" : "", (v) => set({ layout: v || undefined }))));
          if (p.layout !== "rows") what(F("Chance of rain, from 30%", yesNo("rain", true))); }
        else what(F("Today's high and low", yesNo("high_low", true)));
        what(F("Name above it", this._switch(p.label === true, (v) => set({ label: v ? true : undefined }))));
      }
      if (t === "clock") { what(F("Show", S([["", "Time and date"], ["time", "Time"], ["date", "Date"]], p.show || "", (v) => set({ show: v || undefined }))));
        what(F("Clock", S([["", "As your system"], ["24", "24 hours"], ["12", "12 hours (AM/PM)"]], p.hours24 == null ? "" : p.hours24 ? "24" : "12", (v) => set({ hours24: v ? v === "24" : undefined })))); }
      if (t === "part" && p.part === "target" && this._apartOf(p)) what(Object.assign(document.createElement("div"), { className: "f", innerHTML: `<button class="b" data-do="apart"><ha-icon icon="mdi:puzzle-outline"></ha-icon>Take it apart</button><small>Turns it into pieces of its own: minus, the number, its name and plus. Then change, move or remove each one.</small>` }));
      if (["shape", "progress", "loader", "table", "effect", "media"].includes(t)) what(...this._basicWhat(p, i, set));
      const look = pane("look");
      if (t === "weather") look(F("Icons in colour", this._switch(p.icons === "color", (v) => set({ icons: v ? "color" : undefined }))));
      if (["shape", "progress", "loader", "table", "effect", "media"].includes(t)) look(...this._basicLook(p, i, set));
      if (t === "part") look(F("Size of everything", R("scale", 50, 200, 5, "%", "100%")), F("Size of the big text", R("text_size", 8, 120, 1, "px", "Normal")), F("Size of the small text", R("small_size", 8, 40, 1, "px", "Normal")),
        F("Main colour", this._swatches(p.color, (v) => set({ color: v || undefined }))), F("Colour of buttons and boxes", this._swatches(p.box_color, (v) => set({ box_color: v || undefined }))));
      if (CV_FLUID.includes(t)) look(F("Change layout with its size", S([["", this._c.fluid ? "As the card (yes)" : "As the card (no)"], ["1", "Yes"], ["0", "No"]], p.fluid == null ? "" : p.fluid ? "1" : "0", (v) => set({ fluid: v === "" ? undefined : v === "1" }))));
      if (t === "button") { look(F("Style", S([["", "Filled"], ["outline", "Outline"], ["plain", "Plain"], ["round", "Round"], ["pill", "Pill"], ["soft_pill", "Quiet pill"]], p.look || "", (v) => set({ look: v || undefined }))));
        look(F("Layout", S([["", "Side by side"], ["stack", "Icon above"]], p.layout || "", (v) => set({ layout: v || undefined })))); }
      if (t === "icon") look(F("In a circle", yesNo("circle")));
      if (t === "room") {
        if (!cvRowRoom(p)) look(F("Shape", S([["", "Box"], ["round", "Round"]], p.shape === "round" ? "round" : "", (v) => set({ shape: v || undefined }))));
        if ((p.color_by || "") === "temperature") look(F("Cold below", R("cold", -10, 30, 1, "°", "18 °C")), F("Warm above", R("warm", 10, 40, 1, "°", "25 °C")));
        look(F("Colour while there is motion", this._swatches(p.motion_color, (v) => set({ motion_color: v || undefined }))));
        if (!cvRowRoom(p)) look(F("Outline", yesNo("outline", true)));
      }
      if (t === "line") {
        look(F("Thickness", S([["thin", "Thin"], ["", "Normal"], ["medium", "Thick"], ["thick", "A wall"]], ["thin", "medium", "thick"].includes(p.thickness) ? p.thickness : "", (v) => set({ thickness: v || undefined }))));
        look(F("Style", S([["", "Solid"], ["dashed", "Dashed"], ["dotted", "Dotted"]], p.style || "", (v) => set({ style: v || undefined }))));
      }
      if (t === "list") look(F("Lines between rows", yesNo("dividers", true)));
      if (t === "choice" && p.layout !== "dropdown") look(F("Icons", yesNo("show_icon", true)), F("Names", yesNo("show_names", true)));
      if (t === "slider") { look(F("Style", S([["", "A bar"], ["solid", "Solid, with its icon and value on it"]], p.look === "solid" ? "solid" : "", (v) => set({ look: v || undefined })))); if (p.look === "solid") look(F("Icon", yesNo("show_icon", true))); }
      if (t === "switcher") look(F("Arrows", yesNo("arrows", true)));
      if (t === "slider" && p.look !== "solid") look(F("Thickness", S([["", "Thick"], ["1", "Thin"]], p.thin ? "1" : "", (v) => set({ thin: v ? true : undefined }))));
      if (t === "graph" && p.style !== "bars") { if (!(Array.isArray(p.entities) && p.entities.length)) look(F("Fill under the line", yesNo("fill", true))); look(F("Line", S([["s", "Thin"], ["", "Normal"], ["l", "Thick"]], p.line === "m" ? "" : p.line || "", (v) => set({ line: v || undefined })))); }
      if (t === "picture") look(...this._picLooks(p, i, set));
      if (t === "ring") { look(F("Colour once it reaches the goal", this._swatches(p.color_done, (v) => set({ color_done: v || undefined })))); look(F("Two-tone line", yesNo("gradient", true))); look(F("Colour of the stage it is in", this._switch(p.stage_colors === true, (v) => set({ stage_colors: v ? true : undefined })))); }
      if (!["part", "picture", "line", "shape", "loader", "effect", "media"].includes(t)) look(F("Size of text and icon", S([["s", "S"], ["m", "M"], ["", "L"], ["xl", "XL"]], p.size === "l" ? "" : p.size || "", (v) => set({ size: v || undefined }))));
      if (!["part", "picture", "icon", "days", "line", "shape", "loader", "effect", "media"].includes(t)) look(F(cvFree(this._c) ? "Exact text size" : "Text size that stays the same", R("text_size", 8, 200, 1, "px", "Grows with the piece")));
      if (["reading", "clock", "weather", "progress"].includes(t)) look(F("Size of the small text", R("label_size", 8, 60, 1, "px", "Grows with the piece")));
      if (["name", "text", "reading", "clock", "icon", "weather"].includes(t)) look(F("Line up", S([["", "Left"], ["center", "Middle"], ["right", "Right"]], p.align === "left" ? "" : p.align || "", (v) => set({ align: v || undefined }))));
      if (!["part", "picture", "table"].includes(t)) look(F(t === "choice" ? "Colour of the one picked" : t === "button" || t === "slider" || t === "spot" || t === "line" || t === "switch" ? "Colour when on" : t === "room" ? "Colour when lit or on" : t === "ring" || t === "stages" || t === "player" ? "Colour of the progress" : "Colour", this._swatches(p.color, (v) => set({ color: v || undefined }))));
      if (!["slider", "picture", "room", "spot", "line", "choice", "callout", "shape", "effect"].includes(t)) {
        const chips = ["name", "text", "reading", "button", "clock"].includes(t);
        look(F("Background", S([["", "None"], ["tile", "Soft box"], ...(chips ? [["chip", "Chip"], ["chip_light", "Light chip"]] : []), ["colour", "A colour"]], ["tile", "chip", "chip_light"].includes(p.background) ? p.background : p.background ? "colour" : "", (v) => set({ background: v === "colour" ? "accent" : v || undefined }))));
        if (p.background && !["tile", "chip", "chip_light"].includes(p.background)) { look(F("Background colour", this._swatches(p.background, (v) => set({ background: v || undefined })))); look(F("How strong", R("background_strength", 5, 100, 5, "%", "Normal"))); }
      }
      if (cvFree(this._c)) look(F("Place and size", this._xy(i)));
      if (["shape", "picture", "effect", "media", "card"].includes(t)) look(F("Reach the card's edges", yesNo("edges")));
      const more = group("More looks", "mdi:tune-variant", false, look);
      more(F("Corners", R("corners", 0, 60, 1, "px", "Theme")));
      more(F("Space inside", R("padding", 0, 40, 1, "px", "Normal")));
      more(F("See-through", this._range(p.opacity == null ? null : 100 - p.opacity, 0, 90, 5, "%", "None", (v) => set({ opacity: 100 - v }, { panel: false, group: "op" + i }), () => set({ opacity: undefined }))));
      more(F("Border", S([["", "None"], ["thin", "Thin"], ["medium", "Medium"], ["thick", "Thick"]], p.border || "", (v) => set({ border: v || undefined }))));
      if (p.border) more(F("Border colour", this._swatches(p.border_color, (v) => set({ border_color: v || undefined }))));
      more(F("Shadow", S([["", "None"], ["soft", "Soft"], ["strong", "Strong"]], p.shadow || "", (v) => set({ shadow: v || undefined }))));
      if (!["picture", "slider", "graph", "line", "shape", "loader", "effect", "media"].includes(t)) {
        more(F("Font", this._select([["", "The theme's"], ["rounded", "Rounded"], ["serif", "Classic (serif)"], ["mono", "Typewriter"], ["narrow", "Narrow"], ["hand", "Handwritten"]], p.font || "", (v) => set({ font: v || undefined }))));
        more(F("Weight", S([["", "Normal"], ["light", "Light"], ["bold", "Bold"]], p.bold === true ? "bold" : p.bold === false ? "light" : "", (v) => set({ bold: v === "bold" ? true : v === "light" ? false : undefined, weight: undefined }))));
        if (t !== "part") more(F("Exact weight", R("weight", 100, 900, 50, "", "From the choice above")), F("Space between letters", R("letter_spacing", -3, 20, 0.5, "px", "Normal")));
        more(F("Italic", yesNo("italic")), F("All capitals", yesNo("caps")));
      }
      more(F("Turn", R("rotate", -180, 180, 1, "°", "Straight")));
      if (t !== "part") {
        const mv = group("Movement", "mdi:motion-outline", !!p.motion, look); mv(...this._moveFields(p, set, S));
        if (p.motion && p.entity) mv(F("When", S([["", "Always"], ["on", "While its device is on"]], p.motion_while || "", (v) => set({ motion_while: v || undefined }))));
      }
      group("Change it with a device", "mdi:swap-horizontal", !!p.changes, look)(...this._changeFields(p, i, set));
      if (taps) pane("tap")(this._tapField(p, set));
      pane("show")(this._showField(p, set));
    }
    // what a ring or stages piece counts: a number toward a goal, or the hours since something started
    _countFields(p, i, set) {
      const F = (l, ...e) => this._field(l, ...e), time = p.since != null, ring = p.type === "ring", out = [];
      out.push(F("Counts", this._seg([["", "A number"], ["time", "Time since a start"]], time ? "time" : "", (v) => set(v ? { since: p.entity && CV_SINCE.includes(p.entity.split(".")[0]) ? p.entity : "", entity: undefined, min: undefined, ...(ring ? { goal: p.goal ?? 16 } : {}) } : { since: undefined, running: undefined, count: undefined, seconds: undefined }))));
      const goal = time ? Object.assign(this._text(p.goal == null ? "" : String(p.goal), (v) => { const n = Number(v); set({ goal: v === "" ? undefined : Number.isFinite(n) && v.trim() !== "" ? n : v }, { panel: false, group: "goal" + i }); }), { placeholder: "16" }) : this._numField(p, "goal", i, set, "The device's highest");
      if (time) {
        out.push(F("Started at", this._entity(p.since || undefined, CV_SINCE, (v) => set({ since: v || "" }), true, "Pick a date and time, or a switch")));
        out.push(F("Only while this is on", this._entity(p.running, null, (v) => set({ running: v || undefined }))));
        if (ring) out.push(F("Goal in hours (a number or a helper)", goal));
      } else {
        out.push(F("Device", this._entity(p.entity, CV_COUNTS, (v) => set({ entity: v || undefined }))));
        { const w = this._which(p, set, { nums: true, attrs: false }); if (w) out.push(F("Which reading", w)); }
        if (ring) out.push(F("Goal (a number or a helper)", goal));
        if (ring) out.push(F("Starts at", this._numField(p, "min", i, set, "The device's lowest, or 0")));
      }
      return out;
    }
    // a switcher: its devices, and each one's own name and picture
    _switchFields(p, i, set) {
      const F = (l, ...e) => this._field(l, ...e), list = cvDevs(p), raw = Array.isArray(p.entities) ? p.entities : [], tidy = (o) => { const x = Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "")); return Object.keys(x).length === 1 ? x.entity : x; };
      const out = [F("Devices, in order", this._multi(list.map((x) => x.entity), null, (ids) => set({ entities: ids.map((id) => raw.find((x) => idOf(x) === id) || id) }))),
        Object.assign(document.createElement("small"), { className: "f", textContent: "Build the card for the first one. The pieces about it show the device you pick." })];
      list.forEach((x, n) => {
        const edit = (patch, g) => set({ entities: list.map((y, k) => (k === n ? tidy({ ...y, ...patch }) : raw.find((z) => idOf(z) === y.entity) || y.entity)) }, { panel: false, group: g + i + "-" + n });
        const box = document.createElement("div"); box.className = "stg"; const nm = this._h?.states[x.entity]?.attributes.friendly_name || x.entity;
        box.append(F(nm, Object.assign(this._text(x.name, (v) => edit({ name: v || undefined }, "swn")), { placeholder: "Its own name" })), ...(n ? [F("Its picture", Object.assign(this._text(x.image, (v) => edit({ image: v || undefined }, "swi")), { placeholder: "/local/lamp-2.png" }))] : []));
        out.push(box);
      });
      return out;
    }
    // the lines of a graph or the rows of bars: which readings, and each one's name and colour; a graph can be bars too
    _seriesFields(p, i, set) {
      const F = (l, ...e) => this._field(l, ...e), out = [], graph = p.type === "graph", list = cvSeries(p), ids = list.map((x) => x.entity);
      if (graph) out.push(F("Style", this._seg([["", "A line"], ["bars", "Bars"]], p.style === "bars" ? "bars" : "", (v) => set({ style: v || undefined, hours: undefined, period: undefined, count: undefined, stat: undefined }))));
      const put = (next) => { const keep = Object.fromEntries((Array.isArray(p.entities) ? p.entities : []).filter(isObj).map((x) => [x.entity, x]));
        const ents = next.map((id) => keep[id] || id);
        if (graph && ents.length <= 1 && !isObj(ents[0])) set({ entity: ents[0] || undefined, entities: undefined }); else set({ entities: ents.length ? ents : undefined, entity: undefined }); };
      if (!graph || ids.length > 1 || Array.isArray(p.entities)) out.push(F(graph && p.style !== "bars" ? "Lines" : "Readings", this._multi(ids, ["sensor", "number", "input_number", "counter"], put)));
      else out.push(F(p.style === "bars" ? "More bars side by side" : "More lines", this._multi([], ["sensor", "number", "input_number", "counter"], (v) => put([...ids, ...v]))));
      // each one's own name and colour, once there are several
      if (list.length > 1 || (!graph && list.length)) list.forEach((x, n) => {
        const edit = (patch, group) => set({ entities: list.map((y, j) => { if (j !== n) return Array.isArray(p.entities) ? p.entities[j] : y.entity; const o = Object.fromEntries(Object.entries({ ...y, ...patch }).filter(([, v]) => v !== undefined && v !== "")); return Object.keys(o).length === 1 ? o.entity : o; }), entity: undefined }, group ? { panel: false, group: group + i + "-" + n } : undefined);
        const box = document.createElement("div"); box.className = "stg";
        box.append(F(this._h?.states[x.entity]?.attributes.friendly_name || x.entity, Object.assign(this._text(x.name, (v) => edit({ name: v || undefined }, "sern")), { placeholder: "Its own name" })),
          F("Colour", this._swatches(x.color, (v) => edit({ color: v || undefined }))));
        out.push(box);
      });
      return out;
    }
    // a choice: the device's own list (which list, which options show, their names) or options of your own, and its layout
    _choiceFields(p, i, set) {
      if (p.options_template != null) return [this._field("Pills from a template", Object.assign(this._text(String(p.options_template), (v) => set({ options_template: v || undefined }, { panel: false, group: "ot" + i }), true), { placeholder: "[{ name: Oats, data: { food: Oats, amount: 350 } }]" }))];
      const F = (l, ...e) => this._field(l, ...e), out = [], s = this._h?.states[p.entity], own = Array.isArray(p.options), small = (t) => Object.assign(document.createElement("small"), { textContent: t });
      out.push(F("Options", this._seg([["", "The device's list"], ["own", "My own"]], own ? "own" : "", (v) => set(v ? { options: [{ name: "Option 1", icon: "mdi:numeric-1-circle-outline" }, { name: "Option 2", icon: "mdi:numeric-2-circle-outline" }], hide: undefined, names: undefined, icons: undefined } : { options: undefined }))));
      if (!own) {
        const d = String(p.entity || "").split(".")[0], lists = d === "climate" ? [["hvac_modes", "Mode"], ["fan_modes", "Fan speed"], ["swing_modes", "Swing"], ["preset_modes", "Preset"]].filter(([k]) => Array.isArray(s?.attributes[k])) : [];
        if (lists.length > 1) out.push(F("Which list", this._select(lists, cvChoiceList(p, s) || lists[0][0], (v) => set({ attribute: v === "hvac_modes" ? undefined : v, hide: undefined, names: undefined, icons: undefined }))));
        const list = cvChoiceList(p, s);
        if (!list) { out.push(small(p.entity ? "This device has no list to choose from. Pick a select, a mode helper, a thermostat or a fan." : "Pick a device with a list: a select, a mode helper, a thermostat or a fan.")); }
        else {
          // each option: shown or not, and its name (empty: the device's own)
          const rows = [], plain = this._card?._choices?.({ ...p, names: undefined, hide: undefined, icons: undefined }, s) || [], hide = (Array.isArray(p.hide) ? p.hide : []).map(String), names = isObj(p.names) ? p.names : {};
          s.attributes[list].forEach((v, n) => {
            const k = String(v), on = !hide.includes(k), nm = Object.assign(this._text(names[k], (x) => { const next = { ...names }; if (x) next[k] = x; else delete next[k]; set({ names: Object.keys(next).length ? next : undefined }, { panel: false, group: "cn" + i + "-" + n }); }), { placeholder: plain[n]?.name || k });
            const row = document.createElement("div"); row.className = "cho"; row.append(this._switch(on, (x) => { const h = x ? hide.filter((y) => y !== k) : [...hide, k]; set({ hide: h.length ? h : undefined }); }), nm);
            row.firstChild.setAttribute("aria-label", `Show ${plain[n]?.name || k}`); nm.setAttribute("aria-label", `Name of ${plain[n]?.name || k}`); rows.push(row);
          });
          out.push(F("Which show, and their names", ...rows));
        }
      } else {
        const list = p.options, put = (n, patch, group) => set({ options: list.map((x, j) => (j === n ? Object.fromEntries(Object.entries({ ...x, ...patch }).filter(([, v]) => v !== undefined && v !== "")) : x)) }, group ? { panel: false, group: group + i + "-" + n } : undefined);
        const vals = Array.isArray(s?.attributes[cvChoiceList(p, s)]) ? s.attributes[cvChoiceList(p, s)] : [];
        list.forEach((x, n) => {
          if (!isObj(x)) return;
          const box = document.createElement("div"); box.className = "stg";
          const del = Object.assign(document.createElement("button"), { type: "button", className: "lnk", textContent: "Remove" }); del.onclick = () => set({ options: list.filter((_, j) => j !== n) });
          box.append(F(`Option ${n + 1}`, this._text(x.name, (v) => put(n, { name: v }, "oname")), del), F("Icon", this._icon(x.icon, (v) => put(n, { icon: v || undefined }))));
          if (vals.length) box.append(F("Picks", this._select([["", "Nothing, it does what a tap says"], ...vals.map((v) => [String(v), String(v)])], x.option == null ? "" : String(x.option), (v) => put(n, { option: v || undefined, tap_action: v ? undefined : x.tap_action }))));
          if (x.option == null) { const tf = this._tapField({ type: "option", entity: x.entity || p.entity, tap_action: x.tap_action }, (patch, o) => put(n, patch, o ? "otap" : undefined)); tf.querySelector("select option[value=popup]")?.remove(); box.append(tf); }
          // lit while a device is on, or a rule of its own written in YAML
          const a = x.active, simple = a == null || (isObj(a) && a.condition === "state" && a.entity && (Array.isArray(a.state_not) || a.state === "on"));
          if (x.option == null) box.append(simple ? F("Lit while this is on", this._entity(isObj(a) ? a.entity : undefined, null, (v) => put(n, { active: v ? { condition: "state", entity: v, state_not: ["off", "unavailable", "unknown"] } : undefined })))
            : F("Lit while", small("A rule of its own, kept as it is.")));
          out.push(box);
        });
        const add = Object.assign(document.createElement("button"), { type: "button", className: "b", innerHTML: '<ha-icon icon="mdi:plus"></ha-icon>Add an option' });
        add.onclick = () => set({ options: [...list, { name: `Option ${list.length + 1}` }] });
        out.push(F("", add));
      }
      out.push(F("Layout", this._seg([["", "A row"], ["grid", "A grid"], ["dropdown", "A drop-down"]], p.layout || "", (v) => set({ layout: v || undefined, columns: undefined }))));
      if (p.layout === "grid") out.push(F("Columns", this._range(p.columns ?? null, 1, 6, 1, "", "Up to 3", (v) => set({ columns: v }, { panel: false, group: "ccols" + i }), () => set({ columns: undefined }))));
      out.push(F("Name above it", this._switch(p.label === true, (v) => set({ label: v ? true : undefined }))));
      return out;
    }
    // what a device can say, for the kinds that say one of a few things
    _known(s) { return { light: ["on", "off"], switch: ["on", "off"], fan: ["on", "off"], input_boolean: ["on", "off"], binary_sensor: ["on", "off"], lock: ["locked", "unlocked"], cover: ["open", "closed"],
        media_player: ["playing", "paused", "off"], person: ["home", "not_home"], climate: s.attributes.hvac_modes, select: s.attributes.options, input_select: s.attributes.options, vacuum: ["cleaning", "docked", "returning"], weather: Object.keys(window.Halcyon.WX_ICON) }[s.entity_id.split(".")[0]]; }
    // your own words for a state, such as "Camera on" for on
    _stateWords(p, i, set) {
      const s = this._h?.states[p.entity]; if (!s || (p.type === "reading" && (p.attribute || p.value != null || Number.isFinite(parseFloat(s.state))))) return [];
      const known = this._known(s);
      const words = isObj(p.states) ? p.states : {}, keys = [...new Set([...(Array.isArray(known) ? known : [s.state]), ...Object.keys(words)])].slice(0, 12);
      return [this._field("Your own words for the state", ...keys.map((k, n) => { const box = Object.assign(this._text(words[k], (v) => { const next = { ...words }; if (v) next[k] = v; else delete next[k]; set({ states: Object.keys(next).length ? next : undefined }, { panel: false, group: "sw" + i + "-" + n }); }), { placeholder: this._fmtState(s, k) });
        const row = document.createElement("div"), key = Object.assign(document.createElement("span"), { className: "swk", textContent: this._fmtState(s, k) }); row.className = "cho"; row.append(key, box);
        box.setAttribute("aria-label", `Words for ${this._fmtState(s, k)}`); return row; }))];
    }
    _fmtState(s, v) { try { return this._h.formatEntityState(s, v); } catch { return v; } }
    // ----- a text: words, with the values of any device in them as {sensor.x}, {sensor.x.attribute} or {sensor.x:1} (decimals)
    _words(p, i, set) {
      const F = (l, ...e) => this._field(l, ...e), text = String(p.text ?? ""), st = this._h?.states || {}, note = (s) => Object.assign(document.createElement("small"), { textContent: s });
      const box = this._text(text, (v) => set({ text: v }, { panel: false, group: "text" + i }), true); box.onchange = () => { if (this._sel === i) this._panel(); };
      const add = this._entity("", null, (id) => { if (!id) return; const v = box.value === "Your text" ? "" : box.value, at = v ? box.selectionStart ?? v.length : 0, a = v.slice(0, at), b = v.slice(at);
        set({ text: `${a}${a && !/\s$/.test(a) ? " " : ""}{${id}}${b && !/^[\s.,!?]/.test(b) ? " " : ""}${b}` }); }, false, "Pick any device or sensor", "mdi:plus");
      box.setSelectionRange?.(text.length, text.length);
      // each value in it, to choose what of the device it shows
      const seen = [...text.matchAll(/(?<!\{)\{([a-z_]+\.\w+)(?:\.([^{}:]+))?(?::(\d))?\}(?!\})/g)].filter((m) => st[m[1]]);
      const rows = seen.map((m) => {
        const [all, id, key = "", dec = ""] = m, s = st[id], a = s.attributes, put = (k, d) => set({ text: text.slice(0, m.index) + `{${id}${k ? `.${k}` : ""}${d ? `:${d}` : ""}}` + text.slice(m.index + all.length) });
        const say = (k) => { try { return this._h.formatEntityAttributeValue(s, k); } catch { return String(a[k]); } }, nice = (k) => { let n = ""; try { n = this._h.formatEntityAttributeName(s, k); } catch { n = ""; } return n || k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()); };
        const plain = Object.keys(a).filter((k) => !/[{}:]/.test(k) && !["friendly_name", "icon", "entity_picture", "supported_features", "attribution", "restored", "editable"].includes(k) && a[k] != null && (!isObj(a[k]) && !(Array.isArray(a[k]) && a[k].some(isObj))));
        const which = this._select([["", `State: ${this._fmtState(s)}`], ...plain.map((k) => [k, `${nice(k)}: ${String(say(k)).slice(0, 40)}`]), ["name", "Its name"], ["last_changed", "When it last changed"], ...(key && !plain.includes(key) && !["name", "last_changed"].includes(key) ? [[key, key]] : [])], key, (v) => put(v, ""));
        const n = key ? a[key] : s.state, num = n !== "" && typeof n !== "boolean" && Number.isFinite(Number(n)), f = [F(a.friendly_name || id, which)];
        if (num) f.push(F(`Decimals of ${a.friendly_name || id}`, this._seg([["", "Auto"], ["0", "0"], ["1", "1"], ["2", "2"]], dec, (v) => put(key, v)))); return f; }).flat();
      return [F("Text", box, note("Words, and the values of your devices. A template works too.")), F("Add a value", add), ...rows];
    }
    // ----- what a device has to show: its details, and the other readings of the same device, each with what it says now
    // (brightness and volume count in units of their own; what the slider sets has them in %)
    _details(id, nums) {
      const s = this._h?.states[id], a = s?.attributes || {}, skip = ["friendly_name", "icon", "entity_picture", "supported_features", "supported_color_modes", "attribution", "restored", "editable", "device_class", "state_class", "unit_of_measurement"];
      const is = (v) => typeof v !== "boolean" && v !== "" && !Array.isArray(v) && Number.isFinite(Number(v));
      return Object.keys(a).filter((k) => !skip.includes(k) && a[k] != null && !isObj(a[k]) && !(Array.isArray(a[k]) && a[k].some(isObj)) && (!nums || (is(a[k]) && !["brightness", "volume_level"].includes(k)))).map((k) => {
        let n = "", sub = ""; try { n = this._h.formatEntityAttributeName(s, k); } catch { n = ""; } try { sub = this._h.formatEntityAttributeValue(s, k); } catch { sub = ""; }
        return { v: k, n: n && n !== k ? n : k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()), sub: String(sub || a[k]).slice(0, 60), more: k, raw: a[k] }; });
    }
    _beside(id, nums) {
      const E = this._h?.entities || {}, st = this._h?.states || {}, dv = E[id]?.device_id; if (!dv) return [];
      const lead = `${this._h.devices?.[dv]?.name_by_user || this._h.devices?.[dv]?.name || ""} `, ok = (k) => { const s = st[k]; return s && !["unavailable", "unknown"].includes(s.state) && !E[k].hidden && (Number.isFinite(Number(s.state)) || (nums ? !!cvSlide(s) : /^(sensor|binary_sensor|select|switch|climate|fan|light)\./.test(k))); };
      return Object.keys(E).filter((k) => k !== id && E[k].device_id === dv && ok(k)).map((k) => { const n = st[k].attributes.friendly_name || k; return { v: k, n: n.startsWith(lead) && n.length > lead.length ? n.slice(lead.length) : n, sub: this._fmtState(st[k]), more: k, raw: Number(st[k].state) }; }).sort((x, y) => x.n.localeCompare(y.n));
    }
    // which of those a piece shows. Another reading of the device becomes the piece's device; own: a number or a template is a choice too
    _which(p, set, { nums = false, attrs = true, own = false } = {}) {
      const s = this._h?.states[p.entity]; if (!s && !own) return null; const near = s ? this._beside(p.entity, nums) : [], mine = attrs && s ? this._details(p.entity, nums) : [], sl = nums && s && !Number.isFinite(parseFloat(s.state)) ? cvSlide(s) : null; if (!near.length && !mine.length && !own) return null;
      const items = [...(s ? [{ v: "", n: sl ? "Automatic" : "Its state", sub: sl ? `${two(sl[0])}${sl[5] || ""} now` : this._fmtState(s) }] : []), ...mine, ...near.map((x) => ({ ...x, sub: `${x.sub} · another reading of this device` })), ...(own ? [{ v: "=", n: "A number or template of my own", sub: "Such as {{ now().hour }}" }] : [])];
      return this._finder(items, own && p.value != null ? "=" : p.attribute || "", "Pick a device first", "Search its readings", "mdi:tag-outline", (v) => set(v === "=" ? { value: "", attribute: undefined } : { value: undefined, ...(v.includes(".") ? { entity: v, attribute: undefined } : { attribute: v || undefined }) }));
    }
    // a number, or a helper that holds one, with the numbers the device itself offers for it a tap away
    _numField(p, key, i, set, hint) {
      const w = document.createElement("div"), low = key === "min", put = (v, o) => set({ [key]: v }, o), took = String(p[key] ?? "");
      const box = Object.assign(this._text(took, (v) => { const t = v.trim().replace(/^(-?\d+),(\d+)$/, "$1.$2"), n = Number(t); put(t === "" ? undefined : Number.isFinite(n) ? n : /^[a-z_]+\.\w+$|\{[{%]/.test(t) ? t : undefined, { panel: false, group: key + i }); }), { placeholder: hint });
      const like = low ? /(^|_)(min|low|lowest|start)/ : /(^|_)(max|high|highest|target|goal|total|capacity|limit|size|full)/, s = this._h?.states[p.entity], sl = s && cvSlide(s), seen = new Set(), chips = [];
      const add = (v, n) => { if (v == null || v === "" || seen.has(String(v)) || chips.length > 5) return; seen.add(String(v)); chips.push([v, n]); };
      if (sl && p.attribute == null && p.value == null) add(two(sl[low ? 1 : 2]), low ? "Its lowest" : "Its highest");
      if (s) { for (const x of this._details(p.entity, true)) if (like.test(x.v)) add(Number(x.raw), x.n); for (const x of this._beside(p.entity, true)) if (like.test(x.v.split(".")[1])) add(x.v, x.n);
        const now = p.attribute != null ? s.attributes[p.attribute] : sl ? sl[0] : s.state; if (p.value == null && now !== "" && Number.isFinite(Number(now))) add(two(Number(now)), "Now"); }
      add(low ? 0 : 100, "");
      const row = document.createElement("div"); row.className = "acts sev"; row.setAttribute("role", "group"); row.setAttribute("aria-label", "From the device");
      for (const [v, n] of chips) { const b = document.createElement("button"), on = took === String(v); b.type = "button"; b.className = "b"; b.textContent = [n, typeof v === "string" ? this._fmtState(this._h.states[v]) : v].filter((q) => q !== "").join(": "); b.setAttribute("aria-pressed", String(on)); b.onclick = () => put(on ? undefined : v); row.append(b); }
      w.className = "nums"; w.append(box, row); return w;
    }
    // ----- the basic elements: what each one shows, and how it looks
    _basicWhat(p, i, set) {
      const F = (l, ...e) => this._field(l, ...e), S = (o, now, on) => this._seg(o, now, on), t = p.type, note = (s) => Object.assign(document.createElement("small"), { textContent: s });
      // (where it is empty and full by itself, as the piece on the card has it)
      const end = (key, hint) => { const v = p[key] == null && this._pc(i)?.querySelector("[role=progressbar]")?.getAttribute(`aria-value${key}`); return v ? `Automatic: ${v}` : hint; };
      if (t === "shape") { const own = !!cvPoly(p.shape);
        return [F("Shape", this._select([...CV_SHAPES, ...(own ? [["own", "Own outline"]] : [])], own ? "own" : p.shape || "box", (v) => { if (v !== "own") set({ shape: v === "box" ? undefined : v }); })),
          ["half_circle", "quarter_circle", "triangle", "arrow"].includes(p.shape) ? F("Points", S([["up", "Up"], ["right", "Right"], ["down", "Down"], ["left", "Left"]], p.direction || (p.shape === "arrow" ? "right" : "up"), (v) => set({ direction: v }))) : null,
          p.shape === "arc" ? F("Starts at", this._range(p.from ?? null, -180, 180, 5, "°", "-90°", (v) => set({ from: v }, { panel: false, group: "from" + i }), () => set({ from: undefined }))) : null,
          p.shape === "arc" ? F("Ends at", this._range(p.to ?? null, -180, 360, 5, "°", "90°", (v) => set({ to: v }, { panel: false, group: "to" + i }), () => set({ to: undefined })), note("In degrees from the top, clockwise.")) : null]; }
      if (t === "progress") return [
        F("What it follows", this._which(p, set, { nums: true, own: true }), p.value != null ? Object.assign(this._text(String(p.value), (v) => set({ value: v.trim() }, { panel: false, group: "val" + i }), true), { placeholder: "{{ states('sensor.x') }}", ariaLabel: "A number or a template" }) : null),
        F("Empty at", this._numField(p, "min", i, set, end("min", "The device's lowest, or 0"))), F("Full at", this._numField(p, "max", i, set, end("max", "The device's highest, or 100")), note("A number, or a device that holds one, such as input_number.goal.")),
        F("Show the number", this._switch(p.show_value ?? ["ring", "half", "gauge"].includes(p.look), (v) => set({ show_value: v }))), F("Show the name", this._switch(p.label === true, (v) => set({ label: v || undefined })))];
      if (t === "loader") return [p.entity ? F("While the device is off", S([["", "Stand still"], ["hide", "Hide"]], p.when_off || "", (v) => set({ when_off: v || undefined }))) : note("Pick a device and it only moves while that device is on.")];
      if (t === "effect") { const wx = String(p.entity || "").startsWith("weather."), on = [].concat(p.look ?? []).filter((k) => k !== "weather");
        return [F("Show", this._several([...(p.entity && wx ? [["", "What the weather is"]] : []), ...CV_FX], on.length ? on : [wx ? "" : "rain"], (v, all) => set({ look: !v || !all.filter(Boolean).length ? undefined : ((l) => (l.length === 1 ? l[0] : l))(all.filter(Boolean)) })),
          note(wx && !on.length ? `It follows the weather, which is ${this._fmtState(this._h?.states[p.entity]).toLowerCase()} now. Pick others to see them, or to always show them.` : p.entity && !wx ? "It only shows while that device is on." : "Pick one or more."))]; }
      if (t === "media") {
        const film = p.src === "weather", code = this._text(p.svg, (v) => set({ svg: v || undefined }, { panel: false, group: "svg" + i }), true); code.rows = 5; code.placeholder = "<svg viewBox=…"; code.spellcheck = false; code.setAttribute("aria-label", "The code of a drawing");
        const link = Object.assign(this._text(film ? "" : p.src, (v) => set({ src: v.trim() || undefined }, { panel: false, group: "src" + i })), { placeholder: "https:// or /local/", ariaLabel: "Web address" });
        return [F("What it shows", S([["", "Your own"], ["weather", "The weather on video"]], film ? "weather" : "", (v) => set(v ? { src: v, svg: undefined, fit: "fill", entity: String(p.entity || "").startsWith("weather.") ? p.entity : Object.keys(this._h?.states || {}).find((x) => x.startsWith("weather.")) } : { src: undefined }))),
          ...(film ? [note("Real footage of what the weather is now, by day and by night.")] : [
            F("Your file", this._upload((v) => set({ src: undefined, svg: undefined, ...v }), true), p.svg ? null : link, note("A picture, an animation, a video or an SVG drawing. You can also drop it on the card, or paste it. {weather.home} in an address becomes what that device says, so each state can have its own file.")),
            p.src ? null : F("Or the code of a drawing", code, note("In Figma: right-click, Copy as SVG."))])].filter(Boolean); }
      // a table: a line a row, with | between the cells
      const rows = Array.isArray(p.rows) ? p.rows : [], cell = (q) => (isObj(q) ? null : String(q ?? "")), line = (r) => (Array.isArray(r) ? (r.some((q) => cell(q) == null) ? null : r.map(cell).join(" | ")) : cell(r)), lines = rows.map(line), plain = !lines.includes(null);
      const cols = this._text(Array.isArray(p.columns) ? p.columns.join(" | ") : p.columns, (v) => set({ columns: v.trim() ? v.split("|").map((q) => q.trim()) : undefined }, { panel: false, group: "cols" + i })); cols.placeholder = "Room | Now | Light";
      const body = this._text(lines.join("\n"), (v) => set({ rows: v.split("\n").filter((q) => q.trim()) }, { panel: false, group: "rows" + i }), true); body.rows = 6; body.placeholder = "Living room | 21 °C";
      return [F("Column names", cols), plain ? F("Rows", body, note("A line for each row, with | between the cells. A cell can be words, a device's ID, which shows its reading, or a template.")) : F("Rows", note("Some rows hold more than words, so change them in the code editor.")),
        F("Add a row for a device", this._entity("", null, (v) => { if (v) set({ rows: [...rows, `${(this._h?.states[v]?.attributes.friendly_name || v).replaceAll("|", " ")} | ${v}`] }); }, false, "Pick a device", "mdi:plus"))];
    }
    _basicLook(p, i, set) {
      const F = (l, ...e) => this._field(l, ...e), S = (o, now, on) => this._seg(o, now, on), t = p.type, note = (s) => Object.assign(document.createElement("small"), { textContent: s });
      const R = (key, ...a) => this._range(p[key], ...a, (v) => set({ [key]: v }, { panel: false, group: key + i }), () => set({ [key]: undefined })), C = (key) => this._swatches(p[key], (v) => set({ [key]: v || undefined }));
      const yesNo = (key, def = false) => this._switch(p[key] ?? def, (v) => set({ [key]: v === def ? undefined : v }));
      // the colour from a number on: "50 | orange"
      const from = () => { const l = (Array.isArray(p.colors) ? p.colors : []).filter(isObj), x = this._text(l.map((q) => `${q.from ?? 0} | ${q.color ?? ""}`).join("\n"), (v) => { const out = v.split("\n").map((q) => q.split("|").map((y) => y.trim())).filter(([n, c]) => n !== "" && Number.isFinite(+n) && c).map(([n, c]) => ({ from: +n, color: c })); set({ colors: out.length ? out : undefined }, { panel: false, group: "cols" + i }); }, true);
        x.rows = 3; x.placeholder = "0 | green\n50 | orange\n80 | red"; return F("Colours by its number", x, note("A line for each: the number it starts at, then the colour.")); };
      if (t === "shape") { const open = p.shape === "ring" || p.shape === "arc", soft = open || ["circle", "half_circle", "quarter_circle", "star"].includes(p.shape);
        return [open ? F("Thickness", R("thickness", 1, 50, 1, "", "12")) : F("Filled", yesNo("fill", true)), p.fill === false && !open ? null : F("Second colour, for a gradient", C("color_2")), p.color_2 ? F("Turn the gradient", R("gradient_angle", 0, 360, 15, "°", "Downwards")) : null,
          p.fill === false && !open ? null : F("How strong the fill is", R("fill_strength", 5, 100, 5, "%", "Full")), open ? null : F("Outline", R("outline", 0, 20, 1, "px", "None")), !open && p.outline ? F("Outline style", S([["", "Solid"], ["dashed", "Dashed"], ["dotted", "Dotted"]], p.outline_style || "", (v) => set({ outline_style: v || undefined }))) : null,
          !open && p.outline ? F("Outline colour", C("outline_color")) : null, p.shape === "arc" ? F("Round ends", yesNo("rounded", true)) : null, (p.shape || "box") === "box" ? null : F("Stretch to fill its space", yesNo("stretch", !soft)),
          p.entity ? F("Colour when off", C("color_off")) : null, p.entity ? from() : null]; }
      if (t === "progress") { const round = ["ring", "half", "gauge"].includes(p.look);
        return [F("Look", S([["", "Bar"], ["steps", "Steps"], ["ring", "Ring"], ["half", "Half circle"], ["gauge", "Gauge"]], p.look && p.look !== "bar" ? p.look : "", (v) => set({ look: v || undefined, thickness: undefined }))),
          round ? null : F("Fills", S([["", "Sideways"], ["up", "Upwards"]], p.direction === "up" ? "up" : "", (v) => set({ direction: v || undefined }))), p.look === "steps" ? F("How many steps", R("steps", 2, 40, 1, "", "10")) : null,
          F("Thickness", round ? R("thickness", 1, 50, 1, "", "12") : R("thickness", 2, 100, 1, "px", "14 px")), F("Round ends", yesNo("rounded", true)), F("Second colour, for a gradient", C("color_2")), F("Colour of the empty part", C("track")), from()]; }
      if (t === "loader") return [F("Look", S([["", "Spinner"], ["dots", "Dots"], ["bars", "Bars"], ["pulse", "Pulse"], ["line", "Line"]], p.look && p.look !== "spinner" ? p.look : "", (v) => set({ look: v || undefined }))), F("Speed", S([["slow", "Slow"], ["", "Normal"], ["fast", "Fast"]], p.speed || "", (v) => set({ speed: v || undefined }))),
        !p.look || p.look === "spinner" ? F("Thickness", R("thickness", 2, 40, 1, "", "12")) : null, p.entity ? F("Colour when off", C("color_off")) : null];
      if (t === "effect") return [F("How much", S([["light", "A little"], ["", "Normal"], ["heavy", "A lot"]], p.amount || "", (v) => set({ amount: v || undefined }))), F("Speed", S([["slow", "Slow"], ["", "Normal"], ["fast", "Fast"]], p.speed || "", (v) => set({ speed: v || undefined })))];
      if (t === "media") return [F("Fit", S([["", "Show it whole"], ["fill", "Fill the space"]], p.fit || "", (v) => set({ fit: v || undefined }))), F("Darken", R("dim", 0, 80, 5, "%", "None")), p.src === "weather" ? null : note("A colour below paints all of a drawing or a see-through picture in it. Without one it keeps its own.")].filter(Boolean);
      const w = this._text(Array.isArray(p.widths) ? p.widths.join(" | ") : p.widths, (v) => set({ widths: v.trim() ? v.split("|").map((q) => num(q.trim(), 1)) : undefined }, { panel: false, group: "wid" + i })); w.placeholder = "2 | 1 | 1";
      const al = this._text(Array.isArray(p.column_align) ? p.column_align.join(" | ") : p.column_align, (v) => set({ column_align: v.trim() ? v.split("|").map((q) => q.trim()) : undefined }, { panel: false, group: "cal" + i })); al.placeholder = "left | center | right";
      return [F("Lines", S([["", "Between rows"], ["grid", "All"], ["none", "None"]], p.lines || "", (v) => set({ lines: v || undefined }))), F("Every other row shaded", yesNo("stripes")), F("Column widths", w, note("Shares of the width. Empty: as wide as the words need.")), F("Line up the columns", al)];
    }
    // the target temperature or humidity of a device panel, as pieces of its own in the same place
    _apartOf(p) { const a = this._h?.states[p.entity]?.attributes || {}; return a.temperature != null ? "temperature" : a.humidity != null ? "humidity" : null; }
    _apart(i) {
      const p = this._c.pieces[i], key = this._apartOf(p); if (!key) return;
      this._edit((c) => {
        const one = (from) => { const [x, y, w, h] = from, side = cvFree(c) ? w / 4 : Math.max(1, Math.floor(w / 4)), low = h > 1.5 ? Math.min(1, h / 3) : 0;
          return { box: [x, y, w, h], minus: [x, y, side, h - low], number: [x + side, y, w - 2 * side, h - low], plus: [x + w - side, y, side, h - low], word: low ? [x, y + h - low, w, low] : null }; };
        const wide = one(this._places()[i]), ph = cvAt(p.phone, cvFree(c)), phone = ph ? one(ph) : null, e = p.entity, group = "apart_" + Date.now().toString(36);
        const make = (name, q) => (wide[name] ? [{ ...q, at: wide[name], ...(phone?.[name] ? { phone: phone[name] } : {}), ...(p.visibility ? { visibility: p.visibility } : {}), group }] : []);
        const tap = (by) => ({ action: "step", ...(by ? { by } : {}) }), about = { unit: key === "temperature" ? "°" : "%" };
        c.pieces.splice(i, 1, ...make("box", { type: "shape", color: "currentColor", fill_strength: 6 }), ...make("minus", { type: "icon", entity: e, icon: "mdi:minus", name: "Lower", circle: true, padding: 10, color: p.color || "currentColor", tap_action: tap("down") }),
          ...make("number", { type: "reading", entity: e, attribute: key, ...about, label: false, align: "center", ...(p.text_size ? { text_size: p.text_size } : {}) }), ...make("plus", { type: "icon", entity: e, icon: "mdi:plus", name: "Raise", circle: true, padding: 10, color: p.color || "currentColor", tap_action: tap() }),
          ...make("word", { type: "text", text: "Target", align: "center", ...(p.small_size ? { text_size: p.small_size } : {}) }));
        this._sel = i;
      });
      this._toast("Taken apart. Change each piece on its own.", true);
    }
    // a stages piece's list: where each stage starts, and what it says
    _stageFields(p, i, set) {
      const F = (l, ...e) => this._field(l, ...e), list = Array.isArray(p.stages) ? p.stages : [], out = [];
      const put = (n, patch, group) => set({ stages: list.map((x, j) => (j === n ? Object.fromEntries(Object.entries({ ...x, ...patch }).filter(([, v]) => v !== undefined && v !== "")) : x)) }, group ? { panel: false, group: group + i + "-" + n } : undefined);
      list.forEach((x, n) => {
        const box = document.createElement("div"); box.className = "stg";
        const from = Object.assign(this._text(x.from == null ? "" : String(x.from), (v) => put(n, { from: v.trim() === "" ? undefined : Number(v) }, "sfrom")), { inputMode: "decimal" });
        const del = Object.assign(document.createElement("button"), { type: "button", className: "lnk", textContent: "Remove" }); del.onclick = () => set({ stages: list.filter((_, j) => j !== n) });
        box.append(F(`Stage ${n + 1} starts at`, from, del), F("Name", this._text(x.name, (v) => put(n, { name: v }, "sname"))), F("Icon", this._icon(x.icon, (v) => put(n, { icon: v || undefined }))),
          F("What it says", this._text(x.text, (v) => put(n, { text: v }, "stext"), true)), F("Source link (https://…)", this._text(x.url, (v) => put(n, { url: v }, "surl"))), F("Colour", this._swatches(x.color, (v) => put(n, { color: v || undefined }))));
        out.push(box);
      });
      const add = Object.assign(document.createElement("button"), { type: "button", className: "b", innerHTML: '<ha-icon icon="mdi:plus"></ha-icon>Add a stage' });
      add.onclick = () => { const last = list[list.length - 1]; set({ stages: [...list, { from: last ? num(last.from, 0) + 1 : 0, name: "New stage" }] }); };
      out.push(F("", add));
      out.push(F("A note under it", this._text(p.note, (v) => set({ note: v || undefined }, { panel: false, group: "note" + i }))));
      return out;
    }
    // a picture's own file or address, and how it looks; the background picture has more ways to mix with the card
    _picOwn(p, i, set) {
      const F = (l, ...e) => this._field(l, ...e);
        const own = F("Or your own picture", this._upload((v) => set({ image: v })), this._text(p.image, (v) => set({ image: v || undefined }, { panel: false, group: "img" + i })),
          Object.assign(document.createElement("small"), { textContent: "Upload one, or paste a web address of a picture." }));
      return own;
    }
    _picLooks(p, i, set) {
      const out = [], F = (l, ...e) => this._field(l, ...e), S = (o, now, on) => this._seg(o, now, on), R = (key, ...a) => this._range(p[key], ...a, (v) => set({ [key]: v }, { panel: false, group: key + i }), () => set({ [key]: undefined }));
      const yesNo = (key) => this._switch(!!p[key], (v) => set({ [key]: v ? true : undefined }));
        if (!cvBack(p)) { const own = !!cvPoly(p.shape); out.push(F("Shape", S([["", "Box"], ["circle", "Circle"], ["cutout", "Cut-out"], ...(own ? [["own", "Own outline"]] : [])], own ? "own" : p.shape || "", (v) => { if (v !== "own") set({ shape: v || undefined }); })));
          if (p.shape === "cutout") out.push(Object.assign(document.createElement("small"), { className: "f", textContent: "For a picture with a see-through background (PNG or WebP): nothing behind it, and a soft shadow under it." })); }
        out.push(F("Fit", S([["", "Fill the space"], ["whole", "Show it whole"], ["stretch", "Stretch"], ["actual", "Actual size"]], p.fit || "", (v) => set({ fit: v || undefined }))));
        out.push(F("Keep in view (focus point)", this._focus(p.focus || "center", (v) => set({ focus: v === "center" ? undefined : v }))));
        out.push(F("Zoom", R("zoom", 100, 300, 5, "%", "None")));
        out.push(F("Darken", R("dim", 0, 80, 5, "%", "None")));
        out.push(F("Blur", R("blur", 0, 20, 1, "px", "None")));
        out.push(F("Black and white", yesNo("gray")));
        if (p.entity) out.push(F("Dark and grey while its device is off", this._switch(p.when_off === "dim", (v) => set({ when_off: v ? "dim" : undefined }))));
        out.push(F("Dark on one side, for text", S([["", "No"], ["bottom", "Bottom"], ["top", "Top"], ["left", "Left"], ["right", "Right"]], p.shade || "", (v) => set({ shade: v || undefined }))));
        if (cvBack(p)) {
          out.push(F("Fade into the card", S([["", "No"], ["bottom", "Downwards"], ["top", "Upwards"], ["right", "To the left"], ["left", "To the right"], ["edges", "At the edges"]], p.fade || "", (v) => set({ fade: v || undefined }))));
          { const r = this._range(p.opacity ?? null, 10, 100, 5, "%", "Full", (v) => set({ opacity: v }, { panel: false, group: "op" + i }), () => set({ opacity: undefined })); if (p.opacity == null) r.firstChild.value = 100; out.push(F("Strength of the picture", r)); }
          out.push(F("Tint it with a colour", this._swatches(p.tint, (v) => set({ tint: v || undefined, blend: v ? p.blend || "multiply" : undefined }))));
          if (p.tint) out.push(F("How the colour mixes in", S(CV_MIX, p.blend || "multiply", (v) => set({ blend: v }))));
        }
      return out;
    }
    _tight() { return Object.assign(document.createElement("div"), { className: "acts", innerHTML: `<button class="b" data-do="tight"><ha-icon icon="mdi:arrow-collapse-vertical"></ha-icon>Remove empty rows</button>` }); }
    // a slider for a number, with its value beside it and a button back to the theme's own
    _range(now, min, max, step, unit, auto, on, clear) {
      const w = document.createElement("div"); w.className = "rng";
      const r = document.createElement("input"); r.type = "range"; r.min = min; r.max = max; r.step = step; r.value = now ?? (min < 0 ? 0 : min);
      const v = document.createElement("span"); v.className = "rv"; const show = () => { v.textContent = now == null ? auto : r.value + unit; }; show();
      r.oninput = () => { now = +r.value; show(); b.hidden = false; on(+r.value); };
      const b = document.createElement("button"); b.type = "button"; b.className = "lnk"; b.textContent = "Reset"; b.hidden = now == null; b.onclick = clear;
      w.append(r, v, b); return w;
    }
    // which part of a picture stays in view: nine spots, as on a phone's photo editor
    _focus(now, on) {
      const g = document.createElement("div"); g.className = "focus"; g.setAttribute("role", "group");
      for (const f of CV_FOCUS) { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", f); b.title = f[0].toUpperCase() + f.slice(1); b.setAttribute("aria-pressed", String(f === now)); b.onclick = () => on(f); g.append(b); }
      return g;
    }
    // a picture from this computer or phone, kept by Home Assistant (its image upload, the one its own picture cards use)
    // any: a video or a drawing too. on gets a link then as { src } or { svg }, and otherwise just the link of the picture
    _upload(on, any) {
      const say = any ? "Pick a file" : "Upload a picture", l = document.createElement("label"); l.className = "b up"; l.innerHTML = `<ha-icon icon="mdi:upload"></ha-icon><span>${say}</span>`;
      const f = document.createElement("input"); f.type = "file"; f.accept = any ? "image/*,video/*,.svg" : "image/*"; f.className = "off"; f.setAttribute("aria-label", say); l.append(f);
      f.onchange = async () => {
        const file = f.files?.[0]; if (!file) return; const s = l.querySelector("span"); s.textContent = "Uploading…";
        try { if (any) on(await this._store(file)); else { on(await this._send(file)); this._toast("Picture added."); } }
        catch (err) { this._toast(any && err?.say || "That picture couldn't be uploaded. Try a smaller JPG or PNG."); } finally { s.textContent = say; f.value = ""; }
      };
      return l;
    }
    async _post(url, fd) {
      const res = await (this._h.fetchWithAuth ? this._h.fetchWithAuth(url, { method: "POST", body: fd }) : fetch(url, { method: "POST", body: fd, headers: { authorization: `Bearer ${this._h.auth?.data?.access_token}` } }));
      if (!res.ok) throw new Error(String(res.status)); return res.json();
    }
    async _send(file) { const fd = new FormData(); fd.append("file", file); return `/api/image/serve/${(await this._post("/api/image/upload", fd)).id}/original`; }
    // a file of yours, kept where it fits: a drawing in the card itself, a photo with Home Assistant's pictures, the rest with its media
    async _store(file) {
      const no = (say) => { throw Object.assign(new Error(say), { say }); }, mb = file.size / 1048576;
      if (file.type === "image/svg+xml" || /\.svg$/i.test(file.name || "")) { const code = await file.text(), at = code.search(/<svg[\s>]/i); if (at < 0) no("That isn't an SVG drawing."); if (code.length <= 150000) return { svg: code.slice(at).trim() }; }
      else if (!/^(image|video)\//.test(file.type)) no("Only pictures, videos and SVG drawings can go on a card.");
      try {
        if (/^image\/(png|jpeg|gif)$/.test(file.type) && mb <= 10) return { src: await this._send(file) };
        if (mb > 20) no(`That file is ${Math.round(mb)} MB. Home Assistant takes up to 20 MB: make it shorter or smaller.`);
        const fd = new FormData(), ext = (/\.\w+$/.exec(file.name || "") || [`.${file.type.split("/")[1].replace(/\W.*/, "")}`])[0]; fd.append("media_content_id", "media-source://media_source/local/."); fd.append("file", file, `halcyon-${Date.now()}${ext.toLowerCase()}`);
        // (its answer has the folder as "/./", and the link Home Assistant signs for that is refused)
        return { src: (await this._post("/api/media_source/local_source/upload", fd)).media_content_id.replace("/./", "/") };
      } catch (err) { if (err?.say) throw err; return no("That file couldn't be uploaded. You need to be an administrator, and Home Assistant needs a media folder. Or put it in the www folder and use /local/ and its name."); }
    }
    // files dropped or pasted: each becomes a piece, or fills the empty one it lands on
    async _bring(files, at, onto) {
      for (const [n, file] of [...files].slice(0, 10).entries()) {
        const own = onto != null && !n ? this._c.pieces[onto] : null; this._toast("Adding it…");
        try { const what = await this._store(file), i = this._c.pieces.indexOf(own); if (i >= 0) this._edit((c) => { Object.assign(c.pieces[i], what); }); else this._add("media", n ? null : at, { ...what, ...(what.svg ? {} : { fit: "fill" }) }); this._toast("Added.", true); }
        catch (err) { this._toast(err?.say || "That couldn't be added."); }
      }
    }
    // the words of something pasted or dragged in, when they are a drawing or the address of a picture or a video
    _fromText(text) { const t = String(text || "").trim(), at = t.search(/<svg[\s>]/i); return at >= 0 && at < 400 && /<\/svg>\s*$/i.test(t) && t.length <= 150000 ? { svg: t.slice(at) } : /^https?:\/\/\S+\.(png|jpe?g|gif|webp|avif|svg|mp4|m4v|webm|mov)([?#]\S*)?$/i.test(t) ? { src: t, fit: "fill" } : null; }
    _drops() {
      const st = this._stage, has = (e) => [...(e.dataTransfer?.types || [])].some((t) => t === "Files" || t === "text/uri-list"), clear = () => { st.classList.remove("over"); if (this._dropAt) { this._dropAt = null; this._boxes(); } };
      const spot = (e) => { const g = this._g; if (!g) return null; const o = this._ov.getBoundingClientRect(), [w, h] = this._sizeOf("media"), x = (e.clientX - o.left) / this._z / g.sx, y = (e.clientY - o.top) / this._z / g.sy, to = g.free ? two : Math.round, places = this._places();
        const onto = this._c.pieces.findLastIndex((p, i) => p.type === "media" && !p.src && !p.svg && places[i] && x >= places[i][0] && x <= places[i][0] + places[i][2] && y >= places[i][1] && y <= places[i][1] + places[i][3]);
        return { onto: onto < 0 ? null : onto, at: onto < 0 ? [Math.min(Math.max(0, to(x - w / 2)), g.cols - w), Math.max(0, to(y - h / 2)), w, h] : places[onto] }; };
      st.addEventListener("dragover", (e) => { if (!has(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = "copy"; st.classList.add("over"); const s = spot(e); if (String(s?.at) !== String(this._dropAt)) { this._dropAt = s?.at; this._boxes(); } });
      st.addEventListener("dragleave", (e) => { if (!st.contains(e.relatedTarget)) clear(); });
      st.addEventListener("drop", (e) => { if (!has(e)) return; e.preventDefault(); const s = spot(e), files = e.dataTransfer.files, link = this._fromText(e.dataTransfer.getData("text/uri-list").split("\n")[0]); clear();
        if (files.length) this._bring(files, s?.at, s?.onto); else if (link) this._add("media", s?.at, link); else this._toast("Drop a picture, a video or a drawing."); });
    }
    _pasted(e) {
      if (e.composedPath()[0]?.closest?.("input, textarea, [contenteditable]") || this.shadowRoot.querySelector(".ask")) return;
      const files = [...(e.clipboardData?.files || [])], known = this._fromText(e.clipboardData?.getData("text/plain")); if (!files.length && !known) { if (CanvasStudio._clip) { e.preventDefault(); this._paste(); } return; }
      e.preventDefault(); const p = this._c.pieces[this._sel], onto = p?.type === "media" && !p.src && !p.svg ? this._sel : null;
      if (known) { if (onto != null) this._edit((c) => { Object.assign(c.pieces[onto], known); }); else this._add("media", null, known); } else this._bring(files, null, onto);
    }
    _field(label, ...els) { const f = document.createElement("div"); f.className = "f"; const l = document.createElement("span"); l.className = "lab"; l.textContent = label; els = els.filter(Boolean); f.append(l, ...els);
      if (els[0]?.classList.contains("swt")) f.classList.add("line"); const c = els[0]?.matches("input, select, textarea, .swt, .seg") ? els[0] : els[0]?.matches(".rng, .row.icon") ? els[0].querySelector("input") : null; c?.setAttribute("aria-label", label); return f; }
    _switch(now, on) { const b = document.createElement("button"); b.type = "button"; b.className = "swt"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(!!now)); b.onclick = () => on(!now); return b; }
    // buttons to pick several from; on(the one tapped, all that are picked then)
    _several(opts, now, on) {
      const s = document.createElement("div"); s.className = "acts sev"; s.setAttribute("role", "group");
      for (const [v, l] of opts) { const b = document.createElement("button"), is = now.includes(v); b.type = "button"; b.className = "b"; b.textContent = l; b.setAttribute("aria-pressed", String(is)); b.onclick = () => on(v, is ? now.filter((x) => x !== v) : [...now, v]); s.append(b); }
      return s;
    }
    _seg(opts, now, on) {
      const s = document.createElement("div"); s.className = opts.length > 4 ? "seg many" : opts.length === 4 && opts.some(([, l]) => l.length > 10) ? "seg two" : "seg"; s.setAttribute("role", "group");
      for (const [v, l] of opts) { const b = document.createElement("button"); b.type = "button"; b.textContent = l; b.setAttribute("aria-pressed", String(v === now)); b.onclick = () => on(v); s.append(b); }
      return s;
    }
    _select(opts, now, on) { const s = document.createElement("select"); for (const [v, l] of opts) s.append(new Option(l, v, false, v === now)); s.onchange = () => on(s.value); return s; }
    _text(now, on, long) { const t = document.createElement(long ? "textarea" : "input"); if (!long) t.type = "text"; t.value = now ?? ""; t.oninput = () => on(t.value); return t; }
    // The studio's own pickers, plain enough for anyone and the same on every Home Assistant version
    // several devices: the ones picked, each with a way to take it off, and a picker to add one more
    _multi(now, domains, on) {
      const w = document.createElement("div"); w.className = "multi";
      for (const id of now) { const r = document.createElement("div"); r.className = "acts";
        r.innerHTML = `<span class="mi">${esc(this._h?.states[id]?.attributes.friendly_name || id)}</span><button type="button" class="b ic" aria-label="Take ${esc(this._h?.states[id]?.attributes.friendly_name || id)} off"><ha-icon icon="mdi:close"></ha-icon></button>`;
        r.querySelector("button").onclick = () => on(now.filter((x) => x !== id)); w.append(r); }
      w.append(this._entity("", domains, (v) => { if (v && !now.includes(v)) on([...now, v]); }, false, now.length ? "Add another" : "Pick a device", "mdi:plus"));
      return w;
    }
    _entity(now, domains, on, none = true, ask = "Pick a device", icon = "mdi:magnify") {
      const w = document.createElement("div"); w.className = "pick";
      const name = (id) => this._h?.states[id]?.attributes.friendly_name || id;
      const cur = document.createElement("button"); cur.type = "button"; cur.className = "cur";
      const paint = () => { cur.innerHTML = now && this._h?.states[now] ? `<ha-state-icon></ha-state-icon><span><b>${esc(name(now))}</b><small>${esc(now)}</small></span><ha-icon icon="mdi:chevron-down"></ha-icon>`
        : `<ha-icon icon="${icon}"></ha-icon><span><b>${now ? esc(now) : esc(ask)}</b>${now ? "<small>Not found</small>" : ""}</span><ha-icon icon="mdi:chevron-down"></ha-icon>`;
        const ic = cur.querySelector("ha-state-icon"); if (ic) { ic.hass = this._h; ic.stateObj = this._h.states[now]; } };
      paint(); w.append(cur);
      cur.onclick = () => {
        if (w.querySelector(".list")) { w.querySelector(".list").remove(); return; }
        const box = document.createElement("div"); box.className = "list";
        const q = document.createElement("input"); q.type = "search"; q.placeholder = "Search by name or room"; q.setAttribute("aria-label", "Search devices");
        const ul = document.createElement("div"); ul.className = "opts"; ul.setAttribute("role", "listbox");
        const area = (id) => { const e = this._h?.entities?.[id], dv = e?.device_id && this._h?.devices?.[e.device_id], a = e?.area_id || dv?.area_id; return (a && this._h?.areas?.[a]?.name) || ""; };
        const all = Object.keys(this._h?.states || {}).filter((id) => !domains || domains.includes(id.split(".")[0])).map((id) => ({ id, n: name(id), a: area(id) })).sort((x, y) => x.n.localeCompare(y.n));
        const fill = () => {
          const words = q.value.toLowerCase().split(/\s+/).filter(Boolean), hits = all.filter((x) => words.every((wd) => (x.n + " " + x.id + " " + x.a).toLowerCase().includes(wd))).slice(0, 80);
          ul.replaceChildren(...(none && now ? [Object.assign(document.createElement("button"), { type: "button", className: "o clear", innerHTML: `<ha-icon icon="mdi:close-circle-outline"></ha-icon><span><b>None</b></span>`, onclick: () => { box.remove(); on(""); } })] : []),
            ...hits.map((x) => { const b = document.createElement("button"); b.type = "button"; b.className = "o"; b.setAttribute("role", "option"); b.setAttribute("aria-selected", String(x.id === now));
              b.innerHTML = `<ha-state-icon></ha-state-icon><span><b>${esc(x.n)}</b><small>${esc([x.a, x.id].filter(Boolean).join(" · "))}</small></span>`;
              const ic = b.querySelector("ha-state-icon"); ic.hass = this._h; ic.stateObj = this._h.states[x.id];
              b.onclick = () => { box.remove(); now = x.id; paint(); on(x.id); }; return b; }),
            ...(hits.length ? [] : [Object.assign(document.createElement("p"), { className: "nil", textContent: "Nothing found. Try another word." })]));
        };
        q.oninput = fill; fill(); box.append(q, ul); w.append(box); q.focus();
      };
      return w;
    }
    // a searchable list for long lists of choices: items are { v, n, sub, more }
    _finder(items, now, empty, hint, icon, on) {
      const w = document.createElement("div"); w.className = "pick";
      const cur = document.createElement("button"); cur.type = "button"; cur.className = "cur";
      const paint = () => { const x = items.find((y) => y.v === now);
        cur.innerHTML = `<ha-icon icon="${x ? icon : "mdi:magnify"}"></ha-icon><span><b>${esc(x ? x.n : now || empty)}</b>${x ? `<small>${esc(x.sub)}</small>` : ""}</span><ha-icon icon="mdi:chevron-down"></ha-icon>`; };
      paint(); w.append(cur);
      cur.onclick = () => {
        if (w.querySelector(".list")) { w.querySelector(".list").remove(); return; }
        const box = document.createElement("div"); box.className = "list";
        const q = document.createElement("input"); q.type = "search"; q.placeholder = hint; q.setAttribute("aria-label", hint);
        const ul = document.createElement("div"); ul.className = "opts"; ul.setAttribute("role", "listbox");
        const fill = () => {
          const words = q.value.toLowerCase().split(/\s+/).filter(Boolean), hits = items.filter((x) => words.every((wd) => `${x.n} ${x.sub} ${x.more || ""}`.toLowerCase().includes(wd)));
          // a name with the very words typed comes before one that only mentions them
          const said = words.join(" "), has = (x) => (x.n.toLowerCase().includes(said) ? 0 : 1); hits.sort((x, y) => has(x) - has(y)); hits.length = Math.min(hits.length, 120);
          ul.replaceChildren(...hits.map((x) => { const b = document.createElement("button"); b.type = "button"; b.className = "o"; b.setAttribute("role", "option"); b.setAttribute("aria-selected", String(x.v === now));
            b.innerHTML = `<ha-icon icon="${icon}"></ha-icon><span><b>${esc(x.n)}</b><small>${esc(x.sub)}</small></span>`;
            b.onclick = () => { box.remove(); now = x.v; paint(); on(x.v); }; return b; }),
            ...(hits.length ? [] : [Object.assign(document.createElement("p"), { className: "nil", textContent: "Nothing found. Try another word." })]));
        };
        q.oninput = fill; fill(); box.append(q, ul); w.append(box); q.focus();
      };
      return w;
    }
    _icon(now, on) {
      const w = document.createElement("div"); w.className = "row icon";
      const prev = document.createElement("ha-icon"); prev.icon = now || "mdi:shape-outline"; prev.setAttribute("icon", now || "mdi:shape-outline");
      const i = document.createElement("input"); i.type = "text"; i.value = (now || "").replace(/^mdi:/, ""); i.placeholder = "Automatic, or type: lamp";
      const dl = document.createElement("datalist"); dl.id = "ic" + Math.random().toString(36).slice(2); i.setAttribute("list", dl.id);
      for (const n of CV_ICONS) dl.append(new Option(n, n));
      i.onchange = () => { const v = i.value.trim(); const id = v ? (v.includes(":") ? v : "mdi:" + v.toLowerCase().replace(/\s+/g, "-")) : ""; prev.setAttribute("icon", id || "mdi:shape-outline"); on(id); };
      w.append(prev, i, dl); return w;
    }
    _swatches(now, on, none) {
      const w = document.createElement("div"); w.className = "sws";
      const opts = none ? ["", "none", ...CV_COLORS] : CV_SWATCH;
      for (const v of opts) {
        const b = document.createElement("button"); b.type = "button"; b.className = "sw" + (v === "none" ? " none" : "");
        b.style.setProperty("--c", v === "" ? "var(--ha-card-background, var(--card-background-color, #fff))" : v === "none" ? "transparent" : cvColor(v));
        b.setAttribute("aria-label", v === "" ? "The theme's" : v === "none" ? "See-through" : v); b.title = v === "" ? "The theme's" : v === "none" ? "See-through" : v[0].toUpperCase() + v.slice(1);
        if (v === "") b.innerHTML = `<ha-icon icon="mdi:palette-outline"></ha-icon>`;
        b.setAttribute("aria-pressed", String((now || "") === v)); b.onclick = () => on(v); w.append(b);
      }
      const own = document.createElement("label"); own.className = "sw own"; own.title = "Any colour"; own.setAttribute("aria-pressed", String(!!now && !opts.includes(now)));
      const ci = document.createElement("input"); ci.type = "color"; ci.setAttribute("aria-label", "Any colour"); if (/^#[0-9a-f]{6}$/i.test(now || "")) ci.value = now;
      ci.onchange = () => on(ci.value); own.append(ci); w.append(own);
      // the colours of your own that are on the card already
      const used = [...new Set((JSON.stringify(this._all).match(/"#[0-9a-f]{6}"/gi) || []).map((x) => x.slice(1, -1).toLowerCase()))].slice(0, 10);
      for (const v of used) { const b = document.createElement("button"), is = String(now || "").toLowerCase() === v; b.type = "button"; b.className = "sw"; b.style.setProperty("--c", v); b.title = `${v}, on this card already`; b.setAttribute("aria-label", b.title); b.setAttribute("aria-pressed", String(is)); b.onclick = () => on(v); if (is) own.setAttribute("aria-pressed", "false"); w.append(b); }
      return w;
    }
    // a pop-up starts with what fits the piece's device (its name is the title already); one designed before is kept
    _popupOn(p, set) { set({ tap_action: { action: "popup" }, popup: isObj(p.popup) ? p.popup : { pieces: p.entity ? cvFromEntity(this._h, p.entity, -1).slice(1) : [] } }); }
    _tapField(p, set) {
      const def = p.type === "room" ? (p.entity || p.area || p.lights ? "popup" : "none") : !p.entity ? "none" : p.type === "spot" ? (["light", "switch", "fan", "input_boolean", "siren", "humidifier"].includes(p.entity.split(".")[0]) ? "toggle" : "more-info") : CV_TAP[p.type] || "none";
      const steps = CV_FOR.slider.includes(String(p.entity || "").split(".")[0]), a = p.tap_action, now = a?.action || def, own = p.type === "room" && now === "popup" && !isObj(p.popup), f = this._field("When tapped", this._select(CV_TAPS.filter(([v]) => (v === "step" ? steps || now === v : p.entity || !["toggle", "more-info"].includes(v))), now,
        (v) => v === "popup" && p.type !== "room" ? this._popupOn(p, set) : set({ tap_action: v === def ? undefined : v === "navigate" ? { action: v, navigation_path: "" } : v === "url" ? { action: v, url_path: "https://" } : v === "perform-action" ? { action: v } : { action: v } })));
      if (own) f.append(Object.assign(document.createElement("small"), { textContent: "It opens a pop-up of its own with the room's readings, lights and devices." }),
        Object.assign(document.createElement("div"), { className: "acts", innerHTML: `<button type="button" class="b" data-do="roompop"><ha-icon icon="mdi:pencil-ruler"></ha-icon>Design your own instead</button>` }));
      else if (now === "popup") f.append(Object.assign(document.createElement("div"), { className: "acts", innerHTML: `<button type="button" class="b p" data-do="popup"><ha-icon icon="mdi:pencil-ruler"></ha-icon>Design the pop-up</button>` }),
        Object.assign(document.createElement("small"), { textContent: "You arrange it here, the same way as the card." }));
      if (now === "navigate") f.append(this._text(a?.navigation_path, (v) => set({ tap_action: { action: "navigate", navigation_path: v } }, { panel: false, group: "nav" })),
        Object.assign(document.createElement("small"), { textContent: "The end of the page's address, such as /dashboard-home/lights" }));
      if (now === "url") f.append(this._text(a?.url_path, (v) => set({ tap_action: { action: "url", url_path: v } }, { panel: false, group: "url" })));
      if (now === "step") { const by = this._text(a?.by == null ? "" : String(a.by), (v) => { const n = parseFloat(v.replace(",", ".")); set({ tap_action: { ...a, by: v.trim() === "down" ? "down" : Number.isFinite(n) ? n : undefined } }, { panel: false, group: "by" }); }); by.placeholder = "Up by the device's own step"; by.setAttribute("aria-label", "By how much");
        f.append(by, Object.assign(document.createElement("small"), { textContent: "By how much, such as 0.5 or 10. A minus, such as -0.5, goes down. It sets the temperature, brightness, volume or number of the piece's device." })); }
      if (now === "perform-action") {
        // every action Home Assistant has, the device's own kind first; it works on the piece's device
        const sv = this._h?.services || {}, d = String(p.entity || "").split(".")[0], cur = a?.perform_action || a?.service || "";
        const items = Object.keys(sv).sort((x, y) => (y === d) - (x === d) || x.localeCompare(y))
          .flatMap((dom) => Object.entries(sv[dom]).map(([k, v]) => ({ v: `${dom}.${k}`, n: v?.name || word(k), sub: word(dom), more: `${dom} ${k} ${v?.description || ""}` })));
        const sel = this._finder(items, cur, "Pick what to do", "Search, such as turn on or temperature", "mdi:play-circle-outline",
          (v) => set({ tap_action: { action: "perform-action", perform_action: v, ...(p.entity ? { target: { entity_id: p.entity } } : {}) } }));
        f.append(sel, Object.assign(document.createElement("small"), { textContent: p.entity ? "It works on the device this piece shows." : "Pick a device for this piece first, if the action needs one." })); }
      return f;
    }
    _showField(p, set) {
      const f = this._when("Show it", p.visibility, p, (v, o) => set({ visibility: v }, o), CV_SHOW);
      if (cvShowOf(p.visibility).k !== "always") f.append(Object.assign(document.createElement("small"), { textContent: "While it's hidden, the editor shows it faint." }));
      return f;
    }
    // when something holds: a device that is on, a reading above a number, a device that says something, or a phone
    _when(label, now, p, put, list) {
      const s = cvShowOf(now), opts = [...list, ...(s.k === "custom" ? [["custom", "A rule of its own (kept as it is)"]] : [])], S = this._h?.states || {};
      const f = this._field(label, this._select(opts, s.k, (v) => { if (v !== "custom") {
        const above = v === "above" || v === "below", num1 = ["sensor", "number", "input_number", "climate"], e = [s.e, p.entity].find((x) => x && (!above || num1.includes(x.split(".")[0])));
        put(cvShowTo(v, e, above ? (Array.isArray(s.n) ? 20 : s.n ?? 20) : v === "is" ? S[e]?.state : undefined)); } }));
      if (s.k === "is") {
        const st = S[s.e], known = st && this._known(st);
        f.append(this._entity(s.e, null, (v) => put(cvShowTo("is", v, S[v]?.state)), false));
        if (Array.isArray(known)) f.append(this._several([...new Set([...known, ...s.n])].map((k) => [k, this._fmtState(st, k)]), s.n, (_, all) => put(cvShowTo("is", s.e, all))));
        else if (st) f.append(Object.assign(this._text(s.n.join(", "), (v) => put(cvShowTo("is", s.e, v.split(",").map((q) => q.trim()).filter(Boolean)), { panel: false, group: "is" })), { ariaLabel: "What it says", placeholder: st.state }));
      }
      if (["on", "off", "above", "below"].includes(s.k)) {
        f.append(this._entity(s.e, ["on", "off"].includes(s.k) ? null : ["sensor", "number", "input_number", "climate"], (v) => put(cvShowTo(s.k, v, s.n))));
        if (s.k === "above" || s.k === "below") { const n = document.createElement("input"); n.type = "number"; n.value = s.n ?? ""; n.setAttribute("aria-label", "Number"); n.oninput = () => put(cvShowTo(s.k, s.e, n.value), { panel: false, group: "num" }); f.append(n);
          const v = Number(S[s.e]?.state); if (S[s.e] && Number.isFinite(v)) { const row = document.createElement("div"); row.className = "acts sev"; row.innerHTML = `<button type="button" class="b" aria-pressed="${Number(s.n) === v}">Now: ${esc(this._fmtState(S[s.e]))}</button>`; row.firstChild.onclick = () => put(cvShowTo(s.k, s.e, v)); f.append(row); } }
      }
      return f;
    }
    // how a piece moves
    _moveFields(p, set, S, extra) {
      const F = (l, ...e) => this._field(l, ...e);
      return [F("Movement", this._select([["", extra ? "As it was" : "Stands still"], ...(extra ? [["none", "Stands still"]] : []), ...CV_MOVES], p.motion || "", (v) => set({ motion: v || undefined, ...(v ? {} : { motion_speed: undefined, motion_while: undefined }) }))),
        p.motion && p.motion !== "none" ? F("Speed", S([["slow", "Slow"], ["", "Normal"], ["fast", "Fast"]], p.motion_speed || "", (v) => set({ motion_speed: v || undefined }))) : null];
    }
    // what a piece changes with a device: a list of rules, each with its own looks. Try it shows one now, whatever the device says
    _changeFields(p, i, set) {
      const F = (l, ...e) => this._field(l, ...e), S = (o, now, on) => this._seg(o, now, on), t = p.type, list = Array.isArray(p.changes) ? p.changes : [], out = [], has = (...k) => k.includes(t);
      const save = (l, o) => set({ changes: l.length ? l : undefined }, o), look = (v) => { this._card._try = v; this._card._redraw(); this._panel(); };
      list.forEach((c, n) => {
        const put = (patch, o) => save(list.map((x, k) => (k === n ? Object.fromEntries(Object.entries({ ...x, ...patch }).filter(([, v]) => v !== undefined && v !== "")) : x)), o), words = (k) => (v) => put({ [k]: v || undefined }, { panel: false, group: `ch${k}${i}-${n}` });
        const box = document.createElement("div"), key = `${i}:${n}`, on = this._card._try === key; box.className = "stg";
        box.append(this._when(`Change ${n + 1}`, c.when, p, (v, o) => put({ when: v }, o), CV_SHOW.slice(1).map(([k, l]) => [k, l.replace(/^Only (.)/, (_, a) => a.toUpperCase())])),
          ...[has("part", "card", "picture", "table") && !c.color ? null : F("Colour", this._swatches(c.color, (v) => put({ color: v || undefined }))),
            has("slider", "picture", "room", "spot", "line", "choice", "callout", "shape", "effect", "card") ? null : F("Background", this._swatches(c.background, (v) => put({ background: v || undefined }))),
            has("text", "name") ? F("Words", Object.assign(this._text(c.text, words("text"), t === "text"), { placeholder: "As they were" })) : has("reading", "button", "switch", "slider") ? F("Name", Object.assign(this._text(c.name, words("name")), { placeholder: "As it was" })) : null,
            has("icon", "button") || (p.with_icon && has("reading", "switch")) ? F("Icon", this._icon(c.icon, (v) => put({ icon: v || undefined }))) : null,
            has("picture") ? F("Picture", this._upload((v) => put({ image: v })), Object.assign(this._text(c.image, words("image")), { placeholder: "As it was" })) : null,
            has("media") ? F("Another file", this._upload((v) => put({ src: undefined, svg: undefined, ...v }), true), Object.assign(this._text(c.svg ? "" : c.src, words("src")), { placeholder: c.svg ? "A drawing" : "As it was, or a web address" })) : null,
            F("See-through", this._range(c.opacity == null ? null : 100 - c.opacity, 0, 95, 5, "%", "As it was", (v) => put({ opacity: 100 - v }, { panel: false, group: `cho${i}-${n}` }), () => put({ opacity: undefined }))),
            F("Turn", this._range(c.rotate ?? null, -180, 180, 1, "°", "As it was", (v) => put({ rotate: v }, { panel: false, group: `chr${i}-${n}` }), () => put({ rotate: undefined }))),
            ...this._moveFields(c, put, S, true)].filter(Boolean));
        const row = document.createElement("div"); row.className = "acts f"; row.innerHTML = `<button type="button" class="b" aria-pressed="${on}"><ha-icon icon="mdi:${on ? "eye-off-outline" : "eye-outline"}"></ha-icon>${on ? "Stop trying it" : "Try it"}</button><button type="button" class="b red"><ha-icon icon="mdi:delete-outline"></ha-icon>Remove</button>`;
        row.children[0].onclick = () => look(on ? null : key); row.children[1].onclick = () => { this._card._try = null; save(list.filter((_, k) => k !== n)); }; box.append(row); out.push(box);
      });
      const add = document.createElement("div"); add.className = "f"; add.innerHTML = `<button type="button" class="b"><ha-icon icon="mdi:plus"></ha-icon>Add a change</button><small>Such as red while the door is open, another picture while it rains, or spinning while the fan is on.</small>`;
      add.firstChild.onclick = () => save([...list, { when: cvShowTo("on", p.entity) }]); out.push(add); return out;
    }
  }
  if (!customElements.get("halcyon-canvas-studio")) customElements.define("halcyon-canvas-studio", CanvasStudio);
})();
