// What the theme editor knows, with no page and no Home Assistant calls in it, so tests/test_theme_model.mjs can run it in Node:
// its words, the settings it offers and which others go with each one, colours and contrast, and the made-up home in its
// preview. halcyon-theme-editor.js is the page.

// ---------- The words. One "key": "text", per line, the same rules as the EN table in halcyon-cards.js. After a change run
// python3 tests/check_languages.py --write
export const EN = {
    "themes.title": "Theme editor",
    "themes.menu": "Open the menu",
    "themes.back": "All themes",
    "themes.loading": "One moment",
    "themes.headline": "Make a look of your own",
    "themes.intro": "Start from any theme, change what you like and watch it on real cards. Nobody else sees anything until you save.",
    "themes.mine": "Your themes",
    "themes.mine_none": "Nothing here yet. Start from one of the themes below, or import a file.",
    "themes.start": "Start a new theme from",
    "themes.files": "From your own theme files",
    "themes.files_text": "These stay as they are. You can start a new theme from one.",
    "themes.community": "Community themes",
    "themes.community_text": "Mostly made by people in the community, and not built in. Nothing is asked from the internet until you press the button. You see what is in a theme before you import it.",
    "themes.community_show": "Show community themes",
    "themes.community_loading": "Loading the list",
    "themes.community_failed": "The list could not be loaded ({detail}). The same themes are on the Community themes page of the docs, as files.",
    "themes.community_tag": "Community theme",
    "themes.community_own": "Made by Halcyon, not built in",
    "themes.community_picture": "Picture for its light mode (put it in your www folder)",
    "themes.import": "Import a file",
    "themes.export": "Export",
    "themes.edit": "Edit",
    "themes.duplicate": "Duplicate",
    "themes.delete": "Delete",
    "themes.cancel": "Cancel",
    "themes.close": "Close",
    "themes.save": "Save",
    "themes.saving": "Saving",
    "themes.undo": "Undo",
    "themes.redo": "Redo",
    "themes.reset": "Reset",
    "themes.reset_all": "Reset all changes",
    "themes.reset_one": "Reset {name}",
    "themes.by": "by {name}",
    "themes.copy_name": "{name} copy",
    "themes.new_name": "My {name}",
    "themes.name": "Name",
    "themes.author": "Made by",
    "themes.author_hint": "Not needed. Shown under the name in the theme menu, and kept in the file when you share it.",
    "themes.rename_hint": "With a new name, people who picked this theme have to pick it again.",
    "themes.light": "Light",
    "themes.dark": "Dark",
    "themes.phone": "Phone",
    "themes.desktop": "Desktop",
    "themes.mode": "Light or dark",
    "themes.size": "Screen size",
    "themes.one_mode_light": "This theme is light only.",
    "themes.one_mode_dark": "This theme is dark only.",
    "themes.add_light": "Add a light version",
    "themes.add_dark": "Add a dark version",
    "themes.preview": "Preview with made-up devices",
    "themes.saved": "Saved. {name} is in the theme list now.",
    "themes.use": "Use it now",
    "themes.in_use": "You use this one",
    "themes.using": "You use {name} now.",
    "themes.deleted": "{name} is deleted.",
    "themes.imported.one": "{n} theme imported.",
    "themes.imported.other": "{n} themes imported.",
    "themes.draft": "You have changes to {name} that aren't saved.",
    "themes.draft_open": "Continue",
    "themes.draft_drop": "Throw away",
    "themes.unsaved": "Not saved yet",
    "themes.delete_title": "Delete {name}?",
    "themes.delete_text": "Anyone who uses it goes back to the standard theme. This can't be undone, so export it first if you may want it again.",
    "themes.replace_title": "Replace {name}?",
    "themes.replace_text": "You already have a theme with this name. Saving replaces it with this one.",
    "themes.replace": "Replace",
    "themes.import_title": "Import from {file}",
    "themes.import_go": "Import",
    "themes.import_again": "You already have a theme with this name.",
    "themes.import_clash": "This name is taken by another theme, so it gets a new one: {name}",
    "themes.import_both": "Keep both",
    "themes.import_replace": "Replace mine",
    "themes.import_skip": "Skip",
    "themes.left_out.one": "{n} setting left out, because it isn't safe or isn't a theme setting: {list}",
    "themes.left_out.other": "{n} settings left out, because they aren't safe or aren't theme settings: {list}",
    "themes.contrast": "Hard to read",
    "themes.contrast_ok": "All text is easy to read.",
    "themes.contrast_row": "{name}, {mode}: {ratio} to 1. It should be 4.5 or more.",
    "themes.fix": "Fix",

    // What went wrong
    "themes.error.name_empty": "Give the theme a name.",
    "themes.error.name_long": "That name is too long. Use {detail} characters at most.",
    "themes.error.name_bad": "That name can't be used. Use letters, numbers, spaces and - . ( ) only.",
    "themes.error.author_bad": "Under Made by, use a name of up to 60 letters and numbers.",
    "themes.error.builtin": "That is the name of one of Halcyon's own themes. Pick another name.",
    "themes.error.taken": "A theme in your own theme files has this name. Pick another name.",
    "themes.error.exists": "You already have a theme with this name.",
    "themes.error.full": "You have {detail} themes, which is the most Halcyon keeps. Delete one first.",
    "themes.error.gone": "That theme is no longer there. Someone else may have deleted it.",
    "themes.error.value_bad": "{detail} has a value that can't be used.",
    "themes.error.key_bad": "{detail} can't be the name of a setting.",
    "themes.error.too_many": "This theme has too many settings. {detail} is the most.",
    "themes.error.many_themes": "There are too many themes in this file. {detail} is the most.",
    "themes.error.too_big": "This file is too big. A theme file is {detail} KB at most.",
    "themes.error.not_yaml": "This file can't be read as a theme.",
    "themes.error.not_yaml_line": "This file can't be read as a theme. The problem is near line {detail}.",
    "themes.error.tag": "This file points to other files or secrets, which can't be imported. Import the file that has the theme itself.",
    "themes.error.no_themes": "There is no theme in this file.",
    "themes.error.not_a_theme": "This isn't a theme.",
    "themes.error.modes_bad": "Its light and dark parts can't be read.",
    "themes.error.empty": "There is nothing in it that a theme can use.",
    "themes.error.no_base": "It builds on {detail}, which isn't here. Import that theme first.",
    "themes.error.unauthorized": "Only an administrator can do this.",
    "themes.error.unknown": "Something went wrong: {detail}",

    // The groups
    "themes.group.colours": "Main colours",
    "themes.group.surfaces": "Page and cards",
    "themes.group.text": "Text",
    "themes.group.status": "Status colours",
    "themes.group.shape": "Corners, lines and shadows",
    "themes.group.space": "Spacing",
    "themes.group.type": "Letters",
    "themes.group.style": "Style and glass",
    "themes.group.charts": "Charts, tips and heating",
    "themes.group.tiles": "Coloured reading tiles",
    "themes.group.kinds": "Colours for kinds of device",
    "themes.group.photos": "Skies, photos and players",
    "themes.group.pages": "Home Assistant's menu and header",
    "themes.group.about": "Name and author",
    "themes.group.more": "Advanced: every other setting",
    "themes.more_text": "The rest of what this theme sets, and a few settings it leaves out, by the name they have in the file. Most people never need these.",
    "themes.unset": "Not set",
    "themes.more_find": "Find a setting",
    "themes.more_none": "No setting has that in its name.",

    // The settings, and a few words where the name alone doesn't say it
    "themes.set.halcyon-accent": "Accent",
    "themes.hint.halcyon-accent": "Bars, charts and links",
    "themes.set.halcyon-ink": "Text on the accent",
    "themes.set.halcyon-on": "Things that are on",
    "themes.hint.halcyon-on": "Lights, chips and main buttons",
    "themes.set.halcyon-on-ink": "Text on things that are on",
    "themes.set.halcyon-on-shadow": "Glow around things that are on",
    "themes.set.halcyon-nav-on": "The open tab",
    "themes.set.halcyon-nav-on-ink": "Text on the open tab",
    "themes.set.halcyon-accent-text": "Coloured text",
    "themes.set.halcyon-bg": "Page",
    "themes.set.lovelace-background": "Behind the cards",
    "themes.hint.lovelace-background": "Plain, soft light in your colours, or a picture",
    "themes.set.halcyon-scrim": "Shade behind an open dialog",
    "themes.set.halcyon-surface": "Cards",
    "themes.set.halcyon-surface-2": "Tiles inside cards",
    "themes.set.halcyon-line": "Lines",
    "themes.set.halcyon-text": "Main text",
    "themes.set.halcyon-text-2": "Second text",
    "themes.set.halcyon-muted": "Quiet text",
    "themes.set.halcyon-green": "Good",
    "themes.set.warning-color": "Warning",
    "themes.set.halcyon-warn-text": "Warning text",
    "themes.set.halcyon-red": "Problem",
    "themes.set.halcyon-orange": "Orange",
    "themes.set.halcyon-yellow": "Yellow",
    "themes.set.halcyon-cyan": "Light blue",
    "themes.set.halcyon-blue": "Blue",
    "themes.set.halcyon-purple": "Purple",
    "themes.set.halcyon-teal": "Teal",
    "themes.set.halcyon-badge": "Number badge",
    "themes.set.halcyon-badge-ink": "Text on the number badge",
    "themes.set.halcyon-chart-blue": "Neutral tips",
    "themes.set.halcyon-chart-green": "Good, or cheap",
    "themes.set.halcyon-chart-orange": "Take a look",
    "themes.set.halcyon-chart-red": "Bad, or a lot",
    "themes.set.halcyon-chart-cyan": "Cold and rain",
    "themes.set.halcyon-chart-yellow": "Mild",
    "themes.set.halcyon-chart-purple": "Sixth device in a chart",
    "themes.set.halcyon-chart-teal": "Upload, wind",
    "themes.hint.halcyon-chart-green": "These colours are also the dots of devices on the Energy card",
    "themes.set.halcyon-heat": "Heating",
    "themes.set.halcyon-cool": "Cooling",
    "themes.set.halcyon-tile-temp": "Temperature",
    "themes.hint.halcyon-tile-temp": "The text on these tiles is white, so keep them dark enough",
    "themes.set.halcyon-tile-hum": "Humidity",
    "themes.set.halcyon-tile-air": "Air quality",
    "themes.set.halcyon-tile-power": "Power",
    "themes.set.halcyon-tile-sky": "Sky and pressure",
    "themes.set.halcyon-tile-sun": "Sun",
    "themes.set.halcyon-tile-wind": "Wind",
    "themes.set.halcyon-tile-rain": "Rain",
    "themes.set.halcyon-tile-time": "Time",
    "themes.set.halcyon-tile-net": "Network",
    "themes.set.halcyon-tile-warn": "Warning",
    "themes.set.halcyon-pill": "Ends of buttons and chips",
    "themes.set.halcyon-circle": "Round buttons and icons",
    "themes.set.halcyon-round": "Round corners",
    "themes.set.halcyon-line-width": "Line thickness",
    "themes.set.halcyon-card-shadow": "Depth",
    "themes.hint.halcyon-card-shadow": "How cards and tiles stand out, in light and dark",
    "themes.set.halcyon-control-shadow": "Shadow under round play buttons",
    "themes.set.halcyon-pad": "Room inside cards",
    "themes.set.halcyon-gap": "Room between tiles",
    "themes.set.ha-section-grid-column-gap": "Space between cards",
    "themes.set.halcyon-zoom": "Size of everything on a card",
    "themes.hint.halcyon-zoom": "On Halcyon's cards. A card with a set height may cut off its last row when this is large",
    "themes.set.halcyon-font": "Font",
    "themes.set.halcyon-font-display": "Font of headings",
    "themes.set.halcyon-number-font": "Font of big numbers",
    "themes.set.halcyon-display-spacing": "Space between letters in headings",
    "themes.set.halcyon-weight-shift": "Thickness of all letters",
    "themes.set.halcyon-number-weight": "Thickness of big numbers",
    "themes.hint.halcyon-number-weight": "Temperatures, energy, readings. Your device's own font may have fewer steps",
    "themes.set.halcyon-label-case": "Small labels in capitals",
    "themes.set.halcyon-style": "Finer touches of",
    "themes.hint.halcyon-style": "Such as dotted bars in Dot, or frosted panels in Glass",
    "themes.set.halcyon-gradients": "Soft shine on coloured buttons",
    "themes.set.halcyon-less": "Show less on tiles",
    "themes.hint.halcyon-less": "Hides icons and extra lines, as Minimal does",
    "themes.set.halcyon-blur": "Blur behind glass",
    "themes.set.halcyon-glass-fill": "How solid glass dialogs are",
    "themes.hint.halcyon-glass-fill": "Home Assistant's own dialogs and menus. Halcyon's pop-ups stay clear",
    "themes.set.halcyon-kind-climate": "Heating and cooling",
    "themes.set.halcyon-kind-fan": "Fans and air",
    "themes.set.halcyon-kind-vacuum": "Vacuums and mowers",
    "themes.set.halcyon-kind-media": "TV and media",
    "themes.set.halcyon-kind-lock": "Locks and doors",
    "themes.set.halcyon-kind-ink": "Text on these colours",
    "themes.set.halcyon-lamp-colors": "Lights in their own colour",
    "themes.hint.halcyon-lamp-colors": "A light that is on takes the lamp's colour, and its room glows",
    "themes.set.halcyon-art-bg": "One colour for reading tiles",
    "themes.hint.halcyon-art-bg": "The coloured tiles in pop-ups and on the Energy card, and tiles that are busy in some styles",
    "themes.set.halcyon-shade": "Shade over photos and skies",
    "themes.hint.halcyon-shade": "Keep it dark: the text on it is white",
    "themes.set.halcyon-sky-panel": "Panels on a sky or photo",
    "themes.hint.halcyon-sky-panel": "Such as the next five days on the Weather card",
    "themes.set.halcyon-sky-line": "Lines around those panels",
    "themes.set.halcyon-sky-morning": "Morning sky",
    "themes.set.halcyon-sky-day": "Day sky",
    "themes.set.halcyon-sky-evening": "Evening sky",
    "themes.set.halcyon-sky-night": "Night sky",
    "themes.set.halcyon-sky-cloud": "Cloudy sky",
    "themes.set.halcyon-sky-rain": "Rainy sky",
    "themes.set.halcyon-sky-snow": "Snowy sky",
    "themes.set.halcyon-sky-storm": "Stormy sky",
    "themes.set.halcyon-sky-orb": "Sun and moon in drawn skies",
    "themes.set.halcyon-weather-sun": "Sun icon",
    "themes.set.halcyon-media-art": "Player without a picture",
    "themes.set.app-header-background-color": "Header",
    "themes.set.app-header-text-color": "Text in the header",
    "themes.set.sidebar-background-color": "Menu on the left",
    "themes.set.halcyon-menu-text": "Text in the menu",
    "themes.set.halcyon-menu-icon": "Icons in the menu",
    "themes.set.sidebar-text-color": "Text in the menu",
    "themes.set.sidebar-icon-color": "Icons in the menu",
    "themes.set.sidebar-selected-text-color": "The open page in the menu",
    "themes.set.sidebar-selected-icon-color": "Icon of the open page",
    "themes.set.success-color": "Good",
    "themes.set.error-color": "Problem",
    "themes.set.info-color": "Information",
    "themes.set.state-active-color": "Things that are on",
    "themes.set.primary-color": "Main colour",
    "themes.set.accent-color": "Second colour",
    "themes.set.primary-background-color": "Page",
    "themes.set.card-background-color": "Cards",
    "themes.set.divider-color": "Lines",
    "themes.set.primary-text-color": "Main text",
    "themes.set.secondary-text-color": "Quiet text",
    "themes.set.ha-card-border-radius": "Corners of cards",

    // Parts of a setting, and what a list offers
    "themes.code": "{name}, colour code",
    "themes.see_through": "{name}, how solid",
    "themes.stop": "{name}, colour {n} of 3",
    "themes.opt.asis": "As it is",
    "themes.opt.own": "Halcyon's own",
    "themes.opt.none": "None",
    "themes.opt.outline": "Thin outline",
    "themes.opt.soft": "Soft shadow",
    "themes.opt.raised": "Raised",
    "themes.opt.strong": "Strong shadow",
    "themes.opt.system": "Your device's own",
    "themes.opt.dots": "Doto (dots)",
    "themes.opt.glow": "Soft glow",
    "themes.opt.flat": "Plain",
    "themes.opt.light_top": "Soft light from the top",
    "themes.opt.light_corners": "Soft light in two corners",
    "themes.opt.picture": "A picture",
    "themes.opt.full": "Fully round",
    "themes.opt.some": "A little round",
    "themes.opt.square": "Square",
    "themes.picture": "The picture's address",
    "themes.picture_hint": "From your www folder, such as /local/beach.jpg",
    "themes.picture_bad": "Use an address on this Home Assistant, such as /local/beach.jpg",
    "themes.opt.plain": "Modern (none)",

    // The preview
    "themes.view": "What the preview shows",
    "themes.view.home": "Home",
    "themes.view.rooms": "Rooms",
    "themes.view.numbers": "Numbers",
    "themes.view.skies": "Skies",
    "themes.view.more": "More cards",
    "themes.view.popups": "Pop-ups",
    "themes.view.pages": "Menu",
    "themes.only_glass": "Only in the Glass style. Pick it above to use this",
    "themes.not_glass": "The Glass style draws its own light here, so this does nothing there",
    "themes.not_dot": "The Dot style has one thickness, so this does nothing there",
    "themes.demo.home": "Home",
    "themes.demo.energy": "Energy",
    "themes.demo.settings": "Settings",
    "themes.demo.living": "Living room",
    "themes.demo.name": "Sam",
    "themes.demo.light": "Reading lamp",
    "themes.demo.ceiling": "Ceiling",
    "themes.demo.heating": "Heating",
    "themes.demo.fan": "Air purifier",
    "themes.demo.vacuum": "Vacuum",
    "themes.demo.tv": "TV",
    "themes.demo.speaker": "Speaker",
    "themes.demo.song": "Evening walk",
    "themes.demo.band": "The Quiet Hours",
    "themes.demo.door": "Front door",
    "themes.demo.window": "Kitchen window",
    "themes.demo.alarm": "Alarm",
    "themes.demo.outside": "Outside",
    "themes.demo.temperature": "Temperature",
    "themes.demo.devices": "Devices",
    "themes.demo.curtain": "Curtains",
    "themes.demo.back_door": "Back door",
    "themes.demo.power": "Power now",
    "themes.demo.humidity": "Humidity",
    "themes.demo.battery": "Battery",
    "themes.demo.modes": "House mode",
    "themes.demo.day_mode": "Day",
    "themes.demo.evening_mode": "Evening",
    "themes.demo.night_mode": "Night",
    "themes.demo.calendar": "Family",
    "themes.demo.event_first": "Dentist",
    "themes.demo.event_second": "Dinner with friends",
    "themes.demo.person_first": "Mia",
    "themes.demo.map": "A map of the home",
    "themes.demo.kitchen": "Kitchen",
    "themes.demo.hall": "Hall",
    "themes.demo.bath": "Bathroom",
    "themes.demo.list": "Shopping",
    "themes.demo.milk": "Milk",
    "themes.demo.bread": "Bread",
    "themes.demo.coffee": "Coffee",
    "themes.demo.radio": "Morning radio",
    "themes.demo.jazz": "Jazz",
    "themes.demo.internet": "Internet",
    "themes.demo.router": "Router",
    "themes.demo.air": "Air quality",
    "themes.demo.sun": "Daylight",
    "themes.demo.wind": "Wind",
    "themes.demo.rain": "Rain today",
    "themes.demo.pressure": "Pressure",
    "themes.demo.time": "Running for",
    "themes.demo.readings": "Readings",
    "themes.demo.fridge": "Fridge",
    "themes.demo.washer": "Washing machine",
    "themes.demo.oven": "Oven",
    "themes.demo.boiler": "Boiler",
    "themes.demo.computer": "Computer",
    "themes.demo.notifications": "Notifications",
    "themes.demo.text": "Some quiet text about it",
    "themes.demo.link": "A link",
    "themes.demo.good": "Everything is up to date",
    "themes.demo.warning": "A battery is low",
    "themes.demo.problem": "A device is offline",
};
let WORDS = {}, TONGUE = "en";
export const setWords = (words, lang) => { WORDS = words || {}; TONGUE = Object.keys(WORDS).length ? lang : "en"; };
const pick = (table, lang, key, v) => { if (table[key] != null) return table[key]; if (v?.n == null) return undefined;
  let f = "other"; try { f = new Intl.PluralRules(lang).select(Number(v.n)); } catch { /* an odd language code */ } return table[`${key}.${f}`] ?? table[`${key}.other`]; };
export const say = (key, v) => String(pick(WORDS, TONGUE, key, v) ?? pick(EN, "en", key, v) ?? key).replace(/\{(\w+)\}/g, (m, k) => v?.[k] ?? m);
export const has = (key) => WORDS[key] != null || EN[key] != null;

// ---------- Colours. { r, g, b, a } from a hex code, rgb() or rgba(); null for anything else, such as a var() or a gradient
const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i, RGB = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+)(%?)\s*)?\)$/i;
const NAMED = { white: "#ffffff", black: "#000000", red: "#ff0000", transparent: "rgba(0, 0, 0, 0)" };
const ANY = /#[0-9a-f]{3,8}\b|rgba?\([^()]*\)/gi;
export const parse = (text) => {
  const t = NAMED[String(text ?? "").trim().toLowerCase()] || String(text ?? "").trim();
  let m = HEX.exec(t);
  if (m) { const h = m[1].length < 5 ? [...m[1]].map((c) => c + c).join("") : m[1], n = (i) => parseInt(h.slice(i, i + 2), 16); return { r: n(0), g: n(2), b: n(4), a: h.length > 6 ? n(6) / 255 : 1 }; }
  m = RGB.exec(t); if (!m) return null;
  return { r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : m[5] ? m[4] / 100 : +m[4] };
};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v)), byte = (v) => clamp(Math.round(v), 0, 255);
export const hex = (c) => "#" + [c.r, c.g, c.b].map((v) => byte(v).toString(16).padStart(2, "0")).join("");
export const write = (c) => (c.a >= 1 ? hex(c) : `rgba(${byte(c.r)}, ${byte(c.g)}, ${byte(c.b)}, ${+clamp(c.a, 0, 1).toFixed(3)})`);
const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
const light = (c) => { const [r, g, b] = [c.r, c.g, c.b].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const ratio = (x, y) => { const a = light(x), b = light(y); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };

// ---------- A theme: its settings, and modes: { light, dark }. A setting can be in a mode or shared by both
export const MODES = ["light", "dark"];
export const modesOf = (t) => MODES.filter((m) => t.modes?.[m]);
export const flat = (t, mode) => { const { modes, ...top } = t; return { ...top, ...(modes?.[mode] || {}) }; };
export const isHalcyon = (t) => [t, t.modes?.light, t.modes?.dark].some((x) => x?.["halcyon-surface"]);
export const copy = (t) => JSON.parse(JSON.stringify(t));
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// What the cards use for a setting a theme leaves out: another setting, or the value in the cards' own CSS
const SKY = { morning: ["#ffd2a8", "#f39b86", "#7d74c4"], day: ["#8fd0ff", "#4f97e6", "#2c5cb8"], evening: ["#ffb070", "#d1607d", "#4b3c8f"], night: ["#26306a", "#121638", "#0a0c22"],
  cloud: ["#a9b6c8", "#74839a", "#4a566b"], rain: ["#6d7f99", "#47566f", "#2b3447"], snow: ["#e4edf7", "#a9bcd4", "#6f829f"], storm: ["#4c4f6e", "#2d2f47", "#17182a"] };
export const gradient = (stops) => `linear-gradient(165deg, ${stops[0]} 0%, ${stops[1]} 48%, ${stops[2]} 100%)`;
export const stopsOf = (text) => { const m = /^linear-gradient\((.*)\)$/i.exec(String(text || "").trim()), c = m && m[1].match(ANY); return c?.length && c.every(parse) ? [c[0], c[Math.floor((c.length - 1) / 2)], c[c.length - 1]] : null; };
const CHART = { blue: "#8e9dff", green: "#7ee2a8", orange: "#ffb36b", red: "#ff7a90", cyan: "#6fd3ff", yellow: "#f5d76e", purple: "#c79bff", teal: "#5ec4b6" };
const ELSE = { "halcyon-on": ["halcyon-accent"], "halcyon-on-ink": ["halcyon-ink"], "halcyon-nav-on": ["halcyon-on"], "halcyon-menu-text": ["halcyon-text-2"], "halcyon-menu-icon": ["halcyon-muted"], "halcyon-nav-on-ink": ["halcyon-on-ink"], "halcyon-badge-ink": "#111111",
  "halcyon-kind-climate": "#1d727a", "halcyon-kind-fan": "#257450", "halcyon-kind-vacuum": "#3a6aa6", "halcyon-kind-media": "#a84a63", "halcyon-kind-lock": "#a5512f", "halcyon-kind-ink": "#ffffff",
  "halcyon-shade": "#0d1016", "halcyon-sky-panel": "rgba(12, 14, 20, 0.46)", "halcyon-sky-line": "rgba(255, 255, 255, 0.2)", "halcyon-weather-sun": "#ffc46b", "halcyon-media-art": gradient(["#8e9dff", "#7576ef", "#5b4fe0"]),
  "halcyon-pad": "1", "halcyon-gap": "1", "halcyon-zoom": "1", "halcyon-blur": "1", "halcyon-round": "1", "halcyon-weight-shift": "0", "halcyon-num-weight": "650", "halcyon-number-weight": ["halcyon-num-weight"], "halcyon-number-font": ["halcyon-num-font"], "halcyon-line-width": "1px", "halcyon-glass-fill": "80%",
  "halcyon-num-font": ["halcyon-font"], "halcyon-font-display": ["halcyon-font"], "ha-section-grid-column-gap": "8px", "ha-card-border-radius": "12px",
  "halcyon-pill": "999px", "halcyon-circle": "50%", "halcyon-on-shadow": "none", "halcyon-display-spacing": "-0.02em", "halcyon-heat": ["state-climate-heat-color", "#ff8a3d"], "halcyon-cool": ["state-climate-cool-color", "#4aa3ff"],
  ...Object.fromEntries(Object.entries(CHART).map(([k, c]) => [`halcyon-chart-${k}`, c])),
  "halcyon-tile-temp": ["halcyon-art-bg", "#d52a3a"], "halcyon-tile-hum": ["halcyon-art-bg", "#216ad4"], "halcyon-tile-air": ["halcyon-art-bg", "#127a5a"], "halcyon-tile-power": ["halcyon-art-bg", "#aa5520"], "halcyon-tile-sky": ["halcyon-art-bg", "#3462e6"], "halcyon-tile-sun": ["halcyon-art-bg", "#be4723"],
  "halcyon-tile-wind": ["halcyon-art-bg", "#8048e6"], "halcyon-tile-rain": ["halcyon-art-bg", "#b2317e"], "halcyon-tile-time": ["halcyon-art-bg", "#5a58da"], "halcyon-tile-net": ["halcyon-art-bg", "#1c7689"], "halcyon-tile-warn": "#c1452f",
  "halcyon-media-shade": ["halcyon-shade"], "halcyon-media-blur": "0.55", "halcyon-offline-line": ["halcyon-line"],
  ...Object.fromEntries(Object.entries(SKY).map(([k, s]) => [`halcyon-sky-${k}`, gradient(s)])) };
// Home Assistant's own colours, for a theme that isn't one of Halcyon's and leaves them out
export const PLAIN = {
  light: { "primary-color": "#009ac7", "accent-color": "#ff9800", "primary-text-color": "#141414", "secondary-text-color": "#5e5e5e", "primary-background-color": "#fafafa", "secondary-background-color": "#e5e5e5", "card-background-color": "#ffffff", "divider-color": "rgba(0, 0, 0, 0.12)", "success-color": "#43a047", "warning-color": "#ffa600", "error-color": "#db4437", "info-color": "#039be5" },
  dark: { "primary-color": "#009ac7", "accent-color": "#ff9800", "primary-text-color": "#e1e1e1", "secondary-text-color": "#9b9b9b", "primary-background-color": "#111111", "secondary-background-color": "#282828", "card-background-color": "#1c1c1c", "divider-color": "rgba(225, 225, 225, 0.12)", "success-color": "#43a047", "warning-color": "#ffa600", "error-color": "#db4437", "info-color": "#039be5" } };
for (const p of Object.values(PLAIN)) Object.assign(p, { "app-header-background-color": p["primary-background-color"], "app-header-text-color": p["primary-text-color"], "sidebar-background-color": p["card-background-color"], "sidebar-text-color": p["primary-text-color"],
  "sidebar-icon-color": p["secondary-text-color"], "sidebar-selected-text-color": p["primary-color"], "sidebar-selected-icon-color": p["primary-color"], "state-active-color": "#ffc107" });

/** The value a setting shows in one mode, with var(--other) followed, or "" when nothing says. */
export const value = (t, key, mode, depth = 0) => {
  let v = t.modes?.[mode]?.[key] ?? t[key];
  if (v == null) { const e = ELSE[key]; v = Array.isArray(e) ? (depth < 6 && value(t, e[0], mode, depth + 1)) || e[1] || "" : e ?? (isHalcyon(t) ? "" : PLAIN[mode]?.[key] ?? ""); }
  const m = /^var\(\s*--([\w-]+)\s*(?:,(.*))?\)$/.exec(v);
  return m && depth < 6 ? value(t, m[1], mode, depth + 1) || (m[2] || "").trim() : String(v);
};

// ---------- The settings the page offers. [key, kind, more]: colour (each: its own in light and dark), range, font, list,
// switch, gradient, depth, shadow
const C = (key, more) => [key, "colour", { each: true, ...more }], S = (key) => [key, "colour", {}], G = (key) => [key, "gradient", {}];
export const GROUPS = [
  { id: "colours", icon: "mdi:palette-outline", open: true, items: [C("halcyon-accent"), C("halcyon-ink"), C("halcyon-accent-text", { view: "pages" }), C("halcyon-on"), C("halcyon-on-ink"), ["halcyon-on-shadow", "choice", { options: "glow" }], C("halcyon-nav-on"), C("halcyon-nav-on-ink")] },
  { id: "surfaces", icon: "mdi:card-outline", items: [C("halcyon-bg"), ["lovelace-background", "backdrop", { not: "glass" }], C("halcyon-surface", { clear: true }), C("halcyon-surface-2", { clear: true }), C("halcyon-line", { clear: true }), C("halcyon-scrim", { clear: true, view: "pages" })] },
  { id: "text", icon: "mdi:format-color-text", items: [C("halcyon-text"), C("halcyon-text-2"), C("halcyon-muted")] },
  { id: "type", icon: "mdi:format-font", items: [["halcyon-font", "font", {}], ["halcyon-font-display", "font", {}], ["halcyon-number-font", "font", { view: "numbers" }], ["halcyon-weight-shift", "range", { min: -100, max: 150, step: 10, not: "dot" }],
    ["halcyon-number-weight", "range", { min: 200, max: 900, step: 50, not: "dot", view: "numbers" }], ["halcyon-label-case", "switch", { on: "uppercase", off: "none", view: "rooms" }],
    ["halcyon-display-spacing", "range", { min: -0.06, max: 0.12, step: 0.005, unit: "em" }]] },
  { id: "shape", icon: "mdi:rounded-corner", items: [["halcyon-round", "range", { min: 0, max: 1.6, step: 0.05, pct: true }], ["halcyon-pill", "choice", { options: "ends" }], ["halcyon-circle", "choice", { options: "circles" }], ["halcyon-line-width", "range", { min: 0, max: 4, step: 0.5, unit: "px" }], ["halcyon-card-shadow", "depth", { each: true }], ["halcyon-control-shadow", "shadow", { view: "popups" }]] },
  { id: "space", icon: "mdi:arrow-expand-horizontal", items: [["halcyon-pad", "range", { min: 0.3, max: 1.8, step: 0.05, pct: true }], ["halcyon-gap", "range", { min: 0.2, max: 2, step: 0.05, pct: true }],
    ["ha-section-grid-column-gap", "range", { min: 0, max: 40, step: 1, unit: "px" }], ["halcyon-zoom", "range", { min: 0.8, max: 1.25, step: 0.05, pct: true }]] },
  { id: "style", icon: "mdi:creation-outline", items: [["halcyon-style", "list", { options: ["", "mono", "mission", "tactile", "dot", "monochrome", "minimal", "condensed", "glass"] }], ["halcyon-gradients", "switch", { on: "on", off: "off" }], ["halcyon-less", "switch", { on: "on", off: null }],
    ["halcyon-blur", "range", { min: 0, max: 2, step: 0.1, pct: true, only: "glass", view: "popups" }], ["halcyon-glass-fill", "range", { min: 30, max: 100, step: 1, unit: "%", each: true, only: "glass", view: "pages" }]] },
  { id: "status", view: "numbers", icon: "mdi:traffic-light-outline", items: [C("halcyon-green"), C("warning-color"), C("halcyon-warn-text"), C("halcyon-red"), C("halcyon-orange"), C("halcyon-yellow"), C("halcyon-cyan"), C("halcyon-blue"), C("halcyon-purple"), C("halcyon-teal"), C("halcyon-badge", { view: "pages" }), C("halcyon-badge-ink", { view: "pages" })] },
  { id: "charts", view: "numbers", icon: "mdi:chart-timeline-variant", items: [...["green", "orange", "red", "cyan", "yellow", "purple", "teal", "blue"].map((k) => [`halcyon-chart-${k}`, "colour", k === "blue" ? { view: "popups" } : {}]), C("halcyon-heat"), C("halcyon-cool")] },
  { id: "tiles", view: "numbers", icon: "mdi:gauge", items: [C("halcyon-art-bg"), ...["temp", "hum", "air", "power", "sky", "sun", "wind", "rain", "time", "net", "warn"].map((k) => S(`halcyon-tile-${k}`))] },
  { id: "kinds", view: "rooms", icon: "mdi:devices", items: [S("halcyon-kind-climate"), S("halcyon-kind-fan"), S("halcyon-kind-vacuum"), S("halcyon-kind-media"), S("halcyon-kind-lock"), S("halcyon-kind-ink"), ["halcyon-lamp-colors", "switch", { on: "on", off: null }]] },
  { id: "photos", view: "skies", icon: "mdi:weather-partly-cloudy", items: [["halcyon-shade", "colour", { clear: true }], ["halcyon-sky-panel", "colour", { clear: true }], ["halcyon-sky-line", "colour", { clear: true }], ["halcyon-sky-orb", "switch", { on: null, off: "none", view: "home" }], S("halcyon-weather-sun"),
    ...Object.keys(SKY).map((k) => G(`halcyon-sky-${k}`)), G("halcyon-media-art")] },
  { id: "pages", view: "pages", icon: "mdi:dock-left", items: [C("app-header-background-color"), C("sidebar-background-color"), C("halcyon-menu-text"), C("halcyon-menu-icon")] },
];
// a theme that isn't one of Halcyon's: what Home Assistant itself reads
export const PLAIN_GROUPS = [
  { id: "colours", icon: "mdi:palette-outline", open: true, items: [C("primary-color"), C("accent-color"), C("state-active-color", { view: "home" })] },
  { id: "surfaces", icon: "mdi:card-outline", items: [C("primary-background-color"), C("card-background-color", { clear: true }), C("divider-color", { clear: true }), ["ha-card-border-radius", "range", { min: 0, max: 40, step: 1, unit: "px" }]] },
  { id: "text", icon: "mdi:format-color-text", items: [C("primary-text-color"), C("secondary-text-color")] },
  { id: "status", view: "pages", icon: "mdi:traffic-light-outline", items: [C("success-color"), C("warning-color"), C("error-color"), C("info-color")] },
  GROUPS.find((g) => g.id === "pages"),
];
// Settings the cards read that the page has no control for: they are under Advanced, by name, also when a theme leaves them out
export const RARE = ["halcyon-warn", "halcyon-num-font", "halcyon-num-weight", "halcyon-num-spacing", "halcyon-label-font", "halcyon-label-spacing", "halcyon-tile-shadow", "halcyon-well-shadow", "halcyon-nav-on-shadow", "halcyon-scrim-filter", "halcyon-net-up", "halcyon-ok-1", "halcyon-ok-ink", "halcyon-tv-1", "halcyon-tv-2",
  "halcyon-page", "halcyon-media-shade", "halcyon-media-blur", "halcyon-button-shadow", "halcyon-offline-line"];
export const groupsFor = (t) => (isHalcyon(t) ? GROUPS : PLAIN_GROUPS);

/** Cards that aren't in the preview, and why. Any other card has to be in CARDS (tests/test_theme_model.mjs checks it). */
export const NO_PREVIEW = { "halcyon-camera-card": "it needs a real camera, and its picture covers it", "halcyon-weather-backdrop-card": "its film lies behind a dashboard page, and the preview is not one" };

/** The part of the preview that shows a setting best, or "" when any does. */
export const viewOf = (group, [, , o]) => o.view || group.view || "";
/** The device whose card or pop-up in that part shows it, where it is only one or a few of them. */
const SEEN = { "halcyon-label-case": "calendar.halcyon_family", "halcyon-control-shadow": "media_player.halcyon_speaker", "halcyon-art-bg": "tiles", "halcyon-scrim": "dialog", "halcyon-heat": "climate.halcyon_heating", "halcyon-cool": "climate.halcyon_cooler", ...Object.fromEntries(Object.keys(CHART).map((k) => [`halcyon-chart-${k}`, k === "blue" ? "vacuum.halcyon_robot" : "sensor.halcyon_energy"])), "halcyon-lamp-colors": "light.halcyon_reading", "halcyon-warn-text": "alarm_control_panel.halcyon_alarm", "warning-color": "alarm_control_panel.halcyon_alarm", "halcyon-green": "alarm_control_panel.halcyon_alarm",
  "halcyon-sky-orb": "weather.halcyon_sky", "halcyon-shade": "media_player.halcyon_speaker", "halcyon-media-art": "media_player.halcyon_speaker", "halcyon-sky-panel": "weather.halcyon_day", "halcyon-sky-line": "weather.halcyon_day", "halcyon-weather-sun": "weather.halcyon_day",
  ...Object.fromEntries(["yellow", "orange", "cyan", "teal", "red"].map((c) => [`halcyon-${c}`, "map"])), ...Object.fromEntries(["blue", "purple"].map((c) => [`halcyon-${c}`, "rings"])), "halcyon-number-weight": "climate.halcyon_heating", "halcyon-number-font": "climate.halcyon_heating",
  ...Object.fromEntries(["halcyon-badge", "halcyon-badge-ink", "sidebar-background-color", "halcyon-menu-text", "halcyon-menu-icon", "sidebar-text-color", "sidebar-icon-color", "sidebar-selected-text-color", "sidebar-selected-icon-color", "app-header-background-color", "app-header-text-color"].map((k) => [k, "menu"])),
  ...Object.fromEntries(["surface-2", "text-2", "muted", "gradients", "gap", "less"].map((k) => [`halcyon-${k}`, "light.halcyon_lamp"])), ...Object.fromEntries(["climate", "fan", "vacuum", "media", "lock", "ink"].map((k) => [`halcyon-kind-${k}`, "climate.halcyon_heating"])),
  "halcyon-accent-text": "ha", "halcyon-glass-fill": "dialog" };
export const seenAt = (key) => SEEN[key] || (key.startsWith("halcyon-tile-") ? (/air|sky|wind|rain|net/.test(key) ? "more_tiles" : "tiles") : key.startsWith("halcyon-sky-") ? `weather.${key.slice(0, 8)}${key.slice(12)}`.replace("halcyon-", "halcyon_") : "");
/** Which device a card in the preview is about. */
export const about = (c) => (c.tiles ? (c.tiles[0].color ? "more_tiles" : "tiles") : c.media?.[0] || c.entity || c.alarm || c.weather || (c.pieces ? (c.pieces[0].type === "ring" ? "rings" : "map") : c.entities?.[0])) || "";
/** The themes.* words that say why a setting does nothing in this theme, or "". */
export const idle = (theme, o) => { const style = value(theme, "halcyon-style", "light") || value(theme, "halcyon-style", "dark"); return o.only && style !== o.only ? `themes.only_${o.only}` : o.not === style ? `themes.not_${o.not}` : ""; };

// Settings that go along with another. Plain: moves by as much as the first one did, so a hover colour stays a little lighter.
// "=": only while it is about the same colour, also inside a shadow or a gradient. "!": takes the same value
const ALONG = {
  "halcyon-accent": ["halcyon-accent-2", "halcyon-accent-3", "halcyon-accent-text", "=halcyon-on", "=halcyon-nav-on", "=halcyon-swatch", "=halcyon-on-shadow", "=halcyon-nav-on-shadow", "primary-color", "accent-color", "=color-1", "=energy-grid-consumption-color",
    ...["quiet", "normal"].flatMap((x) => ["resting", "hover", "active"].map((s) => `ha-color-fill-primary-${x}-${s}`)), ...["resting", "hover", "active"].map((s) => `ha-color-fill-primary-loud-${s}`), "ha-color-on-primary-normal",
    "=sidebar-selected-icon-color", "=state-active-color", "=state-climate-fan_only-color", "switch-checked-color", "switch-checked-button-color", "switch-checked-track-color", "bubble-accent-color", "=lovelace-background"],
  "halcyon-on": ["=halcyon-swatch", "=halcyon-on-shadow", "=state-active-color"],
  "halcyon-ink": ["=ha-color-on-primary-loud"],
  "halcyon-bg": ["halcyon-bg-2", "primary-background-color", "secondary-background-color", "app-header-background-color", "sidebar-background-color", "code-editor-background-color", ">lovelace-background"],
  "halcyon-surface": ["card-background-color", "ha-card-background", "md-menu-container-color", "md-sys-color-surface-container", "mdc-theme-surface", "ha-dialog-surface-background", "ha-section-background-color", "bubble-pop-up-background-color", "ha-badge-background-color"],
  "halcyon-surface-2": ["halcyon-surface-3", "md-sys-color-surface-container-high", "ha-color-form-background"],
  "halcyon-line": ["divider-color", "ha-card-border-color", "ha-badge-border-color"],
  "halcyon-text": ["halcyon-strong", "halcyon-text-2", "halcyon-text-3", "primary-text-color", "app-header-text-color", "md-list-item-label-text-color", "md-menu-item-label-text-color", "sidebar-selected-text-color"],
  "halcyon-muted": ["halcyon-faint", "secondary-text-color", "sidebar-text-color", "sidebar-icon-color", "=state-icon-color", "disabled-text-color"],
  "halcyon-green": ["success-color", "color-2"], "halcyon-orange": ["color-3"], "halcyon-cyan": ["color-4"], "halcyon-red": ["error-color", "color-5"], "halcyon-purple": ["color-6"], "halcyon-yellow": ["color-7"], "halcyon-teal": ["color-8"], "halcyon-blue": ["info-color"],
  "warning-color": ["halcyon-warn"], "halcyon-heat": ["!state-climate-heat-color"], "halcyon-cool": ["!state-climate-cool-color"],
  "halcyon-font": ["!halcyon-font-display", "!halcyon-label-font", "!halcyon-num-font", "!halcyon-number-font"],
  "ha-section-grid-column-gap": ["!ha-section-grid-row-gap", "!ha-view-sections-column-gap", "!ha-view-sections-row-gap"],
  "primary-background-color": ["=app-header-background-color", ">lovelace-background"], "card-background-color": ["!ha-card-background"],
  "primary-color": ["=accent-color", "=sidebar-selected-icon-color", "=sidebar-selected-text-color", "=state-active-color", "=switch-checked-color"], "primary-text-color": ["=app-header-text-color", "=sidebar-text-color"],
};
const near = (a, b) => Math.max(Math.abs(a.r - b.r), Math.abs(a.g - b.g), Math.abs(a.b - b.b)) <= 40;
const move = (c, from, to) => ({ r: c.r + to.r - from.r, g: c.g + to.g - from.g, b: c.b + to.b - from.b, a: Math.abs(c.a - from.a) < 0.005 ? to.a : c.a });
const moved = (text, from, to, only) => String(text).replace(ANY, (m) => { const c = parse(m); return c && (!only || near(c, from)) ? write(move(c, from, to)) : m; });
// the last colour of a page background is the page itself, the ones before it are the light on it
const lastMoved = (text, from, to) => String(text).replace(/(#[0-9a-f]{3,8}|rgba?\([^()]*\))\s*$/i, (m) => moved(m, from, to));

/** The theme with a setting changed, and the ones that go along with it. value null takes the setting out. Gives a new theme. */
export const put = (theme, key, val, mode, each) => {
  const t = copy(theme), old = value(theme, key, mode), at = t.modes?.[mode];
  const shared = !(at && key in at) && (key in t || !each || !at), spots = shared ? [t] : [at];
  // a setting for both modes that this theme happens to keep in each of them
  if (!each) for (const m of modesOf(t)) if (key in t.modes[m] && !spots.includes(t.modes[m])) spots.push(t.modes[m]);
  for (const s of spots) if (val == null) delete s[key]; else s[key] = String(val);
  if (val == null) return t;
  const from = parse(old), to = parse(val);
  for (const other of ALONG[key] || []) {
    const how = /^[=!>]/.test(other) ? other[0] : "", k = how ? other.slice(1) : other;
    for (const s of shared ? [t, ...modesOf(t).map((m) => t.modes[m])] : [at]) {
      if (!(k in s)) continue;
      if (how === "!") s[k] = String(val); else if (from && to) s[k] = how === ">" ? lastMoved(s[k], from, to) : moved(s[k], from, to, how === "=");
    }
  }
  return t;
};

/** One setting, and what goes along with it, as they were in another theme (the saved one). each: only in this mode. */
export const putBack = (theme, was, key, mode, each) => {
  const t = copy(theme), keys = [...(key === "halcyon-card-shadow" ? [...SHADOW_KEYS, "ha-card-box-shadow"] : [key]), ...(ALONG[key] || []).map((k) => k.replace(/^[=!>]/, ""))];
  for (const at of [null, ...(each ? [mode] : MODES)]) { const to = at ? t.modes?.[at] : t, from = (at ? was.modes?.[at] : was) || {}; if (to) for (const k of keys) if (k in from) to[k] = from[k]; else delete to[k]; }
  return t;
};

// Depth: the shadows of cards, tiles and wells in one choice, for light and dark together
const LINE = "inset 0 0 0 1px var(--halcyon-line)", RAISED = { light: ["255, 255, 255, 0.75", "150, 138, 120, 0.38"], dark: ["255, 255, 255, 0.035", "0, 0, 0, 0.5"] };
const raised = (m, n) => `-${n}px -${n}px ${Math.round(n * 2.4)}px rgba(${RAISED[m][0]}), ${n}px ${n}px ${Math.round(n * 2.6)}px rgba(${RAISED[m][1]})`;
export const DEPTHS = {
  none: () => ["none", "none", "none"],
  outline: () => [LINE, LINE, LINE],
  soft: (m) => (m === "dark" ? ["0 10px 34px rgba(0, 0, 0, 0.35)", "0 3px 10px rgba(0, 0, 0, 0.25)", "inset 0 1px 3px rgba(0, 0, 0, 0.35)"] : ["0 10px 30px rgba(40, 50, 90, 0.12)", "0 3px 10px rgba(40, 50, 90, 0.08)", "inset 0 1px 3px rgba(40, 50, 90, 0.1)"]),
  raised: (m) => [raised(m, 9), raised(m, 4), `inset 3px 3px 7px rgba(${RAISED[m][1]}), inset -3px -3px 7px rgba(${RAISED[m][0]})`],
};
const SHADOW_KEYS = ["halcyon-card-shadow", "halcyon-tile-shadow", "halcyon-well-shadow"];
export const depthOf = (t, mode) => Object.keys(DEPTHS).find((d) => DEPTHS[d](mode).every((v, i) => value(t, SHADOW_KEYS[i], mode) === value({ ...flat(t, mode), x: v }, "x", mode))) || "";
export const setDepth = (theme, depth) => {
  const t = copy(theme), list = modesOf(t);
  for (const m of list.length ? list : ["light"]) DEPTHS[depth](m).forEach((v, i) => { (list.length ? t.modes[m] : t)[SHADOW_KEYS[i]] = v; });
  t["ha-card-box-shadow"] = "var(--halcyon-card-shadow)";
  return t;
};
export const SHADOWS = { own: null, none: "none", soft: "0 4px 12px rgba(0, 0, 0, 0.18)", strong: "0 10px 28px rgba(0, 0, 0, 0.5)" };
// A few ready answers for a setting that is one value in CSS
export const CHOICES = {
  glow: { none: "none", glow: "0 4px 18px color-mix(in srgb, var(--halcyon-on, var(--halcyon-accent)) 45%, transparent)" },
  ends: { full: "999px", some: "12px", square: "0px" },
  circles: { full: "50%", some: "30%", square: "0%" },
};
// Behind the cards, made from the theme's own colours. The page colour stays last, so a new one is taken along (see ALONG)
const BACK = "lovelace-background", PICTURE = /^url\("(\/(?:local|static|halcyon_static|hacsfiles)\/[\w./ ?=&%-]*)"\)/, seeThrough = (t, key, mode, a) => { const c = parse(value(t, key, mode)); return c ? write({ ...c, a }) : "transparent"; };
export const BACKDROPS = {
  flat: (t, m, page) => page,
  light_top: (t, m, page) => `radial-gradient(1400px 700px at 50% -20%, ${seeThrough(t, "halcyon-accent", m, 0.28)} 0%, transparent 65%), ${page}`,
  light_corners: (t, m, page) => `radial-gradient(1100px 800px at 0% 0%, ${seeThrough(t, "halcyon-accent", m, 0.3)} 0%, transparent 62%), radial-gradient(1000px 800px at 100% 100%, ${seeThrough(t, "halcyon-purple", m, 0.26)} 0%, transparent 62%), ${page}`,
};
// the page's own colour as it is written now, a little lighter or darker than halcyon-bg in some themes
const pageOf = (t, mode) => { const last = /(#[0-9a-f]{3,8}|rgba?\([^()]*\))\s*$/i.exec(value(t, BACK, mode)); return last ? last[1] : value(t, isHalcyon(t) ? "halcyon-bg" : "primary-background-color", mode); };
/** Which of them a theme has: its name, "picture", or "" for one of its own. */
export const backdropOf = (t, mode) => { const v = value(t, BACK, mode); return PICTURE.test(v) ? "picture" : Object.keys(BACKDROPS).find((k) => BACKDROPS[k](t, mode, pageOf(t, mode)) === v) || ""; };
export const pictureOf = (t, mode) => PICTURE.exec(value(t, BACK, mode))?.[1] || "";
/** The same words as theme_file.py uses for an address: a picture that is on this Home Assistant. */
export const isPicture = (path) => /^\/(?:local|static|halcyon_static|hacsfiles)\/[\w./ ?=&%-]+$/.test(path) && !path.includes("..") && !path.includes("//");
/** What is behind the cards, in light and dark together. */
export const setBackdrop = (theme, kind, path) => {
  const t = copy(theme), list = modesOf(t);
  for (const m of list.length ? list : ["light"]) { const page = pageOf(theme, m); (list.length ? t.modes[m] : t)[BACK] = kind === "picture" ? `url("${path}") center / cover no-repeat, ${page}` : BACKDROPS[kind](theme, m, page); }
  return t;
};
const FALL = "-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif";
export const FONTS = { system: FALL, Figtree: `"Figtree", ${FALL}`, Nunito: `"Nunito", ui-rounded, ${FALL}`, "JetBrains Mono": "\"JetBrains Mono\", ui-monospace, Menlo, Consolas, monospace", dots: `"Doto", ${FALL}` };
/** The font in the list that a value stands for: by its first name, so a theme's own list of spare fonts doesn't matter. */
export const fontOf = (v) => { const first = String(v).split(",")[0].trim().replace(/["']/g, ""); return first === "-apple-system" ? "system" : first === "Doto" ? "dots" : FONTS[first] ? first : ""; };

/** The other mode for a theme that has only one: the same values, with light and dark colours changed places. */
export const addMode = (theme, base) => { const t = copy(theme), [have] = modesOf(t), want = have === "light" ? "dark" : "light"; t.modes = { light: null, dark: null, [have]: t.modes[have], [want]: { ...base.modes[want] } };
  for (const k of ["halcyon-accent", "halcyon-on", "halcyon-nav-on"]) if (k in t.modes[have] && k in t.modes[want]) { const v = t.modes[have][k]; Object.assign(t, put(t, k, v, want, true)); }
  return t; };

// ---------- Text that has to be easy to read: [what it's called, the text, what it is on]
const PAIRS = [["halcyon-text", "halcyon-text", "halcyon-surface"], ["halcyon-text", "halcyon-text", "halcyon-surface-2"], ["halcyon-text", "halcyon-text", "halcyon-bg"], ["halcyon-muted", "halcyon-muted", "halcyon-surface"], ["halcyon-muted", "halcyon-muted", "halcyon-surface-2"],
  ["halcyon-text-2", "halcyon-text-2", "halcyon-surface"], ["halcyon-ink", "halcyon-ink", "halcyon-accent"], ["halcyon-on-ink", "halcyon-on-ink", "halcyon-on"], ["halcyon-nav-on-ink", "halcyon-nav-on-ink", "halcyon-nav-on"], ["halcyon-accent-text", "halcyon-accent-text", "halcyon-surface"],
  ["halcyon-warn-text", "halcyon-warn-text", "halcyon-surface"], ["halcyon-badge-ink", "halcyon-badge-ink", "halcyon-badge"], ...["climate", "fan", "vacuum", "media", "lock"].map((k) => [`halcyon-kind-${k}`, "halcyon-kind-ink", `halcyon-kind-${k}`]),
  ["halcyon-menu-text", "halcyon-menu-text", "sidebar-background-color"]];
const PLAIN_PAIRS = [["primary-text-color", "primary-text-color", "card-background-color"], ["primary-text-color", "primary-text-color", "primary-background-color"], ["secondary-text-color", "secondary-text-color", "card-background-color"],
  ["app-header-text-color", "app-header-text-color", "app-header-background-color"], ["sidebar-text-color", "sidebar-text-color", "sidebar-background-color"]];
export const ENOUGH = 4.5;
/** What is hard to read: [{ mode, name, key, on, ratio }], the lowest ratio of each text. Colours it can't work out are left alone. */
export const unreadable = (t) => {
  const own = isHalcyon(t), out = [];
  for (const mode of modesOf(t).length ? modesOf(t) : ["light"]) {
    const page = parse(value(t, own ? "halcyon-bg" : "primary-background-color", mode)) || parse(mode === "dark" ? "#000" : "#fff"), low = new Map();
    for (const [name, key, on] of own ? PAIRS : PLAIN_PAIRS) {
      const f = parse(value(t, key, mode)), b = parse(value(t, on, mode)); if (!f || !b) continue;
      const under = over(b, over(page, { r: 255, g: 255, b: 255 })), r = ratio(over(f, under), under);
      if (r < ENOUGH - 0.005 && r < (low.get(name)?.ratio ?? 99)) low.set(name, { mode, name, key, on, ratio: r });
    }
    out.push(...low.values());
  }
  return out;
};
/** The same text colour, moved towards black or white until it reads. */
export const readable = (t, { mode, key, on }) => {
  const own = isHalcyon(t), page = parse(value(t, own ? "halcyon-bg" : "primary-background-color", mode)) || parse("#fff"), under = over(parse(value(t, on, mode)), page), f = over(parse(value(t, key, mode)), under);
  const ends = [{ r: 0, g: 0, b: 0, a: 1 }, { r: 255, g: 255, b: 255, a: 1 }].sort((x, y) => ratio(y, under) - ratio(x, under));
  for (let i = 1; i <= 50; i++) { const p = i / 50, c = over({ ...ends[0], a: p }, f), whole = parse(hex(c)); if (ratio(whole, under) >= ENOUGH) return hex(c); }
  return hex(ends[0]);
};

// a kind of weather and an hour for each drawn sky
const SKIES = { morning: ["partlycloudy", 8], day: ["sunny", 14], evening: ["partlycloudy", 19], night: ["clear-night", 23], cloud: ["cloudy", 14], rain: ["rainy", 14], snow: ["snowy", 14], storm: ["lightning", 14] };

// ---------- The preview: a made-up home, so every colour has something to show and no one's own devices are in a picture
export const demo = (real) => {
  const at = new Date(Date.now() - 12 * 60000).toISOString(), states = {}, w = (k) => say(`themes.demo.${k}`);
  const add = (id, state, name, attributes = {}) => { states[id] = { entity_id: id, state, attributes: { friendly_name: name, ...attributes }, last_changed: at, last_updated: at, context: {} }; };
  add("light.halcyon_lamp", "on", w("light"), { brightness: 170, supported_color_modes: ["color_temp"], color_mode: "color_temp", color_temp_kelvin: 3000, min_color_temp_kelvin: 2200, max_color_temp_kelvin: 6500 });
  add("light.halcyon_reading", "on", w("light"), { brightness: 200, supported_color_modes: ["hs"], color_mode: "hs", hs_color: [28, 72], rgb_color: [255, 157, 71] });
  add("light.halcyon_ceiling", "off", w("ceiling"), { supported_color_modes: ["brightness"] });
  add("climate.halcyon_heating", "heat", w("heating"), { hvac_action: "heating", temperature: 21.5, current_temperature: 19.8, hvac_modes: ["off", "heat", "cool"], min_temp: 7, max_temp: 30, target_temp_step: 0.5, supported_features: 385 });
  add("fan.halcyon_air", "on", w("fan"), { percentage: 50, percentage_step: 25, supported_features: 1 });
  add("vacuum.halcyon_robot", "cleaning", w("vacuum"), { battery_level: 72, supported_features: 16383 });
  add("media_player.halcyon_tv", "off", w("tv"), { device_class: "tv", supported_features: 152511 });
  add("media_player.halcyon_speaker", "playing", w("speaker"), { volume_level: 0.4, is_volume_muted: false, supported_features: 152511, media_title: w("song"), media_artist: w("band"), media_duration: 240, media_position: 96, media_position_updated_at: new Date().toISOString() });
  add("lock.halcyon_door", "locked", w("door")); add("binary_sensor.halcyon_window", "on", w("window"), { device_class: "window" });
  add("alarm_control_panel.halcyon_alarm", "armed_home", w("alarm"), { supported_features: 7, code_arm_required: false });
  add("sensor.halcyon_outside", "8.4", w("outside"), { device_class: "temperature", unit_of_measurement: "°C" }); add("sensor.halcyon_inside", "21.3", w("temperature"), { device_class: "temperature", unit_of_measurement: "°C" });
  add("weather.halcyon_sky", "partlycloudy", w("home"), { temperature: 8, humidity: 71, wind_speed: 14, wind_speed_unit: "km/h", temperature_unit: "°C", supported_features: 1 });
  add("lock.halcyon_back", "unlocked", w("back_door")); add("cover.halcyon_curtain", "open", w("curtain"), { current_position: 70, supported_features: 15, device_class: "curtain" });
  add("media_player.halcyon_screen", "playing", w("tv"), { device_class: "tv", volume_level: 0.3, supported_features: 152511, media_title: w("song") });
  add("sensor.halcyon_humidity", "46", w("humidity"), { device_class: "humidity", unit_of_measurement: "%" }); add("sensor.halcyon_battery", "72", w("battery"), { device_class: "battery", unit_of_measurement: "%" });
  add("sensor.halcyon_power", "840", w("power"), { device_class: "power", unit_of_measurement: "W" }); add("sensor.halcyon_energy", "3120", w("energy"), { device_class: "energy", unit_of_measurement: "kWh", state_class: "total_increasing" });
  add("sensor.halcyon_heat_energy", "910", w("heating"), { device_class: "energy", unit_of_measurement: "kWh", state_class: "total_increasing" }); add("sensor.halcyon_tv_energy", "240", w("tv"), { device_class: "energy", unit_of_measurement: "kWh", state_class: "total_increasing" });
  const kwh = { device_class: "energy", unit_of_measurement: "kWh", state_class: "total_increasing" };
  for (const k of ["fridge", "washer", "oven", "boiler", "computer", "light"]) add(`sensor.halcyon_${k}_energy`, "120", w(k), kwh);
  add("climate.halcyon_cooler", "cool", w("living"), { hvac_action: "cooling", temperature: 23, current_temperature: 25.6, hvac_modes: ["off", "heat", "cool"], min_temp: 7, max_temp: 30, target_temp_step: 0.5, supported_features: 385 });
  add("todo.halcyon_list", "2", w("list"), { supported_features: 15 }); add("binary_sensor.halcyon_internet", "on", w("internet"), { device_class: "connectivity" }); add("cover.halcyon_blind", "open", w("window"), { current_position: 40, supported_features: 15, device_class: "blind" });
  const rate = { device_class: "data_rate", unit_of_measurement: "Mbit/s", state_class: "measurement" }; add("sensor.halcyon_download", "212", w("internet"), rate); add("sensor.halcyon_upload", "38", w("internet"), rate); add("remote.halcyon_tv", "on", w("tv"), { supported_features: 0 });
  add("sensor.halcyon_light", "5400", w("sun"), { device_class: "illuminance", unit_of_measurement: "lx" }); add("sensor.halcyon_time", "1.4", w("time"), { device_class: "duration", unit_of_measurement: "h" });
  add("input_select.halcyon_mode", w("evening_mode"), w("modes"), { options: [w("day_mode"), w("evening_mode"), w("night_mode")] }); add("calendar.halcyon_family", "off", w("calendar"));
  add("person.halcyon_first", "home", w("person_first")); add("person.halcyon_second", "not_home", w("name"));
  for (const [id, sky] of Object.entries(SKIES)) add(`weather.halcyon_${id}`, sky[0], w("home"), { temperature: 8, humidity: 71, wind_speed: 14, wind_speed_unit: "km/h", temperature_unit: "°C", supported_features: 1 });
  const days = ["sunny", "partlycloudy", "rainy", "cloudy", "sunny"].map((condition, i) => ({ datetime: new Date(Date.now() + i * 864e5).toISOString(), condition, temperature: 9 + (i % 3), templow: 3 + (i % 2) }));
  // the same past every time, so a picture of the preview changes only with the theme
  const past = (m) => { const day = m.period === "day", step = day ? 864e5 : 36e5, out = {}; for (const [j, id] of (m.statistic_ids || []).entries()) { out[id] = []; for (let t = new Date(m.start_time).getTime(), i = 0; t < Date.now(); t += step, i++) { const wave = Math.sin(i / 3.2) + Math.sin(i / 1.7) / 2; out[id].push({ start: t, end: t + step, change: ((day ? 13 : 0.55) * (1 + wave / 4)) / (1 + j * 2.2), mean: num(states[id]?.state) * (1 + wave / 14) }); } } return out; };
  const num = (v) => parseFloat(v) || 0, soon = (d, h) => { const x = new Date(); x.setDate(x.getDate() + d); x.setHours(h, 0, 0, 0); return x.toISOString(); };
  const events = [["event_first", 1, 9], ["event_second", 2, 19]].map(([k, d, h]) => ({ summary: w(k), start: { dateTime: soon(d, h) }, end: { dateTime: soon(d, h + 1) } }));
  // what happened at home today: the vacuum came back and the front door was open for a while
  const day = (list) => { const t0 = new Date(Date.now() - 5 * 36e5), row = (state, h) => ({ s: state, lu: t0.getTime() / 1000 + h * 3600 }), was = { "vacuum.halcyon_robot": [row("docked", -30), row("cleaning", 1), row("docked", 2), row("cleaning", 4.8)], "lock.halcyon_back": [row("locked", -30), row("unlocked", 3)], "person.halcyon_first": [row("not_home", -30), row("home", 2.5)], "person.halcyon_second": [row("home", -30), row("not_home", 0.5)] };
    return Object.fromEntries((list || []).map((id) => [id, was[id] || [row(states[id]?.state ?? "unknown", -30)]])); };
  const items = [["milk", "needs_action"], ["bread", "needs_action"], ["coffee", "completed"]].map(([k, status]) => ({ uid: k, summary: w(k), status }));
  const quiet = () => new Promise(() => {}), none = async () => () => {};
  return Object.assign(Object.create(Object.getPrototypeOf(real)), real, {
    states, areas: {}, devices: {}, floors: {}, entities: Object.fromEntries(Object.keys(states).map((id) => [id, { entity_id: id, platform: "demo", labels: [] }])), user: { ...real.user, name: w("name") },
    // nothing in the preview reaches the home; only the person's own words for the cards are really asked for
    callService: async () => {}, callApi: async (_how, path) => (path.startsWith("calendars/") ? events : quiet()), callWS: (m) => (m.type === "halcyon/texts" ? real.callWS(m) : m.type === "recorder/statistics_during_period" ? Promise.resolve(past(m)) : m.type === "history/history_during_period" ? Promise.resolve(day(m.entity_ids)) : m.type === "repairs/list_issues" ? Promise.resolve({ issues: [] }) : m.type === "energy/get_prefs" ? Promise.resolve({ energy_sources: [], device_consumption: [] }) : quiet()),
    connection: { subscribeEvents: none, subscribeMessage: async (cb, m) => { if (m.type === "weather/subscribe_forecast") cb({ type: "daily", forecast: days }); if (m.type === "todo/item/subscribe") cb({ items }); if (m.type === "halcyon/health/known") cb({ known: {} }); return () => {}; }, sendMessagePromise: quiet, addEventListener() {}, removeEventListener() {} } });
};
// What the preview can show. In each: [columns of 12, the card, rows when not its own number, the hour a sky shows]
export const VIEWS = [["home", "mdi:home-outline"], ["rooms", "mdi:sofa-outline"], ["numbers", "mdi:chart-bar"], ["skies", "mdi:weather-partly-cloudy"], ["more", "mdi:view-grid-plus-outline"], ["popups", "mdi:card-outline"], ["pages", "mdi:dock-left"]];
export const POPUPS = ["light.halcyon_lamp", "climate.halcyon_heating", "media_player.halcyon_speaker", "vacuum.halcyon_robot", "sensor.halcyon_inside", "fan.halcyon_air", "cover.halcyon_curtain", "lock.halcyon_door"];
const cards = { home: (w) => [
  [8, { type: "halcyon-welcome-card", name: w("name"), weather: "weather.halcyon_sky", entities: ["sensor.halcyon_outside", "lock.halcyon_door"] }, 6],
  [4, { type: "halcyon-weather-card", entity: "weather.halcyon_sky", video: false }, 6],
  [8, { type: "halcyon-devices-card", title: w("devices"), columns: 3, tabs: false, search: false, entities: ["light.halcyon_lamp", "light.halcyon_ceiling", "climate.halcyon_heating", "fan.halcyon_air", "vacuum.halcyon_robot", "media_player.halcyon_tv"] }],
  [4, { type: "halcyon-climate-card", entity: "climate.halcyon_heating" }],
  [4, { type: "halcyon-light-card", entity: "light.halcyon_lamp" }],
  [4, { type: "halcyon-security-card", alarm: "alarm_control_panel.halcyon_alarm", entities: ["lock.halcyon_door", "binary_sensor.halcyon_window"] }],
  [4, { type: "halcyon-media-card", entity: "media_player.halcyon_speaker" }],
],
rooms: (w) => [
  [7, { type: "halcyon-devices-card", title: w("devices"), columns: 3, tabs: false, search: false, entities: ["climate.halcyon_heating", "fan.halcyon_air", "vacuum.halcyon_robot", "media_player.halcyon_screen", "lock.halcyon_back", "light.halcyon_ceiling"] }],
  [5, { type: "halcyon-room-card", name: w("living"), icon: "mdi:sofa", temperature: "sensor.halcyon_inside", humidity: "sensor.halcyon_humidity", entities: ["light.halcyon_reading", "media_player.halcyon_tv"], climate: "climate.halcyon_heating", shutters: ["cover.halcyon_curtain"], windows: ["binary_sensor.halcyon_window"] }],
  [7, { type: "halcyon-modes-card", title: w("modes"), entity: "input_select.halcyon_mode" }, 3],
  [5, { type: "halcyon-vacuum-card", entity: "vacuum.halcyon_robot" }],
  [7, { type: "halcyon-people-card", entities: ["person.halcyon_first", "person.halcyon_second"] }],
  [5, { type: "halcyon-agenda-card", entities: ["calendar.halcyon_family"], days: 7 }],
],
numbers: (w) => [
  [6, { type: "halcyon-energy-card", entity: "sensor.halcyon_energy", power: "sensor.halcyon_power", devices: ["heat", "tv", "fridge", "washer", "oven", "boiler", "computer", "light"].map((k) => `sensor.halcyon_${k}_energy`), top: 8, price: 0.25 }, 8],
  [3, { type: "halcyon-sensor-card", entity: "sensor.halcyon_inside", hours: 24 }], [3, { type: "halcyon-climate-card", entity: "climate.halcyon_heating" }],
  // a tile of each kind, in its own colour. A card has room for six
  [6, { type: "halcyon-adaptive-card", entity: "sensor.halcyon_inside", name: w("readings"), sections: ["tiles"], tiles: [{ entity: "sensor.halcyon_inside" }, { entity: "sensor.halcyon_humidity" }, { entity: "sensor.halcyon_power" }, { entity: "sensor.halcyon_light", name: w("sun") }, { entity: "sensor.halcyon_time", name: w("time") }, { entity: "sensor.halcyon_battery", warn: true, value: "8", unit: "%", level: 8, art: "battery", foot: w("warning") }] }],
  [6, { type: "halcyon-adaptive-card", entity: "sensor.halcyon_inside", name: w("readings"), sections: ["tiles"], tiles: [["air", "green", "42", "mdi:leaf"], ["pressure", "blue", "1012", "mdi:gauge"], ["wind", "purple", "14", "mdi:weather-windy"], ["rain", "pink", "3", "mdi:umbrella"], ["internet", "teal", "212", "mdi:wifi"]].map(([k, color, value, icon]) => ({ entity: "sensor.halcyon_humidity", name: w(k), color, value, icon, foot: "" })) }],
  [5, { type: "halcyon-climate-card", entity: "climate.halcyon_cooler" }],
  // the theme's fixed colours, by name, as cards, maps and rings of your own use them
  [7, { type: "halcyon-canvas-card", pieces: [{ type: "name", text: w("map"), at: [0, 0, 12, 1] },
    ...[["living", "yellow", [0, 1, 6, 4]], ["kitchen", "orange", [6, 1, 6, 4]], ["hall", "teal", [0, 5, 4, 3]], ["bath", "cyan", [4, 5, 4, 3]], ["back_door", "red", [8, 5, 4, 3]]].map(([name, color, at]) => ({ type: "room", name: w(name), entity: "light.halcyon_lamp", color_by: "state", color, fill_strength: 45, at })),
    ...[["light", "yellow", [1, 3, 1, 1]], ["heating", "orange", [8, 3, 1, 1]], ["speaker", "blue", [3, 3, 1, 1]], ["fan", "green", [10, 3, 1, 1]]].map(([, color, at]) => ({ type: "spot", entity: "light.halcyon_lamp", icon: "mdi:circle-small", color, at }))] }],
  [5, { type: "halcyon-canvas-card", pieces: ["accent", "green", "blue", "purple", "orange", "red"].map((color, i) => ({ type: "ring", entity: i % 2 ? "sensor.halcyon_battery" : "sensor.halcyon_humidity", color, at: [(i % 3) * 4, Math.floor(i / 3) * 4, 4, 4] })) }],
  [7, { type: "halcyon-security-card", alarm: "alarm_control_panel.halcyon_alarm", entities: ["lock.halcyon_door", "lock.halcyon_back", "binary_sensor.halcyon_window"] }],
],
skies: (w) => [
  [8, { type: "halcyon-welcome-card", name: w("name"), weather: "weather.halcyon_sky", player: true, media: ["media_player.halcyon_speaker"] }, 7],
  [4, { type: "halcyon-weather-card", entity: "weather.halcyon_day", video: false }, 7, 14],
  ...Object.entries(SKIES).map(([id, [, hour]]) => [3, { type: "halcyon-weather-card", entity: `weather.halcyon_${id}`, video: false, forecast: false }, 3, hour]),
],
more: (w) => [
  [12, { type: "halcyon-welcome-glass-card", name: w("name"), weather: "weather.halcyon_sky", entities: ["sensor.halcyon_outside", "lock.halcyon_door"] }, 5],
  [12, { type: "halcyon-right-now-card" }], [12, { type: "halcyon-health-card" }],
  [6, { type: "halcyon-today-card" }], [6, { type: "halcyon-todo-card", entity: "todo.halcyon_list" }],
  [6, { type: "halcyon-energy-tips-card", entity: "sensor.halcyon_energy", power: "sensor.halcyon_power", devices: ["sensor.halcyon_heat_energy", "sensor.halcyon_tv_energy"], tariff: { day_price: 0.25, night_price: 0.12, night_from: "23:00", night_to: "07:00" } }],
  [6, { type: "halcyon-network-card", download: "sensor.halcyon_download", upload: "sensor.halcyon_upload", online: "binary_sensor.halcyon_internet" }],
  [4, { type: "halcyon-shutters-card", name: w("living"), entities: ["cover.halcyon_curtain", "cover.halcyon_blind"] }], [4, { type: "halcyon-remote-card", entity: "remote.halcyon_tv", media: "media_player.halcyon_screen" }],
  [4, { type: "halcyon-favorites-card", favorites: ["radio", "jazz"].map((k) => ({ name: w(k), media_content_id: k, media_content_type: "music" })), speakers: ["media_player.halcyon_speaker"] }],
  [6, { type: "halcyon-diagram-card", title: w("map"), nodes: [{ name: w("internet"), icon: "mdi:web", entity: "binary_sensor.halcyon_internet", children: [{ name: w("router"), icon: "mdi:router-wireless", children: [{ name: w("tv"), icon: "mdi:television" }, { name: w("computer"), icon: "mdi:laptop" }] }] }] }, 7],
  [6, { type: "halcyon-page-card", title: w("living"), icon: "mdi:sofa", card: { type: "custom:halcyon-devices-card", columns: 2, tabs: false, search: false, entities: ["light.halcyon_lamp", "media_player.halcyon_tv", "fan.halcyon_air", "cover.halcyon_blind"] } }, 7],
],
popups: () => [], pages: () => [] };
export const CARDS = (view) => cards[view]((k) => say(`themes.demo.${k}`));
