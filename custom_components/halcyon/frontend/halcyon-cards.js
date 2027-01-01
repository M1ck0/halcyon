// Halcyon cards: ready-made dashboard cards in the Halcyon style. They show up in "Add card" with a visual editor.
// docs/cards/README.md lists them all; the Halcyon pop-up is in this file too. They work with any theme and look their best
// with a Halcyon one.
// Plain custom elements: each card redraws only when one of its own entities changes, and has no load animations.
(() => {
  if (window.__halcyonCards) return;
  window.__halcyonCards = true;

  const DOCS = "https://github.com/M1ck0/halcyon/blob/main/docs/", ADB_DOCS = `${DOCS}devices/android-tv-adb.md`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // whether a link may be opened: anything but a script, and data that is a page of its own
  const webUrl = (u) => { try { return !!u && !/^(javascript|data|vbscript):$/.test(new URL(u, location.href).protocol); } catch { return false; } };
  const num = (v, d = NaN) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
  // the start of an hour as Home Assistant's history counts hours: on the hour in UTC. That is the hour on the clock too, except
  // where the clock is half or three quarters of an hour off (India, Nepal, central Australia): there its hours start at half past
  const hourOf = (t = Date.now()) => Math.floor(+t / 36e5) * 36e5;
  const FMT = []; // a number format per count of decimals: making one is slow, using it isn't
  // signDisplay "negative": -0.4° with no decimals is 0°, not -0°. A browser from before 2023 doesn't know the word and writes -0
  // Numbers as the person set them in their Home Assistant profile (Number format), as Home Assistant's own cards write them:
  // their language's way, the device's, or one of the three fixed ways. NUMS.key changes when the profile does
  const NUMS = { key: "", lang: undefined, group: true };
  const numbersOf = (h) => {
    const l = h?.locale, f = l?.number_format, key = `${f}|${l?.language}`; if (!l || key === NUMS.key) return NUMS.key;
    const lang = f === "comma_decimal" ? "en-US" : f === "decimal_comma" ? "de" : f === "space_comma" ? "fr" : f === "system" ? undefined : f === "none" ? "en-US" : l.language;
    Object.assign(NUMS, { key, lang, group: f !== "none" }); FMT.length = 0; return key;
  };
  const numFmt = (d) => { const o = { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: NUMS.group }, of = (x) => { try { return new Intl.NumberFormat(NUMS.lang, x); } catch { return new Intl.NumberFormat(undefined, x); } };
    try { return new Intl.NumberFormat(NUMS.lang, { ...o, signDisplay: "negative" }); } catch { return of(o); } };
  const fmt = (n, d = 0) => (Number.isFinite(n) ? (FMT[d] ||= numFmt(d)).format(n) : "–");
  // a temperature with its degree sign, or a dash alone when there is none
  const deg = (v, d = 0) => (Number.isFinite(num(v)) ? `${fmt(num(v), d)}°` : "–");
  // hour and minute as the person set it in their Home Assistant profile (12 or 24 hours), else as their language does
  const hm = (h) => ({ hour: "2-digit", minute: "2-digit", ...(h?.locale?.time_format === "12" ? { hour12: true } : h?.locale?.time_format === "24" ? { hourCycle: "h23" } : {}) });
  // A picture's address inside url('...') in a style. Escaping for HTML alone isn't enough there: a quote, a bracket or a
  // backslash in the address would end the address early and break the rest of that style
  const cssUrl = (u) => esc(String(u).replace(/['"()\\\s]/g, (c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0").toUpperCase()));
  const ids = (list) => (list || []).map((x) => (typeof x === "string" ? x : x?.entity)).filter(Boolean);
  const item = (x) => (typeof x === "string" ? { entity: x } : x || {});
  // a power reading in watts, whatever unit its sensor has, and watts as text: 45 W, 1.25 kW (the unit never wraps away from its number)
  const wattsOf = (st) => { const n = num(st?.state); return Number.isFinite(n) ? n * ({ mW: 0.001, kW: 1000, MW: 1e6, GW: 1e9 }[st.attributes.unit_of_measurement] || 1) : null; };
  const wattText = (w) => { const a = Math.abs(w); return a >= 999.5 ? `${fmt(w / 1000, a >= 9995 ? 1 : 2)}\u00a0kW` : `${fmt(Math.round(w) || 0)}\u00a0W`; };
  // service data with {title}, {id} and the like filled in from an item; "{season}" alone keeps the number
  const fillData = (data, x) => {
    const out = {};
    for (const [k, v] of Object.entries(data || {})) {
      const one = typeof v === "string" && v.match(/^\{(\w+)\}$/);
      const val = one ? x[one[1]] : typeof v === "string" ? v.replace(/\{(\w+)\}/g, (_, n) => x[n] ?? "") : v;
      if (val !== undefined && val !== "") out[k] = val;
    }
    return out;
  };
  // "S1:E7" as "S1 · E7", with the numbers apart
  const episodeOf = (sub) => { const m = String(sub || "").match(/S(\d+)\s*[:.·]?\s*E(\d+)/i); return m ? { season: +m[1], episode: +m[2], label: `S${+m[1]} · E${+m[2]}` } : null; };
  const partOfDay = (h) => (h >= 5 && h < 11 ? "morning" : h >= 11 && h < 17 ? "day" : h >= 17 && h < 21 ? "evening" : "night");

  // ---------- The words on the cards and the pop-up. Every text a person can read goes in this table and is drawn with
  // say("key") or say("key", { name }): {name} in the text is filled in, and a key with .one and .other picks by { n }.
  // People can change any text, or use another language, with a file of their own with the same keys. A key it lacks shows in
  // English. After a change here run python3 tests/check_languages.py --write, which copies it to languages/en.json. What say() returns isn't escaped: escape a name you fill in, as you would anywhere else in a card's HTML.
  const EN = {
    // Used in many places
    "on": "On",
    "off": "Off",
    "open": "Open",
    "open_state": "Open",
    "close": "Close",
    "stop": "Stop",
    "lock": "Lock",
    "unlock": "Unlock",
    "run": "Run",
    "press": "Press",
    "mow": "Mow",
    "play": "Play",
    "pause": "Pause",
    "resume": "Resume",
    "next": "Next",
    "previous": "Previous",
    "rewind": "Rewind",
    "fast_forward": "Fast forward",
    "mute": "Mute",
    "volume": "Volume",
    "volume_up": "Volume up",
    "volume_down": "Volume down",
    "up": "Up",
    "down": "Down",
    "left": "Left",
    "right": "Right",
    "back": "Back",
    "home_key": "Home",
    "power": "Power",
    "remote": "Remote",
    "more": "More",
    "raise": "Raise",
    "lower": "Lower",
    "all": "All",
    "turn_on": "Turn on",
    "turn_off": "Turn off",
    "turn_on_name": "Turn {name} on",
    "turn_off_name": "Turn {name} off",
    "lock_name": "Lock {name}",
    "unlock_name": "Unlock {name}",
    "play_name": "Play {name}",
    "playing": "Playing",
    "playing_name": "Playing {name}",
    "paused": "Paused",
    "nothing_playing": "Nothing playing",
    "continue_watching": "Continue watching",
    "watched": "Watched",
    "film": "Film",
    "films": "Films",
    "series": "Series",
    "series_all": "Series",
    "episode": "Episode {e}",
    "season_episode": "Season {s} · Episode {e}",
    "offline": "Offline",
    "unknown": "Unknown",
    "loading": "Loading",
    "live": "Live",
    "home": "Home",
    "away": "Away",
    "inside": "Inside",
    "outside": "Outside",
    "humidity": "Humidity",
    "wind": "Wind",
    "rain": "Rain",
    "target": "Target",
    "speed": "Speed",
    "brightness": "Brightness",
    "battery": "Battery",
    "colour": "Colour",
    "colour.warm_white": "Warm white",
    "colour.soft_white": "Soft white",
    "colour.white": "White",
    "colour.blue": "Blue",
    "colour.purple": "Purple",
    "colour.pink": "Pink",
    "light.brightness": "{name}, brightness",
    "light.temperature": "Colour temperature",
    "light.effect": "Effect",
    "light.next": "The slider sets: {now}. Press to switch to: {next}",
    "room": "Room",
    "people": "People",
    "now": "Now",
    "today": "Today",
    "tomorrow": "Tomorrow",
    "yesterday": "Yesterday",
    "days": "{n} days",
    "ago.now": "just now",
    "ago.min": "{n} min ago",
    "ago.h": "{n} h ago",
    "ago.days": "{n} days ago",
    "count_on": "{n} on",
    "open_count": "{n} open",
    "all_off": "All off",
    "ok": "OK",
    "loading_now": "Loading…",
    "not_available": "{name} is not available",
    "range.24h": "24 h",
    "range.7d": "7 days",
    "range.30d": "30 days",
    "range.24h_short": "24h",
    "range.7d_short": "7d",
    "range.30d_short": "30d",
    "range.1h": "1 h",
    // A card that could not be drawn says so in its place. {name} is the card, such as Weather card
    "oops.title": "{name} could not be drawn",
    "oops.file": "{name} could not be loaded",
    "oops.file_help": "Its file did not arrive. The card tries again by itself.",
    "oops.old": "Halcyon was updated",
    "oops.old_help": "Reload this page to see this card.",
    "oops.reload": "Reload",
    "oops.help": "Check the card's settings. If they look right, run Halcyon.report() in the browser console and add it to an issue.",
    // The Room card's climate and shade block
    "shutters": "Shutters",
    "climate.line": "Climate",
    "shutters.pos": "{n} · {pos}%",
    "shutters.open": "{n} of {all} open",
    "shade": "Shade",
    "window.open": "{name} open",
    "windows.open": "{n} windows open",
    "windows": "Windows",
    "windows.closed": "All closed",
    "window.stays": "{name} open · down waits",
    "window.heating": "Window open · heating wasted",
    "window.cooling": "Window open · cooling wasted",
    "door.waits": "{name} is open, so it stays up",
    "tap_to_open": "Tap to open",
    "tap_again": "Tap again to confirm",
    "show_all": "Show all",
    "show_fewer": "Show fewer",
    "nothing_here": "Nothing here",
    "no_entity": "No entity",
    "missing": "{id} is not in Home Assistant. Check the ID, or pick it in the card editor.",
    // The weather in a word or two, by Home Assistant's name for it
    "wx.clear-night": "Clear",
    "wx.cloudy": "Cloudy",
    "wx.exceptional": "Unusual",
    "wx.fog": "Fog",
    "wx.hail": "Hail",
    "wx.lightning": "Thunder",
    "wx.lightning-rainy": "Storms",
    "wx.partlycloudy": "Partly cloudy",
    "wx.pouring": "Heavy rain",
    "wx.rainy": "Rain",
    "wx.snowy": "Snow",
    "wx.snowy-rainy": "Sleet",
    "wx.sunny": "Sunny",
    "wx.windy": "Windy",
    "wx.windy-variant": "Windy",
    // Weather card. compass: the eight directions from north, clockwise, with a space between them
    "weather": "Weather",
    "weather.hi_lo": "H {hi}° · L {lo}°",
    "weather.hi": "H {hi}°",
    "weather.waiting": "Waiting for the forecast",
    "weather.daylight": "Daylight",
    "compass": "N NE E SE S SW W NW",
    "wind.light": "Light wind",
    "wind.breezy": "Breezy",
    "wind.windy": "Windy",
    "wind.strong": "Strong wind",
    "wind.from": "from {dir}",
    "rain.from": "Rain from {time}, about {mm}",
    "rain.about": "About {mm} of rain",
    "rain.none_today": "No rain for the rest of the day",
    "rain.dry_day": "Dry all day",
    "rain.heavy": "Heavy rain expected",
    "rain.steady": "Steady rain expected",
    "rain.light": "Light rain expected",
    "rain.none": "No rain expected",
    "air.dry": "Dry air",
    "air.comfortable": "Comfortable",
    "air.humid": "Humid",
    "air.very_humid": "Very humid",
    "tip.umbrella": "Take an umbrella",
    "tip.cold": "Cold day, wrap up warm",
    "tip.windy": "Windy, secure loose things outside",
    "tip.laundry": "Good day to dry laundry outside",
    "tip.walk": "Dry day, good for a walk",
    // Welcome card. sky is the weather as above, sky_low the same in small letters
    "greet.morning": "Good morning",
    "greet.afternoon": "Good afternoon",
    "greet.evening": "Good evening",
    "greet.night": "Good night",
    "welcome.outside": "It's {t}° and {sky_low} outside.",
    "welcome.lights_on.one": "{n} light is on.",
    "welcome.lights_on.other": "{n} lights are on.",
    "welcome.lights_off": "All the lights are off.",
    "notifications": "Notifications",
    "open_menu": "Open the menu",
    "now.running": "Running",
    "now.nothing_on": "Nothing on",
    "now.colder": "Colder than you like",
    "now.warmer": "Warmer than you like",
    "now.repairs": "Repairs",
    "now.updates": "Updates",
    "now.ready": "{n} ready",
    "now.all_good": "Everything looks good",
    // Right now card
    "now.title": "Right now",
    "now.quiet": "Nothing going on right now",
    "now.and_more": "And {n} more",
    "now.open_for": "Open for {time}",
    "now.unlocked_for": "Unlocked for {time}",
    "now.open_heating": "Open while heating",
    "now.open_cooling": "Open while cooling",
    "now.least": "at least {time}",
    "now.leak": "Water leak",
    "now.smoke": "Smoke",
    "now.gas": "Gas",
    "now.carbon_monoxide": "Carbon monoxide",
    "now.doors": "{n} doors and windows open",
    "now.longest": "Longest for {time}",
    "now.lights.one": "{n} light on",
    "now.lights.other": "{n} lights on",
    "now.all_off": "Turn all off",
    "now.lights_title": "Lights on",
    "now.lights_off": "These lights are off.",
    "now.playing": "Playing on {n} players",
    "now.playing_title": "Playing now",
    "now.doors_title": "Open doors and windows",
    "now.offline": "Offline: it can't warn you",
    "now.offline_many": "{n} of its sensors can't warn you",
    "now.offline_title": "Sensors that are offline",
    // Health card
    "health.title": "Health check",
    "health.fine": "Everything is working",
    "health.fine_else": "Everything else is working",
    "health.see_rest": "Tap to see what isn't",
    "health.look.one": "{n} thing needs a look",
    "health.look.other": "{n} things need a look",
    "health.known_count.one": "{n} you know about",
    "health.known_count.other": "{n} you know about",
    "health.known_title": "You know about these",
    "health.offline": "Offline",
    "health.offline_for": "Offline for {time}",
    "health.hub_for": "All {n} devices offline for {time}",
    "health.battery": "Battery at {n}%",
    "health.battery_low": "Battery low",
    "health.try_hub": "Check that the hub has power and is connected to your network, then restart it.",
    "health.try_safety": "It can't warn you until it is back. Check its power, or change its battery.",
    "health.try_battery_offline": "Its battery is probably empty. Change it, then wait a few minutes.",
    "health.try_quiet": "Check that it is switched on, also at the wall.",
    "health.try_power": "Check that it has power, then turn it off and on again.",
    "health.try_battery": "Change or charge its battery soon.",
    "health.backup": "Automatic backup",
    "health.backup_failed": "The last one failed",
    "health.backup_failed_since": "It failed. The last good one was {time} ago",
    "health.backup_old": "The last one was {time} ago",
    "health.try_backup": "Open Backups to see what went wrong, and make a backup now.",
    "health.backups": "Backups",
    "health.repair": "Home Assistant found this to fix",
    "health.repair_now": "Home Assistant says this needs fixing now",
    "health.try_repair": "Open Repairs. It says what is wrong, and often fixes it for you.",
    "health.device": "Device page",
    "health.integration": "Integration page",
    "health.repairs": "Repairs",
    "health.batteries": "Batteries",
    "health.know": "I know about this",
    "health.know_name": "I know about this: {name}",
    "health.unknow": "Count it again",
    "health.unknow_name": "Count it again: {name}",
    "health.known_said": "{name} no longer counts",
    "health.unknown_said": "{name} counts again",
    "health.failed": "Couldn't save that. Check the connection and try again.",
    "today.title": "Today at home",
    "today.hours_title.one": "The last hour",
    "today.hours_title.other": "The last {n} hours",
    "today.quiet": "Nothing to tell yet today",
    "today.quiet_hours.one": "Nothing to tell from the last hour",
    "today.quiet_hours.other": "Nothing to tell from the last {n} hours",
    "today.no_history": "Home Assistant keeps no history here, so this list starts when the page opens.",
    "today.activity": "Activity",
    "today.last": "last {time}",
    "today.came.one": "Came home",
    "today.came.other": "Came home {n} times",
    "today.left.one": "Left",
    "today.left.other": "Left {n} times",
    "today.opened.one": "Opened",
    "today.opened.other": "Opened {n} times",
    "today.unlocked.one": "Unlocked",
    "today.unlocked.other": "Unlocked {n} times",
    "today.finished.one": "Finished",
    "today.finished.other": "Finished {n} times",
    "today.ran.one": "Stopped running",
    "today.ran.other": "Ran {n} times",
    "today.ran_for": "Ran for {time}",
    "today.cleaned.one": "Back from cleaning",
    "today.cleaned.other": "Back from cleaning {n} times",
    "today.mowed.one": "Back from mowing",
    "today.mowed.other": "Back from mowing {n} times",
    "today.armed": "Armed",
    "today.times": "{what}, {n} times",
    "today.still_open": "{what}, still open",
    "today.still_unlocked": "{what}, still unlocked",
    "today.still": "{what}, still going on",
    "today.longest": "{what}, longest {time}",
    "today.lasted": "{what}, for {time}",
    "today.gone": "Went offline",
    "today.gone_for": "Offline for {time}, then back",
    "today.back": "Back online",
    "today.offline_times": "Offline {n} times",
    "today.offline_times_back": "Offline {n} times, then back",
    "today.hub_gone": "All {n} devices went offline",
    "today.hub_back": "All {n} devices are back",
    "glance.label": "Glance screen. Touch to go back",
    "glance.more": "{n} more",
    // What's playing, on the Welcome card
    "np.title": "Now playing",
    "np.choose": "Choose a source",
    "np.choose_on_tv": "Choose a source on the TV",
    "np.resume_from": "Resume from {time}",
    "np.left": "{time} left",
    "np.left_about": "About {time} left",
    "np.left_under": "Under a minute left",
    "np.ends": "ends {time}",
    "np.next": "Next",
    "np.back10": "Back 10 seconds",
    "np.forward10": "Forward 10 seconds",
    // Media card with detail: true, what you watched
    "watch.title": "Media",
    "watch.yours": "Your films and series",
    "watch.titles.one": "{n} title",
    "watch.titles.other": "{n} titles",
    "watch.in_progress": "{n} in progress",
    "watch.none": "Nothing watched yet",
    "watch.again": "Watch again",
    "watch.resume_ep": "Resume {ep}",
    "watch.playing_tv": "Playing on TV",
    "watch.paused_tv": "Paused on TV",
    "watch.on_tv": "On TV now",
    "watch.in": "{time} in",
    "watch.stopped": "Stopped at {time}",
    "watch.just_now": "Just now",
    // Climate card. hvac: what it is doing, hvac_to: the same above the target, mode: its modes
    "climate.set": "Set to",
    "climate.set_to": "Set to {t}°",
    "hvac.heating": "Heating",
    "hvac.cooling": "Cooling",
    "hvac.idle": "Idle",
    "hvac.off": "Off",
    "hvac.drying": "Drying",
    "hvac.fan": "Fan",
    "hvac.preheating": "Preheating",
    "hvac.defrosting": "Defrosting",
    "hvac_to.heating": "Heating to",
    "hvac_to.cooling": "Cooling to",
    "hvac_to.drying": "Drying at",
    "hvac_to.fan": "Fan at",
    "hvac_to.idle": "Holding",
    "mode.off": "Off",
    "mode.heat": "Heat",
    "mode.cool": "Cool",
    "mode.heat_cool": "Heat/Cool",
    "mode.auto": "Auto",
    "mode.dry": "Dry",
    "mode.fan_only": "Fan",
    // Speakers that play together, on the Media card and in a player's pop-up
    "group.title": "Play together",
    "group.in": "In this group",
    // Favourites card
    "fav.title": "Favourites",
    "fav.play_on": "Play on",
    "fav.play_name_on": "Play {name} on",
    "fav.play_on_n": "Play on {n}",
    "fav.this": "Playing this",
    "fav.free": "Free",
    "fav.pick": "Pick speakers",
    "fav.several": "Pick several",
    "fav.everywhere": "Everywhere",
    "fav.no_speakers": "No speakers found. Add some under Speakers to pick from.",
    "fav.empty": "Add favourites in the card editor: pick a playlist, a station or an album from your media.",
    "fav.gone": "{name} isn't in Home Assistant any more.",
    "fav.no_links": "{name} can't play links from Home Assistant.",
    "fav.cant_play": "{name} can't play this.",
    "fav.only_youtube": "{name} opens YouTube, but can't start a particular video or playlist from Home Assistant.",
    "fav.cast_cant_open": "Google Cast can't open {app}. Use this TV's Android TV Remote or ADB player instead.",
    "fav.cant_open": "{name} can't open {app} from Home Assistant.",
    "fav.cant_open_listed": "{name} can't open {app} from Home Assistant: it isn't in the TV's app list.",
    "fav.one": "Favourite",
    "button.done": "{name}, done",
    "modes.empty": "Add some scenes or scripts, or pick a dropdown helper",
    "modes.not_now": "No button fits its conditions right now",
    "modes.failed": "Couldn't run {name}: {error}",
    "modes.ran": "Ran {name}",
    // People card
    "people.places": "People and places",
    "people.map": "Map",
    "people.zones": "Places",
    "people.none": "No people set up",
    "people.no_one": "No one to show",
    "people.add": "Add a person with a phone in Settings, People",
    "people.all_home": "Everyone is home",
    "people.some_away": "{n} of {all} away",
    "people.home_count": "{n} home",
    "people.nobody_home": "Nobody home",
    "people.is_home": "{name} is home",
    "people.is_away": "{name} is away",
    "people.is_at": "{name} is at {place_low}",
    "people.since": "Since {ago}",
    "people.left": "{km} from home · left {ago}",
    "people.from_home": "From home",
    "people.km_away": "{km} away",
    "people.battery": "Phone battery",
    "people.route": "Route on the map",
    "people.radius": "{m} m radius",
    "people.here": "{n} here",
    "people.nobody_here": "nobody here",
    // Security card. arm: the alarm's buttons, alarm: its state
    "security.closed": "Everything is closed",
    "security.open": "Something is open",
    "security.secure": "All secure",
    "security.need_look.one": "{n} needs a look",
    "security.need_look.other": "{n} need a look",
    "security.lost.one": "{n} can't be checked",
    "security.lost.other": "{n} can't be checked",
    "arm.home": "Home",
    "arm.away": "Away",
    "arm.night": "Night",
    "alarm.disarmed": "Disarmed",
    "alarm.home": "Armed at home",
    "alarm.away": "Armed away",
    "alarm.night": "Armed for the night",
    "alarm.vacation": "Armed, on holiday",
    "alarm.arming": "Arming",
    "alarm.pending": "Pending",
    "alarm.triggered": "Triggered",
    // Energy card: the range buttons, the change since last week, the cost and the notices
    "energy.day": "Day",
    "energy.week": "Week",
    "energy.today": "Today",
    "energy.last_7": "Last 7 days",
    "energy.vs_last_week": "{p}% vs last week",
    "energy.since": "Since {day}",
    "energy.now": "now",
    "energy.cost_today": "{a} today · {b} this month",
    "energy.cost_week": "{a} this week · {b} this month",
    "energy.no_use": "No use recorded yet. Home Assistant adds up the meter once an hour, so the first bar shows after the next full hour.",
    "energy.no_history": "Home Assistant keeps no history for {name}. Pick a meter in kWh that only counts up, such as one from your energy settings.",
    "energy.these_devices": "these devices",
    // Energy card with detail: true, its page: the tiles, the tariff, the bars and where the power goes. {price} and {cost} are money with its sign
    "energy.full_history": "Full history",
    "energy.use_estimated": "Energy use · estimated",
    "energy.energy": "Energy",
    "energy.yesterday_by_now": "yesterday by now",
    "energy.this_week": "This week",
    "energy.last_week_by_now": "last week by now",
    "energy.this_month": "This month",
    "energy.last_month_by_now": "last month by now",
    "energy.using_now": "Using now",
    "energy.most": "Most: {name}",
    "energy.by_month_end": "{cost} · about {all} by month end",
    "energy.estimated_from.one": "Estimated from {n} device",
    "energy.estimated_from.other": "Estimated from {n} devices",
    "energy.estimated_yours": "Estimated from your devices",
    "energy.no_live_power": "No live power",
    "energy.w_right_now": "{w} W right now",
    "energy.cheap_rate_at": "cheap rate {price}/kWh",
    "energy.day_rate_at": "day rate {price}/kWh",
    "energy.detailed_charts": "Detailed charts",
    "energy.price_per_kwh": "Price per kWh",
    "energy.cheap_all_day_today": "Cheap all day today",
    "energy.cheap_rate_now": "Cheap rate now",
    "energy.day_rate_now": "Day rate now",
    "energy.per_kwh": "{price} per kWh",
    "energy.sunday_until_midnight": "It is Sunday · {price} per kWh until midnight",
    "energy.per_kwh_until": "{price} per kWh until {time}",
    "energy.cheap_starts": "{price} per kWh · the cheap rate starts at {time}",
    "energy.cheap_starts_sunday": "{price} per kWh · the cheap rate starts at {time}, and all of Sunday",
    "energy.vs": "{p}% vs {then}",
    "energy.month": "Month",
    "energy.not_yet": "not yet",
    "energy.this_hour": "This hour",
    "energy.day_rate": "Day rate",
    "energy.cheap_rate": "Cheap rate",
    "energy.share_of": "{p}% of {what}",
    "energy.about": "about {cost}",
    "energy.nothing_measured": "Nothing measured yet in this period",
    "energy.no_live_readings": "No live readings",
    "energy.tariff": "Tariff",
    "energy.cheap_sunday_on": "Cheap Sunday on",
    "energy.cheap_sunday_off": "Cheap Sunday off",
    "energy.price": "Price",
    "energy.all_day": "All day",
    "energy.from_to": "{from} to {to}",
    "energy.from_to_sunday": "{from} to {to} and all Sunday",
    "energy.where_it_went": "Where it went",
    "energy.right_now": "Right now",
    // Energy card: how clean the grid's power is, on the card and in its pop-up. {v} is a weight with its unit, such as 640 g
    "carbon.title": "Grid carbon",
    "carbon.about": "CO₂ for each kWh from the grid",
    "carbon.clean": "Clean",
    "carbon.mixed": "Mixed",
    "carbon.dirty": "Dirty",
    "carbon.none": "No reading right now",
    "carbon.low": "{p}% low-carbon",
    "carbon.split": "{low}% low-carbon, {fossil}% fossil fuels",
    "carbon.today": "About {v} of CO₂ from your home today",
    "carbon.today_short": "{v} CO₂ today",
    "carbon.now": "Right now",
    "carbon.low_word": "low-carbon",
    "carbon.cleaner": "Cleaner than usual",
    "carbon.cleaner_text": "A good time for the washing machine. The average here is {v} g/kWh",
    "carbon.dirtier": "Dirtier than usual",
    "carbon.dirtier_text": "If something can wait, let it. The average here is {v} g/kWh",
    "carbon.usual": "About as clean as usual",
    "carbon.usual_text": "The average here is {v} g/kWh",
    "carbon.learning": "Getting to know your grid",
    "carbon.learning_text": "After a day of readings, this says when the power is cleaner than usual",
    "carbon.home_today": "Your home today",
    "carbon.home_month": "Last 30 days",
    "carbon.average": "Average",
    "carbon.best": "Cleanest time",
    "carbon.best_foot": "Usually {v} g/kWh",
    "carbon.best_wait": "Needs three days",
    "carbon.since": "Since {date}",
    "carbon.kwh": "{v} kWh used",
    "carbon.each_hour": "Each hour, g of CO₂ per kWh",
    "carbon.each_day": "Each day, g of CO₂ per kWh",
    "carbon.home_range": "{v} from your home",
    "carbon.so_far": "{time}, so far",
    "carbon.no_history": "No history yet. The first hour shows after the next full hour",
    "carbon.history_error": "History is not available right now",
    "carbon.24h": "24 h",
    "carbon.7d": "7 days",
    "carbon.30d": "30 days",
    // Energy tips card: the card, and each rule's tip. {kwh}, {money}, {pct}, {w}, {g} and the times come with their units
    "tips.title": "Energy tips",
    "tips.today": "Today",
    "tips.week": "Last 7 days",
    "tips.month": "This month",
    "tips.loading": "Reading your history…",
    "tips.no_meter": "Pick an energy meter in kWh, or add your grid meter or devices in Home Assistant's Energy settings.",
    "tips.failed": "Home Assistant's history isn't available right now.",
    "tips.learning.one": "Tips need about a week of readings. There is {n} full day so far.",
    "tips.learning.other": "Tips need about a week of readings. There are {n} full days so far.",
    "tips.none": "Nothing to change right now: your use looks like a usual week.",
    "tips.more.one": "{n} more tip",
    "tips.more.other": "{n} more tips",
    "tips.fewer": "Fewer tips",
    "tips.rule.forecast": "This month's forecast",
    "tips.rule.cheap_rate": "Use at the cheap rate",
    "tips.rule.best_time": "Best time for big jobs",
    "tips.rule.peak": "When you use the most",
    "tips.rule.standby": "Always-on use",
    "tips.rule.high_day": "A day above usual",
    "tips.rule.device_up": "A device using more than usual",
    "tips.rule.weather": "Heating and cooling",
    "tips.rule.solar": "Using your solar power",
    "tips.forecast.title": "About {kwh} this month",
    "tips.forecast.text": "{so} so far, and about {usual} on a usual day lately.",
    "tips.forecast.cost": "At your prices that comes to about {money}.",
    "tips.forecast.missing.one": "{n} day without readings counts as a usual day.",
    "tips.forecast.missing.other": "{n} days without readings count as usual days.",
    "tips.forecast.more": "That is {pct} more than last month ({last}).",
    "tips.forecast.less": "That is {pct} less than last month ({last}).",
    "tips.forecast.same": "About the same as last month ({last}).",
    "tips.forecast.act": "See which device uses more than last month, or whether heating or cooling ran longer.",
    "tips.cheap_rate.title": "Use more at the cheap rate",
    "tips.cheap_rate.text": "{share} of your use in the last {days} days was at the cheap rate, {from} to {to}. Each kWh moved there saves {diff}.",
    "tips.cheap_rate.act": "Start the dishwasher, washing machine or car charging after {from}. Moving {move} a day saves about {money} a month.",
    "tips.cheap_rate.act_sunday": "Today is a cheap Sunday, so all of today is at the cheap rate. On other days, moving {move} a day to after {from} saves about {money} a month.",
    "tips.cheap_rate.good_title": "Most of your use is at the cheap rate",
    "tips.cheap_rate.good_text": "{share} of your use in the last {days} days was at the cheap rate, {from} to {to}. Keep it that way.",
    "tips.best_time.title": "Best time for big jobs: {from} to {to}",
    "tips.best_time.both": "It is at the cheap rate, and the grid is usually at {g} then, {pct} cleaner than its average.",
    "tips.best_time.cheap": "It is at the cheap rate, {diff} a kWh less than the day rate.",
    "tips.best_time.clean": "Your grid is usually cleanest then: about {g}, {pct} below its average.",
    "tips.best_time.title_sunday": "Best time for big jobs: any time today",
    "tips.best_time.sunday": "It is a cheap Sunday, so the cheap rate runs all day. On other days, start them from {from}.",
    "tips.best_time.act": "Start the dishwasher, washing machine or dryer then, with its delay timer if it has one.",
    "tips.peak.title": "Your busiest hours: {from} to {to}",
    "tips.peak.day": "You use about {kwh} an hour then, {x} times your average hour, all at the day rate.",
    "tips.peak.dirty": "You use about {kwh} an hour then, {x} times your average hour, while the grid is usually {pct} dirtier than average ({g}).",
    "tips.peak.act_day": "Anything that can wait, such as the dishwasher, the dryer or charging, costs {diff} less a kWh from {night}.",
    "tips.peak.act_dirty": "Anything that can wait, such as the dishwasher, the dryer or charging, is cleaner from {best}.",
    "tips.standby.title": "Always on: about {w}",
    "tips.standby.text": "Even in its quietest hour, your home uses about {w}, day and night.",
    "tips.standby.cost": "That is {kwh}, about {money}, a year.",
    "tips.standby.year": "That is {kwh} a year.",
    "tips.standby.share": "It is {pct} of all your use.",
    "tips.standby.act": "If heating or a pump runs all night, that is part of it. Otherwise look for what never turns off, such as an old freezer, a towel rail, or a computer or console on standby. A smart plug shows what each one uses.",
    "tips.standby.good_title": "Little use on standby: about {w}",
    "tips.standby.good_text": "Even in its quietest hour, your home uses only about {w}. That is {kwh} a year.",
    "tips.high_day.title": "Yesterday was higher than usual",
    "tips.high_day.text": "Your home used {kwh}, {pct} more than on a usual day ({usual}).",
    "tips.high_day.device": "{name} alone used {extra} more than usual.",
    "tips.high_day.act": "If it wasn't a one-off, such as guests or a laundry day, look for something that was left on.",
    "tips.high_day.act_device": "If it wasn't a one-off, check {name} first.",
    "tips.device_up.title": "{name} uses more than usual",
    "tips.device_up.text": "It used about {now} a day in the last week, {pct} more than its usual {usual}.",
    "tips.device_up.cost": "At that rate it costs {money} more a year.",
    "tips.device_up.act": "If you didn't expect that, check its settings, and whether it runs longer than it should or was left on.",
    "tips.weather.cool_title": "Cooling follows the heat outside",
    "tips.weather.cool_text": "On warm days your home uses about {b} more for each degree above {base}. Over the last {n} days that added up to about {extra}.",
    "tips.weather.heat_title": "Heating follows the cold outside",
    "tips.weather.heat_text": "On cold days your home uses about {b} more for each degree below {base}. Over the last {n} days that added up to about {extra}.",
    "tips.weather.cost": "That is about {money}.",
    "tips.weather.cool_act": "Set the air conditioning a degree or two warmer, close the blinds on sunny windows, and cool the house in the cheap hours if you can.",
    "tips.weather.heat_act": "Set the heating a degree lower, more so at night and while you're out, and keep the doors to rooms you don't heat closed.",
    "tips.solar.title": "Use more of your solar power",
    "tips.solar.good_title": "You use most of your solar power",
    "tips.solar.text": "You used {pct} of what your panels made in the last {n} days, and sent {sold} to the grid.",
    "tips.solar.gain": "Each kWh you use yourself instead saves about {gain}.",
    "tips.solar.act": "Run the dishwasher, washing machine and car charging around midday, while the panels make the most.",
    // Agenda card
    "agenda": "Agenda",
    "agenda.all_day": "All day",
    "agenda.nothing": "Nothing planned",
    // To-do card
    "todo.left.one": "{n} left",
    "todo.left.other": "{n} left",
    "todo.done.one": "{n} done",
    "todo.done.other": "{n} done",
    "todo.all_done": "All done",
    "todo.empty": "Nothing on the list",
    "todo.add": "Add an item",
    "todo.add_button": "Add",
    "todo.clear": "Remove done items",
    "todo.edit": "Edit",
    "todo.item": "Item",
    "todo.due": "Due",
    "todo.time": "Time",
    "todo.note": "Note",
    "todo.save": "Save",
    "todo.cancel": "Cancel",
    "todo.delete": "Delete",
    "todo.failed": "This list could not be read",
    "todo.overdue": "Overdue",
    // Vacuum card: its buttons, then its states
    "vacuum.clean": "Clean",
    "vacuum.dock": "Dock",
    "vacuum.find": "Find",
    "vacuum.cleaning": "Cleaning",
    "vacuum.docked": "Docked",
    "vacuum.idle": "Idle",
    "vacuum.paused": "Paused",
    "vacuum.returning": "Going home",
    "vacuum.error": "Needs help",
    // A camera, on the Camera card and in a pop-up or an Adaptive card: while it connects, and what went wrong
    "camera.name": "Camera",
    "camera.loading": "Connecting to the camera…",
    "camera.retry": "Retry",
    "camera.tap_retry": "Tap to retry",
    "camera.failed": "Camera can't load. Retry",
    "camera.auth": "The camera's link has expired",
    "camera.auth.help": "Trying again with a new one.",
    "camera.down": "The camera isn't answering",
    "camera.down.help": "Check that it's on and on your network.",
    "camera.gone": "Can't find this camera",
    "camera.gone.help": "Check the camera in the card's settings.",
    "camera.net": "Can't reach Home Assistant",
    "camera.net.help": "Check your connection.",
    "camera.stream": "Live video didn't start",
    "camera.stream.help": "Trying again in a moment.",
    "camera.offline": "The camera is offline",
    "camera.offline.help": "Home Assistant can't reach it.",
    // Devices card
    "devices": "Devices",
    "devices.search": "Search devices",
    "devices.count": "{n} devices",
    "devices.on": "{n} of {all} on",
    "devices.active": "Active",
    // Canvas card: what it says when a piece has nothing to show, or no name of its own
    "canvas.empty": "Open the editor to add pieces",
    "canvas.no_history": "No history yet",
    "canvas.no_picture": "No picture",
    "canvas.bad": "This piece could not be drawn: {error}",
    "canvas.button": "Button",
    "canvas.slider": "Slider",
    "canvas.hours": "{n} h",
    "canvas.minutes": "{n} min",
    "canvas.hours_minutes": "{h} h {m} min",
    "canvas.ring_to_go": "{time} to go",
    "canvas.ring_extra": "{time} past the goal",
    "canvas.ring_until": "until {time}",
    "canvas.ring_up": "Time is up",
    "canvas.ring_of": "of {goal}",
    "canvas.ring_idle": "Not running",
    "canvas.stage_now": "Now, {time} in",
    "canvas.stage_now_at": "Now, at {value}",
    "canvas.stage_in": "In {time}",
    "canvas.stage_span": "{from} to {to}",
    "canvas.stage_from": "From {from}",
    "canvas.stage_back": "Back to now",
    "canvas.stage_source": "Source",
    "canvas.stages_none": "No stages yet",
    "canvas.stage_next": "Next, from about {from}: {name}.",
    "canvas.stage_last": "This is the last stage.",
    "canvas.tomorrow_at": "Tomorrow {time}",
    "canvas.yesterday_at": "Yesterday {time}",
    "canvas.tap_again": "Tap again to be sure",
    "canvas.days_streak": "Streak",
    "canvas.days_average": "Average",
    "canvas.days_longest": "Longest",
    "canvas.days_count.one": "{n} day",
    "canvas.days_count.other": "{n} days",
    "canvas.days_none": "None",
    "canvas.days_nothing": "Nothing that day",
    "canvas.timeline_now": "now",
    "canvas.days_highest": "Highest",
    "canvas.field": "Field",
    "canvas.field_send": "Set",
    "canvas.list_empty": "Nothing here yet",
    "canvas.lights_on": "{n} on",
    "canvas.room_lights.one": "{n} light on",
    "canvas.room_lights.other": "{n} lights on",
    "canvas.room_dark": "Lights off",
    "canvas.room_devices.one": "{n} device",
    "canvas.room_devices.other": "{n} devices",
    "canvas.device": "Device",
    "canvas.device_before": "Previous: {name}",
    "canvas.device_after": "Next: {name}",
    "canvas.played": "{at} of {all}",
    "diagram.all_up": "All {n} up",
    "diagram.up_for": "Up {time}",
    "diagram.seen": "Seen {time} ago",
    "diagram.status": "Status",
    "diagram.address": "Address",
    "diagram.mac": "MAC address",
    "diagram.ip": "IP address",
    "diagram.host": "Host name",
    "diagram.vendor": "Maker",
    "diagram.more": "More about it",
    "diagram.down": "{n} of {all} down",
    "diagram.empty": "Add boxes under nodes in the card's YAML",
    "diagram.canvas": "Canvas",
    "diagram.list": "List",
    "diagram.zoom_in": "Zoom in",
    "diagram.zoom_out": "Zoom out",
    "diagram.fit": "Show all",
    "canvas.motion": "Motion",
    "canvas.choice": "Choices",
    "canvas.choice_none": "Nothing to choose from",
    "canvas.choice_pick": "Choose…",
    "canvas.no_forecast": "No forecast yet",
    "canvas.bars_none": "Pick the readings to compare",
    "canvas.rain_chance": "{n}% chance of rain",
    // The pop-up, and the one for updates
    "popup.all_settings": "All settings",
    "popup.not_found": "Not found",
    "update.available": "Update available",
    "update.up_to_date": "Up to date",
    "update.skipped": "Skipped {v}",
    "update.installing": "Installing",
    "update.install": "Install",
    "update.skip": "Skip",
    "update.show_again": "Show again",
    "update.installed": "Installed",
    "update.new": "New",
    "update.latest": "Latest",
    "update.notes": "Release notes",
    "update.hide_notes": "Hide release notes",
    "update.read_more": "Read more",
    "update.no_notes": "No release notes for this version.",
    "update.notes_failed": "Couldn't load the release notes: {error}",
    "update.failed": "Couldn't install: {error}",
    "update.backup": "Back up first",
    "update.backup_help": "A backup is made before it installs",
    "arrange.title": "Arrange my home",
    "arrange.note": "Only for you, on this dashboard. New devices still appear by themselves.",
    "arrange.note_page": "Only for you, on this page. Cards added later still appear by themselves.",
    "arrange.cards": "Cards: {n}",
    "arrange.pinned": "Pinned",
    "arrange.pin": "Pin a device",
    "arrange.search": "Search for a device",
    "arrange.none": "No device with that name",
    "arrange.no_pins": "Nothing pinned yet. Pinned devices are at the top of the page.",
    "arrange.blocks": "On this page",
    "arrange.up": "Move {name} up",
    "arrange.down": "Move {name} down",
    "arrange.hide": "Hide {name}",
    "arrange.show": "Show {name}",
    "arrange.unpin": "Unpin {name}",
    "arrange.drag": "Drag {name}",
    "arrange.moved": "{name}: {n} of {all}",
    "arrange.hidden": "{name} is hidden",
    "arrange.shown": "{name} is shown",
    "arrange.pinned_now": "{name} is pinned",
    "arrange.unpinned": "{name} is no longer pinned",
    "arrange.reset": "Usual layout",
    "arrange.reset_said": "This is the usual layout. Press Done to keep it.",
    "arrange.done": "Done",
    "arrange.loading": "Loading",
    "arrange.read_failed": "Couldn't read your arrangement. Close this and try again.",
    "arrange.draft": "Your last changes are back. Press Done to keep them.",
    "arrange.save_failed": "Couldn't save. Check the connection and try again.",
    "arrange.block.welcome": "Welcome",
    "arrange.block.modes": "Modes",
    "arrange.block.weather": "Weather",
    "arrange.block.climate": "Climate",
    "arrange.block.media": "Music and TV",
    "arrange.block.people": "People",
    "arrange.block.security": "Security",
    "arrange.block.vacuum": "Vacuum",
    "arrange.block.sensors": "Sensors",
    "arrange.block.energy": "Energy",
    "arrange.block.agenda": "Agenda",
    "arrange.block.devices": "Devices",
    "arrange.block.camera": "Camera",
    "arrange.block.right_now": "Right now",
    "arrange.block.health": "Health check",
    "arrange.block.today": "Today at home",
    // Adaptive card: the blocks any device can have (buttons, readings, alerts, links, lists, updates, options), and what it says with nothing to show
    "adaptive.start": "Start",
    "adaptive.good": "Good",
    "adaptive.fair": "Fair",
    "adaptive.poor": "Poor",
    "adaptive.not_using_power": "Not using power",
    "adaptive.actions": "Actions",
    "adaptive.are_you_sure": "Are you sure?",
    "adaptive.readings": "Readings",
    "adaptive.all_good": "All good",
    "adaptive.list_and": "{list} and {last}",
    "adaptive.apps": "Apps",
    "adaptive.check_it": "check it",
    "adaptive.updates": "Updates",
    "adaptive.flow": "Power right now",
    "adaptive.flow_solar": "Solar",
    "adaptive.flow_home": "Home",
    "adaptive.flow_grid": "Grid",
    "adaptive.flow_from_grid": "From the grid",
    "adaptive.flow_to_grid": "To the grid",
    "adaptive.flow_battery": "Battery",
    "adaptive.flow_battery_level": "Battery {pct}%",
    "adaptive.flow_charging": "{name}, charging",
    "adaptive.flow_in_use": "{name}, in use",
    "adaptive.flow_share": "{name} {pct}%",
    "adaptive.flow_bar": "Where the home's power comes from now: {list}",
    "adaptive.flow_none": "No live power sensors yet. Add them to Energy in Home Assistant's settings, or list them on this card.",
    "adaptive.all_up_to_date": "Everything is up to date",
    "adaptive.nothing_yet": "Nothing yet",
    "adaptive.nothing_to_show": "Nothing to show",
    "adaptive.blocked_most": "Blocked most",
    "adaptive.asked_for_most": "Asked for most",
    "adaptive.busiest_devices": "Busiest devices",
    "adaptive.not_responding": "Not responding",
    "adaptive.options": "Options",
    "adaptive.less": "Less",
    "adaptive.lights": "Lights",
    "adaptive.vacuum": "Vacuum",
    "adaptive.fan": "Fan",
    "adaptive.heating": "Heating",
    "adaptive.tv": "TV",
    "adaptive.empty_title": "One card, any device",
    "adaptive.empty_name": "Adaptive",
    "adaptive.empty_text": "Pick a device and the card builds itself from what it can do: its controls, readings and settings. Change any part after.",
    "adaptive.nothing_to_show_yet": "This device has nothing to show yet",
    "adaptive.status": "Status",
    // Adaptive card: ad blocking with Pi-hole, and its device watch. {n} is a number already written out, {ago} a time such as 5 min ago. dns: the kinds of lookup
    "adaptive.pihole_restart": "Restart Home Assistant once to load Pi-hole's detailed numbers",
    "adaptive.pihole_no_answer": "Pi-hole did not answer",
    "adaptive.ads_paused": "Paused: ads are not being blocked",
    "adaptive.blocking_on": "Blocking ads and trackers for the whole house",
    "adaptive.ad_blocking_is_paused": "Ad blocking is paused",
    "adaptive.ads_paused_text": "Every device in the house sees ads until it is turned back on",
    "adaptive.detailed_numbers_unavailable": "Detailed numbers unavailable",
    "adaptive.pihole_basic": "Pi-hole did not answer; showing the basic numbers",
    "adaptive.ads_stopped_today": "{n} ads and trackers stopped today",
    "adaptive.one_in": "About 1 in {n} requests from your devices went to an ad or tracker",
    "adaptive.watching": "Watching every request on the network",
    "adaptive.under_an_hour_ago": "under an hour ago",
    "adaptive.requests": "Requests",
    "adaptive.last_24_hours": "Last 24 hours",
    "adaptive.a_minute_now": "{n} a minute now",
    "adaptive.blocked": "Blocked",
    "adaptive.n_requests": "{n} requests",
    "adaptive.from_cache": "From cache",
    "adaptive.answered_instantly": "Answered instantly",
    "adaptive.blocklist": "Blocklist",
    "adaptive.domains": "Domains",
    "adaptive.updated": "Updated {ago}",
    "adaptive.requests_small": "requests",
    "adaptive.day_blocked": "Last 24 hours · {n} blocked",
    "adaptive.busiest": "Busiest {time}",
    "adaptive.hour_requests": "{time} · {n} requests, {blocked} blocked",
    "adaptive.allowed": "Allowed",
    "adaptive.most_blocked": "Most blocked",
    "adaptive.nothing_blocked_yet": "Nothing blocked yet",
    "adaptive.no_requests_yet": "No requests yet",
    "adaptive.most_visited": "Most visited",
    "adaptive.n_active": "{n} active",
    "adaptive.pct_blocked": "{p}% blocked",
    "adaptive.pct_blocked_own": "{p}% blocked · its own lookups",
    "adaptive.no_devices_yet": "No devices yet",
    "adaptive.asked": "Asked {name}",
    "adaptive.how_requests_were_answered": "How requests were answered",
    "adaptive.what_was_asked": "What was asked",
    "dns.A": "Web address (IPv4)",
    "dns.AAAA": "Web address (IPv6)",
    "dns.HTTPS": "Secure web lookup",
    "dns.DS": "Security check (DNSSEC)",
    "dns.DNSKEY": "Security key (DNSSEC)",
    "dns.PTR": "Name of a device",
    "dns.SVCB": "Service lookup",
    "dns.TXT": "Text record",
    "dns.SRV": "Service record",
    "dns.SOA": "Zone info",
    "adaptive.device_watch": "Device watch",
    "adaptive.all_normal": "All normal",
    "adaptive.n_new": "{n} new",
    "adaptive.no_address_yet": "no address yet",
    "adaptive.no_lookups_yet": "no lookups yet",
    "adaptive.learning": "learning",
    "adaptive.last_lookup": "last lookup {ago}",
    "adaptive.nothing_seen_yet": "Nothing seen yet",
    "adaptive.last_check": "Last check {ago}.",
    // Adaptive card: a device's energy. {cost} and {price} are money with its sign, {w} a power with its unit, {time} a time of day
    "adaptive.the_day_before": "the day before",
    "adaptive.today_so_far": "Today, so far",
    "adaptive.the_week_before": "the week before",
    "adaptive.the_month_before": "the month before",
    "adaptive.typical_day": "Typical day",
    "adaptive.needs_a_full_day": "Needs a full day",
    "adaptive.a_month": "{cost} a month",
    "adaptive.highest_draw": "Highest draw",
    "adaptive.peak_24h": "Peak, 24 h",
    "adaptive.today_around": "today around {time}",
    "adaptive.yesterday_around": "yesterday around {time}",
    "adaptive.a_year_usual": "about {cost} a year at its usual use",
    "adaptive.an_hour_now": "About {cost} an hour right now",
    "adaptive.price_at": "Price {price}/kWh",
    "adaptive.cheap_rate_at": "Cheap rate {price}/kWh",
    "adaptive.day_rate_at": "Day rate {price}/kWh, cheap from {time}",
    "adaptive.using_w_now": "Using {w} now",
    "adaptive.standby_w": "On standby, {w}",
    "adaptive.a_year_waiting": "About {cost} a year just waiting",
    "adaptive.off_right_now": "Off right now",
    "adaptive.not_used_recently": "Not used recently",
    "adaptive.last_used": "Last used {when}",
    "adaptive.so_far": "so far",
    "adaptive.cost_so_far": "{cost} so far",
    "adaptive.standby_now": "standby",
    "adaptive.off_now": "off",
    "adaptive.using_now_small": "using now",
    "adaptive.share_of_home": "{p} of everything the home used today",
    "adaptive.loading_history": "Loading history…",
    "adaptive.history_error": "History is not available right now",
    "adaptive.kwh_a_day": "{n} kWh a day",
    "adaptive.vs": "vs {then}",
    "adaptive.each_hour": "Each hour",
    "adaptive.each_day": "Each day",
    "adaptive.on_standby": "On standby",
    "adaptive.name_controls": "{name} controls",
    // Adaptive card: a temperature sensor with the room's comfort. {t} is a temperature without its sign, {name} the air conditioner
    "adaptive.cold": "Cold",
    "adaptive.a_bit_cool": "A bit cool",
    "adaptive.a_bit_warm": "A bit warm",
    "adaptive.warm": "Warm",
    "adaptive.hot": "Hot",
    "adaptive.comfortable_range": "Comfortable {from}–{to}°",
    "adaptive.and_outside": ", {t}° outside",
    "adaptive.right_at": "Right at your {t}°",
    "adaptive.holding.heating": "The {name} is heating and holding it",
    "adaptive.holding.cooling": "The {name} is cooling and holding it",
    "adaptive.holding.on": "The {name} is on and holding it",
    "adaptive.below_your": "{gap}° below your {t}°",
    "adaptive.above_your": "{gap}° above your {t}°",
    "adaptive.is.heating": "The {name} is heating",
    "adaptive.is.cooling": "The {name} is cooling",
    "adaptive.is.on": "The {name} is on",
    "adaptive.cold_inside": "Cold inside",
    "adaptive.turn_on_heat": "Turn the {name} on to heat up",
    "adaptive.in_here": "It is {t}° in here",
    "adaptive.warm_inside": "Warm inside",
    "adaptive.open_window": "It is {t}° outside: opening a window cools it for free",
    "adaptive.turn_on_cool": "Turn the {name} on to cool down",
    "adaptive.nothing_needed": "No heating or cooling needed",
    "adaptive.warmer_inside": "{t}° warmer inside",
    "adaptive.cooler_inside": "{t}° cooler inside",
    "adaptive.low_and_high": "Low and high",
    "adaptive.name_on": "{name} on",
    "adaptive.no_reading": "no reading",
    "adaptive.no_readings": "No readings",
    "adaptive.no_history_yet": "No history yet",
    // Adaptive card: covers, ventilation, thermostats, humidifiers, fans and air purifiers. {out} is the outside temperature as in adaptive.and_outside, or nothing
    "adaptive.valve": "Valve",
    "adaptive.move": "Move",
    "adaptive.outdoor": "Outdoor",
    "adaptive.supply": "Supply",
    "adaptive.extract": "Extract",
    "adaptive.exhaust": "Exhaust",
    "adaptive.bypass": "Bypass",
    "adaptive.heat_recovered": "Heat recovered",
    "adaptive.bypass_text": "Fresh air skips the heat exchanger",
    "adaptive.heat_recovery": "Heat recovery",
    "adaptive.needs_3": "Needs 3° between inside and out",
    "adaptive.air_flow": "Air flow",
    "adaptive.mode_to": "{mode} to {t}°",
    "adaptive.running": "Running",
    "adaptive.room_at": "Room is at {t}°",
    "adaptive.holding_t": "Holding {t}°",
    "adaptive.room_under": "Room is {gap}° under {t}°",
    "adaptive.cooling_waits_warmer": "Cooling waits until it is warmer",
    "adaptive.heating_to_go": "Heating, {gap}° to go",
    "adaptive.room_to": "Room {from}° → {to}°",
    "adaptive.room_over": "Room is {gap}° over {t}°",
    "adaptive.it_waits_cooler": "It waits until it is cooler",
    "adaptive.heating_waits_cooler": "Heating waits until it is cooler",
    "adaptive.cooling_to_go": "Cooling, {gap}° to go",
    "adaptive.inside_reach": "{t}° inside{out}. Turn it on to reach it",
    "adaptive.inside_cool": "{t}° inside{out}. Turn it on to cool down",
    "adaptive.inside_no_need": "{t}° inside{out}. No need to run it",
    "adaptive.your_desired_temperature": "Your desired temperature",
    "adaptive.water": "Water",
    "adaptive.desired": "Desired",
    "adaptive.mode": "Mode",
    "adaptive.fan_speed": "Fan speed",
    "adaptive.swing": "Swing",
    "adaptive.preset": "Preset",
    "adaptive.pct_now": "{p}% now",
    "adaptive.humidity_right": "Humidity is where you want it",
    "adaptive.drying_to_go": "Drying, {p}% to go",
    "adaptive.moist_to_go": "Adding moisture, {p}% to go",
    "adaptive.now_your_target": "{p}% now, your target is {t}%",
    "adaptive.turn_on_reach": "Turn it on to reach it",
    "adaptive.now_target": "{p}% now, target {t}%",
    "adaptive.no_need": "No need to run it",
    "adaptive.to_pct": "to {p}%",
    "adaptive.target_humidity": "Target humidity",
    "adaptive.replace_the_filter_soon": "Replace the filter soon",
    "adaptive.pct_left": "{p}% left",
    "adaptive.cleaning_the_air": "Cleaning the air",
    "adaptive.the_air_needs_cleaning": "The air needs cleaning",
    "adaptive.air_quality": "Air quality",
    "adaptive.the_air_is_clean": "The air is clean",
    "adaptive.keeping_it_that_way": "Keeping it that way",
    "adaptive.level": "Level {n}",
    "adaptive.oscillating": "Oscillating",
    "adaptive.oscillate": "Oscillate",
    "adaptive.reverse": "Reverse",
    "adaptive.forward": "Forward",
    // Adaptive and Canvas cards: the names of fan speeds, swing, presets and a vacuum's suction, by Home Assistant's name for them. The modes are the Climate card's, mode.
    "choice.heat_and_cool": "Heat and cool",
    "choice.auto": "Auto",
    "choice.silent": "Silent",
    "choice.quiet": "Quiet",
    "choice.low": "Low",
    "choice.medium": "Medium",
    "choice.high": "High",
    "choice.turbo": "Turbo",
    "choice.strong": "Strong",
    "choice.max": "Max",
    "choice.focus": "Focus",
    "choice.diffuse": "Diffuse",
    "choice.up_down": "Up/down",
    "choice.left_right": "Left/right",
    "choice.both": "Both",
    "choice.none": "None",
    "choice.eco": "Eco",
    "choice.away": "Away",
    "choice.boost": "Boost",
    "choice.comfort": "Comfort",
    "choice.home": "Home",
    "choice.sleep": "Sleep",
    "choice.activity": "Activity",
    "choice.favourite": "Favourite",
    "choice.manual": "Manual",
    "choice.normal": "Normal",
    "choice.baby": "Baby",
    "choice.standard": "Standard",
    "choice.balanced": "Balanced",
    "choice.max_plus": "Max+",
    // Adaptive card: a vacuum, its rooms and its parts
    "adaptive.part_reset_ask": "Did you replace or clean the {name}? This resets its counter to 100%.",
    "adaptive.returning_to_dock": "Returning to dock",
    "adaptive.a_part": "A part",
    "adaptive.vacuum_is_offline": "Vacuum is offline",
    "adaptive.it_left_the_wifi_check": "It left the Wi-Fi. Check that it is on and on its dock",
    "adaptive.vacuum_needs_help": "Vacuum needs help",
    "adaptive.vacuum_check": "Check it for a stuck brush or a full bin",
    "adaptive.just_started": "Just started",
    "adaptive.cleaning_the": "Cleaning the {room}",
    "adaptive.m2_so_far": "{n} m² so far",
    "adaptive.needs_attention": "{name} needs attention now",
    "adaptive.needs_replacing": "{name} needs replacing soon",
    "adaptive.ready_to_clean": "Ready to clean",
    "adaptive.parts_good": "All parts are in good shape",
    "adaptive.clean_all": "Clean all",
    "adaptive.fully_charged": "Fully charged",
    "adaptive.charging": "Charging",
    "adaptive.cleaned": "Cleaned",
    "adaptive.last_clean": "Last clean",
    "adaptive.min_so_far": "{n} min so far",
    "adaptive.min": "{n} min",
    "adaptive.suction": "Suction",
    "adaptive.for_the_next_clean": "For the next clean",
    "adaptive.mop": "Mop",
    "adaptive.mop_not_attached": "Mop not attached",
    "adaptive.water_is": "Water {state}",
    "adaptive.parts": "Parts",
    "adaptive.lowest_part": "Lowest part",
    "adaptive.need_care.one": "{n} needs care",
    "adaptive.need_care.other": "{n} need care",
    "adaptive.clean_one_room": "Clean one room",
    "adaptive.rooms_pick": "Rooms · tap to pick, then clean them together",
    "adaptive.pick_rooms_to_clean": "Pick rooms to clean",
    "adaptive.clean_rooms.one": "Clean {n} room",
    "adaptive.clean_rooms.other": "Clean {n} rooms",
    "adaptive.mop_water": "Mop water",
    "adaptive.mop_water_off": "Mop water (mop not attached)",
    "adaptive.parts_reset": "Parts · reset after replacing",
    "adaptive.part_reset": "Reset {name}",
    // Adaptive card: a TV or a speaker, with the TV's remote and its keyboard. {option} is the name of the setting, adaptive.enable_ime
    "adaptive.standby": "Standby",
    "adaptive.the_tv_is_off": "The TV is off",
    "adaptive.tap_to_turn_it_on": "Tap to turn it on",
    "adaptive.paused_small": "paused",
    "adaptive.home_screen": "Home screen",
    "adaptive.now_on_tv": "Now on TV",
    "adaptive.volume_pct": "Volume {p}%",
    "adaptive.volume_muted": "Volume {p}%, muted",
    "adaptive.remote_style": "Remote style",
    "adaptive.arrows": "Arrows",
    "adaptive.touchpad": "Touchpad",
    "adaptive.keyboard": "Keyboard",
    "adaptive.type_on_the_tv": "Type on the TV",
    "adaptive.tv_typing_step": "Typing needs one more step",
    "adaptive.tv_typing_help": "Add the TV with Home Assistant's Android TV Remote integration (it shows a code on the TV to pair), then turn on {option} in its options. The keyboard then sends text to the search box on the TV.",
    "adaptive.enable_ime": "Enable IME",
    "adaptive.add_android_tv_remote": "Add Android TV Remote",
    "adaptive.type_here": "Type here",
    "adaptive.tv_text": "Text to type on the TV",
    "adaptive.delete_a_letter": "Delete a letter",
    "adaptive.enter": "Enter",
    "adaptive.enter_search": "Enter (search)",
    "adaptive.send": "Send",
    "adaptive.tv_typing_hint": "Pick a search box on the TV first. Send types it there, Enter searches.",
    "adaptive.touchpad_help": "Touchpad: swipe to move, tap for OK. Arrow keys move too.",
    "adaptive.touchpad_hint": "Swipe to move, tap for OK",
    "adaptive.play_or_pause": "Play or pause",
    // Network card: the small card, its totals, and the page with the speed test. {n} and {v} are numbers already written out, with their unit
    "network.d_ago": "{n} d ago",
    "network.received": "Received",
    "network.in_all": "{n} in all",
    "network.sent": "Sent",
    "network.online": "Online",
    "network.devices.one": "{n} device",
    "network.devices.other": "{n} devices",
    "network.network": "Network",
    "network.network_details": "Network details",
    "network.details_text": "Speed test, ping, traffic over time",
    "network.ping": "Ping",
    "network.speed_test": "Speed test",
    "network.download": "Download",
    "network.upload": "Upload",
    "network.internet_online": "Internet online",
    "network.internet_offline": "Internet offline",
    "network.latency": "Latency",
    "network.internet_line": "Internet line",
    "network.run_speed_test": "Run speed test",
    "network.your_speed_is": "Your internet speed is",
    "network.not_run_yet": "not run yet",
    "network.measured": "Measured against {server}, {when}.",
    "network.a_server": "a server",
    "network.runs": "Runs {every}.",
    "network.runs_gb": "Runs {every}, about {gb} GB each time.",
    "network.peak": "Peak {v}",
    "network.average": "Average {v}",
    "network.traffic": "Traffic",
    "network.range": "Range",
    "network.receiving": "Receiving",
    "network.sending": "Sending",
    "network.no_history": "No history yet. The line fills in as Home Assistant records the speed.",
    "network.data_used": "Data used",
    "network.run_test": "Run test",
    "network.live_speed": "Live speed",
    "network.devices_online": "Devices online",
    "network.n_of": "{n} of {all}",
    "network.nothing_online": "Nothing online",
    // Page card
    "page.title": "Page",
    "page.button": "Button",
  };
  let WORDS = {}, TONGUE = "en", spoken = "", wordsAt = 0, loading = "";
  const books = {}, asked = new Set(), hearing = new Set(); // books: the languages read so far
  const plural = (table, lang, key, n) => { let f = "other"; try { f = new Intl.PluralRules(lang).select(Number(n)); } catch {} return table[`${key}.${f}`] ?? table[`${key}.other`]; };
  const look = (table, lang, key, v) => table[key] ?? (v?.n != null ? plural(table, lang, key, v.n) : undefined);
  const say = (key, v) => String(look(WORDS, TONGUE, key, v) ?? look(EN, "en", key, v) ?? key).replace(/\{(\w+)\}/g, (m, k) => v?.[k] ?? m);
  const has = (key) => key in EN;
  const word2 = (group, key) => (has(`${group}.${key}`) ? say(`${group}.${key}`) : key ?? "");
  const wx = (st) => word2("wx", st);
  // a weather service that is offline knows nothing about the sky: cards say Offline, not "unavailable"
  const wxOff = (s) => !s || s.state === "unavailable" || s.state === "unknown";
  // a day's high and low. Some services give no low: then the high alone
  const hiLo = (f) => (Number.isFinite(num(f?.templow)) ? say("weather.hi_lo", { hi: fmt(num(f.temperature), 0), lo: fmt(num(f.templow), 0) }) : say("weather.hi", { hi: fmt(num(f?.temperature), 0) }));
  // Halcyon comes in English. Texts in another language, or other English ones, are the person's own file for the language of
  // their Home Assistant profile, in <config>/halcyon/translations. Called by each card before it draws; the answer changes when
  // the words arrive, so the card knows to draw again. They are kept in this browser, so the next visit has them at once, also
  // when Home Assistant doesn't answer.
  const speak = (el) => {
    const h = el._h, full = h?.locale?.language || h?.language || "en", KEY = "halcyon-words:" + full;
    const use = (w) => { WORDS = w; TONGUE = Object.keys(w).length ? full : "en"; };
    if (full !== spoken) { spoken = full; let w = books[full]; if (!w) try { w = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch {} use(w || {}); }
    if (!asked.has(full) && h?.callWS) {
      asked.add(full); loading = full;
      // an answer that never comes isn't waited for
      Promise.race([h.callWS({ type: "halcyon/texts", language: full }), new Promise((r) => setTimeout(r, 5000))]).catch(() => null).then((o) => {
        if (!o) return;
        const w = books[full] = ownWords(o), now = JSON.stringify(w);
        try { if (now === "{}") localStorage.removeItem(KEY); else localStorage.setItem(KEY, now); } catch {}
        if (full === spoken && now !== JSON.stringify(WORDS)) { use(w); wordsAt++; for (const x of hearing) { x._drawnFor = null; x._redraw(); } }
      }).finally(() => { if (loading === full) loading = ""; hearing.clear(); });
    }
    if (loading === full) hearing.add(el);
    return `${full}${wordsAt}`;
  };
  // A person's own texts, made safe to put in a card's HTML. Whatever is wrong with them is said once, in one warning.
  const ownWords = (o) => {
    const out = {}, wrong = Array.isArray(o?.problems) ? [...o.problems] : [], stray = [];
    for (const [k, v] of Object.entries(o?.texts || {})) {
      // not the cards': the setup wizard, the theme editor and the print page read their own (halcyon-wizard-build.js, halcyon-theme-model.js, halcyon-print.js), and phone alerts are written by the integration (texts.py)
      if (/^(wizard|themes|alerts|print)\./.test(k)) continue;
      if (!/^quips\./.test(k) && !has(k) && !has(`${k}.other`) && !has(k.replace(/\.(zero|one|two|few|many)$/, ".other"))) stray.push(k);
      else if (typeof v === "string") out[k] = v.replace(/[<>"]/g, (c) => ({ "<": "‹", ">": "›", '"': "”" })[c]);
    }
    if (stray.length) wrong.push(`no card uses ${stray.slice(0, 5).join(", ")}${stray.length > 5 ? ` and ${stray.length - 5} more` : ""}`);
    if (wrong.length) console.warn(`Halcyon: your own texts in halcyon/translations: ${wrong.join("; ")}. Halcyon.strings() lists every key.`);
    return out;
  };
  // Halcyon.strings(): every text as the cards show it now, printed as JSON to copy into a file of your own
  const strings = () => { const all = { ...EN, ...WORDS }; console.log(JSON.stringify(all, null, 2)); return all; };
  const WX_TEXT = Object.fromEntries(Object.entries(EN).filter(([k]) => k.startsWith("wx.")).map(([k, v]) => [k.slice(3), v])); // English, for your own cards
  const WX_ICON = { "clear-night": "mdi:weather-night", cloudy: "mdi:weather-cloudy", exceptional: "mdi:alert-circle-outline", fog: "mdi:weather-fog",
    hail: "mdi:weather-hail", lightning: "mdi:weather-lightning", "lightning-rainy": "mdi:weather-lightning-rainy", partlycloudy: "mdi:weather-partly-cloudy",
    pouring: "mdi:weather-pouring", rainy: "mdi:weather-rainy", snowy: "mdi:weather-snowy", "snowy-rainy": "mdi:weather-snowy-rainy",
    sunny: "mdi:weather-sunny", windy: "mdi:weather-windy", "windy-variant": "mdi:weather-windy-variant" };
  const WX_SKY = { sunny: "day", partlycloudy: "day", "clear-night": "night", cloudy: "cloud", fog: "cloud", exceptional: "cloud", windy: "cloud",
    "windy-variant": "cloud", rainy: "rain", pouring: "rain", "snowy-rainy": "rain", hail: "rain", snowy: "snow", lightning: "storm", "lightning-rainy": "storm" };

  // Weather videos: 12 s silent loops served with Halcyon, each with a still frame for loading, battery saver and reduced motion
  const CLIPS = "/halcyon_static/weather/";
  const wxClip = (st, night) => ({ sunny: night ? "night" : "sun", "clear-night": "night", partlycloudy: night ? "cloudnight" : "pcloud",
    cloudy: night ? "cloudnight" : "cloud", fog: "fog", rainy: "rain", pouring: "rain", "lightning-rainy": "cloudnight", lightning: "cloudnight",
    snowy: "snow", "snowy-rainy": "snow", hail: "snow", windy: "wind", "windy-variant": "wind" })[st] || (night ? "cloudnight" : "cloud");

  // Shared look. Halcyon themes set the --halcyon-* values; any other theme falls back to Home Assistant's own.
  // ---------- A card's own look, set in its editor's Style section (no YAML): look: { background, padding, corners, ... }
  // plus color and color_ink, its accent. Each sets the theme's own variables inside this card only, so every part of the
  // card (its tiles, bars, buttons, texts) follows, and anything left out stays the theme's.
  const FONTS = {
    system: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    rounded: '"Nunito", ui-rounded, "SF Pro Rounded", -apple-system, BlinkMacSystemFont, sans-serif',
    geometric: '"Figtree", "Avenir Next", Avenir, -apple-system, BlinkMacSystemFont, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace',
    dot: '"Doto", "Helvetica Neue", Helvetica, Arial, sans-serif',
  };
  const SHADOWS = { none: "none", soft: "0 2px 10px rgba(0, 0, 0, .12)", lifted: "0 12px 32px rgba(0, 0, 0, .28)" };
  const cssVal = (v) => String(v ?? "").replace(/[;{}<>\\]/g, "").trim(); // a value can't close the rule it is in
  const pct = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) / 100 : null; };
  let PAINT;
  // #rrggbb for any CSS colour (null if it isn't one)
  // (over: what a see-through colour sits on, so a faint white line comes out the grey it looks, not white)
  const hexOf = (c, over) => {
    if (!c) return null;
    // an offscreen canvas reads colours back exactly; one on the page is colour-managed on some screens (a Mac's) and shifts them
    PAINT ||= (typeof OffscreenCanvas === "function" ? new OffscreenCanvas(1, 1) : document.createElement("canvas")).getContext("2d", { willReadFrequently: true });
    PAINT.clearRect(0, 0, 1, 1); PAINT.fillStyle = "#000"; PAINT.fillStyle = "#010203"; PAINT.fillStyle = String(c);
    if (PAINT.fillStyle === "#010203" && !/^#010203$/i.test(String(c).trim())) return null;
    const fill = PAINT.fillStyle;
    if (over) { PAINT.fillStyle = over; PAINT.fillRect(0, 0, 1, 1); PAINT.fillStyle = fill; }
    PAINT.fillRect(0, 0, 1, 1); const [r, g, b] = PAINT.getImageData(0, 0, 1, 1).data;
    return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
  };
  // relative luminance as WCAG measures it, of [r, g, b]
  const lumOf = (rgb) => rgb.map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  // dark or light text, whichever reads better on this colour
  const inkFor = (c) => {
    const h = hexOf(c); if (!h) return "#111";
    const lum = lumOf([1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
    return (lum + 0.05) / 0.05 >= 1.05 / (lum + 0.05) ? "#111" : "#fff";
  };
  const px = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? Math.round(n * 2) / 2 : d; };
  // a tile's own colours: color (and color_ink) while on, off_color (and off_color_ink) while off
  // text left out: picked to read on a plain colour, white on a gradient
  const devInk = (c, ink) => ink || (hex6(c) ? inkFor(c) : "#fff");
  const devPaint = (x, on) => on && x.color ? ` style="background:${esc(x.color)}; color:${esc(devInk(x.color, x.color_ink))}"`
    : !on && x.off_color ? ` style="background:${esc(x.off_color)}; color:${esc(devInk(x.off_color, x.off_color_ink))}" data-own-off` : "";
  // the light a lamp gives now: { col, ink (black or white, whichever reads better on it), pct (brightness) }, or null while it is
  // off or has no colour. Home Assistant works rgb_color out for lamps with only a colour temperature too
  const lampOf = (s) => {
    const rgb = s?.state === "on" ? s.attributes.rgb_color : null;
    if (!Array.isArray(rgb) || rgb.length !== 3 || !rgb.every(Number.isFinite)) return null;
    return { col: `rgb(${rgb.join(",")})`, ink: lumOf(rgb) > 0.179 ? "#000" : "#fff", pct: Math.min(100, Math.max(0, Math.round(num(s.attributes.brightness, 255) / 2.55))) };
  };
  // the same as values on an element, for LAMP_ON. The Room and Devices cards draw them only while lamp_colors (or the theme's
  // halcyon-lamp-colors) is on. A dim lamp keeps 40% of its colour, so it still looks on. more: other values to add
  const lampVars = (l, more = "") => ` style="--lamp:${l.col};--lamp-p:${Math.round(40 + l.pct * 0.6)}%;--lamp-ink:${l.ink}${more}"`;
  const LAMP_VARS = / style="(--lamp:[^"]*)"/g;
  // a light on a tile, or null when a colour picked for the tile or the card goes first
  const lampTile = (card, x) => (!x.entity.startsWith("light.") || x.color || card._c.color || card._c.colors === false ? null : lampOf(card._s(x.entity)));
  const tilePaint = (card, x, on) => { const l = on && lampTile(card, x); return l ? lampVars(l) : devPaint(x, on); };
  const OWN_OFF = /* css */ `.tog[data-own-off] .muted { color:color-mix(in srgb, currentColor 75%, transparent); } .tog[data-own-off] .bubble { background:color-mix(in srgb, currentColor 12%, transparent); color:inherit; }`;
  const TPL = new Map(); // the last text each template gave, shared by all cards
  const BUSY_DEF = { climate: "linear-gradient(160deg,#238690 0%,#1b7f9e 100%)", fan: "linear-gradient(160deg,#2d8960 0%,#1f8f63 100%)",
    humidifier: "linear-gradient(160deg,#2d8960 0%,#1f8f63 100%)", vacuum: "linear-gradient(160deg,#447cc0 0%,#2f5fd0 100%)",
    lawn_mower: "linear-gradient(160deg,#447cc0 0%,#2f5fd0 100%)", media_player: "linear-gradient(160deg,#be5974 0%,#c0365e 100%)" };
  const KIND_KEYS = [["kind_climate"], ["kind_fan"], ["kind_vacuum"], ["kind_media"], ["kind_lock"]];
  // the shine on coloured buttons and tiles, the same as halcyon-ui.css sets for the whole page
  const SHEEN = "linear-gradient(160deg, rgb(255 255 255 / .2), rgb(255 255 255 / 0) 50%, rgb(0 0 0 / .16))";
  // A gradient behind a card: gradient: { colors: [two or three], direction, strength }, or just the list of colours. A
  // colour by name follows the theme and is mixed softly into the card's own colour, so the text on it stays readable;
  // card is the card's own colour; anything else is a CSS colour, used as it is
  const GRAD_DIR = { down: "180deg", up: "0deg", right: "90deg", left: "270deg", diagonal: "135deg", diagonal_up: "45deg" };
  const gradOf = (g) => {
    const o = Array.isArray(g) ? { colors: g } : g && typeof g === "object" ? g : null, list = (Array.isArray(o?.colors) ? o.colors : []).map(cssVal).filter(Boolean).slice(0, 3); if (list.length < 2) return null;
    const deg = Number(o.direction); return { list, dir: GRAD_DIR[o.direction] || (o.direction != null && o.direction !== "" && Number.isFinite(deg) ? `${deg}deg` : "180deg"), k: Math.min(100, Math.max(5, num(o.strength, 25))) };
  };
  // base: the card's own colour. clear: how much of the page shows through, in percent
  const gradCss = (g, base = "var(--halcyon-surface, var(--ha-card-background, var(--card-background-color, #fff)))", clear = 0) => {
    const o = gradOf(g); if (!o) return "";
    const stop = (v) => { const c = v === "card" ? base : CV_COLORS.includes(v) ? `color-mix(in srgb, ${v === "accent" ? cvColor(v) : `var(--halcyon-${v}, ${v})`} ${o.k}%, ${base})` : v; return clear ? `color-mix(in srgb, ${c} ${100 - clear}%, transparent)` : c; };
    return `linear-gradient(${o.dir}, ${o.list.map(stop).join(", ")})`;
  };
  // dark or white text on a gradient of colours of your own, when the same one reads on all of them
  const gradInk = (g) => { const o = gradOf(g); if (!o || o.list.some((v) => v === "card" || CV_COLORS.includes(v) || !hexOf(v))) return ""; const inks = new Set(o.list.map(inkFor)); return inks.size === 1 ? [...inks][0] : ""; };
  // the quieter text on a gradient: a little stronger than the theme's own, as the colour behind it is
  const gradMuted = (ink) => `color-mix(in srgb, ${ink || "var(--halcyon-text, var(--primary-text-color))"} 84%, transparent)`;
  // the address of a file beside this one, with the same ?v=, so it changes with each update
  const besideThis = (file, tries = 0) => { const u = new URL(file, import.meta.url); u.search = new URL(import.meta.url).search; if (tries) u.searchParams.set("try", tries); return u.href; };
  // what a fluid card, or a Canvas card with shapes, progress, loaders or tables, needs is in halcyon-shapes.js, read by the first one
  let cvB = null, cvBL = null;
  const cvBasic = () => cvBL ||= import(besideThis("halcyon-shapes.js")).then((m) => (cvB = m.default)).catch((err) => { cvBL = null; throw err; });
  const lookCss = (c, C) => {
    const k = c.look && typeof c.look === "object" ? c.look : {}, v = [], card = [];
    const set = (names, val) => { if (val != null && val !== "") for (const n of names) v.push(`${n}:${val}`); };
    const acc = cssVal(c.color);
    if (acc) { set(["--halcyon-on", "--halcyon-accent", "--halcyon-accent-text", "--halcyon-nav-on"], acc); set(["--halcyon-on-ink", "--halcyon-nav-on-ink"], cssVal(c.color_ink) || inkFor(acc)); }
    else if (cssVal(c.color_ink)) set(["--halcyon-on-ink"], cssVal(c.color_ink));
    set(["--ha-card-background", "--card-background-color", "--halcyon-surface"], cssVal(k.background));
    set(["--halcyon-surface-2"], cssVal(k.tiles));
    const grad = gradCss(k.gradient), gink = grad && !cssVal(k.text) ? gradInk(k.gradient) : ""; 
    const tx = cssVal(k.text); set(["--halcyon-text", "--halcyon-ink", "--primary-text-color"], tx); if (tx) card.push(`color:${tx}`);
    if (gink) { set(["--halcyon-text", "--primary-text-color"], gink); card.push(`color:${gink}`); }
    if (grad && !cssVal(k.secondary)) set(["--halcyon-muted", "--halcyon-text-2", "--secondary-text-color"], gradMuted(tx || gink));
    set(["--halcyon-muted", "--halcyon-text-2", "--secondary-text-color"], cssVal(k.secondary));
    set(["--halcyon-line", "--ha-card-border-color"], cssVal(k.border));
    // gradients: this card's own pick over the theme's and the theme menu's
    if (k.gradients === "on") set(["--halcyon-gradients-pick"], "on"), set(["--hx-g"], SHEEN);
    else if (k.gradients === "off") set(["--halcyon-gradients-pick"], "off"), set(["--hx-g"], "none");
    if (C?.kindColors && c.lamp_colors != null) set(["--halcyon-lamp-colors"], c.lamp_colors === true || c.lamp_colors === "on" ? "on" : "off");
    for (const [name] of KIND_KEYS) { const kc = cssVal(k[name]); if (kc) { set([`--hx-${name}`], kc); set([`--hx-${name}-ink`], inkFor(kc)); } }
    // a kind's tiles while off (picked under When off > Each kind); a device's own off colour, set on the tile itself, still wins
    let offKinds = "";
    if (C?.kindColors) for (const [name, , , , doms] of KINDS) {
      const oc = cssVal(k[`${name}_off`]); if (!oc) continue;
      const sel = (x) => doms.map((d) => `.tog.k-${d}:not(.on):not(.busy)${x}`).join(", ");
      offKinds += ` ${sel("")} { background:${oc}; color:${inkFor(oc)}; } ${sel(" .muted")} { color:color-mix(in srgb, currentColor 75%, transparent); } ${sel(" .bubble")} { background:color-mix(in srgb, currentColor 12%, transparent); color:inherit; }`;
    }
    if (k.border_width != null && Number.isFinite(+k.border_width)) { const w = Math.min(8, Math.max(0, +k.border_width)); set(["--halcyon-line-width", "--ha-card-border-width"], `${w}px`); card.push(`border:${w}px solid var(--ha-card-border-color, var(--halcyon-line))`); }
    if (k.corners != null && Number.isFinite(+k.corners)) { const r = Math.min(64, Math.max(0, +k.corners)); set(["--ha-card-border-radius", "--halcyon-corners"], `${r}px`); card.push(`border-radius:${r}px`); }
    set(["--halcyon-round"], pct(k.roundness, 0, 300));
    set(["--halcyon-pad"], pct(k.padding, 25, 300));
    set(["--halcyon-gap"], pct(k.spacing, 0, 300));
    if (FONTS[k.font]) set(["--halcyon-font"], FONTS[k.font]);
    if (k.weight != null && Number.isFinite(+k.weight)) set(["--halcyon-weight-shift"], Math.min(300, Math.max(-300, +k.weight)));
    if (SHADOWS[k.shadow]) { set(["--ha-card-box-shadow", "--halcyon-tile-shadow"], SHADOWS[k.shadow]); card.push(`box-shadow:${SHADOWS[k.shadow]} !important`); }
    const z = pct(k.scale, 50, 200); if (z && z !== 1) card.push(`zoom:calc(${z} * var(--halcyon-zoom, 1))`);
    // cards on a sky or photo keep their own white glass, unless a colour is picked here on purpose
    const ink = cssVal(k.tiles_ink), parts = ink && C ? tileParts(C) : "";
    const tileInk = parts ? ` ${parts} { color:${ink}; }` : "";
    const glass = C?.glassLook ? C.glassLook({ tiles: cssVal(k.tiles), tiles_ink: cssVal(k.tiles_ink), secondary: cssVal(k.secondary), accent: acc, ink: acc ? cssVal(c.color_ink) || inkFor(acc) : cssVal(c.color_ink) }) : "";
    // (the Page card has no card of its own around its cards, so its main card gets it)
    return (v.length ? `:host { ${v.join("; ")}; }` : "") + (grad ? ` ha-card:not(:has(.pg)) { background:${grad} !important; }` : "") + (card.length ? ` ha-card { ${card.join("; ")}; }` : "") + tileInk + offKinds + glass;
  };
  // the glass parts of the sky cards, for tiles and secondary text picked under Style
  const glassRules = (tiles, text) => ({ tiles: t, tiles_ink: ti, secondary: m }) => (t ? `${tiles} { background:${t} !important; }` : "") + (ti ? `${tiles} { color:${ti} !important; }` : "") + (m ? `${text} { color:${m} !important; }` : "");
  // devices that are waiting to turn on or off (entity id: its state before, and when to give up), shared by every card
  const WAIT = new Map();
  const WAIT_DOMAINS = ["light", "switch", "fan", "input_boolean", "cover", "media_player", "humidifier", "siren", "automation", "valve", "lock", "climate", "water_heater", "vacuum", "remote"];
  const BASE = /* css */ `
    :host { display:block; height:100%; }
    /* inside a page card's panel there is no grid row, so a card sizes to what it holds */
    :host([in-panel]) { height:auto; } :host([in-panel]) ha-card { height:auto; container-type:inline-size !important; }
    ha-card { height:100%; box-sizing:border-box; position:relative; overflow:hidden; isolation:isolate; font-family:var(--halcyon-font, inherit); zoom:var(--halcyon-zoom, 1); }
    ha-card > * { --halcyon-zoom:1; } /* a card inside a card is that size already */
    button { font:inherit; color:inherit; background:none; border:0; padding:0; margin:0; cursor:pointer; text-align:left; -webkit-tap-highlight-color:transparent; }
    button:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:-2px; border-radius:inherit; }
    /* for screen readers only: what you changed */
    .hx-say { position:absolute; top:0; left:0; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
    /* waiting for a device to turn on or off: a veil and a spinner over its tile (or the whole card), which also takes the taps */
    .hx-busy { position:relative; }
    .hx-wait { position:absolute; inset:0; z-index:5; display:grid; place-items:center; border-radius:inherit; cursor:progress;
      background:color-mix(in srgb, var(--halcyon-surface, var(--card-background-color, #fff)) 58%, transparent); -webkit-backdrop-filter:blur(2px); backdrop-filter:blur(2px); }
    .hx-wait i { width:26px; height:26px; box-sizing:border-box; border-radius:50%; border:3px solid color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 16%, transparent);
      border-top-color:var(--halcyon-accent, var(--primary-color)); animation:hx-spin .8s linear infinite; }
    .m .hx-wait i, .pill .hx-wait i, .wide .hx-wait i, .mvb .hx-wait i { width:20px; height:20px; border-width:2.5px; }
    @keyframes hx-spin { to { transform:rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .hx-wait i { animation-duration:2.4s; } }
    /* a picture that failed to load (see noBroken) */
    .hx-bad { display:none !important; }
    .muted { color:var(--halcyon-muted, var(--secondary-text-color)); }
    .disp { font-family:var(--halcyon-font-display, inherit); letter-spacing:var(--halcyon-display-spacing, -.02em); }
    /* readings on tiles and the clock take the theme's number font, weight and spacing where it sets them. Every other big
       number has its own, until a theme sets halcyon-number-font or halcyon-number-weight, which are for all of them */
    .dd b, h1.clock { font-family:var(--halcyon-number-font, var(--halcyon-num-font, inherit)); letter-spacing:var(--halcyon-num-spacing, -.01em); }
    .dd b { font-weight:calc(var(--halcyon-number-weight, var(--halcyon-num-weight, 650)) + var(--halcyon-weight-shift, 0)) !important; }
    .bubble { width:40px; height:40px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; --mdc-icon-size:20px;
      background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:var(--halcyon-text-2, var(--primary-text-color)); }
    .on .bubble, .bubble.on { background:var(--hx-g, none), var(--halcyon-on, var(--state-active-color, var(--primary-color))); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .sky { color:#fff; }
    .sky .muted { color:rgba(255,255,255,.92); }
    .glass { background:var(--halcyon-sky-panel, rgba(12,14,20,.46)); border:1px solid var(--halcyon-sky-line, rgba(255,255,255,.2)); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); }
    .empty { padding:20px; }
    .oops { padding:16px 20px; display:grid; gap:4px; }
    .oops b { color:color-mix(in srgb, var(--error-color, #db4437) 62%, var(--primary-text-color)); }
    .oops small { color:var(--halcyon-muted, var(--secondary-text-color)); }
  `;
  // Skies drawn in CSS: no photos to download or license
  const SKY = /* css */ `
    .bg { position:absolute; inset:0; z-index:-1; background:var(--sky); }
    .bg::before { content:""; display:var(--halcyon-sky-orb, block); position:absolute; width:var(--orb-size, 110px); height:var(--orb-size, 110px); right:28px; top:22px; border-radius:50%; background:var(--orb); filter:blur(2px); box-shadow:var(--glow); }
    .bg::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg, color-mix(in srgb, var(--halcyon-shade, rgb(0,0,0)) 56%, transparent), color-mix(in srgb, var(--halcyon-shade, rgb(0,0,0)) 42%, transparent) 60%, color-mix(in srgb, var(--halcyon-shade, rgb(0,0,0)) 12%, transparent)), linear-gradient(0deg, color-mix(in srgb, var(--halcyon-shade, rgb(0,0,0)) 30%, transparent), transparent 50%); }
    .morning { --sky:var(--halcyon-sky-morning, linear-gradient(165deg, #ffd2a8 0%, #f39b86 38%, #7d74c4 100%)); --orb:radial-gradient(circle, #fff7dd 0 34%, #ffd48a 62%, transparent 70%); --glow:0 0 90px 30px rgba(255,214,150,.45); }
    .day { --sky:var(--halcyon-sky-day, linear-gradient(165deg, #8fd0ff 0%, #4f97e6 48%, #2c5cb8 100%)); --orb:radial-gradient(circle, #fffbe8 0 32%, #ffe58a 60%, transparent 70%); --glow:0 0 110px 40px rgba(255,240,170,.45); }
    .evening { --sky:var(--halcyon-sky-evening, linear-gradient(165deg, #ffb070 0%, #d1607d 42%, #4b3c8f 100%)); --orb:radial-gradient(circle, #ffe9c4 0 30%, #ff9f5a 60%, transparent 70%); --glow:0 0 100px 36px rgba(255,150,90,.45); }
    .night { --sky:radial-gradient(1.5px 1.5px at 12% 22%, #fff 60%, transparent), radial-gradient(1px 1px at 28% 64%, #fff 60%, transparent),
        radial-gradient(1.2px 1.2px at 44% 30%, #fff 60%, transparent), radial-gradient(1px 1px at 58% 74%, #dfe6ff 60%, transparent),
        radial-gradient(1.4px 1.4px at 70% 46%, #fff 60%, transparent), radial-gradient(1px 1px at 86% 82%, #fff 60%, transparent),
        radial-gradient(1px 1px at 6% 80%, #cfd8ff 60%, transparent), var(--halcyon-sky-night, linear-gradient(165deg, #26306a 0%, #121638 55%, #0a0c22 100%));
      --orb:radial-gradient(circle at 38% 38%, #f4f2ea 0 40%, #cfcbbd 62%, transparent 70%); --glow:0 0 60px 10px rgba(210,215,255,.22); --orb-size:76px; }
    .cloud { --sky:var(--halcyon-sky-cloud, linear-gradient(165deg, #a9b6c8 0%, #74839a 50%, #4a566b 100%)); --orb:radial-gradient(ellipse at 50% 60%, rgba(255,255,255,.55), transparent 65%); --glow:none; }
    .rain { --sky:var(--halcyon-sky-rain, linear-gradient(165deg, #6d7f99 0%, #47566f 50%, #2b3447 100%)); --orb:radial-gradient(ellipse at 50% 60%, rgba(220,230,255,.35), transparent 65%); --glow:none; }
    .snow { --sky:var(--halcyon-sky-snow, linear-gradient(165deg, #e4edf7 0%, #a9bcd4 50%, #6f829f 100%)); --orb:radial-gradient(circle, rgba(255,255,255,.8), transparent 65%); --glow:none; }
    .storm { --sky:var(--halcyon-sky-storm, linear-gradient(165deg, #4c4f6e 0%, #2d2f47 50%, #17182a 100%)); --orb:radial-gradient(ellipse at 50% 60%, rgba(190,170,255,.35), transparent 65%); --glow:none; }
  `;

  // Entity ids by domain, shared by every card. Home Assistant hands all cards the same object on each update, so the
  // first card that asks does the work; the index is rebuilt only when entities are added or removed.
  let IDX = { states: null, reg: null, n: -1, by: new Map() };
  const byDomain = (h) => {
    if (IDX.states === h.states) return IDX.by;
    const keys = Object.keys(h.states);
    if (IDX.reg !== h.entities || IDX.n !== keys.length) {
      const by = new Map();
      for (const id of keys) { const d = id.slice(0, id.indexOf(".")); let l = by.get(d); if (!l) by.set(d, (l = [])); l.push(id); }
      IDX = { states: h.states, reg: h.entities, n: keys.length, by };
    } else IDX.states = h.states;
    return IDX.by;
  };
  const countAll = (h) => { byDomain(h); return IDX.n; }; // how many entities there are, counted once for all cards
  // the states of one kind of entity, such as every update
  // What a dashboard may show of a home, for the ready-made dashboards and the Right now card: not what is hidden, a setting or a
  // diagnostic, in hide, or labelled halcyon-hide ("Halcyon hide" too; Home Assistant makes the label's ID halcyon_hide) on the
  // entity, its device or its area
  const hideLabel = (x) => (x?.labels || []).some((l) => l.replace(/-/g, "_") === "halcyon_hide");
  const finder = (h, hide = new Set()) => {
    const reg = h.entities || {}, devs = h.devices || {};
    const areaOf = (id) => reg[id]?.area_id || devs[reg[id]?.device_id]?.area_id || null;
    const labelled = (id) => hideLabel(reg[id]) || hideLabel(devs[reg[id]?.device_id]) || hideLabel(h.areas?.[areaOf(id)]);
    const visible = (id) => { const e = reg[id]; return !hide.has(id) && !!h.states[id] && !(e && (e.hidden || e.entity_category)) && !labelled(id); };
    return { areaOf, labelled, visible };
  };
  // garage doors and gates come first: as a cover, and not again as the door sensor of the same device
  const doorsOf = (h, covers, sensors) => {
    const reg = h.entities || {}, dc = (id) => h.states[id]?.attributes.device_class;
    const gates = covers.filter((id) => ["garage", "gate", "door"].includes(dc(id))), gateDev = new Set(gates.map((id) => reg[id]?.device_id).filter(Boolean));
    return [...gates, ...sensors.filter((id) => ["door", "window", "garage_door", "opening"].includes(dc(id)) && !gateDev.has(reg[id]?.device_id))];
  };
  const statesOf = (h, domain) => (byDomain(h).get(domain) || []).map((id) => h.states[id]).filter(Boolean);
  const ADOPT = "adoptedStyleSheets" in ShadowRoot.prototype && "replaceSync" in CSSStyleSheet.prototype;
  const SHEETS = new Map(); // kind of card -> its parsed styles
  // Home Assistant's states with every device on or off, for the preview only (nothing is sent to a device)
  const PRETEND = new WeakMap();
  const pretend = (h, mode) => {
    let m = PRETEND.get(h); if (!m) PRETEND.set(h, (m = {}));
    if (m[mode]) return m[mode];
    // "on" or "off" for every device, or "on:media_player" for one kind only
    const [m0, only] = mode.split("+")[0].split(":"), on = m0 === "on", states = {}; // (a "+..." after it is for the card)
    for (const [id, s] of Object.entries(h.states)) {
      const d = id.slice(0, id.indexOf(".")); let st = s.state;
      if (only && d !== only) { states[id] = s; continue; }
      if (["light", "switch", "fan", "input_boolean", "humidifier", "remote", "siren", "automation"].includes(d)) st = on ? "on" : "off";
      else if (d === "media_player") st = on ? "playing" : "off";
      else if (d === "climate") st = on ? (s.attributes.hvac_modes || []).find((x) => x !== "off") || "heat" : "off";
      else if (d === "vacuum") st = on ? "cleaning" : "docked";
      else if (d === "cover") st = on ? "open" : "closed";
      else if (d === "alarm_control_panel") st = on ? "armed_away" : "disarmed";
      states[id] = st === s.state ? s : { ...s, state: st };
    }
    return (m[mode] = { ...h, states });
  };
  // Spacing in Style: every gap of 6px or more between a card's parts follows --halcyon-gap, so the slider works on every card.
  // Smaller gaps (an icon and its label) stay as they are. Done once per kind of card.
  const SIZED = new Map();
  // In the editor's preview, a device or a part with a setting of its own shows that it can be clicked: a click opens its setting
  const PICK_CSS = `:host([hx-pick]) [data-e], :host([hx-pick]) [data-edit] { cursor:pointer; }
    :host([hx-pick]) [data-e]:hover, :host([hx-pick]) [data-edit]:hover { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:-2px; }
    :host([hx-drag]), :host([hx-drag]) * { cursor:grabbing !important; user-select:none; -webkit-user-select:none; }
    :host([hx-drag]) [data-e]:hover { outline:none; }
    [hx-dragging] { position:relative; z-index:5; pointer-events:none; opacity:.9; transition:none !important; box-shadow:0 14px 30px rgb(0 0 0 / .3); }
    [hx-dragging][hx-bare] { opacity:.96; background:var(--ha-card-background, var(--card-background-color, #fff)); border-radius:calc(12px * var(--halcyon-round, 1)); box-shadow:0 0 0 8px var(--ha-card-background, var(--card-background-color, #fff)), 0 14px 34px 8px rgb(0 0 0 / .3); }
    :host([hx-drag]) [hx-drop] { outline:2px dashed var(--halcyon-accent, var(--primary-color)) !important; outline-offset:2px; }`;
  // parts of a card that stand for one of its settings, for a click in the preview: [selector, setting or settings to try in order]
  const EDIT_PARTS = [["ha-card > .hd h2, ha-card > h1, ha-card > h2, .title, .ttl", ["title", "name"]]];
  const cardCss = (C) => { let c = SIZED.get(C); if (c == null) {
    const shown = Object.entries(C.previewParts || {}).filter(([, x]) => x.sel).map(([t, x]) => `:host([hx-part="${t}"]) :is(${x.sel}) { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:3px; }`).join("");
    const parts = [...(C.editParts || []), ...EDIT_PARTS].map(([sel]) => sel).join(", "), pick = `:host([hx-pick]) :is(${parts}) { cursor:pointer; } :host([hx-pick]) :is(${parts}):hover { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; border-radius:6px; }`;
    c = (BASE + PICK_CSS + pick + shown + (C.css || "")).replace(/((?:^|[\s;{])(?:row-|column-)?gap:\s*)([0-9.]+px(?:\s+[0-9.]+px)?)(?=\s*[;}])/g, (m, k, v) =>
      v.split(/\s+/).every((x) => parseFloat(x) < 6) ? m : k + v.split(/\s+/).map((x) => parseFloat(x) < 6 ? x : `calc(${x} * var(--halcyon-gap, 1))`).join(" "));
    if (C.grows) c = cvPx(c); SIZED.set(C, c); } return c; };
  // Text on tiles in Style: the parts drawn on the tile colour, found once per kind of card; only used when that colour is set,
  // so the theme's look is untouched otherwise (a tile that is on keeps its own text, since its rule is more specific)
  const TILES = new Map();
  const tileParts = (C) => { let t = TILES.get(C); if (t == null) {
    t = [...new Set([...(BASE + (C.css || "")).matchAll(/([^{}]+)\{[^{}]*background:\s*var\(--halcyon-surface-2/g)].map((m) => m[1].trim()).filter((x) => x && !x.startsWith("@")))].join(", ");
    TILES.set(C, t); } return t; };
  const DOT = (el) => (el.localName === "input" ? 10 : el.classList.contains("slider") ? 13 : 11);
  // "Halcyon Weather card" from halcyon-weather-card, for messages
  const cardName = (tag) => "Halcyon " + tag.replace(/^halcyon-/, "").replace(/-card$/, "").replace(/^control$/, "adaptive").replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()) + " card";
  // Options every card takes, besides the ones in its editor
  const SHARED = ["type", "look", "color", "color_ink", "colors", "css", "fluid", "more_info", "popups", "grid_options", "view_layout", "layout_options", "visibility", "card_mod"];
  const schemaFields = (schema, out = []) => {
    for (const f of schema || []) { if (f.name) out.push(f); if (f.schema) schemaFields(f.schema, out); }
    return out;
  };
  const near = (a, b) => { // true when a and b are at most two edits apart, such as forcast and forecast
    if (Math.abs(a.length - b.length) > 2) return false;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length] <= 2;
  };
  const warned = new Set();
  // Checks a card's settings against its editor. A main device of the wrong kind (a light given to the weather card)
  // stops the card with a clear message, which Home Assistant shows in place of the card. Other entities of an
  // unexpected kind, and an option name one or two letters off a real one, get a hint in the console, since the card
  // would otherwise ignore them without a word.
  const checkConfig = (cls, tag, c) => {
    let fields;
    try { fields = schemaFields(cls.getConfigForm?.()?.schema); } catch { return; }
    if (!fields?.length) return;
    for (const f of fields) {
      const want = f.selector?.entity?.domain, v = c[f.name];
      if (!want || v == null) continue;
      const domains = [want].flat();
      for (const id of [v].flat()) {
        if (typeof id !== "string" || !id.includes(".")) continue;
        const d = id.slice(0, id.indexOf("."));
        if (domains.includes(d)) continue;
        const msg = `${f.name}: ${id} is a ${d} entity, and this card expects ${domains.map((x) => "a " + x).join(" or ")} entity`;
        // the card's main device of the wrong kind can't be drawn; anywhere else the card may still cope, so only hint
        if (f.required && f.name === "entity" && !domains.includes("sensor")) throw new Error(msg);
        if (!warned.has(tag + msg)) { warned.add(tag + msg); console.warn(`Halcyon: ${cardName(tag)}: ${msg}.`); }
      }
    }
    const known = new Set([...fields.map((f) => f.name), ...SHARED, ...(cls.options || [])]);
    for (const key of Object.keys(c)) {
      if (known.has(key) || key.length < 4) continue;
      const guess = [...known].find((k) => near(key, k));
      if (!guess || warned.has(tag + key)) continue;
      warned.add(tag + key);
      console.warn(`Halcyon: ${cardName(tag)} doesn't know the option "${key}". Did you mean "${guess}"?`);
    }
  };
  // ---------- Conditions on items: visibility: [...] on an item of any of a card's lists (a button, a mode, a row, a tile,
  // a block of the Adaptive card) shows it only while every condition holds. They are Home Assistant's own visibility
  // conditions, as on a whole card: state, numeric_state, time, screen, user, location, and, or, not, plus template.
  // One addition: in numeric_state an attribute that is a list (group_members) counts as how many it holds.
  const isObj = (x) => x != null && typeof x === "object" && !Array.isArray(x);
  // the Adaptive card's blocks by name: each is a name, or { part, visibility }
  // Things a card reads or asks that its owner should know about, shown as "Good to know" in the editor's "What this card needs" box
  const PRIVACY = "https://github.com/M1ck0/halcyon/blob/main/docs/reference/privacy-and-data.md";
  const privacyNeeds = (c) => { const s = JSON.stringify(c || {}), out = [];
    if (/"pi_(head|hint|tiles|chart|lists|devices|answers|types)"|"source":"pihole"/.test(s))
      out.push({ ok: null, fyi: true, name: "Pi-hole top lists", text: "Pi-hole's integration has no lists, so Halcyon asks your Pi-hole itself, with the address and app password you enter in Halcyon's options, under Pi-hole. It only reads, only for administrators, and the password never reaches the browser. Needs Pi-hole 6.", link: `${PRIVACY}#pi-hole-the-lists-the-integration-doesnt-have`, linkText: "What it reads" });
    if (/"lookup":true/.test(s))
      out.push({ ok: null, fyi: true, name: "Posters from other sites", text: "While this is on, each browser that shows the card sends the title of what plays to TVmaze, Wikipedia and Wikidata, and gets pictures from MetaHub.", link: `${PRIVACY}#what-your-browser-asks-other-sites`, linkText: "What it sends" });
    return out; };
  const conds = (c) => (c == null ? [] : Array.isArray(c) ? c : [c]).filter(isObj);
  const isId = (v) => typeof v === "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(v);
  // true for what Home Assistant's template condition takes as true: true, yes, on, enable, or a number other than 0
  const truthy = (v) => { v = String(v ?? "").trim().toLowerCase(); return ["true", "yes", "on", "enable"].includes(v) || (v !== "" && Number.isFinite(+v) && +v !== 0); };
  // "HH:MM" or "HH:MM:SS" as seconds in the day; YAML reads an unquoted 10:00 as 600, its minutes
  const daySecs = (t) => { if (typeof t === "number") return t * 60; const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(String(t ?? "").trim()); return m ? +m[1] * 3600 + +m[2] * 60 + +(m[3] || 0) : null; };
  // the time and weekday now, in the time zone Home Assistant's own conditions use: the server's when the profile says so
  const clockNow = (h) => {
    const tz = h?.locale?.time_zone === "server" ? h?.config?.time_zone : undefined;
    try {
      const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit", weekday: "short" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
      return { secs: +p.hour % 24 * 3600 + +p.minute * 60 + +p.second, day: p.weekday.slice(0, 3).toLowerCase() };
    } catch { const d = new Date(); return { secs: d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(), day: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][d.getDay()] }; }
  };
  // whether every condition holds. ctx: { h (hass), own (the item's entity, for a condition without one), tpl (renders a
  // template: its last answer), mq (a screen query: whether it matches) }
  const meets = (list, ctx) => conds(list).every((c) => meet(c, ctx));
  const meet = (c, ctx) => {
    const h = ctx.h, st = (id) => (id ? h?.states?.[id] : undefined), sub = conds(c.conditions);
    const value = (v) => (isId(v) ? st(v)?.state : undefined);
    switch (c.condition) {
      case "and": return meets(sub, ctx);
      case "or": return !c.conditions || sub.some((x) => meet(x, ctx));
      case "not": return !c.conditions || !sub.some((x) => meet(x, ctx));
      case "user": return !!(h?.user?.id && [].concat(c.users || []).includes(h.user.id));
      case "screen": return !!c.media_query && ctx.mq(String(c.media_query));
      case "template": return truthy(ctx.tpl(String(c.value_template ?? c.template ?? "")));
      case "time": {
        const now = clockNow(h), days = [].concat(c.weekdays || []).map((x) => String(x).slice(0, 3).toLowerCase());
        if (days.length && !days.includes(now.day)) return false;
        const a = daySecs(c.after), b = daySecs(c.before), n = now.secs;
        if (a != null && b != null) return b < a ? n >= a || n <= b : n >= a && n <= b;
        return (a == null || n >= a) && (b == null || n <= b);
      }
      case "location": {
        const me = Object.values(h?.states || {}).find((s) => s.entity_id?.startsWith("person.") && s.attributes?.user_id === h?.user?.id);
        if (!me) return false;
        return [].concat(c.locations || []).includes(me.state) || (c.away === true && me.state === "not_home");
      }
      case "numeric_state": {
        const s = st(c.entity_id || c.entity || ctx.own); let v = c.attribute ? s?.attributes?.[c.attribute] : s?.state;
        if (Array.isArray(v)) v = v.length;
        if (v == null || (typeof v === "string" && !v.trim())) return false;
        const n = Number(v), lo = Number(value(c.above) ?? c.above), hi = Number(value(c.below) ?? c.below);
        if (Number.isNaN(n)) return false;
        return (c.above == null || Number.isNaN(lo) || lo < n) && (c.below == null || Number.isNaN(hi) || hi > n);
      }
      default: { // state, and the older { entity, state } without a condition
        const s = st(c.entity_id || c.entity || ctx.own), want = c.state ?? c.state_not;
        if (want === undefined) return false;
        const a = c.attribute ? s?.attributes?.[c.attribute] : undefined;
        const now = !s ? "unknown" : c.attribute ? (a == null ? "unknown" : String(a)) : s.state;
        const all = [].concat(want).flatMap((v) => [String(v), value(v)]).filter((v) => v !== undefined);
        return c.state != null ? all.includes(now) : !all.includes(now);
      }
    }
  };
  // whether a config has any item with conditions (the card's own visibility, which Home Assistant handles, doesn't count)
  const hasVis = (v, top = true) => Array.isArray(v) ? v.some((x) => (isObj(x) && x.visibility != null) || hasVis(x, false))
    : isObj(v) ? Object.entries(v).some(([k, x]) => !(top && k === "visibility") && hasVis(x, false)) : false;
  // the config without the items whose conditions fail; parts that lose nothing stay the same objects. keep(x) decides
  const prune = (v, keep, top = true) => {
    if (Array.isArray(v)) {
      let changed = false; const out = [];
      for (const x of v) {
        if (isObj(x) && x.visibility != null && !keep(x)) { changed = true; continue; }
        const y = prune(x, keep, false); if (y !== x) changed = true; out.push(y);
      }
      return changed ? out : v;
    }
    if (!isObj(v)) return v;
    let out = v;
    for (const [k, x] of Object.entries(v)) {
      if (top && k === "visibility") continue;
      const y = prune(x, keep, false); if (y !== x) { if (out === v) out = { ...v }; out[k] = y; }
    }
    return out;
  };
  // A list of cards that share a timer or an answer. It holds them weakly: a card that left the page for good is let go by the
  // browser, with the home as the card last saw it. A plain Set kept both in memory until the next answer came, which for some
  // lists is never. A card that is only off the page for now (another view is open) stays in the list and isn't drawn
  const cardList = () => {
    const refs = new Set(), of = new WeakMap();
    return {
      add(el) { if (!of.has(el)) { const r = new WeakRef(el); of.set(el, r); refs.add(r); } },
      *[Symbol.iterator]() { for (const r of [...refs]) { const el = r.deref(); if (el) yield el; else refs.delete(r); } },
    };
  };
  // cards with a time condition look again every 20 s (only a card whose items change draws anything)
  const TIMED = cardList();
  const timed = (el) => {
    TIMED.add(el);
    TIMED.t ||= setInterval(() => { for (const x of TIMED) if (x.isConnected) x._paint(); }, 20000);
    TIMED.t.unref?.(); // (in Node, where the docs are checked, it doesn't keep the process running)
  };
  // a card in the edit dialog's preview (not one shown inside the form, such as a picture of a card)
  const inPicker = (el) => { for (let n = el, i = 0; n && i < 40; i++) { if (n.localName === "hui-card-picker") return true; n = n.parentNode || n.host; } return false; };
  const inPreview = (el) => { for (let n = el, i = 0; n && i < 40; i++) { if (n.classList?.contains("element-preview")) return true; n = n.parentNode || n.host; } return false; };
  // Cards more than a little off the screen wait with redrawing, and catch up just before they scroll into view, so a long
  // dashboard costs a slow tablet only what it shows. The first draw never waits, so every card has its final size at once.
  const NEAR = window.IntersectionObserver && new IntersectionObserver((es) => {
    for (const { target: el, isIntersecting } of es) {
      if (!el.isConnected) continue; // taken off the page, such as another view's cards: that says nothing about its place
      el._far = !isIntersecting;
      if (isIntersecting && el._late) { el._late = false; el._paint(); }
      el._near?.(isIntersecting);
    }
  }, { rootMargin: "200px", scrollMargin: "200px" });
  // A picture that can't load is hidden, so the browser's broken-picture icon never shows (an error event doesn't bubble, so it
  // is caught on the way down). Cameras say what went wrong instead: see CamFeed
  // An artwork: picture (see _playerPic) that can't load gives way to the player's own, and gets another try a minute later
  const ARTWORK = new Map(); // address: until when it is left out, 0 for one that hasn't failed
  const noBroken = (root) => {
    const mark = (bad) => (ev) => { const im = ev.target; if (im.localName !== "img" || im.camera) return;
      const src = im.getAttribute("src");
      // (each card that shows it draws once more for each time it fails)
      if (bad && ARTWORK.has(src)) { if (ARTWORK.get(src) < Date.now()) ARTWORK.set(src, Date.now() + 6e4); const t = ARTWORK.get(src); if (root.artBad !== t) { root.artBad = t; root.host._redraw?.(); return; } }
      im.classList.toggle("hx-bad", bad); im.parentElement?.classList.toggle("hx-nopic", bad); };
    root.addEventListener("error", mark(true), true); root.addEventListener("load", mark(false), true);
  };

  // ---------- A camera's picture, for the Camera card and the camera in a pop-up or an Adaptive card
  // how long until the next try, after this many failed ones: 2, 4, 8, 16, 30, then every 60 s
  const camWait = (tries) => [2, 4, 8, 16, 30][tries] * 1000 || 60000;
  // what went wrong, from Home Assistant's answer (null: there was none)
  const camReason = (status, online = true) => (!online || status == null ? "net" : status === 401 || status === 403 ? "auth" : status === 404 ? "gone" : "down");
  // what to show: missing, offline, or how its picture is doing (loading, ok or error)
  const camKey = (st, feed) => (!st ? "missing" : st.state === "unavailable" ? "offline" : feed);
  const camUrl = (url) => `${url}${url.includes("?") ? "&" : "?"}t=${Date.now()}`;
  // the message over the picture. what: loading, offline, missing, or a reason; tap: the whole picture is the button (so no button in it)
  const camHtml = (what, tap) => {
    if (what === "ok") return "";
    if (what === "loading") return `<span class="ci"><i aria-hidden="true"></i><span>${esc(say("camera.loading"))}</span></span>`;
    const retry = what !== "offline" && what !== "missing", k = what === "missing" ? "gone" : what;
    return `<span class="ci"><ha-icon icon="mdi:cctv-off" aria-hidden="true"></ha-icon><b>${esc(say(`camera.${k}`))}</b><small>${esc(retry && tap ? say("camera.tap_retry") : say(`camera.${k}.help`))}</small>${
      retry && !tap ? `<button type="button" class="rt" data-act="camretry">${esc(say("camera.retry"))}</button>` : ""}</span>`;
  };
  // An img only says that it failed, so the same address is asked once more for the reason; only the answer's head is read
  const camWhy = async (src) => {
    if (navigator.onLine === false) return "net";
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000);
    try { return camReason((await fetch(src, { cache: "no-store", signal: stop.signal })).status); } catch { return stop.signal.aborted ? "down" : "net"; } finally { clearTimeout(t); stop.abort(); }
  };
  // Loads one still off the page: { im } once it is there, or { why }. So a picture on the page is always one that loaded
  const camStill = (src) => new Promise((done) => {
    const im = new Image(), end = (x) => { clearTimeout(t); im.onload = im.onerror = null; done(x); };
    const t = setTimeout(() => { end({ why: "down" }); im.src = ""; }, 20000);
    im.alt = ""; im.camera = true; im.onload = () => end({ im }); im.onerror = () => camWhy(src).then((why) => end({ why })); im.src = src;
  });
  // the first element in n, its children and their shadow roots that passes the test
  const deepFind = (n, test) => { for (const x of [...(n?.shadowRoot?.children || []), ...(n?.children || [])]) { if (test(x)) return x; const y = deepFind(x, test); if (y) return y; } return null; };
  const camShows = (x) => (x.localName === "video" ? x.readyState >= 2 && x.videoWidth > 0 : x.localName === "img" && x.complete && x.naturalWidth > 0);
  const camAlert = (x) => x.localName === "ha-alert";
  // Follows one camera: whether its picture is loading, ok or failed and why, and when to try again. The card gives:
  // start(n, url) begins try n, which then ends with ok(n) or fail(why, n); drop() takes the picture away; change() draws the
  // state; away() is true while nobody can see it
  class CamFeed {
    constructor(on) {
      Object.assign(this, { on, state: "loading", why: "", tries: 0, n: 0, url: null });
      this._back = () => { if (this.state !== "ok") this.again(); };
      this._lost = () => { if (this.state === "ok") this.fail("net"); };
    }
    open() { window.addEventListener("online", this._back); window.addEventListener("offline", this._lost); }
    close() { window.removeEventListener("online", this._back); window.removeEventListener("offline", this._lost); this.reset(); }
    _quiet() { clearTimeout(this.t); clearInterval(this.p); }
    _set(state, why = "") { if (this.state === state && this.why === why) return; this.state = state; this.why = why; this.on.change(); }
    reset() { this._quiet(); this.n++; this.busy = false; this.tries = 0; this.url = null; this.on.drop(); this._set("loading"); }
    load() { if (this.url === null) return; this._quiet(); this.busy = true; this.on.start(++this.n, this.url); }
    ok(n = this.n) { if (n !== this.n) return; this._quiet(); this.busy = false; this.tries = 0; this.at = Date.now(); this._set("ok"); }
    fail(why, n = this.n) { if (n !== this.n) return; this._quiet(); this.busy = false; this._later(camWait(this.tries++)); this._set("error", why); }
    _later(ms) { clearTimeout(this.t); this.t = setTimeout(() => (this.on.away() ? this._later(5000) : this.load()), ms); }
    // now, and from the start: Retry was pressed, the connection is back, or there is a new link
    again() { this.tries = 0; if (this.state === "error") this._set("loading"); this.load(); }
    // st: the camera's state; of: changes when it is another camera; steady: what plays goes on when Home Assistant renews the link
    follow(st, of, steady) {
      const up = camKey(st) !== "missing" && camKey(st) !== "offline", url = up ? st.attributes.entity_picture || "" : null;
      if (this.url !== null && (!up || of !== this.of)) this.reset();
      this.of = of;
      if (!up || url === this.url) return;
      const first = this.url === null; this.url = url;
      if (first) this.load(); else if (!steady || this.state === "error") this.again();
    }
    // for a player that doesn't say when it shows something: looks twice a second, for 25 s
    watch(n, shows, broken, why) {
      let i = 0; clearInterval(this.p);
      this.p = setInterval(() => { if (document.hidden) return; if (shows()) this.ok(n); else if (broken() || ++i >= 50) this.fail(why, n); }, 500);
    }
    // Writes the state on the slot (data-s) and the message over its picture. The message is one element that moves into each new
    // drawing, so a screen reader hears it only when it changes. over: there is a picture behind it
    draw(slot, st, { tap, over } = {}) {
      const key = camKey(st, this.state), html = camHtml(key === "error" ? this.why : key, tap);
      if (!this.box) { this.box = document.createElement(tap ? "span" : "div"); if (!tap) { this.box.setAttribute("role", "status"); this.box.setAttribute("aria-live", "polite"); } }
      const b = this.box;
      if (slot.dataset.s !== key) slot.dataset.s = key;
      if (b.parentNode !== slot) slot.append(b);
      b.className = `cs${key === "ok" || (key === "loading" && !over) ? "" : " veil"}`;
      if (this.html !== html) { this.html = html; b.innerHTML = html; }
      return key;
    }
  }
  // the message and its look, on both. It fits a card two rows high: the icon goes first, then the small line
  const CAM_CSS = `
    .cs { position:absolute; inset:0; z-index:2; display:grid; grid-template-columns:minmax(0, 1fr); place-items:center; container-type:size; border-radius:inherit; color:#fff; text-align:center; pointer-events:none; }
    .cs:empty { display:none; } .cs.veil { background:rgba(10,12,18,.82); }
    .ci { display:flex; flex-direction:column; align-items:center; gap:3px; box-sizing:border-box; max-width:100%; padding:8px 14px; font-size:13px; line-height:1.3; --mdc-icon-size:26px; }
    .ci b { font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .ci small { font-size:13px; }
    .ci > i { width:26px; height:26px; margin-bottom:5px; box-sizing:border-box; border-radius:50%; border:3px solid rgba(255,255,255,.28); border-top-color:#fff; animation:hx-spin .8s linear infinite; }
    @media (prefers-reduced-motion: reduce) { .ci > i { animation-duration:2.4s; } }
    .rt { pointer-events:auto; margin-top:7px; min-height:32px; padding:0 18px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); text-align:center;
      background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .rt:focus-visible { outline:2px solid #fff; outline-offset:2px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); }
    @container (max-height: 135px) { .ci ha-icon { display:none; } }
    @container (max-height: 88px) { .ci { flex-direction:row; gap:10px; padding:4px 12px; } .ci small { display:none; } .ci b { min-width:0; font-size:13px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .ci > i { margin:0; width:20px; height:20px; } .ci > i + span { position:absolute; clip-path:inset(50%); } .rt { margin:0; flex:none; min-height:26px; padding:0 12px; font-size:13px; } }
  `;
  // The editors are in halcyon-editor.js, read the first time one opens: pages that only show cards never load them. Home Assistant
  // waits for getConfigElement, so it may answer with a promise. A load that failed (no connection) is tried again the next time,
  // at another address, as some browsers remember the failure.
  let editorFile = null, editorTries = 0;
  const loadEditor = () => editorFile ||= import(besideThis("halcyon-editor.js", editorTries))
    .catch((err) => { editorFile = null; editorTries++; throw err; });
  const editorEl = async (tag, set) => { await loadEditor(); return Object.assign(document.createElement(tag), set); };
  // Safari lays out a size container (container-type) once without its contents when something inside it is replaced. The page is
  // then shorter for a moment, and Safari cuts the scroll position to fit: on an iPhone the page jumped up, often to the top.
  // So the section around a card keeps its height while the card is drawn again, until the new drawing has been laid out.
  // The heights come from a ResizeObserver, so no redraw has to measure the page.
  const TALL = new WeakMap(), HELD = new Map();
  const tall = window.ResizeObserver && new ResizeObserver((es) => { for (const e of es) TALL.set(e.target, e.borderBoxSize?.[0]?.blockSize ?? e.contentRect.height); });
  const holdHeight = (el) => {
    let box = el; while (box && box.localName !== "hui-grid-section") box = box.parentNode || box.host;
    if (!tall || !box) return;
    if (!TALL.has(box)) { TALL.set(box, 0); tall.observe(box); }
    const h = TALL.get(box); if (!h) return;
    if (!HELD.has(box)) box.style.minHeight = `${h}px`;
    const n = (HELD.get(box) || 0) + 1; HELD.set(box, n);
    requestAnimationFrame(() => requestAnimationFrame(() => { if (HELD.get(box) === n) { HELD.delete(box); box.style.minHeight = ""; } }));
  };
  class HalcyonCard extends HTMLElement {
    // The card's editor (Edit card): its form, through halcyon-card-editor, which copes with settings richer than the form
    static getConfigElement() { return this.getConfigForm ? editorEl("halcyon-card-editor", { card: this }) : undefined; } // no form: YAML only
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      window.__halcyonStyle?.(this); // the theme's shared card rules (halcyon-ui.js), also for cards made later
      noBroken(this.shadowRoot);
      // (a card that hides itself is never near the screen, so it doesn't wait: it has to see when to come back)
      const paint = this._paint; // every way to draw goes through here, whichever card's own _paint it is
      // (nor while a device is dragged in the editor's preview: it draws once it is dropped)
      this._paint = () => { if ((this._far && this._sig != null && !this.hidden) || this._drag?.on) this._late = true; else { paint.call(this); if (this._pk) this._dragTip(); } };
      this.shadowRoot.addEventListener("click", (ev) => this._click(ev));
      // in the editor's preview a click on a device or a named part opens its setting instead of switching anything
      // (the click that ends a drag opens nothing)
      this.addEventListener("click", (ev) => { if (this._dragged) { this._dragged = false; ev.stopPropagation(); ev.preventDefault(); } else this._editPick(ev); }, true);
      // and a device in a list can be dragged onto another to swap places in that list
      this.shadowRoot.addEventListener("pointerdown", (ev) => this._dragDown(ev));
      // once a finger has started a drag, it moves the device and not the page
      this.shadowRoot.addEventListener("touchmove", (ev) => { if (this._drag?.on) ev.preventDefault(); }, { passive: false });
      this.shadowRoot.addEventListener("change", (ev) => this._change(ev));
      // range inputs keep their value in --p, so a theme can draw the filled part itself
      this.shadowRoot.addEventListener("input", (ev) => { const t = ev.target; if (t.type === "range") { const lo = num(t.min, 0), hi = num(t.max, 100); t.style.setProperty("--p", ((t.value - lo) / (hi - lo || 1)) * 100 + "%"); } });
    }
    setConfig(config) {
      if (!config) throw new Error("Invalid configuration");
      this._check?.(config);
      checkConfig(this.constructor, this.localName, config);
      this._c = { ...config };
      // items with conditions (visibility:) are taken out of this._c's lists while they fail; see _shown
      this._given = config; this._vis = hasVis(config); this._visKey = null;
      if (this._vis && JSON.stringify(config).includes('"time"')) timed(this);
      for (const [k, v] of Object.entries(config.popups || {})) if (v && typeof v === "object") POPUP_OPTS.set(k, v);
      for (const x of Array.isArray(config.entities) ? config.entities : []) if (x?.entity && x.popup && typeof x.popup === "object") POPUP_OPTS.set(x.entity, x.popup);
      this._sig = null;
      this._paint();
    }
    set hass(hass) {
      // the editor rebuilds its preview on every change: a new copy takes the dialog's Now/On/Off at once, so it never shows a frame without it
      // (it gets its states before it is placed, so it looks once it is: a microtask still runs before the next frame)
      if (this._hxState === undefined && !this._hxLook) {
        this._hxLook = true;
        queueMicrotask(() => { for (let n = this, i = 0; n && i < 40; i++) { if (n.localName === "hui-dialog-edit-card") { if (n._hxState && this._hxState === undefined) this.hxState = n._hxState; break; } n = n.parentNode || n.host; } });
      }
      // placed in the edit dialog's preview (a frame later, once it is on the page): its parts can be clicked to edit them
      if (this._pk === undefined) requestAnimationFrame(() => { if (this._pk === undefined && this.isConnected) { this._pk = inPreview(this); this.toggleAttribute("hx-pick", this._pk); if (this._pk) { this._dragTip(); if (this._vis) this._redraw(); }
        if (this._intro && inPicker(this)) { this._picker = true; this._sig = null; this._paint(); } } });
      if (!this._watched) { this._watched = true; NEAR?.observe(this); }
      this._realH = hass;
      this._h = this._hxState ? pretend(hass, this._hxState) : hass;
      if (WAIT.size || this._waiting) this._settle();
      if (this._heard?.size) this._tell();
      this._paint();
      if (WAIT.size) this._marks(); // a device tapped in another card (its pop-up, say) waits here too
    }
    get hass() { return this._h; }
    // the setting a click in the editor's preview belongs to: a part's own (data-edit), or the option that lists the device
    _editPick(ev) {
      if (!this.hasAttribute("hx-pick") && !inPreview(this)) return;
      let key = null, id = null;
      const path = ev.composedPath(), own = path.slice(0, Math.max(0, path.indexOf(this)));
      // a device or a part's own setting first, then a named part such as the title
      for (const el of own) { if (el.dataset?.edit) { key = el.dataset.edit; break; } if (el.dataset?.e) { id = el.dataset.e; break; } }
      if (!key && !id) for (const el of own) { const part = el.matches && [...(this.constructor.editParts || []), ...EDIT_PARTS].find(([sel]) => el.matches(sel)); if (part) { key = part[1]; break; } }
      if (!key && !id) return;
      if (id) key = Object.keys(this._c || {}).find((k) => k !== "type" && JSON.stringify(this._c[k] ?? null).includes(JSON.stringify(id))) || null;
      const d = { key, id, handled: false };
      window.dispatchEvent(new CustomEvent("halcyon-edit-field", { detail: d }));
      if (d.handled) { ev.stopPropagation(); ev.preventDefault(); }
    }
    // Drag and drop in the editor's preview. A device that one of the card's lists names (entities, tiles, rows, ...) can be
    // dragged onto another of the same list, and takes its place there. A mouse drags at once; a finger holds still for a
    // moment first, so a swipe still scrolls. The card only says what moved (halcyon-edit-move): the editor changes the list,
    // and the preview is drawn again from it. Escape, or letting go away from the card, leaves everything where it was.
    // The Adaptive card's own parts (its sections) move the same way: see _dragParts there.
    _dragList(id) {
      const c = this._c || {}, keys = Object.keys(c).filter((k) => k !== "type" && Array.isArray(c[k]) && c[k].some((x) => idOf(x) === id));
      const key = keys.includes("entities") ? "entities" : keys[0];
      return key && c[key].length > 1 ? key : null;
    }
    // the part that stands for a device: its button, widened to its whole tile as long as that holds no other device
    _dragItem(el) {
      const id = el.dataset.e;
      for (let p = el.parentElement; p && p.localName !== "ha-card" && p.parentNode !== this.shadowRoot; p = p.parentElement) {
        if ([...p.querySelectorAll("[data-e]")].some((x) => x.dataset.e !== id)) break;
        el = p;
      }
      return el;
    }
    // parts of the card itself that can change places: their place in the list to the elements each one draws
    _dragParts() { return new Map(); }
    // a card drawn by another Halcyon card (inside a Page card, say) isn't the one being edited
    _inCard() { for (let n = this.parentNode, i = 0; n && i < 40; i++) { if (/^halcyon-.*-card$/.test(n.localName || "")) return true; n = n.parentNode || n.host; } return false; }
    // what can be dragged here, for the tip above the preview: "device", "part", "both" or ""
    get hxDrags() {
      if (this._inCard()) return "";
      const n = {}; for (const id of new Set([...this.shadowRoot.querySelectorAll("[data-e]")].map((x) => x.dataset.e))) { const k = this._dragList(id); if (k) n[k] = (n[k] || 0) + 1; }
      const device = Object.values(n).some((x) => x > 1), part = this._dragParts().size > 1;
      return device && part ? "both" : device ? "device" : part ? "part" : "";
    }
    // tells the dialog when that changes (a new ha-card shows its contents a moment later)
    async _dragTip() {
      await this.shadowRoot.querySelector("ha-card")?.updateComplete;
      const now = this.hxDrags; if (now === this._dragsNow) return; this._dragsNow = now;
      for (let n = this, i = 0; n && i < 40; i++) { if (n.localName === "hui-dialog-edit-card") { window.dispatchEvent(new CustomEvent("halcyon-preview-part", { detail: n })); return; } n = n.parentNode || n.host; }
    }
    _dragDown(ev) {
      if (!this.hasAttribute("hx-pick") || this._drag || ev.button !== 0 || !ev.isPrimary || this._inCard()) return;
      // a slider, a text field and a touchpad have a drag of their own
      if (ev.composedPath().some((el) => el.matches?.("input, textarea, select, .slider, .tpad"))) return;
      // the device pressed: a part of it, or its tile around it (a tile holds the parts of one device only)
      let id = null;
      for (const el of ev.composedPath()) {
        if (el === this.shadowRoot || el.localName === "ha-card") break;
        if (el.getRootNode?.() !== this.shadowRoot) continue; // inside an icon's own shadow
        if (el.dataset?.e) { id = el.dataset.e; break; }
        const inside = new Set([...el.querySelectorAll("[data-e]")].map((x) => x.dataset.e));
        if (inside.size > 1) break;
        if (inside.size) { id = [...inside][0]; break; }
      }
      let key = id && this._dragList(id), parts = null;
      // not a device in a list: the part of the card it is in
      if (!key) {
        const path = ev.composedPath(); parts = this._dragParts();
        id = parts.size > 1 ? [...parts].find(([, els]) => els.some((el) => path.includes(el)))?.[0] : null;
        if (id == null) return;
        key = "sections";
      }
      const d = this._drag = { id, key, parts, x: ev.clientX, y: ev.clientY, touch: ev.pointerType !== "mouse" };
      const move = (e) => this._dragMove(e), up = (e) => this._dragEnd(e.type === "pointerup"), key2 = (e) => { if (e.key === "Escape" && d.on) { e.preventDefault(); e.stopPropagation(); this._dragEnd(false); } };
      addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up); addEventListener("keydown", key2, true);
      d.off = () => { clearTimeout(d.t); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); removeEventListener("keydown", key2, true); };
      if (d.touch) d.t = setTimeout(() => this._dragBegin(), 350);
    }
    _dragBegin() {
      const d = this._drag; if (!d || d.on) return;
      // each one's elements: one for a device, and for a part all that it draws (found again: a redraw may have come in between)
      const items = d.parts ? this._dragParts() : new Map();
      if (!d.parts) { const want = new Set((this._c[d.key] || []).map(idOf));
        for (const el of this.shadowRoot.querySelectorAll("[data-e]")) if (want.has(el.dataset.e) && !items.has(el.dataset.e)) items.set(el.dataset.e, [this._dragItem(el)]); }
      const els = items.get(d.id), el = els?.[0];
      if (!el || items.size < 2) { this._dragEnd(false); return; }
      const home = this._dragBox(els);
      // a part with no background of its own takes the card's while it moves, so what is under it doesn't show through
      for (const x of els) { const cs = getComputedStyle(x); x.toggleAttribute("hx-bare", !!d.parts && cs.backgroundImage === "none" && /^(transparent|rgba\(0, 0, 0, 0\))$/.test(cs.backgroundColor)); x.setAttribute("hx-dragging", ""); }
      // how far one pixel of the pointer moves the device: the preview is scaled to fit. Both ends are measured
      // once hx-dragging has turned the tile's transition off: with it on, the tile hasn't moved yet, and would then trail
      // behind the pointer
      const left = el.getBoundingClientRect().left; el.style.translate = "100px 0"; const k = (el.getBoundingClientRect().left - left) / 100 || 1; el.style.translate = "";
      Object.assign(d, { on: true, items, els, home, k, card: this.shadowRoot.querySelector("ha-card") || el });
      this.setAttribute("hx-drag", ""); getSelection()?.removeAllRanges(); // (a mouse may have started selecting text)
      this._fire("haptic", "selection");
    }
    _dragBox(els) { const b = els.map((el) => el.getBoundingClientRect()).filter((r) => r.width || r.height);
      return { left: Math.min(...b.map((r) => r.left)), top: Math.min(...b.map((r) => r.top)), right: Math.max(...b.map((r) => r.right)), bottom: Math.max(...b.map((r) => r.bottom)) }; }
    _dragMove(ev) {
      const d = this._drag; if (!d) return;
      const dx = ev.clientX - d.x, dy = ev.clientY - d.y;
      if (!d.on) {
        if (Math.hypot(dx, dy) < (d.touch ? 10 : 6)) return;
        if (d.touch) { this._dragEnd(false); return; } // a swipe: the page scrolls
        this._dragBegin(); if (!d.on) return;
      }
      ev.preventDefault();
      for (const el of d.els) el.style.translate = `${dx / d.k}px ${dy / d.k}px`;
      // the device nearest the pointer, while the pointer is over the card (its own place counts too: dropped there, nothing moves)
      const r = d.card.getBoundingClientRect(), over = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
      let to = null, far = Infinity;
      if (over) for (const [id, els] of d.items) {
        // (to its edge, not its middle: parts differ a lot in height)
        const b = id === d.id ? d.home : this._dragBox(els), n = Math.hypot(Math.max(b.left - ev.clientX, 0, ev.clientX - b.right), Math.max(b.top - ev.clientY, 0, ev.clientY - b.bottom));
        if (n < far) { far = n; to = id; }
      }
      if (to === d.id) to = null;
      if (to !== d.to) { for (const el of d.items.get(d.to) || []) el.removeAttribute("hx-drop"); d.to = to; for (const el of d.items.get(to) || []) el.setAttribute("hx-drop", ""); }
    }
    _dragEnd(drop) {
      const d = this._drag; if (!d) return;
      this._drag = null; d.off();
      if (!d.on) return;
      this._dragged = true; setTimeout(() => { this._dragged = false; });
      for (const el of d.els) { el.style.translate = ""; el.removeAttribute("hx-dragging"); el.removeAttribute("hx-bare"); } this.removeAttribute("hx-drag");
      for (const el of d.items.get(d.to) || []) el.removeAttribute("hx-drop");
      if (drop && d.to != null && d.parts) this._dragPart(d.id, d.to);
      else if (drop && d.to != null) window.dispatchEvent(new CustomEvent("halcyon-edit-move", { detail: { type: this._c.type, key: d.key, id: d.id, to: d.to } }));
      if (this._late) { this._late = false; this._paint(); }
    }
    // the editor's preview can show a card as if its devices were all on or all off ("on", "off", or empty for as they are)
    set hxState(v) { this._hxState = v || ""; this._sig = null; if (this._realH) this.hass = this._realH; }
    get hxState() { return this._hxState || ""; }
    getCardSize() { return 3; }
    _s(id) { return id ? this._h?.states[id] : undefined; }
    // an entity named like its device reads "Robot Robot": Home Assistant shows that name once, and so do the cards
    _name(id, over) { const s = this._s(id), n = over || s?.attributes.friendly_name || id, m = !over && /^(.+) \1$/.exec(n); return m ? m[1] : n; }
    // a name without its room in front ("Living Room Fan" in the living room is "Fan"), for cards that show the room anyway
    _short(id, over, ...rooms) {
      const n = this._name(id, over); if (over) return n;
      const reg = this._h?.entities?.[id], dev = this._h?.devices?.[reg?.device_id], area = this._h?.areas?.[reg?.area_id || dev?.area_id]?.name;
      for (const r of [...rooms, area]) {
        if (r && n.toLowerCase().startsWith(r.toLowerCase() + " ")) { const t = n.slice(r.length + 1).trim(); if (t) return t[0].toUpperCase() + t.slice(1); }
      }
      return n;
    }
    _state(s) { if (!s) return "–"; if (s.state === "unavailable") return say("offline"); try { return this._h.formatEntityState(s); } catch { return s.state; } }
    // A reading as { v, u } (value and unit), for a state or one attribute. o: { attribute, states, format, precision, unit }
    // states renames values ({ 0: "OK" }); format "bytes" (243092158 -> 243 MB) or "duration" (seconds -> 3 h 20 min);
    // precision and unit override the entity's own. Without them Home Assistant's own display precision and unit are used.
    _value(st, o = {}) {
      // format: remaining, on a media player: the time left of what plays. On a "now playing" sensor (see the welcome card's
      // now) the length comes from now_seek, read once per title and shared with the other cards
      if (o.format === "remaining" && st?.attributes?.status != null && !(num(st.attributes.media_duration) > 0)) {
        const a = st.attributes, k = `${a.app_id}|${st.state}|${a.subtitle || ""}`, c = NOW_LEN.get(k), sk = String(o.now_seek || "");
        if (!c && /^script\.[a-z0-9_]+$/.test(sk) && this._s(sk) && a.app_id) {
          NOW_LEN.set(k, { t: Date.now(), d: 0 });
          this._h.connection.sendMessagePromise({ type: "call_service", domain: "script", service: sk.slice(7), service_data: { op: "info", package: a.app_id, ms: 0 }, return_response: true })
            .then((r) => { const ms = r?.response?.dur; if (ms > 0) { NOW_LEN.set(k, { t: Date.now(), d: ms / 1000 }); this._redraw(); } }).catch(() => {});
        }
        const d = c?.d || 0, anc = num(a.anchor, 0);
        // another card is still reading the length: look again in a moment
        if (!(d > 0) && c && Date.now() - c.t < 60000) { clearTimeout(this._nlT); this._nlT = setTimeout(() => this._redraw(), 2000); }
        if (!(d > 0) || !["playing", "paused", "ready"].includes(a.status)) return { v: "–", u: "" };
        const p = a.status === "playing" && anc > 0 ? Date.now() / 1000 - anc : Math.max(0, num(a.position, 0));
        const m = Math.max(0, Math.round((d - p) / 60)); return { v: m >= 60 ? `${Math.floor(m / 60)} h ${m % 60}` : m < 1 ? "<1" : String(m), u: m >= 60 ? "" : " min" };
      }
      if (o.format === "remaining") { const a = st?.attributes || {}, d = num(a.media_duration);
        if (!(d > 0)) return { v: "–", u: "" };
        const p = num(a.media_position, 0) + (st.state === "playing" && a.media_position_updated_at ? (Date.now() - new Date(a.media_position_updated_at)) / 1000 : 0);
        const m = Math.max(0, Math.round((d - p) / 60)); return { v: m >= 60 ? `${Math.floor(m / 60)} h ${m % 60}` : m < 1 ? "<1" : String(m), u: m >= 60 ? "" : " min" }; }
      const raw = o.attribute ? st?.attributes?.[o.attribute] : st?.state;
      if (raw == null) return { v: "–", u: "" };
      // format: since, for a time (a sensor of when something started): how long ago
      if (o.format === "since") { const t = Date.parse(raw); if (!Number.isFinite(t)) return { v: "–", u: "" };
        const m = Math.max(0, (Date.now() - t) / 60000); return { v: m < 90 ? `${Math.round(m)} min` : m < 2880 ? `${Math.round(m / 60)} h` : say("days", { n: Math.round(m / 1440) }), u: "" }; }
      if (o.states && Object.prototype.hasOwnProperty.call(o.states, String(raw))) return { v: String(o.states[String(raw)]), u: "" };
      if (!o.attribute && (raw === "unavailable" || raw === "unknown")) return { v: raw === "unavailable" ? say("offline") : "–", u: "" };
      const n = num(raw) * num(o.scale, 1), unit = o.unit ?? (o.attribute ? "" : st.attributes.unit_of_measurement || ""); // scale: 1024 for a size in KiB
      if (!Number.isFinite(n)) return { v: o.attribute ? String(raw) : this._state(st), u: "" };
      if (o.format === "bytes") { const k = ["B", "kB", "MB", "GB", "TB", "PB"]; let i = 0, x = Math.abs(n); while (x >= 1000 && i < k.length - 1) { x /= 1000; i++; }
        return { v: fmt(Math.sign(n) * x, o.precision != null ? num(o.precision, 0) : x < 10 && i ? 1 : 0), u: " " + k[i] }; }
      // format: short, as 9.6k, 56k or 1.3M; with a unit the prefix joins it, as 7.4 kW
      if (o.format === "short") { const x = Math.abs(n), [v, k] = x >= 1e6 ? [fmt(n / 1e6, 1), "M"] : x >= 1e4 ? [String(Math.round(n / 1e3)), "k"] : x >= 1e3 ? [fmt(n / 1e3, 1), "k"] : [String(Math.round(n)), ""];
        const u = String(o.unit ?? "").trim();
        return u ? { v, u: (u === "%" ? "" : " ") + k + u } : { v: v + k, u: "" }; }
      if (o.format === "duration") { const m = Math.round(Math.abs(n) / 60), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
        return { v: d ? `${d} d${h ? ` ${h} h` : ""}` : h ? `${h} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`, u: "" }; }
      if (o.precision != null) return { v: fmt(n, num(o.precision, 0)), u: unit };
      if (!o.attribute && o.unit == null && o.scale == null) try { // the entity's own precision and unit, as Home Assistant shows them
        const parts = this._h.formatEntityStateToParts?.(st);
        const i = parts?.findIndex((p) => p.type !== "value") ?? -1; // the value, then a space and the unit (or just "%")
        if (parts?.length) return { v: parts.slice(0, i < 0 ? parts.length : i).map((p) => p.value).join(""), u: i < 0 ? "" : parts.slice(i).map((p) => p.value).join("") };
      } catch {}
      return { v: fmt(n, Math.abs(n) < 10 && n % 1 ? 1 : 0), u: unit };
    }
    _deps() { return []; }
    _extra() { return ""; }
    // Items with visibility: [...] (see meets): this._c's lists without the ones whose conditions fail, worked out on every
    // draw from the config as given (this._given). The editor's preview shows every item, so each can still be picked and
    // dragged, as Home Assistant shows a hidden card while you edit. Returns what showed, so a change draws the card again
    _shown() {
      if (!this._vis || !this._given) return "";
      const all = this._pk ?? inPreview(this), got = [];
      const ctx = { h: this._h, tpl: (t) => this._text(t), mq: (q) => this._mq(q) };
      const keep = (x) => { if (all) return true; ctx.own = typeof x.entity === "string" ? x.entity : undefined; const ok = meets(x.visibility, ctx); got.push(ok ? 1 : 0); return ok; };
      const out = prune(this._given, keep), key = all ? "all" : got.join("");
      if (key !== this._visKey) { this._visKey = key; for (const k of Object.keys(this._given)) if (k !== "visibility" && hasVis(this._given[k], false)) this._c[k] = out[k]; }
      return key;
    }
    // whether a screen condition's media query matches; a change draws the card again
    _mq(q) {
      this._mqs ||= new Map();
      let m = this._mqs.get(q);
      if (!m) { try { m = window.matchMedia(q); m.addEventListener?.("change", () => this._redraw()); } catch { m = { matches: false }; } this._mqs.set(q, m); }
      return m.matches;
    }
    _paint() {
      if (!this._h || !this._c) return;
      const sig = this._shown() + "|" + this._deps().map((id) => { const s = this._s(id); return s ? s.state + "|" + s.last_updated : "-"; }).join(",")
        + "|" + this._extra() + "|" + (this._h.themes?.darkMode ? 1 : 0) + "|" + speak(this) + "|" + numbersOf(this._h), says = this._h.formatEntityState;
      // a new formatEntityState: Home Assistant has its words now ("On", not "on"), while no device changed
      if (sig === this._sig && says === this._says) return;
      const fresh = this._sig == null; this._sig = sig; this._says = says;
      this.toggleAttribute("one-color", this._c.colors === false);
      // `css:` in a card's config is added last, so users can restyle any card without card-mod
      // color: in any card's config is its own accent (tiles that are on, buttons, bars)
      const fl = this._c.fluid || this._basic?.(); if (fl && !cvB) cvBasic().then(() => this._redraw(), () => {});
      const own = lookCss(this._c, this.constructor) + (fl && cvB?.fluid[this.localName] || "") + (this._art?.() || "") + (this._c.css || ""), r = this.shadowRoot, html = this._safeHtml();
      if (this._relight(html, own, fresh)) return;
      holdHeight(this);
      const keep = [...r.children].filter((x) => x.hasAttribute("data-keep")), focus = this._focused() || this._refocus;
      if (!ADOPT) { r.innerHTML = `<style></style><ha-card>${html}</ha-card>`; const st = r.querySelector("style"); st.textContent = cardCss(this.constructor) + own; st.after(...keep); }
      else {
        // The card's styles are parsed once per kind of card and shared by every copy; only a card's own color and css get a sheet of their own
        let sh = SHEETS.get(this.constructor);
        if (!sh) { sh = new CSSStyleSheet(); sh.replaceSync(cardCss(this.constructor)); SHEETS.set(this.constructor, sh); }
        if (!this._own) this._own = new CSSStyleSheet();
        if (this._ownCss !== own) { this._ownCss = own; try { this._own.replaceSync(own); } catch { this._own.replaceSync(""); } }
        const list = r.adoptedStyleSheets;
        if (list[0] !== sh || list[1] !== this._own) r.adoptedStyleSheets = [sh, this._own, ...list.filter((s) => s !== sh && s !== this._own)];
        // nodes marked data-keep (such as a header with an open menu) stay; only the card is replaced
        if (keep.length) { const t = document.createElement("template"); t.innerHTML = `<ha-card>${html}</ha-card>`; const old = [...r.children].find((x) => x.localName === "ha-card"); if (old) old.replaceWith(t.content); else r.append(t.content); }
        else r.innerHTML = `<ha-card>${html}</ha-card>`;
      }
      // a new ha-card shows its contents a moment later, and only what shows can take the focus
      if (focus) { this._refocus = focus; Promise.resolve(this.shadowRoot.querySelector("ha-card")?.updateComplete).then(() => { if (this._refocus === focus) { this._refocus = null; focus(); } }); }
      this.shadowRoot.querySelectorAll("ha-state-icon").forEach((el) => { el.hass = this._h; el.stateObj = this._s(el.dataset.e); });
      if (WAIT.size) this._marks();
      // Sliders keep --n, the number of whole dots that fit across them (the Dot style draws them as dots), so the lit part
      // always ends between two dots, never across one
      if (!this._ro) this._ro = new ResizeObserver((es) => {
        // all the widths first, then the writes: in turns, each write would make the next width lay the page out again
        const ns = es.map((e) => String(Math.max(4, Math.round(e.target.clientWidth / DOT(e.target)))));
        es.forEach((e, i) => { if (e.target.style.getPropertyValue("--n") !== ns[i]) e.target.style.setProperty("--n", ns[i]); });
      });
      this._ro.disconnect();
      this.shadowRoot.querySelectorAll(".slider, .vol > .bar, input.vol").forEach((el) => this._ro.observe(el));
    }
    // While a lamp's colour or brightness is dragged only its values change (see lampVars). They're set on the tiles as they
    // stand, so nothing is drawn again and the colour fades over. false: something else changed too, so the card is drawn
    _relight(html, own, fresh) {
      const vars = [...html.matchAll(LAMP_VARS)].map((m) => m[1]), bare = vars.length ? html.replace(LAMP_VARS, " style") : null, was = this._bare;
      this._bare = bare;
      if (fresh || !bare || bare !== was || this._ownCss !== own) return false;
      const els = this.shadowRoot.querySelectorAll('[style^="--lamp:"]'); if (els.length !== vars.length) return false;
      els.forEach((el, i) => { if (el.getAttribute("style") !== vars[i]) el.setAttribute("style", vars[i]); });
      this.shadowRoot.querySelectorAll("ha-state-icon").forEach((el) => { el.hass = this._h; el.stateObj = this._s(el.dataset.e); });
      return true;
    }
    // A card that fails to draw shows what went wrong in its place, instead of staying blank (logged once per message)
    _safeHtml() {
      try { return this._html(); } catch (err) {
        const name = cardName(this.localName), msg = String(err?.message || err);
        if (this._oops !== msg) { this._oops = msg; console.error(`Halcyon: ${name} could not be drawn.`, err); }
        return `<div class="oops" role="alert"><b>${say("oops.title", { name: esc(name) })}</b><span>${esc(msg)}</span>`
          + `<small>${say("oops.help")}</small></div>`;
      }
    }
    // The message for an entity the card was given that Home Assistant doesn't have
    _missing(id) { return `<div class="empty muted">${esc(say("missing", { id: id || say("no_entity") }))}</div>`; }
    _redraw() { this._sig = null; this._paint(); }
    // the same, once for all the answers that arrive together, such as those of a card's templates
    _redrawSoon() { if (this._soon) return; this._soon = true; queueMicrotask(() => { this._soon = false; this._redraw(); }); }
    // Redrawing replaces the buttons, so with a keyboard you'd lose your place: this remembers the focused control and returns
    // a function that focuses the same one in the new drawing (the same data- attributes, or else the same spot)
    _focused() {
      const r = this.shadowRoot, el = r.activeElement, SEL = "button, [data-act], [tabindex], input[type=range]";
      if (!el?.matches(SEL) || !el.matches(":focus-visible") || el.closest("[data-keep]")) return null;
      const all = () => [...r.querySelectorAll(SEL)], key = (x) => `${x.localName} ${JSON.stringify(x.dataset)}`;
      const was = all(), at = was.indexOf(el), k = key(el), nth = was.slice(0, at).filter((x) => key(x) === k).length;
      return () => { const now = all(); (now.filter((x) => key(x) === k)[nth] || (now.length === was.length ? now[at] : null))?.focus({ preventScroll: true }); };
    }
    // What you change is said aloud by a screen reader: a device you act on is watched for 15 s, and its new state goes into a
    // polite live region. The region is made by the first action, so it is on the page before it has something to say
    _say(text) { const el = this.shadowRoot.querySelector(".hx-say"); if (el && text) el.textContent = text; }
    // a Home Assistant tap action, run here so it works in a pop-up too. An action with no target works on the card's entity;
    // confirmation: true (or { text }) asks first, as Home Assistant's own cards do
    _hassAction(a) {
      if (!plain(a) || !a.action || a.action === "none") return;
      if (a.confirmation && !window.confirm(a.confirmation.text || say("adaptive.are_you_sure"))) return;
      const e = a.entity || this._c.entity; this._fire("haptic", "light");
      if (a.action === "perform-action" || a.action === "call-service") {
        const svc = a.perform_action || a.service || "", [d, sv] = svc.split("."); if (!d || !sv) return;
        const data = { ...(a.data || a.service_data || {}) }, target = a.target || (data.entity_id || !e ? undefined : { entity_id: e });
        this._hear(target?.entity_id ?? data.entity_id);
        return this._h.callService(d, sv, data, target).catch((err) => this._fire("hass-notification", { message: err?.message || String(err) }));
      }
      if (a.action === "toggle") return e && this._toggle(e);
      // more-info opens the same pop-up a tile does (with this card's popups: for that entity), or Home Assistant's own with more_info: home-assistant
      if (a.action === "more-info") return e && this._more(e);
      if (a.action === "navigate" && a.navigation_path) return this._nav(a.navigation_path);
      if (a.action === "url" && webUrl(a.url_path)) return window.open(a.url_path, "_blank", "noopener");
      // what Home Assistant's cards send for fire-dom-event, such as halcyon_popup for a pop-up of your own
      if (a.action === "fire-dom-event") return this._fire("ll-custom", a);
    }
    _hear(list) {
      const r = this.shadowRoot;
      if (!r.querySelector(".hx-say")) { const el = document.createElement("span"); el.className = "hx-say"; el.setAttribute("data-keep", ""); el.setAttribute("aria-live", "polite"); r.append(el); }
      this._heard ||= new Map();
      for (const id of [].concat(list || [])) if (this._s(id)) this._heard.set(id, { was: this._spoken(id), until: Date.now() + 15000 });
    }
    // the state in words, with the temperature a thermostat is set to and a player's volume
    _spoken(id) {
      const s = this._s(id); if (!s) return "";
      const a = s.attributes, d = id.split(".")[0], set = a.temperature ?? (a.target_temp_low != null ? `${a.target_temp_low} – ${a.target_temp_high}` : null);
      return this._state(s) + (d === "climate" && s.state !== "off" && set != null ? `, ${set}°` : "") + (d === "media_player" && Number.isFinite(num(a.volume_level)) && this._isOn(s) ? `, ${Math.round(num(a.volume_level) * 100)}%` : "");
    }
    _tell() {
      const out = [], t = Date.now();
      for (const [id, w] of this._heard) {
        const now = this._spoken(id);
        if (t > w.until) this._heard.delete(id);
        else if (now !== w.was) { w.was = now; out.push(`${this._name(id)}: ${now}`); }
      }
      if (out.length) this._say(out.join(". "));
    }
    // when: a state or a list of them (of when_entity, else its own entity, else the card's): a button shows only then
    _when(b) {
      const w = b?.when; if (w == null || w === "" || (Array.isArray(w) && !w.length)) return true;
      const st = this._s(b.when_entity || b.entity || this._c.entity)?.state;
      return [].concat(w).map(String).includes(String(st));
    }
    _turn(name, on) { return say(on ? "turn_off_name" : "turn_on_name", { name }); }
    // words with {{ }} or {% %} are a template: Home Assistant renders them and sends them again when they change
    _text(t) {
      t = String(t ?? ""); if (!/\{[{%]/.test(t)) return t;
      this._tv ||= {}; this._ts ||= {};
      if (!(t in this._ts) && this._h?.connection) {
        this._ts[t] = this._h.connection.subscribeMessage((r) => {
          if (r?.result === undefined) return;
          // a template that answers with objects (a list of rows, say) is kept as JSON, not "[object Object]"
          const was = this._tv[t] ?? TPL.get(t) ?? "", v = r.result, now = this._tv[t] = (v && typeof v === "object" && (!Array.isArray(v) || v.some((x) => x && typeof x === "object")) ? JSON.stringify(v) : String(v)).trim(); TPL.set(t, now);
          if (now !== was) this._redrawSoon();
        }, { type: "render_template", template: t });
        this._ts[t].catch(() => {});
      }
      return this._tv[t] ?? TPL.get(t) ?? ""; // a new copy of a card (the editor's preview) shows the last answer while it waits for its own
    }
    // artwork: a picture to show for a player in place of its own (an Apple TV has only the app's logo for YouTube). It is an
    // entity (its state when that is a link, else its picture), a link, or a template that gives either. While it has none,
    // or the player is off or idle, the player's own picture (own) shows
    _artwork(id) { return [this._c?.entity, this._c?.media].includes(id) ? this._c.artwork : undefined; }
    _playerPic(s, own = s?.attributes.entity_picture_local || s?.attributes.entity_picture) {
      const v = this._text(this._artwork(s?.entity_id)), x = this._s(v), a = x?.attributes || {};
      const u = [v, x?.state, a.entity_picture_local, a.entity_picture].find((y) => /^(https?:\/\/|\/(?!\/)|data:image\/)/i.test(y));
      if (!u || u === own || ARTWORK.get(u) > Date.now() || /^(off|standby|idle|un)/.test(s.state)) return own;
      ARTWORK.set(u, 0);
      return u;
    }
    // a card with its own disconnectedCallback calls _untext() there
    _untext() { for (const u of Object.values(this._ts || {})) u.then((f) => f()).catch(() => {}); this._ts = {}; }
    disconnectedCallback() { this._untext(); }
    _fire(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true })); }
    // Tapping opens the Halcyon pop-up; more_info: home-assistant in a card's config opens Home Assistant's own instead
    // (a player's pop-up shows the same artwork as the card it opened from)
    _more(id) { if (!id) return; const artwork = this._artwork(id); if (this._c?.more_info === "home-assistant") this._fire("hass-more-info", { entityId: id, halcyon: true }); else popup(id, artwork && { ...POPUP_OPTS.get(id), artwork }); }
    _nav(path) { if (!path) return; history.pushState(null, "", path); this._fire("location-changed", { replace: false }); window.dispatchEvent(new CustomEvent("location-changed")); }
    _call(service, data) {
      const [d, s] = service.split(".");
      if (s !== "volume_set") this._hear(data?.entity_id); // a volume bar says its own value
      const p = this._h.callService(d, s, data);
      // a call Home Assistant refused takes its spinner away at once (Home Assistant shows why)
      p?.catch?.(() => { if (WAIT.delete(data?.entity_id)) this._redraw(); });
      return p;
    }
    // The device a tap turns on or off, if it is that kind of tap: the tile then waits under a spinner until the device's
    // state changes (or 15 s pass), instead of showing the old position for seconds and then jumping
    _busyId(el) {
      const { act, svc = "" } = el.dataset, id = el.dataset.e || (act === "power" || act === "svc" ? this._c?.entity : "");
      if (!id || !WAIT_DOMAINS.includes(id.split(".")[0])) return "";
      if (act === "toggle" || act === "power") return id;
      return (act === "call" || act === "svc") && /\.(turn_on|turn_off|toggle|lock|unlock|open_cover|close_cover|start|return_to_base)$/.test(svc) ? id : "";
    }
    _wait(id) {
      const s = this._s(id); if (!s) return;
      WAIT.set(id, { st: s.state, until: Date.now() + 15000 });
      this._marks();
      clearTimeout(this._waitT); this._waitT = setTimeout(() => this._settle(true), 15100);
    }
    // the spinner over every control of a waiting device in this card: on its tile, or over the card when it has none
    _marks() {
      const r = this.shadowRoot; if (!r) return;
      this._waiting = false;
      for (const el of r.querySelectorAll("[data-act]")) {
        const id = this._busyId(el); if (!id || !WAIT.has(id)) continue;
        const box = el.closest(".mvb, .tog, .m, .pill, .wide") || r.querySelector("ha-card"); if (!box) continue; // .mvb: one move button, so Stop stays free
        this._waiting = true;
        if (box.querySelector(":scope > .hx-wait")) continue;
        box.classList.add("hx-busy"); box.setAttribute("aria-busy", "true");
        const w = document.createElement("span"); w.className = "hx-wait"; w.dataset.id = id; w.setAttribute("aria-hidden", "true"); w.innerHTML = "<i></i>";
        box.append(w);
      }
    }
    // a device whose state changed (or that took too long) stops waiting, and its spinner goes
    _settle(force) {
      const t = Date.now();
      for (const [id, w] of WAIT) { const s = this._h?.states[id]; if (!s || s.state !== w.st || t > w.until) WAIT.delete(id); }
      const r = this.shadowRoot;
      if (r && [...r.querySelectorAll(".hx-wait")].some((x) => !WAIT.has(x.dataset.id))) { this._sig = null; if (force) this._paint(); }
    }
    _toggle(id) {
      const d = id.split(".")[0], s = this._s(id);
      if (["light", "switch", "fan", "input_boolean", "cover", "media_player", "humidifier", "siren", "automation", "valve"].includes(d)) return this._call(`${d}.toggle`, { entity_id: id });
      if (d === "lock") return this._call(s?.state === "locked" ? "lock.unlock" : "lock.lock", { entity_id: id });
      if (d === "scene" || d === "script") return this._call(`${d}.turn_on`, { entity_id: id });
      if (d === "button" || d === "input_button") return this._call(`${d}.press`, { entity_id: id });
      // a thermostat or an air conditioner: off, or back on in the mode it had (or its first mode where it cannot just turn on)
      if (d === "climate" || d === "water_heater") {
        if (this._isOn(s) || (s && !["off", "unavailable", "unknown"].includes(s.state) && d === "water_heater")) return this._call(`${d}.turn_off`, { entity_id: id });
        const f = s?.attributes.supported_features || 0, modes = (s?.attributes.hvac_modes || []).filter((m) => m !== "off");
        if (d === "climate" && !(f & 128) && modes.length) return this._call("climate.set_hvac_mode", { entity_id: id, hvac_mode: modes.includes("heat_cool") ? "heat_cool" : modes[0] });
        return this._call(`${d}.turn_on`, { entity_id: id });
      }
      // a vacuum: cleaning goes home, anything else starts cleaning
      if (d === "vacuum") return this._call(["cleaning", "returning"].includes(s?.state) ? "vacuum.return_to_base" : "vacuum.start", { entity_id: id });
      return this._more(id);
    }
    _isOn(s) { return !!s && ["on", "open", "opening", "unlocked", "playing", "heat", "cool", "heat_cool", "auto", "dry", "fan_only", "cleaning"].includes(s.state); }
    _click(ev) {
      const all = ev.composedPath(), at = all.indexOf(this), p = at < 0 ? all : all.slice(0, at);
      if (p.some((n) => n instanceof HalcyonCard)) return; // a tap in a card inside this one (a page card's panels): that card has handled it
      if (p.some((n) => n.classList?.contains("hx-busy"))) return; // still waiting for this device: a second tap would undo the first
      const el = p.find((n) => n.dataset?.act);
      if (!el) return;
      const { act, e, path, svc, data } = el.dataset;
      const busy = this._busyId(el); if (busy) this._wait(busy);
      if (act === "more") this._more(e);
      else if (act === "toggle") this._toggle(e);
      else if (act === "nav") this._nav(path);
      else if (act === "url") { if (/^https?:\/\//.test(el.dataset.url || "")) window.open(el.dataset.url, "_blank", "noopener"); }
      else if (act === "call") this._call(svc, { entity_id: e, ...(data ? JSON.parse(data) : {}) });
      else if (act === "join") this._join(el.dataset.p, e);
      else this._act?.(act, el);
    }
    _change() {}
    // Speakers that play in step with a player (feature 524288): the ones in list, or every other one of the same integration,
    // since a speaker can't join one of another make
    _mates(id, list) {
      const can = (x) => !!((this._s(x)?.attributes.supported_features || 0) & 524288); if (!can(id)) return [];
      const own = favIds(list), reg = this._h.entities || {}, now = this._s(id).attributes.group_members || [];
      return (own.length ? own : this._pick(["media_player"]).filter((x) => reg[x]?.platform === reg[id]?.platform))
        .filter((x) => x !== id && can(x) && (this._s(x).state !== "unavailable" || now.includes(x)));
    }
    // the others in its group; a tap counts at once, until the speakers say so themselves (or 10 s pass)
    _group(id) {
      const real = (this._s(id)?.attributes.group_members || []).filter((x) => x !== id), g = new Set(real);
      for (const [x, w] of this._joining || []) { if (real.includes(x) === w.on || Date.now() > w.until) this._joining.delete(x); else if (w.on) g.add(x); else g.delete(x); }
      return g;
    }
    // Joining goes through the group's leader (the first of group_members) with everyone who stays, as some speakers make
    // a new group of exactly the ones they are given
    _join(id, x) {
      const g = this._group(id), on = !g.has(x), first = this._s(id)?.attributes.group_members?.[0], lead = g.has(first) ? first : id;
      (this._joining ||= new Map()).set(x, { on, until: Date.now() + 10000 });
      this._fire("haptic", "light");
      const p = on ? this._call("media_player.join", { entity_id: lead, group_members: [id, ...g, x].filter((y) => y !== lead) }) : this._call("media_player.unjoin", { entity_id: x });
      p?.catch?.(() => { this._joining.delete(x); this._redraw(); });
      clearTimeout(this._joinT); this._joinT = setTimeout(() => this._redraw(), 10100);
      this._redraw();
    }
    _joinBlock(id, list) {
      const l = this._mates(id, list); if (!l.length) return "";
      const g = this._group(id);
      return `<div class="joins"><small>${say("group.title")}</small><div>${l.map((x) => { const s = this._s(x), on = g.has(x), t = s.attributes.media_title;
        const line = on ? say("group.in") : s.state === "playing" ? (t ? say("playing_name", { name: t }) : say("playing")) : s.state === "paused" ? say("paused") : ["off", "standby"].includes(s.state) ? say("off") : say("fav.free");
        return `<button class="${on ? "on" : ""}" data-act="join" data-p="${esc(id)}" data-e="${esc(x)}" role="checkbox" aria-checked="${on}"><ha-state-icon data-e="${esc(x)}"></ha-state-icon>
          <span><b>${esc(this._name(x))}</b><small>${esc(line)}</small></span><ha-icon icon="${on ? "mdi:check-circle" : "mdi:plus-circle-outline"}"></ha-icon></button>`; }).join("")}</div></div>`;
    }
    _icon(id, cls = "") { return `<ha-state-icon class="${cls}" data-e="${esc(id)}"></ha-state-icon>`; }
    _pick(domains, test = () => true) {
      const h = this._h;
      if (!h?.states) return [];
      const by = byDomain(h);
      return domains.flatMap((d) => by.get(d) || []).filter((id) => test(h.states[id]));
    }
  }
  const stub = (hass, domains, test = () => true) =>
    Object.values(hass?.states || {}).filter((s) => domains.includes(s.entity_id.split(".")[0]) && test(s)).map((s) => s.entity_id);
  const isTemp = (s) => s.attributes.device_class === "temperature";

  // ---------- Cards with a file of their own ----------
  // Few pages have a Canvas or a Network card, so what draws one is in halcyon-card-<name>.js, read when the first is made. The class
  // that stands for it here has what is asked before that: the settings it starts with, what they need, and its size. Once the file
  // is there, its class goes between this one and its base, so every card of the kind has it. A card that was made before gets its
  // settings and Home Assistant's states again, and draws. Until then it is empty, at about the height it will have.
  const CARD_FILES = new Map(); // name -> { load, put, once }
  const bring = (name) => CARD_FILES.get(name).load().catch(() => {}); // it's here, or it didn't come: never an error
  let inPop = false; // a pop-up is making its card (popCard)
  const cardFile = (name, Base = HalcyonCard) => {
    const asleep = new WeakSet(), onPage = new Set(), waits = []; // the cards made before the file came, and those of them that are on the page
    let real = null, file = null, tries = 0, again = 0, why = ""; // why: what keeps the file: "file" (it didn't come) or "old" (this page is from before an update)
    class Card extends Base {
      static async getConfigElement() { await load(); return super.getConfigElement(); }
      constructor() {
        super(); keepFile(name);
        if (real) this._setUp?.(); else { asleep.add(this); load().catch(() => {}); }
      }
      setConfig(c) {
        if (!asleep.has(this)) { delete this._html; return super.setConfig(c); } // (its message, see rouse)
        if (real) return wake(this, c);
        if (!c) throw new Error("Invalid configuration");
        this._check?.(c); this._c = { ...c }; this._given = c; hold(this);
      }
      set hass(h) { if (!asleep.has(this)) super.hass = h; else { this._realH = h; if (real) rouse(this); } }
      get hass() { return asleep.has(this) ? this._realH : super.hass; }
      // (a browser takes these two from the class as it is now, so they are here for whatever class comes in between later)
      connectedCallback() {
        if (!asleep.has(this)) super.connectedCallback?.(); else if (real) rouse(this);
        else { onPage.add(this); if (why) hold(this); load().catch(() => {}); }
      }
      disconnectedCallback() { if (!asleep.has(this)) super.disconnectedCallback?.(); else onPage.delete(this); }
      _paint() { if (!asleep.has(this)) super._paint(); }
    }
    // what a card shows until then: its place, also in a pop-up, which has a rule of its own (one inside another card has its place
    // there), or why there is nothing in it
    const hold = (el) => {
      if (why && el.shadowRoot.querySelector(`[data-why=${why}]`)) return; // it says so already
      el.shadowRoot.innerHTML = !why ? `<style>:host { display:block; } :host(:not([in-panel])) { min-height:${el._c ? el.getCardSize() * 50 : 0}px !important; }</style>`
        : `<style>${BASE} .oops button { justify-self:start; margin-top:8px; padding:8px 16px; border:1px solid; border-radius:99px; }</style><ha-card><div class="oops" role="status" data-why="${why}"><b>${
          say(`oops.${why}`, { name: esc(cardName(el.localName)) })}</b><small>${say(`oops.${why}_help`)}</small>${why === "old" ? `<button>${say("oops.reload")}</button>` : ""}</div></ha-card>`;
      el.shadowRoot.querySelector("button")?.addEventListener("click", () => location.reload());
    };
    const wake = (el, c = el._given) => {
      const h = el._realH; asleep.delete(el); onPage.delete(el); el._setUp?.();
      if (c) el.setConfig(c);
      if (h) el.hass = h;
      if (el.isConnected) el.connectedCallback();
    };
    // settings the card can't use: Home Assistant makes it again and shows what is wrong in its place. Anywhere else the card says it
    const rouse = (el) => { try { wake(el); } catch (err) { el._html = () => { throw err; }; el._h = el._realH; el._fire("ll-rebuild"); if (el.isConnected) el._redraw(); } };
    const put = (cls) => {
      real = cls; Object.setPrototypeOf(Card.prototype, real.prototype); Object.setPrototypeOf(Card, real);
      for (const fn of waits.splice(0)) fn();
      for (const el of [...onPage]) try { rouse(el); } catch (err) { console.error(`Halcyon: ${cardName(el.localName)} could not be drawn.`, err); }
    };
    // A file that didn't come (no connection) is asked for again, at another address each time, as browsers remember one that failed
    const load = () => file ||= (why = "", import(besideThis(`halcyon-card-${name}.js`, tries))).then((m) => put(m.default), (err) => {
      why = err?.old ? "old" : "file"; for (const el of onPage) hold(el);
      if (!tries) console.warn(`Halcyon: halcyon-card-${name}.js could not be loaded.`, err);
      if (!err?.old) { file = null; tries++; clearTimeout(again); again = setTimeout(() => { if (onPage.size) load().catch(() => {}); }, Math.min(60, 2 ** tries) * 1000); }
      throw err;
    });
    CARD_FILES.set(name, { load, put, once: (fn) => { if (real) fn(); else waits.push(fn); } }); // once: now, or as soon as the file is here
    return Card;
  };
  // Which page needed which of these files is kept in this browser for a month. The next visit asks for them together with everything
  // else, so the card is there from the first moment (see the end of this file). { "/lovelace/0": { canvas: the day it was needed } }
  const FILES_KEPT = "halcyon-card-files", OPENED = window.__halcyonOpened || location.pathname, noted = new Set(); // (halcyon-strategies.js reads the list too, and says what was opened)
  const filesKept = () => {
    const out = {}, day = Math.floor(Date.now() / 864e5); let all; try { all = JSON.parse(localStorage.getItem(FILES_KEPT)); } catch { /* blocked, or something else */ }
    for (const [page, files] of Object.entries(isObj(all) ? all : {})) for (const [n, d] of Object.entries(isObj(files) ? files : {})) if (day - d < 30 && CARD_FILES.has(n)) (out[page] ||= {})[n] = d;
    return out;
  };
  const keepFile = (name) => {
    if (/[?&]edit=1\b/.test(location.search) || location.pathname.startsWith("/halcyon-themes")) return; // Add card and the theme editor show one of every kind
    // (also for the address that was opened: from / Home Assistant goes on to the first dashboard. A pop-up's card isn't needed until
    // it opens, so its file doesn't hurry before the page is drawn)
    for (const page of inPop ? ["pop-up"] : performance.now() < 3e4 ? [location.pathname, OPENED] : [location.pathname]) {
      if (noted.has(page + name)) continue; noted.add(page + name);
      const all = filesKept(); (all[page] ||= {})[name] = Math.floor(Date.now() / 864e5);
      try { localStorage.setItem(FILES_KEPT, JSON.stringify(all)); } catch { /* full or blocked: the file comes with the first card */ }
    }
  };

  // What needs a look, as rows of { icon, label, value, act, cls }, ready for HTML: the Welcome card's phone_now and the glance
  // screen share it. o: { alerts, offline, notes, comfort }; inside: the room temperature to compare with comfort
  const attention = (card, o, inside = NaN) => {
    const out = [], R = (icon, label, value, act, cls) => ({ icon, label, value, act, cls });
    // an alert's while: { entity, state } shows it only while that entity is in that state (or one of a list), such as a docked vacuum
    for (const x of (o.alerts || []).map(item)) { const v = num(card._s(x.entity)?.state, NaN);
      if (x.while && ![].concat(x.while.state).map(String).includes(card._s(x.while.entity)?.state)) continue;
      if (Number.isFinite(v) && x.below != null && v < x.below) out.push(R(esc(x.icon || "mdi:alert-outline"), esc(card._name(x.entity, x.name)), `${Math.round(v)}${esc(x.unit || "")}`, `data-act="more" data-e="${esc(x.entity)}"`, "warn")); }
    for (const x of (o.offline || []).map(item)) { const st = card._s(x.entity);
      if (st && st.state !== "on") out.push(R("mdi:alert-circle-outline", esc(card._name(x.entity, x.name)), x.entity.startsWith("switch.") ? say("off") : say("offline"), `data-act="more" data-e="${esc(x.entity)}"`, "warn")); }
    // notes: rows of your own, shown while their value (words or a template) says something, such as an AC cleaning itself
    for (const x of o.notes || []) { const v = card._text(x.value); if (v) out.push(R(esc(x.icon || "mdi:information-outline"), esc(x.name || ""), esc(v), x.entity ? `data-act="more" data-e="${esc(x.entity)}"` : "", x.kind === "warn" ? "warn" : "run")); }
    // comfort: { climate, margin }: while the climate device is off, a row when the room is that far from what it was last set to
    if (o.comfort?.climate) { const ac = card._s(o.comfort.climate), want = num(ac?.attributes.temperature, NaN), room = Number.isFinite(inside) ? inside : num(ac?.attributes.current_temperature, NaN), gap = room - want;
      if (ac && ["off"].includes(ac.state) && Number.isFinite(gap) && Math.abs(gap) > (num(o.comfort.margin) || 1.5))
        out.push(R(gap < 0 ? "mdi:snowflake-thermometer" : "mdi:sun-thermometer-outline", gap < 0 ? say("now.colder") : say("now.warmer"), `${fmt(room, 1)}° / ${fmt(want, 1)}°`, `data-act="more" data-e="${esc(o.comfort.climate)}"`, "warn")); }
    if (card._rp) out.push(R("mdi:wrench-outline", say("now.repairs"), say("open_count", { n: card._rp }), `data-act="nav" data-path="/config/repairs"`, "warn"));
    // updates, like repairs, only for an administrator: nobody else can open that page
    const up = card._h.user?.is_admin ? statesOf(card._h, "update").filter((x) => x.state === "on").length : 0;
    if (up) out.push(R("mdi:arrow-up-circle-outline", say("now.updates"), say("now.ready", { n: up }), `data-act="nav" data-path="/config/updates"`, "warn"));
    return out;
  };
  // Home Assistant's open repairs (admins only), counted every 10 minutes into card._rp
  const askRepairs = (card) => {
    if (!card._h.user?.is_admin || Date.now() - (card._rpAt || 0) <= 600000) return;
    card._rpAt = Date.now();
    card._h.callWS({ type: "repairs/list_issues" }).then((r) => { card._rp = (r.issues || []).filter((i) => !i.ignored && !i.dismissed_version).length; card._paint(); }).catch(() => {});
  };

  // ---------- Welcome: greeting, date or clock, a summary line, a few chips and what's playing, on a sky that follows the time of day (or your own picture)
  // quips: the words and when each fits are in halcyon-quips.js, read by the first card that asks. Without that file there are none
  let quips = null, quipsL = null;
  const quip = (el, kind, weather) => { if (quips) return quips[kind](el, weather, { say, fmt, hm }); // a sentence or empty, and undefined until the file is there
    quipsL ||= import(besideThis("halcyon-quips.js")).then((m) => { Object.assign(EN, m.EN); quips = m; }, () => { quips = { sky: () => "", home: () => "" }; });
    quipsL.then(() => el._redraw()); };
  // **word** is bold
  const marked = (t) => esc(t).replace(/\*\*(?!\s)([^*\n]+)\*\*/g, "<b>$1</b>");
  class WelcomeCard extends HalcyonCard {
    static getStubConfig(hass) {
      return { type: "custom:halcyon-welcome-card", weather: stub(hass, ["weather"])[0],
        entities: [stub(hass, ["sensor"], isTemp)[0], stub(hass, ["alarm_control_panel"])[0], stub(hass, ["lock"])[0]].filter(Boolean) };
    }
    static getConfigForm() {
      return { schema: [
        { name: "name", selector: { text: {} } },
        { name: "clock", selector: { boolean: {} } },
        { name: "weather", selector: { entity: { domain: "weather" } } },
        { name: "message", selector: { text: { multiline: true } } },
        { name: "entities", selector: { entity: { multiple: true } } },
        { type: "expandable", name: "", title: "Quips", icon: "mdi:comment-quote-outline", schema: [
          { name: "quips", selector: { select: { mode: "dropdown", options: [{ value: "off", label: "None" }, { value: "all", label: "About the weather and your home" }, { value: "weather", label: "About the weather" }, { value: "home", label: "About your home" }] } }, values: { off: undefined, all: true, weather: "weather", home: "home" } },
          { name: "quips_about", selector: { entity: { multiple: true, domain: ["binary_sensor", "cover", "sensor", "climate"] } } },
        ] },
        { type: "expandable", name: "", title: "Now playing", icon: "mdi:play-box-multiple-outline", schema: [
          { name: "media", selector: { entity: { multiple: true, domain: "media_player" } } },
          { name: "media_title", selector: { text: {} } },
          { name: "recent", selector: { entity: { domain: "sensor" } } },
          { name: "player", selector: { boolean: {} } },
          { name: "remote", selector: { entity: { domain: "remote" } } },
          { name: "lookup", selector: { boolean: {} } },
        ] },
        { type: "expandable", name: "", title: "Apps on the TV", icon: "mdi:television-play", schema: [
          { name: "now", selector: { entity: { domain: "sensor" } } },
          { name: "now_seek", selector: { entity: { domain: "script" } } },
        ] },
        { type: "expandable", name: "", title: "Background", icon: "mdi:image-outline", schema: [{ name: "image", selector: { text: {} } }] },
      ], computeLabel: (s) => ({ name: "Name", clock: "Show the time", weather: "Weather", message: "Message", entities: "Small readings",
        quips: "Quips", quips_about: "Also keep an eye on", media: "Players", media_title: "Panel title", recent: "Recently watched", player: "Turn into the player", remote: "Remote",
        lookup: "Look up posters online", now: "What a TV app plays", now_seek: "Jump in a video", image: "Background picture" })[s.name],
      computeHelper: (s) => ({ name: "Empty: your first name.", message: "Your own words under the greeting. Empty: a short summary of your home, such as the weather and the lights that are on.",
        entities: "Small readings along the bottom, such as the inside temperature or the alarm.",
        quips: "The one about the weather takes the place of the summary, the one about your home comes under it.",
        quips_about: "Lights and windows are found by themselves. Add outside doors, a washing machine or dishwasher, the power your home uses, and an inside temperature.",
        media: "Shown in a panel on the right.", media_title: "Empty: Now playing.", recent: "What you watched lately, shown when nothing plays. Needs a sensor that keeps that list.",
        player: "While one of the players plays, the card becomes its player.", remote: "Its arrows and OK drive the player.",
        lookup: "Posters and episode details from TVmaze and Wikipedia.", now: "Only if you have one: a reading with the title that a TV app is playing.",
        now_seek: "Only if you have one: a script that moves to a point in that app. Most people leave this empty.", image: "A link to a picture, such as /local/sky.jpg. Empty: a sky that follows the time of day." })[s.name] };
    }
    getGridOptions() { return { columns: 12, rows: 4, min_columns: 6, min_rows: 3 }; }
    getCardSize() { return 5; }
    // every 5 s: the clock and, while a player shows, its progress (the card is only redrawn when something changed)
    connectedCallback() { clearInterval(this._t); this._t = setInterval(() => this._paint(), 5000);
      // at 760px or less the player puts its remote under the picture, taller than the rows a dashboard gives the card
      this._wo ||= new ResizeObserver(() => this.toggleAttribute("narrow", this.clientWidth > 0 && this.clientWidth <= 760)); this._wo.observe(this);
      if (window.matchMedia) { this._mq ||= matchMedia("(max-width:640px)"); this._mq.onchange = () => { if (this._h && this._c?.phone_media) this._redraw(); }; } }
    disconnectedCallback() { this._untext(); clearInterval(this._t); this._wo?.disconnect(); if (this._mq) this._mq.onchange = null; this._unsub?.then((u) => u()).catch(() => {}); this._unsub = this._tplFor = null; }
    set hass(h) { super.hass = h; this._tpl(); }
    get hass() { return this._h; }
    // a message with {{ }} or {% %} is a template: Home Assistant renders it and sends it again whenever it changes
    _tpl() {
      const m = String(this._c?.message || "");
      if (!this._h?.connection || !/\{[{%]/.test(m) || this._tplFor === m) return;
      this._unsub?.then((u) => u()).catch(() => {});
      this._tplFor = m; this._tplOut = "";
      this._unsub = this._h.connection.subscribeMessage((r) => { if (r?.result !== undefined) { this._tplOut = String(r.result); this._paint(); } }, { type: "render_template", template: m });
      this._unsub.catch(() => { this._tplOut = ""; });
    }
    // what the quips say: null without the option
    _quips() { const c = this._c, q = c.quips; return !q || q === "off" ? null : ["sky", "home"].map((k) => (q === (k === "sky" ? "home" : "weather") ? "" : quip(this, k, c.weather))); }
    // your message or, without one, the summary, or the quip about the weather in its place; under it the one about home
    _words() {
      const q = this._quips(), m = this._c.message, own = m ? this._message() : "";
      if (!q) return `<p>${m ? marked(own) : esc(this._summary())}</p>`;
      return `<p class="says">${marked((m ? [own, ...q] : q[0] === undefined ? ["\u00a0"] : [q[0] || this._summary(), q[1]]).filter(Boolean).join("\n"))}</p>`;
    }
    _message() { return /\{[{%]/.test(String(this._c.message || "")) ? this._tplOut || "" : this._c.message; }
    _image(h) { const i = this._c.image; return i && typeof i === "object" ? i[partOfDay(h)] || i.day || Object.values(i)[0] : i; }
    static editorNeeds(c, h) { return [...(c.now ? nowNeeds(h, c.now, adbOf(h, [c.remote, ...ids(c.media)])) : []), ...privacyNeeds(c)]; }
    static options = ["commands", "now_apps", "locale", "play", "phone_head", "bell", "phone_now", "phone_media"]; // options it reads that its editor doesn't show
    // each player in media can have artwork of its own: { entity, artwork }
    _artwork(id) { return [].concat(this._c.media).find((x) => x?.entity === id)?.artwork; }
    _deps() { const pn = this._c.phone_now || {};
      return [...[].concat(this._c.media).map((x) => this._text(x?.artwork)), this._c.weather, this._c.recent, this._c.remote, this._c.now, this._c.now_seek, ...ids(this._c.entities), ...ids(this._c.media), ...(this._c.message ? [] : this._pick(["light"])),
        pn.inside, pn.humidity, ...ids(pn.running), ...ids(pn.alerts), ...(pn.alerts || []).map((a) => a?.while?.entity), ...ids(pn.offline), pn.comfort?.climate].filter(Boolean); }
    _extra() { const d = new Date(), np = this._playing(); return (this._c.clock || np ? d.getHours() + ":" + d.getMinutes() : d.getHours() + "|" + d.getDate()) + "|" + (this._tplOut || "") + "|" + (this._quips() || "") + "|" + (np ? Math.floor(Date.now() / 5000) : "")
      + "|" + (this._fc?.[0]?.temperature ?? "") + "|" + (this._rp ?? "") + "|" + (this._c.phone_now && this._h.user?.is_admin ? statesOf(this._h, "update").filter((x) => x.state === "on").length : ""); }
    // player: true, the first of the media players that plays something (or is paused on it)
    // the players you listed, without those whose if: {entity, attribute, state} does not hold now
    _players() {
      const holds = (c) => { if (!c?.entity) return true; const st = this._s(c.entity), v = c.attribute ? st?.attributes?.[c.attribute] : st?.state;
        return [].concat(c.state ?? "on").map(String).includes(String(v)); };
      return (this._c.media ? [].concat(this._c.media) : []).map(item).filter((x) => x.entity && holds(x.if)).map((x) => this._s(x.entity)).filter(Boolean);
    }
    _playing() {
      if (!this._c.player && !String(this._hxState || "").includes("+player")) return null; // (the editor's preview can show it as the player)
      if (this._small()) return null;
      // a player can take if: {entity, attribute, state}: it only counts while that holds (an app player that keeps saying
      // "playing" after you leave the app: only while the TV's foreground app is that app)
      return this._players().find((m) => ["playing", "paused", "buffering"].includes(m.state) && m.attributes.media_title) || this._nowItem();
    }
    // now: a sensor whose state is the title an app plays, with attributes status (playing, paused or ready), app_id,
    // subtitle ("S1:E2 - Name" for an episode) and position (seconds in) or anchor (epoch seconds when position 0 was).
    // A paused app only counts while it is on screen (the TV's app_id); now_apps: [{ id, name, icon, logo }] name them.
    _nowItem() {
      const s = this._s(this._c.now), a = s?.attributes || {};
      if (!s || ["none", "unknown", "unavailable", ""].includes(s.state)) return null;
      const tv = this._players().find((p) => p.attributes.app_id != null || p.attributes.volume_level != null) || this._s(ids(this._c.media)[0]);
      if (!tv || ["off", "unavailable", "unknown", "standby"].includes(tv.state)) return null;
      const fg = tv.attributes.app_id;
      if (!(a.status === "playing" || (["paused", "ready"].includes(a.status) && (fg == null || a.app_id === fg)))) return null;
      const anc = num(a.anchor, 0), ps = num(a.position, -1), known = (a.status === "playing" && anc > 0) || ps >= 0;
      const app = (this._c.now_apps || []).find((x) => x.id === a.app_id) || { name: a.app_id === fg ? tv.attributes.app_name || "" : "" };
      const n = { src: "now", tv, title: s.state, sub: a.subtitle || "", state: a.status, app, pkg: a.app_id, known,
        base: a.status === "playing" && anc > 0 ? 0 : Math.max(0, ps), at: a.status === "playing" && anc > 0 ? anc * 1000 : 0 };
      const ep = /S\d+\s*[:.]?\s*E\d+/i.test(n.sub);
      n.art = this._c.lookup ? mediaInfo({ kind: ep ? "series" : "film", title: n.title, sub: n.sub }, () => this._redraw()) : {};
      n.pos = this._nowPos(n);
      // the real length from now_seek (read once per title), else the lookup's estimate while it still fits
      const real = known ? this._nowLen(n) : 0, est = n.art.len || 0;
      n.dur = real || (known && est && n.pos < est - 15 ? est : 0); n.approx = !real;
      return n;
    }
    _nowPos(n) {
      const sk = this._nvTo; let p = n.base + (n.state === "playing" && n.at ? (Date.now() - n.at) / 1000 : 0);
      if (sk && sk.title === n.title && Date.now() - sk.t < 6000) p = sk.pos + (n.state === "playing" ? (Date.now() - sk.t) / 1000 : 0);
      return Math.max(0, p);
    }
    _nowSeek() { const sc = this._c.now_seek; return /^script\.[a-z0-9_]+$/.test(sc || "") && this._s(sc) ? sc.split(".")[1] : null; }
    _nowCall(op, pkg, ms = 0) {
      return this._h.connection.sendMessagePromise({ type: "call_service", domain: "script", service: this._nowSeek(), service_data: { op, package: pkg, ms: Math.round(ms) }, return_response: true })
        .then((r) => r?.response || null).catch(() => null);
    }
    _nowLen(n) {
      if (!this._nowSeek() || !n.pkg) return 0;
      const k = `${n.pkg}|${n.title}|${n.sub}`, c = NOW_LEN.get(k);
      if (c && (c.d || Date.now() - c.t < 60000)) return c.d || 0;
      NOW_LEN.set(k, { t: Date.now(), d: 0 });
      this._nowCall("info", n.pkg).then((r) => { if (r?.dur > 0) { NOW_LEN.set(k, { t: Date.now(), d: r.dur / 1000 }); this._redraw(); } });
      return 0;
    }
    _act(act, el) {
      if (act === "cwplay") {
        const rs = this._s(this._c.recent), x = (rs?.attributes.recent || rs?.attributes.items || []).filter((y) => y?.title)[+el.dataset.i], sp = this._c.play;
        if (!x || !/^[a-z_]+\.[a-z0-9_]+$/.test(sp?.action || "")) return;
        const ep = episodeOf(x.sub || x.subtitle), [d, sv] = sp.action.split(".");
        this._fire("haptic", "light"); this._h.callService(d, sv, fillData(sp.data, { ...x, season: ep?.season ?? 0, episode: ep?.episode ?? 0 })).catch(() => {});
        return;
      }
      // on a phone the remote folds away behind a button, as the player is too narrow for both
      if (act === "npr") { this._npOpen = !this._npOpen; this.shadowRoot?.querySelector(".np")?.classList.toggle("open", this._npOpen); return; }
      const m = this._playing(); if (!m) return;
      // back or forward 10 s in an app: now_seek moves it (taps close together go out as one), else the remote's keys
      if (act === "nvjump") {
        const sec = +el.dataset.sec || 0;
        if (this._nowSeek() && m.dur) { const to = Math.max(0, Math.min(m.dur - 1, this._nowPos(m) + sec)); this._nvTo = { title: m.title, pos: to, t: Date.now() };
          this._fire("haptic", "light"); clearTimeout(this._nvT); this._nvT = setTimeout(() => this._nowCall("seek", m.pkg, to * 1000), 450); this._redraw(); return; }
        pressKey(this, this._c.remote, m.tv.entity_id, sec < 0 ? "rewind" : "fast_forward", this._c.commands); return;
      }
      if (act !== "key") return;
      const tv = m.src === "now" ? m.tv : [m, ...ids(this._c.media).map((x) => this._s(x))].find((x) => x?.attributes.volume_level != null) || m;
      pressKey(this, this._c.remote, /^(play_pause)$/.test(el.dataset.k) && m.src !== "now" ? m.entity_id : tv.entity_id, el.dataset.k, this._c.commands);
    }
    _svc(svc, data = {}, e) { return `data-act="call" data-svc="${esc(svc)}" data-data="${esc(JSON.stringify(data))}"${e ? ` data-e="${esc(e)}"` : ""}`; }
    // the player, laid out like the device panel's: picture, title, progress and buttons, with the remote on the right
    _np(m) {
      const N = m.src === "now", lang = this._h.locale?.language || navigator.language;
      // volume and mute belong to the TV: the first listed player that knows its volume (a cast player often doesn't)
      const tv = N ? m.tv : [m, ...ids(this._c.media).map((x) => this._s(x))].find((x) => x?.attributes.volume_level != null) || m, ta = tv.attributes;
      const a = N ? {} : m.attributes, id = N ? tv.entity_id : m.entity_id, f = N ? 0 : a.supported_features || 0, tf = ta.supported_features || 0, art = N ? m.art || {} : {};
      const pic = N ? art.poster || "" : this._playerPic(m), bgPic = N ? art.still || art.bg || art.poster || "" : pic;
      const app = N ? m.app.name || "TV" : a.app_name || this._name(id), ready = N && m.state === "ready", paused = m.state === "paused" || ready;
      const pos = N ? m.pos : num(a.media_position, 0) + (m.state === "playing" && a.media_position_updated_at ? (Date.now() - new Date(a.media_position_updated_at)) / 1000 : 0);
      const dur = N ? m.dur : num(a.media_duration), approx = N && m.approx;
      const clock = (x) => { x = Math.max(0, Math.round(x)); const h = Math.floor(x / 3600), mm = Math.floor((x % 3600) / 60), ss = String(x % 60).padStart(2, "0"); return h ? `${h}:${String(mm).padStart(2, "0")}:${ss}` : `${mm}:${ss}`; };
      const left = dur > 0 ? Math.max(0, dur - pos) : 0, lm = left < 5400 ? `${Math.round(left / 60)} min` : `${Math.floor(left / 3600)} h ${Math.round((left % 3600) / 60)} min`;
      const leftTxt = ready ? (pos > 0 ? say("np.resume_from", { time: clock(pos) }) : say("np.choose_on_tv")) : dur > 0 ? `${left < 60 ? say("np.left_under") : say(approx ? "np.left_about" : "np.left", { time: lm })}${m.state === "playing" ? ` · ${say("np.ends", { time: new Date(Date.now() + left * 1000).toLocaleTimeString(this._c.locale || lang, this._c.locale ? { hour: "2-digit", minute: "2-digit" } : hm(this._h)) })}` : ""}` : paused ? say("paused") : "";
      const ep = N ? "" : [a.media_season != null ? `S${a.media_season}` : "", a.media_episode != null ? `E${a.media_episode}` : ""].filter(Boolean).join(" · ");
      const show = N && art.season != null;
      const sub = N ? (show ? "" : m.sub) : ep || a.media_artist || a.media_series_title || a.media_album_name || "";
      const wide = !N && !/^(movie|tvshow|episode|music)$/.test(a.media_content_type || "");
      const film = N && !show && (art.poster || art.year);
      const meta = N ? [film ? say("film") : "", art.year, (art.genres || []).slice(0, 2).join(", "), art.rating ? `★ ${Number(art.rating).toFixed(1)}` : ""].filter(Boolean).join(" · ") : "";
      const len = art.len ? ` · ${Math.round(art.len / 60)} min` : "", nx = art.next;
      const epBlock = show ? `<div class="npe">${art.still ? `<img alt="" src="${esc(art.still)}">` : ""}<div><small>${say("season_episode", { s: art.season, e: art.ep })}${len}</small><b>${esc(art.epName || say("episode", { e: art.ep }))}</b>
          ${nx ? `<span>${esc(`${say("np.next")}: ${nx.s !== art.season ? `S${nx.s} ` : ""}E${nx.e}${nx.name ? ` · ${nx.name}` : ""}`)}</span>` : ""}</div></div><div class="nps npel">${esc(`S${art.season} · E${art.ep}${art.epName ? ` · ${art.epName}` : ""}`)}</div>` : "";
      const appIcon = N ? (m.app.logo ? `<img alt="" src="${esc(m.app.logo)}">` : `<ha-icon icon="${esc(m.app.icon || "mdi:television-play")}"></ha-icon>`)
        : `<ha-icon icon="${esc(a.app_id && /youtube/i.test(a.app_id + app) ? "mdi:youtube" : "mdi:play")}"></ha-icon>`;
      const ms = (svc, icon, lbl, cls, data = {}, e = id) => `<button class="tc ${cls}" ${this._svc(svc, data, e)} aria-label="${lbl}" title="${lbl}"><ha-icon icon="${icon}"></ha-icon></button>`;
      const keys = keyMap(this, this._c.remote, tv.entity_id, this._c.commands), vol = Number.isFinite(num(ta.volume_level)) ? Math.round(num(ta.volume_level) * 100) : null;
      const k = (key, icon, lbl, cls = "") => keys[key] ? `<button class="tk ${cls}" data-act="key" data-k="${key}" aria-label="${lbl}" title="${lbl}"><ha-icon icon="${icon}"></ha-icon></button>` : "";
      const jump = (d, icon, lbl) => `<button class="tc" data-act="nvjump" data-sec="${d}" aria-label="${lbl}" title="${lbl}"><ha-icon icon="${icon}"></ha-icon></button>`;
      const seek = (d, icon, lbl) => N ? (this._nowSeek() && dur ? jump(d, icon, lbl) : keys[d < 0 ? "rewind" : "fast_forward"] ? jump(d, d < 0 ? "mdi:rewind" : "mdi:fast-forward", d < 0 ? say("rewind") : say("fast_forward")) : "")
        : f & 2 && dur > 0 ? ms("media_player.media_seek", icon, lbl, "", { seek_position: Math.max(0, Math.min(dur, Math.round(pos + d))) }) : "";
      const power = ms(tf & 256 ? "media_player.turn_off" : "media_player.toggle", "mdi:power", say("turn_off"), "tk pw", {}, tv.entity_id);
      const play = N ? `<button class="tc big" data-act="key" data-k="${ready ? "ok" : "play_pause"}" aria-label="${paused ? say("play") : say("pause")}" title="${paused ? say("play") : say("pause")}"><ha-icon icon="${paused ? "mdi:play" : "mdi:pause"}"></ha-icon></button>`
        : ms("media_player.media_play_pause", paused ? "mdi:play" : "mdi:pause", paused ? say("play") : say("pause"), "big");
      const remote = this._c.remote || keys.up ? `<div class="npr"><div class="npt">${power}
          <button class="tk" data-act="more" data-e="${esc(id)}" aria-label="${say("more")}" title="${say("more")}"><ha-icon icon="mdi:dots-grid"></ha-icon></button></div>
        <div class="dpad">${k("up", "mdi:chevron-up", say("up"), "u")}${k("left", "mdi:chevron-left", say("left"), "l")}<button class="ok" data-act="key" data-k="ok" aria-label="${say("ok")}">${say("ok")}</button>${k("right", "mdi:chevron-right", say("right"), "r")}${k("down", "mdi:chevron-down", say("down"), "d")}</div>
        <div class="npk">${k("back", "mdi:arrow-u-left-top", say("back"))}${k("home", "mdi:home-outline", say("home_key"))}${k("mute", ta.is_volume_muted ? "mdi:volume-off" : "mdi:volume-high", say("mute"), ta.is_volume_muted ? "muted" : "")}</div>
        <div class="npv">${k("vol_down", "mdi:minus", say("volume_down"))}<div class="vb"><i style="width:${vol ?? 0}%"></i><span><ha-icon icon="mdi:volume-high"></ha-icon>${vol == null ? "–" : vol + "%"}</span></div>${k("vol_up", "mdi:plus", say("volume_up"))}</div></div>` : "";
      const phone = `<div class="npq">${remote ? `<button class="tk" data-act="npr" aria-label="${say("remote")}" title="${say("remote")}"><ha-icon icon="mdi:remote-tv"></ha-icon></button>` : ""}${power}</div>`;
      const sharp = N && !!(art.still || art.bg);
      return `<div class="wrap np${wide ? " npw" : ""}${remote ? "" : " nor"}${this._npOpen ? " open" : ""}">${phone}<div class="npbg ${bgPic ? "" : "none"}${sharp ? " sharp" : ""}"${bgPic ? ` style="background-image:url('${cssUrl(bgPic)}')"` : ""}></div>
        <button class="npp" data-act="more" data-e="${esc(id)}" aria-label="${esc(this._name(id))}">${pic ? `<img alt="" src="${esc(pic)}">` : `<ha-icon icon="mdi:television-play"></ha-icon>`}</button>
        <div class="npi"><div class="npc"><span>${appIcon}</span>${esc(app)}<i class="${paused ? "pz" : "on"}"></i>${ready ? say("np.choose") : paused ? say("paused") : say("playing")}</div>
          <h2>${esc(N ? m.title : a.media_title)}</h2>${meta ? `<div class="npm">${esc(meta)}</div>` : ""}${sub ? `<div class="nps">${esc(sub)}</div>` : ""}${epBlock}</div>
        <div class="npl">${dur > 0 ? `<div class="bar"><i style="width:${Math.min(100, (pos / dur) * 100).toFixed(2)}%"></i></div><div class="tm"><b>${clock(pos)}</b><span>${esc(leftTxt)}</span></div>` : ""}
          <div class="ctl">${k("vol_down", "mdi:volume-minus", say("volume_down"), "phv")}${f & 16 ? ms("media_player.media_previous_track", "mdi:skip-previous", say("previous"), "sm") : ""}${seek(-10, "mdi:rewind-10", say("np.back10"))}
            ${play}${seek(10, "mdi:fast-forward-10", say("np.forward10"))}
            ${f & 32 ? ms("media_player.media_next_track", "mdi:skip-next", say("next"), "sm") : ""}${k("vol_up", "mdi:volume-plus", say("volume_up"), "phv")}</div></div>${remote}</div>`;
    }
    // A domain's devices one by one: a group isn't one, only what is in it, also where the group hides that. Status LEDs and
    // other config lights (an entity category) are not room lights
    _each(domain, test) {
      const reg = (s) => this._h.entities?.[s.entity_id], group = (s) => s.attributes.is_hue_group || Array.isArray(s.attributes.entity_id);
      const inside = new Set(this._pick([domain], group).flatMap((id) => this._h.states[id].attributes.entity_id || []));
      return this._pick([domain], (s) => test(s) && !group(s) && !reg(s)?.entity_category && (!reg(s)?.hidden || inside.has(s.entity_id)));
    }
    _summary() {
      const w = this._s(this._c.weather), parts = [], t = num(w?.attributes.temperature);
      // an offline weather service has no temperature and no sky: nothing about outside, sooner than a dash and "unavailable" in a sentence
      if (!wxOff(w) && Number.isFinite(t)) parts.push(say("welcome.outside", { t: fmt(t, 0), sky: wx(w.state), sky_low: wx(w.state).toLowerCase() }));
      const lights = this._each("light", (s) => s.state === "on").length;
      parts.push(lights ? say("welcome.lights_on", { n: lights }) : say("welcome.lights_off"));
      return parts.join(" ");
    }
    // up to three players that have something on, with their artwork, then the recent list (a sensor whose attribute
    // recent or items is a list of { title, sub or subtitle, poster or image, at })
    // phone_media: on a phone, what plays is a short list instead of the whole card
    _small() { return !!this._c.phone_media && !!window.matchMedia?.("(max-width:640px)").matches; }
    _active() { return this._players().filter((s) => s && s.attributes.media_title && !["off", "unavailable", "unknown", "standby", "idle"].includes(s.state)).slice(0, 3); }
    _mrow(id, pic, icon, title, sub, foot) {
      return `<button class="pr" data-act="more" data-e="${esc(id)}"><span class="pp">${pic ? `<img src="${esc(pic)}" alt="">` : `<ha-icon icon="${esc(icon)}"></ha-icon>`}</span>
          <span class="px"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}<small class="pa">${esc(foot)}</small></span></button>`;
    }
    _mrows(list) {
      return list.map((s) => {
        const a = s.attributes, pic = this._playerPic(s);
        const ep = [a.media_season != null ? `S${a.media_season}` : "", a.media_episode != null ? `E${a.media_episode}` : ""].filter(Boolean).join(" · ");
        const sub = ep || a.media_artist || a.media_series_title || a.media_album_name || a.app_name || "";
        return this._mrow(s.entity_id, pic, "mdi:play", a.media_title, sub, `${s.state === "playing" ? say("playing") : this._state(s)} · ${this._name(s.entity_id)}`); }).join("");
    }
    // phone_media: a row for each player that plays, and for what a TV app plays (the now sensor)
    _pmedia() {
      if (!this._small()) return "";
      const list = this._active(), n = this._nowItem();
      const app = n && !list.some((s) => s.entity_id === n.tv.entity_id)
        ? this._mrow(n.tv.entity_id, n.art?.poster || n.app?.logo, n.app?.icon || "mdi:play", n.title, n.sub || n.app?.name, `${n.state === "playing" ? say("playing") : say("paused")} · ${this._name(n.tv.entity_id)}`) : "";
      return list.length || app ? `<div class="ph"><ha-icon icon="mdi:play-circle-outline"></ha-icon>${esc(this._c.media_title || say("np.title"))}</div>${this._mrows(list)}${app}` : "";
    }
    _panel() {
      const list = this._active();
      const rs = this._s(this._c.recent), rec = (rs?.attributes.recent || rs?.attributes.items || []).filter((x) => x?.title).slice(0, 3 - list.length);
      if (!list.length && !rec.length) return "";
      const ago = (t) => { const m = (Date.now() - new Date(t)) / 6e4; if (!(m >= 0)) return "";
        const lang = this._c.locale || this._h.locale?.language || navigator.language;
        if (/^en/.test(lang)) return m < 60 ? say("ago.min", { n: Math.max(1, Math.round(m)) }) : m < 1440 ? say("ago.h", { n: Math.round(m / 60) }) : m < 2880 ? say("yesterday") : say("ago.days", { n: Math.round(m / 1440) });
        const f = new Intl.RelativeTimeFormat(lang, { numeric: "auto", style: "short" });
        return m < 60 ? f.format(-Math.max(1, Math.round(m)), "minute") : m < 2880 ? f.format(-Math.round(m / 60), "hour") : f.format(-Math.round(m / 1440), "day"); };
      // play: { action, data } runs for a tapped title ({title}, {id}, {kind}, {season}, {episode} are filled in); without it the tap opens the sensor
      const recent = rec.map((x, i) => { const pic = x.poster || x.image, raw = x.sub || x.subtitle || "", ep = episodeOf(raw), sub = ep ? ep.label : raw || (x.kind === "movie" ? say("film") : "");
        return `<button class="pr" ${this._c.play?.action ? `data-act="cwplay" data-i="${i}"` : `data-act="more" data-e="${esc(this._c.recent)}"`}><span class="pp">${pic ? `<img src="${esc(pic)}" alt="">` : `<ha-icon icon="mdi:play"></ha-icon>`}</span>
          <span class="px"><b>${esc(x.title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}${x.at ? `<small class="pa">${esc(ago(x.at))}</small>` : ""}</span></button>`; }).join("");
      return `<div class="panel"><div class="ph"><ha-icon icon="mdi:play-circle-outline"></ha-icon>${esc(this._c.media_title || say("np.title"))}</div>${recent && !list.length ? recent : ""}${this._mrows(list)}</div>`;
    }
    // phone_head: on phones, the date and greeting above the card with the theme menu, a bell (bell: a page to open, else
    // the notifications) and your initials (the main menu). Made once and kept, so an open theme menu stays open.
    _phead() {
      const on = !!this._c.phone_head; this.toggleAttribute("phead", on);
      let el = [...this.shadowRoot.children].find((x) => x.classList.contains("phead"));
      if (!on) { el?.remove(); return; }
      const now = new Date(), h = now.getHours(), lang = this._h.locale?.language || navigator.language;
      const greet = say(`greet.${h < 5 || h >= 22 ? "night" : h < 12 ? "morning" : h < 18 ? "afternoon" : "evening"}`);
      const date = now.toLocaleDateString(this._c.locale || lang, { weekday: "long", day: "numeric", month: "long" });
      const who = this._c.name || this._h.user?.name || "", ini = who.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase() || "ME";
      // the theme menu of the header: another set's menu while your theme is from that set, else Halcyon's
      const box = document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-panel-lovelace")?.shadowRoot?.querySelector("hui-root")?.shadowRoot?.querySelector(".action-items");
      // (or, before the header has it, a dashboard resource of that name that is still loading: its element appears once it has)
      const other = [...(box?.children || [])].map((x) => x.localName).find((n) => n.endsWith("-theme-menu") && n !== "halcyon-theme-menu")
        || [...document.querySelectorAll("script[src]")].map((x) => (x.src.match(/\/([a-z0-9-]+-theme-menu)(\.m?js)?([?#]|$)/) || [])[1]).find((n) => n && n !== "halcyon-theme-menu");
      const mine = this._h.selectedTheme?.theme || this._h.themes?.default_theme || "";
      // only a custom element's name, never markup: anything else gets Halcyon's own menu
      let tag = "halcyon-theme-menu";
      if (other && !mine.startsWith("Halcyon ") && /^[a-z][a-z0-9]*(-[a-z0-9]+)*-theme-menu$/.test(other)) tag = other;
      if (!el) {
        el = document.createElement("div"); el.className = "phead"; el.dataset.keep = "";
        el.innerHTML = `<div class="pt"><small></small><h1 class="disp"></h1></div><span class="pm"></span>
          <button class="round bell"><ha-icon icon="mdi:bell-outline"></ha-icon><i class="dot" hidden></i></button><button class="round me"></button>`;
        el.querySelector(".bell").addEventListener("click", () => {
          if (this._c.bell) { history.pushState(null, "", this._c.bell); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
          else this.dispatchEvent(new CustomEvent("hass-show-notifications", { bubbles: true, composed: true }));
        });
        el.querySelector(".me").addEventListener("click", () => this.dispatchEvent(new CustomEvent("hass-toggle-menu", { detail: { open: true }, bubbles: true, composed: true })));
        this.shadowRoot.prepend(el);
      }
      const pm = el.querySelector(".pm");
      if (pm.firstElementChild?.localName !== tag) pm.replaceChildren(document.createElement(tag));
      pm.firstElementChild.hass = this._h;
      el.querySelector("small").textContent = date; el.querySelector("h1").textContent = greet; el.querySelector(".me").textContent = ini;
      el.querySelector(".bell").setAttribute("aria-label", say("notifications")); el.querySelector(".me").setAttribute("aria-label", say("open_menu"));
      // a dot on the bell while Home Assistant lists repairs (admins only), checked every 10 minutes
      if (this._c.bell && /repairs/.test(this._c.bell) && this._h.user?.is_admin && Date.now() - (this._rpAt || 0) > 600000) {
        this._rpAt = Date.now();
        this._h.callWS({ type: "repairs/list_issues" }).then((r) => { this._rp = (r.issues || []).filter((i) => !i.ignored && !i.dismissed_version).length; el.querySelector(".dot").hidden = !this._rp; }).catch(() => {});
      }
    }
    // phone_now: on phones, while nothing plays, a "now" card in place of the greeting: inside and outside, what runs,
    // what needs a look (alerts below a value, devices offline, repairs, updates) and the recent titles as posters.
    //   phone_now: { inside, humidity, inside_name (shown without humidity), notes: [{ name, icon, value, entity, kind }], comfort: { climate, margin }, running: [entities], alerts: [{ entity, name, below, unit, icon }], offline: [entities] }
    _pnow(pm) {
      const pn = this._c.phone_now; this.toggleAttribute("pnow", !!pn);
      if (!pn) return "";
      const o = typeof pn === "object" ? pn : {}, w = this._s(this._c.weather);
      if (w && !this._fcSub && this._h.connection) {
        this._fcSub = this._h.connection.subscribeMessage((m) => { this._fc = m.forecast; this._paint(); }, { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: this._c.weather });
        this._fcSub.catch(() => {});
      }
      askRepairs(this);
      const inId = o.inside || ids(this._c.entities).find((id) => this._s(id)?.attributes.device_class === "temperature");
      const inside = num(this._s(inId)?.state, NaN), hum = num(this._s(o.humidity)?.state, NaN), f = this._fc?.[0];
      const row = (icon, label, value, act, cls = "") => `<button class="nr ${cls}" ${act}><ha-icon icon="${icon}"></ha-icon><span class="nl">${label}</span><span class="nv">${value}</span>${act ? '<ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>' : ""}</button>`;
      const run = (o.running || []).map(item).filter((x) => x.entity && this._isOn(this._s(x.entity)));
      const rows = [run.length === 1 ? row(esc(run[0].icon || this._s(run[0].entity)?.attributes.icon || "mdi:power"), esc(this._name(run[0].entity, run[0].name)), esc(this._state(this._s(run[0].entity))), `data-act="more" data-e="${esc(run[0].entity)}"`, "run")
        : row("mdi:power", say("now.running"), run.length ? esc(run.map((x) => this._name(x.entity, x.name)).join(", ")) : say("now.nothing_on"), "", run.length ? "run" : "")];
      for (const x of attention(this, o, inside)) rows.push(row(x.icon, x.label, x.value, x.act, x.cls));
      if (rows.length === 1) rows.push(row("mdi:check-circle-outline", say("now.all_good"), "", "", "ok"));
      const h = new Date().getHours(), clip = w ? wxClip(w.state, partOfDay(h) === "night") : "";
      const rs = this._s(this._c.recent), rec = (rs?.attributes.recent || rs?.attributes.items || []).filter((x) => x?.title).slice(0, 3);
      const cw = rec.length ? `<div class="pcw"><div class="ph"><ha-icon icon="mdi:play-circle-outline"></ha-icon>${esc(this._c.media_title || say("continue_watching"))}</div><div class="pcl">${rec.map((x, i) => {
        const pic = x.poster || x.image, raw = x.sub || x.subtitle || "", ep = episodeOf(raw), sub = ep ? ep.label : raw || (x.kind === "movie" ? say("film") : "");
        return `<button class="pci" ${this._c.play?.action ? `data-act="cwplay" data-i="${i}"` : `data-act="more" data-e="${esc(this._c.recent)}"`}><span class="pcp">${pic ? `<img src="${esc(pic)}" alt="" loading="lazy">` : ""}<ha-icon icon="mdi:play"></ha-icon></span><b>${esc(x.title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</button>`; }).join("")}</div></div>` : "";
      return `<div class="pnow"${clip ? ` style="--pn-bg:url('${CLIPS}wx-${clip}.jpg')"` : ""}><div class="pin">
        <div class="pts"><button class="nt" ${inId ? `data-act="more" data-e="${esc(inId)}"` : ""}><span>${say("inside")}</span><b>${Number.isFinite(inside) ? fmt(inside, 1) + "°" : "–"}</b><small>${Number.isFinite(hum) ? `${say("humidity")} ${Math.round(hum)}%` : esc(o.inside_name || say("inside"))}</small></button>
          ${w ? `<button class="nt out" data-act="more" data-e="${esc(this._c.weather)}"><span><ha-icon icon="${wxOff(w) ? "mdi:cloud-off-outline" : WX_ICON[w.state] || "mdi:weather-cloudy"}"></ha-icon>${esc(wxOff(w) ? say("offline") : wx(w.state))}</span><b>${deg(w.attributes.temperature)}</b><small>${!wxOff(w) && f?.temperature != null ? hiLo(f) : say("outside")}</small></button>` : ""}</div>
        <div class="nls">${rows.join("")}</div>${pm ? `<div class="pcw pm">${pm}</div>` : ""}${cw}</div></div>`;
    }
    _html() {
      this._phead();
      // np and narrow (set below) let the page grid grow the card while the remote sits under the player
      const np = this._playing(), pm = this._pmedia(); this.toggleAttribute("np", !!np); this.toggleAttribute("pmedia", !!pm); if (np) return this._np(np);
      const pnow = this._pnow(pm);
      const now = new Date(), h = now.getHours(), lang = this._h.locale?.language || navigator.language;
      const greet = say(`greet.${h < 5 || h >= 22 ? "night" : h < 12 ? "morning" : h < 18 ? "afternoon" : "evening"}`);
      const name = this._c.name ?? (this._h.user?.name || "").split(" ")[0];
      const date = now.toLocaleDateString(this._c.locale || lang, { weekday: "long", day: "numeric", month: "long" }); // locale: en-GB writes 16 December
      // the time with AM/PM (where the language uses it) kept small on the same line
      const time = new Intl.DateTimeFormat(this._c.locale || lang, this._c.locale ? { hour: "2-digit", minute: "2-digit" } : hm(this._h)).formatToParts(now)
        .map((x) => (x.type === "dayPeriod" ? `<small>${esc(x.value)}</small>` : esc(x.value))).join("");
      const title = `${greet}${name ? `, ${esc(name)}` : ""}`;
      const chips = (this._c.entities || []).map(item).filter((x) => x.entity).map((x) => `
        <button class="chip" ${x.path ? `data-act="nav" data-path="${esc(x.path)}"` : `data-act="more" data-e="${esc(x.entity)}"`}>${x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : this._icon(x.entity)}
          <span><b>${esc(x.value != null ? this._text(x.value) : ["states", "unit", "precision", "format", "scale", "attribute"].some((k) => x[k] != null) ? ((r) => { const u = String(r.u || "").trim(); return r.v + (!u || /^[°%]/.test(u) ? u : " " + u); })(this._value(this._s(x.entity), x)) : this._state(this._s(x.entity)))}</b><small>${esc(this._name(x.entity, x.name))}</small></span></button>`).join("");
      const img = this._image(h), bg = img ? ` style="background-image:url('${cssUrl(img)}'); background-size:cover; background-position:center"` : "";
      const panel = pm ? "" : this._panel();
      return `${pnow}<div class="wrap sky ${partOfDay(h)}${img ? " photo" : ""}${panel ? " has-panel" : ""}"><div class="bg"${bg}></div>
        <div class="row"><div class="top"><div class="date muted">${esc(date)}</div>
          ${this._c.clock ? `<h1 class="disp clock">${time}</h1><div class="greet disp">${title}</div>` : `<h1 class="disp">${title}</h1>`}
          ${this._words()}</div>${panel}</div>${pm ? `<div class="panel pm">${pm}</div>` : ""}
        ${chips ? `<div class="chips">${chips}</div>` : ""}</div>`;
    }
  }
  WelcomeCard.css = SKY + `
    ha-card { container-type:inline-size; }
    .phead { display:none; }
    @media (max-width:640px) {
      :host([phead]) { display:flex; flex-direction:column; }
      :host([phead]) ha-card { flex:1; }
      .phead { display:flex; align-items:center; gap:10px; min-height:69px; padding:0 2px 23px; color:var(--halcyon-text, var(--primary-text-color)); }
      .phead .pt { flex:1; min-width:0; } .phead small { display:block; color:var(--halcyon-muted, var(--secondary-text-color)); font-size:14px; }
      .phead h1 { margin:2px 0 0; font-size:28px; line-height:1.1; letter-spacing:-.02em; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
      .phead .round { width:46px; height:46px; flex:none; border-radius:var(--halcyon-circle, 50%); border:var(--halcyon-line-width, 1px) solid var(--halcyon-line, rgba(127,127,127,.2));
        background:var(--halcyon-surface, var(--card-background-color)); color:inherit; display:grid; place-items:center; position:relative; cursor:pointer; padding:0; font:inherit; --mdc-icon-size:22px; }
      .phead .me { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); border:0; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); font-size:15px; }
      .phead .dot { position:absolute; top:11px; right:12px; width:8px; height:8px; border-radius:50%; background:var(--halcyon-badge, #ff5c5c); }
      .phead .pm { display:contents; --halcyon-menu-size:46px; } .phead .pm > :not(halcyon-theme-menu) { zoom:.92; }
      /* the header says the date and greeting, so the card under it doesn't repeat them */
      :host([phead]) .wrap.sky .date, :host([phead]) .wrap.sky h1 { display:none; }
      :host([pnow]) .wrap.sky { display:none; } :host([pnow]) .pnow { display:block; }
    }
    /* min-height: the "now" card fills a card that is taller than it, such as one in a fixed-height grid row */
    .pnow { display:none; position:relative; overflow:hidden; color:#eef1f7; border-radius:inherit; min-height:100%; box-sizing:border-box;
      background:linear-gradient(180deg, color-mix(in srgb, var(--halcyon-shade, rgb(13,16,22)) 35%, transparent) 0%, color-mix(in srgb, var(--halcyon-shade, rgb(13,16,22)) 70%, transparent) 100%), var(--pn-bg, none) center / cover, #121620; }
    .pin { padding:calc(18px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:16px; }
    .pts { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
    .nt { display:flex; flex-direction:column; align-items:flex-start; text-align:left; min-width:0; gap:2px; padding:0; color:inherit; }
    .nt.out { align-items:flex-end; text-align:right; }
    .nt span { display:flex; align-items:center; gap:5px; font-size:13px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); color:#d5dae6; --mdc-icon-size:16px; white-space:nowrap; }
    .nt b { font-size:40px; font-weight:calc(var(--halcyon-number-weight, var(--halcyon-num-weight, 650)) + var(--halcyon-weight-shift, 0)); font-family:var(--halcyon-number-font, var(--halcyon-num-font, inherit)); letter-spacing:-.04em; line-height:1; font-variant-numeric:tabular-nums; margin-top:4px; }
    .nt small { font-size:12.5px; color:#aab2c3; white-space:pre; }
    .nls { border-radius:calc(16px * var(--halcyon-round, 1)); overflow:hidden; background:rgba(12,15,22,.8); border:var(--halcyon-line-width, 1px) solid rgba(255,255,255,.08); }
    .nr { display:flex; align-items:center; gap:12px; width:100%; min-height:46px; padding:0 12px 0 14px; box-sizing:border-box; text-align:left; font-size:14.5px; color:inherit; --mdc-icon-size:19px; }
    .nr[data-path^="/config"] { display:var(--halcyon-simple, flex); } /* simple mode: no repairs or updates */
    .nr + .nr { border-top:var(--halcyon-line-width, 1px) solid rgba(255,255,255,.07); }
    .nr > ha-icon:first-child { color:#aab2c3; flex:none; }
    .nl { flex:1; min-width:0; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .nv { color:#aab2c3; font-size:13.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:55%; }
    .nr .chev { --mdc-icon-size:18px; color:#6f7789; margin-left:-6px; flex:none; }
    .nr.warn > ha-icon:first-child, .nr.warn .nv { color:#ffb36b; } .nr.run > ha-icon:first-child { color:var(--halcyon-accent-text, var(--halcyon-accent, #8e9dff)); } .nr.ok > ha-icon:first-child { color:#7ee2a8; }
    .pcw { border-radius:calc(16px * var(--halcyon-round, 1)); background:rgba(12,15,22,.8); border:var(--halcyon-line-width, 1px) solid rgba(255,255,255,.08); padding:12px; }
    .pcw .ph { margin:0 0 10px; color:#d5dae6; }
    .pcl { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:10px; }
    .pci { display:flex; flex-direction:column; gap:3px; min-width:0; text-align:left; color:inherit; padding:0; }
    .pcp { position:relative; display:block; aspect-ratio:2 / 3; border-radius:calc(10px * var(--halcyon-round, 1)); overflow:hidden; background:rgba(255,255,255,.08); margin-bottom:5px; }
    .pcp img { width:100%; height:100%; object-fit:cover; display:block; }
    .pcp ha-icon { position:absolute; left:6px; bottom:6px; --mdc-icon-size:18px; color:#fff; filter:drop-shadow(0 1px 3px rgba(0,0,0,.6)); }
    .pci b { font-size:12.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .pci small { font-size:11px; color:#aab2c3; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    @container (max-width:520px) { .bg::before { --orb-size:70px; right:-14px; top:-14px; } .night .bg::before, .bg.night::before { --orb-size:54px; } .panel { display:none; } }
    .photo .bg::before, .has-panel .bg::before { display:none; }
    .photo .bg::after { background:linear-gradient(90deg, color-mix(in srgb, var(--halcyon-shade, rgb(13,16,22)) 90%, transparent) 0%, color-mix(in srgb, var(--halcyon-shade, rgb(13,16,22)) 65%, transparent) 40%, color-mix(in srgb, var(--halcyon-shade, rgb(13,16,22)) 12%, transparent) 100%), linear-gradient(0deg, color-mix(in srgb, var(--halcyon-shade, rgb(13,16,22)) 72%, transparent) 0%, transparent 45%); }
    .wrap { position:relative; height:100%; min-height:220px; box-sizing:border-box; padding:calc(24px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; justify-content:space-between; gap:20px; }
    .row { display:flex; justify-content:space-between; align-items:flex-start; gap:24px; }
    .top { min-width:0; }
    /* words stop before the sun or moon, so they are never written over it */
    .wrap:not(.photo):not(.has-panel) .row { padding-right:120px; }
    @container (max-width:520px) { .wrap:not(.photo):not(.has-panel) .row { padding-right:44px; } }
    .date { font-size:15px; }
    /* sizes follow the card's own width (cqi), so a narrow card on a wide screen still fits */
    h1 { margin:6px 0 10px; font-size:clamp(26px, 7.5cqi, 50px); line-height:1.05; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    h1.clock { font-size:clamp(40px, 15cqi, 84px); margin-bottom:0; font-variant-numeric:tabular-nums; white-space:nowrap; }
    h1.clock small { font-size:.32em; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); margin-left:.25em; letter-spacing:0; }
    .greet { font-size:20px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); margin:2px 0 8px; }
    p { margin:0; font-size:16px; max-width:46ch; color:rgba(255,255,255,.9); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
    p.says { white-space:pre-line; -webkit-line-clamp:4; }
    @container (max-width:420px) { p.says { font-size:14px; line-height:1.35; -webkit-line-clamp:5; } }
    p b { color:#fff; font-weight:calc(800 + var(--halcyon-weight-shift, 0)); }
    .panel { flex:none; width:min(290px, 40%); box-sizing:border-box; padding:12px; border-radius:calc(20px * var(--halcyon-round, 1));
      background:var(--halcyon-sky-panel, rgba(10,13,20,.42)); border:1px solid var(--halcyon-sky-line, rgba(255,255,255,.14)); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); }
    .ph { display:flex; align-items:center; gap:6px; margin:0 2px 8px; font-size:12px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:rgba(255,255,255,.8); --mdc-icon-size:15px; }
    .pr { display:flex; align-items:center; gap:11px; width:100%; padding:5px; box-sizing:border-box; border-radius:calc(13px * var(--halcyon-round, 1)); color:#fff; }
    .pr:hover { background:rgba(255,255,255,.1); }
    .pp { flex:none; width:38px; height:56px; border-radius:calc(8px * var(--halcyon-round, 1)); overflow:hidden; background:rgba(255,255,255,.1); display:grid; place-items:center; --mdc-icon-size:18px; }
    .pp img { width:100%; height:100%; object-fit:cover; display:block; }
    .panel.pm { display:block; width:100%; } .pm .pp { width:46px; height:46px; }
    .px { min-width:0; display:flex; flex-direction:column; gap:1px; }
    .px b { font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .px small { font-size:12px; color:rgba(255,255,255,.78); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .px .pa { font-size:11.5px; color:rgba(255,255,255,.82); }
    /* one row of chips: those that don't fit are left out whole instead of being cut in half */
    .chips { display:flex; flex-wrap:wrap; gap:12px; max-height:56px; overflow:hidden; }
    .chip { box-sizing:border-box; height:56px; display:flex; align-items:center; gap:12px; padding:10px 18px 10px 10px; border-radius:calc(20px * var(--halcyon-round, 1)); --mdc-icon-size:17px;
      border:1px solid rgba(255,255,255,.18); background:rgba(255,255,255,.06); backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px); }
    .chip:hover { background:rgba(255,255,255,.1); }
    .chip ha-state-icon { width:34px; height:34px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:rgba(255,255,255,.12); color:#fff; }
    .chip b { display:block; font-size:16px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); line-height:1.2; } .chip small { display:block; font-size:13px; line-height:1.2; color:rgba(255,255,255,.92); }
    /* player */
    .np { display:grid; grid-template-columns:minmax(120px, 160px) minmax(0, 1fr) 196px; grid-template-areas:"poster info remote" "play play remote";
      align-items:start; column-gap:24px; row-gap:18px; justify-content:stretch; color:#fff; isolation:isolate; overflow:hidden;
      grid-template-rows:minmax(0, 1fr) auto; } /* (the poster's row takes what the bar and buttons leave, so a short card never puts them over it) */
    .np.npw { grid-template-columns:minmax(160px, 250px) minmax(0, 1fr) 196px; }
    .np.nor { grid-template-columns:minmax(120px, 160px) minmax(0, 1fr); grid-template-areas:"poster info" "play play"; } .np.nor.npw { grid-template-columns:minmax(160px, 250px) minmax(0, 1fr); }
    .np::after { content:""; position:absolute; inset:0; z-index:-1; background:linear-gradient(90deg, color-mix(in srgb, var(--halcyon-shade, rgb(10,12,18)) 94%, transparent) 0%, color-mix(in srgb, var(--halcyon-shade, rgb(10,12,18)) 80%, transparent) 42%, color-mix(in srgb, var(--halcyon-shade, rgb(10,12,18)) 45%, transparent) 68%, color-mix(in srgb, var(--halcyon-shade, rgb(10,12,18)) 82%, transparent) 88%), linear-gradient(0deg, color-mix(in srgb, var(--halcyon-shade, rgb(10,12,18)) 85%, transparent) 0%, color-mix(in srgb, var(--halcyon-shade, rgb(10,12,18)) 20%, transparent) 55%); }
    .npbg { position:absolute; inset:-30px; z-index:-2; background:var(--halcyon-media-art, linear-gradient(135deg, #8e9dff, #5b4fe0)) center 30% / cover; filter:blur(28px) saturate(1.25); opacity:.85; }
    .npp { grid-area:poster; aspect-ratio:2/3; width:100%; max-height:100%; min-height:0; border-radius:calc(16px * var(--halcyon-round, 1)); overflow:hidden; display:grid; place-items:center; --mdc-icon-size:48px;
      background:var(--halcyon-media-art, linear-gradient(150deg, #8e9dff, #5b4fe0)); box-shadow:0 18px 40px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.08); }
    .npw .npp { aspect-ratio:16/9; align-self:center; } .npp img { width:100%; height:100%; object-fit:cover; display:block; }
    .npi { grid-area:info; min-width:0; display:flex; flex-direction:column; gap:8px; align-self:center; }
    .npc { display:inline-flex; align-self:flex-start; align-items:center; gap:7px; padding:5px 12px 5px 5px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:rgba(255,255,255,.12); font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .npc span { width:22px; height:22px; border-radius:50%; display:grid; place-items:center; background:rgba(255,255,255,.14); --mdc-icon-size:14px; }
    .npc i { width:7px; height:7px; border-radius:50%; margin-left:4px; } .npc i.on { background:#7ee2a8; box-shadow:0 0 0 3px rgba(126,226,168,.25); } .npc i.pz { background:#f5d76e; }
    .np h2 { margin:2px 0 0; font-size:clamp(26px, 3vw, 38px); line-height:1.06; letter-spacing:-.02em; font-weight:calc(750 + var(--halcyon-weight-shift, 0)); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; text-shadow:0 2px 18px rgba(0,0,0,.45); }
    .nps { font-size:16px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:#e6e9f0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .npel { display:none; }
    .npm { font-size:13.5px; color:#c3c9d6; }
    .npbg.sharp { inset:0; filter:none; opacity:1; background-position:center 30%; }
    .npe { display:flex; align-items:center; gap:14px; margin-top:6px; padding:8px; border-radius:calc(16px * var(--halcyon-round, 1)); background:rgba(255,255,255,.08); box-shadow:inset 0 0 0 1px rgba(255,255,255,.07); min-width:0; }
    .npe img { flex:none; width:132px; aspect-ratio:16/9; object-fit:cover; border-radius:calc(10px * var(--halcyon-round, 1)); box-shadow:0 6px 16px rgba(0,0,0,.35); }
    .npe > div { display:flex; flex-direction:column; gap:2px; min-width:0; padding-right:6px; }
    .npe small { font-size:12px; color:#b9c0cf; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); letter-spacing:.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .npe b { font-size:17px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .npe span { font-size:12.5px; color:#aab2c2; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .npc span img { width:100%; height:100%; object-fit:cover; border-radius:50%; } .npc span { overflow:hidden; }
    .npl { grid-area:play; display:flex; flex-direction:column; gap:8px; min-width:0; align-self:end; }
    .npl .bar { position:relative; height:6px; border-radius:6px; background:rgba(255,255,255,.2); }
    .npl .bar i { position:absolute; inset:0 auto 0 0; border-radius:6px; background:linear-gradient(90deg, #fff, #dfe4ff); }
    .npl .bar i::after { content:""; position:absolute; right:-6px; top:50%; width:14px; height:14px; margin-top:-7px; border-radius:50%; background:#fff; box-shadow:0 2px 8px rgba(0,0,0,.4); }
    .tm { display:flex; justify-content:space-between; gap:12px; font-size:13px; color:#d4d9e4; font-variant-numeric:tabular-nums; } .tm b { font-weight:calc(650 + var(--halcyon-weight-shift, 0)); color:#fff; }
    .np .ctl { display:flex; align-items:center; gap:12px; margin-top:4px; }
    .np .tc { width:46px; height:46px; border-radius:50%; display:grid; place-items:center; color:#fff; background:rgba(255,255,255,.14); --mdc-icon-size:24px; }
    .np .tc:hover { background:rgba(255,255,255,.22); } .np .tc.sm { width:40px; height:40px; background:transparent; --mdc-icon-size:22px; }
    .np .tc.big { width:60px; height:60px; background:#fff; color:#15182a; --mdc-icon-size:32px; box-shadow:var(--halcyon-control-shadow, 0 8px 22px rgba(0,0,0,.35)); }
    .npr { grid-area:remote; display:flex; flex-direction:column; align-items:center; gap:10px; align-self:center; }
    .np .tk { width:44px; height:44px; border-radius:50%; display:grid; place-items:center; color:#e6e9f0; background:rgba(255,255,255,.1); --mdc-icon-size:21px; }
    .np .tk:hover { background:rgba(255,255,255,.18); } .np .tk.muted { background:#ffb36b; color:#1a1206; } .np .tk.pw { color:#ff8a7a; }
    .npt { display:flex; justify-content:space-between; width:168px; } .npk { display:flex; gap:12px; justify-content:center; }
    .dpad { position:relative; width:168px; height:168px; border-radius:50%; flex:none; background:radial-gradient(circle at 50% 35%, rgba(60,68,92,.85), rgba(20,23,32,.92) 75%); box-shadow:inset 0 1px 0 rgba(255,255,255,.08), 0 10px 30px rgba(0,0,0,.35); }
    .dpad .tk { position:absolute; width:50px; height:50px; background:transparent; --mdc-icon-size:28px; }
    .dpad .u { top:4px; left:59px; } .dpad .d { bottom:4px; left:59px; } .dpad .l { left:4px; top:59px; } .dpad .r { right:4px; top:59px; }
    .dpad .ok { position:absolute; inset:48px; display:grid; place-items:center; padding:0; border-radius:50%; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); font-size:14px; letter-spacing:.04em; color:var(--halcyon-on-ink, #0f1222);
      background:var(--hx-g, none), var(--halcyon-on, #8e9dff); box-shadow:var(--halcyon-control-shadow, 0 6px 20px rgba(0,0,0,.35)); }
    .npv { display:flex; align-items:center; gap:8px; width:100%; } .npv .tk { width:38px; height:38px; flex:none; }
    .vb { position:relative; flex:1; height:38px; border-radius:calc(12px * var(--halcyon-round, 1)); background:rgba(255,255,255,.1); overflow:hidden; }
    .vb i { position:absolute; inset:0 auto 0 0; background:var(--hx-g, none), var(--halcyon-accent, #8e9dff); opacity:.85; }
    .vb span { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; gap:5px; font-size:12.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:15px; }
    @container (max-width:760px) {
      .np, .np.npw, .np.nor, .np.nor.npw { grid-template-columns:130px minmax(0, 1fr); grid-template-areas:"poster info" "play play" "remote remote"; grid-template-rows:auto; }
      .np::after { background:linear-gradient(180deg, color-mix(in srgb, var(--halcyon-shade, rgb(10,12,18)) 55%, transparent) 0%, color-mix(in srgb, var(--halcyon-shade, rgb(10,12,18)) 85%, transparent) 50%, color-mix(in srgb, var(--halcyon-shade, rgb(10,12,18)) 92%, transparent) 100%); }
      .npr { display:grid; grid-template-columns:auto auto; grid-template-areas:"dpad top" "dpad keys" "dpad vol"; justify-content:center; column-gap:28px; }
      .npr .dpad { grid-area:dpad; } .npt { grid-area:top; } .npk { grid-area:keys; } .npv { grid-area:vol; width:190px; }
    }
    .npq, .np .phv { display:none; }
    /* a phone: a compact player. The picture behind the top, a small poster, one line per fact, a thin bar, one row of controls */
    @container (max-width:560px) {
      .np, .np.npw, .np.nor, .np.nor.npw { grid-template-columns:62px minmax(0, 1fr); grid-template-areas:"chip chip" "poster title" "poster epl" "poster meta" "play play" "remote remote";
        grid-template-rows:auto auto auto 1fr auto auto; gap:4px 14px; padding:14px 14px 12px; min-height:0; height:auto; align-items:center; }
      .np::after { background:linear-gradient(180deg, color-mix(in srgb, var(--halcyon-shade, rgb(10,12,18)) 30%, transparent) 0%, color-mix(in srgb, var(--halcyon-shade, rgb(10,12,18)) 72%, transparent) 38%, color-mix(in srgb, var(--halcyon-shade, rgb(10,12,18)) 94%, transparent) 70%); }
      .npbg { background-position:center 20%; }
      .npq { display:flex; gap:8px; position:absolute; top:14px; right:14px; z-index:1; } .npq .tk { width:36px; height:36px; --mdc-icon-size:19px; background:rgba(10,12,18,.45); }
      .npi { display:contents; } .npc { position:static; grid-area:chip; justify-self:stretch; max-width:none; margin-right:94px !important; padding:4px 10px 4px 4px; font-size:12px; margin:0 0 14px; }
      .npp { grid-area:poster; align-self:start; width:62px; border-radius:calc(10px * var(--halcyon-round, 1)); box-shadow:0 8px 20px rgba(0,0,0,.5); }
      .np h2 { grid-area:title; align-self:end; margin:0; font-size:19px; line-height:1.15; -webkit-line-clamp:1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; display:block; }
      .npel { grid-area:epl; display:block; font-size:13.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:#e6e9f0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .nps:not(.npel) { grid-area:epl; font-size:13.5px; margin:0; }
      .npm { grid-area:meta; align-self:start; font-size:12px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .npe { display:none; }
      .npl { grid-area:play; margin-top:12px; gap:6px; } .npl .bar { height:4px; } .npl .bar i::after { width:12px; height:12px; margin-top:-6px; } .tm { font-size:12px; }
      .np .tc { width:44px; height:44px; --mdc-icon-size:22px; } .np .tc.big { width:56px; height:56px; --mdc-icon-size:30px; }
      .np .ctl { justify-content:space-between; } .np .tc.sm { display:none; } .np .phv { display:grid; background:transparent; }
      .npr, .npt { display:none; } .np.open .npr { display:flex; flex-direction:column; align-items:center; }
    }
  `;

  // ---------- Welcome glass: the Welcome card with the glass edge the theme gives its other cards
  // shade: how dark the sky is under the words, in percent. 100 is the Welcome card's, which reads well on every sky
  // only_active: a small reading at rest stays away, whatever kind of entity it is. A number is never at rest, so it always shows
  const AT_REST = new Set(["off", "closed", "locked", "disarmed", "not_home", "idle", "standby", "paused", "docked", "unavailable", "unknown", ""]);
  class WelcomeGlassCard extends WelcomeCard {
    static getStubConfig(hass) { return { ...super.getStubConfig(hass), type: "custom:halcyon-welcome-glass-card" }; }
    static getConfigForm() {
      const f = super.getConfigForm(), at = f.schema.findIndex((x) => x.name === "entities") + 1;
      return { schema: f.schema.toSpliced(at, 0, { name: "only_active", selector: { boolean: {} } }, { name: "shade", selector: { number: { min: 0, max: 100, step: 5, unit_of_measurement: "%", mode: "slider" } }, default: 100 }),
        computeLabel: (s) => ({ only_active: "Small readings only while active", shade: "Shade under the words" })[s.name] || f.computeLabel(s),
        computeHelper: (s) => ({ only_active: "A closed window or an alarm that is off stays away. Temperatures and other numbers always show.", shade: "Less shows more of the sky. Keep it at 100 on a light sky, so the words stay easy to read." })[s.name] || f.computeHelper(s) };
    }
    _html() {
      const c = this._c; this.style.setProperty("--wg-shade", Math.min(100, Math.max(0, num(c.shade, 100))) / 100);
      if (!c.only_active || !Array.isArray(c.entities)) return super._html();
      this._c = { ...c, entities: c.entities.filter((x) => { const s = this._s(x?.entity || x); return !s || !AT_REST.has(s.state); }) };
      try { return super._html(); } finally { this._c = c; }
    }
  }
  WelcomeGlassCard.css = WelcomeCard.css + `
    ha-card { position:relative; } ha-card::after { content:""; position:absolute; inset:0; z-index:30; pointer-events:none; border-radius:inherit; box-shadow:var(--halcyon-card-shadow, none); }
    .wrap .bg::after { opacity:var(--wg-shade, 1); }
    .wrap .pp { width:56px; height:56px; } /* the pictures under Now playing: square, so an album cover is not cropped */
  `;

  // ---------- Weather: the sky of the current condition, the temperature and the next five days, or a compact line
  // color_icons: drawn weather icons, in halcyon-weather-icons.js, read by the first card that asks. The plain icons show until then
  let wxArt = null, wxArtL = null;
  const wxDrawn = (el, light) => { if (wxArt) return wxArt(light);
    wxArtL ||= import(besideThis("halcyon-weather-icons.js")).then((m) => m.css, () => () => "").then((f) => { wxArt = f; });
    wxArtL.then(() => el._redraw()); return ""; };
  // the icon of an hour: a clear one at night is a moon
  const wxAt = (st, t) => { const dark = t && partOfDay(new Date(t).getHours()) === "night"; return dark && st === "sunny" ? WX_ICON["clear-night"] : dark && st === "partlycloudy" ? "mdi:weather-night-partly-cloudy" : WX_ICON[st] || "mdi:weather-cloudy"; };
  class WeatherCard extends HalcyonCard {
    static options = ["videos", "detail", "close", "locale"]; // options it reads that its editor doesn't show
    static getStubConfig(hass) { return { type: "custom:halcyon-weather-card", entity: stub(hass, ["weather"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "weather" } } }, { name: "name", selector: { text: {} } },
        { type: "grid", name: "", schema: [{ name: "forecast", selector: { select: { mode: "dropdown", options: [{ value: "days", label: "Next five days" }, { value: "hours", label: "Next hours" }, { value: "both", label: "Hours and days" }, { value: "off", label: "None, one compact line" }] } }, values: { days: undefined, hours: "hours", both: "both", off: false } }, { name: "video", selector: { boolean: {} }, default: true }, { name: "color_icons", selector: { boolean: {} } }, { name: "quips", selector: { boolean: {} } }] },
        { name: "image", selector: { text: {} } }],
        computeLabel: (s) => ({ entity: "Weather", name: "Name", forecast: "Forecast", video: "Weather video", color_icons: "Coloured icons", quips: "Quips", image: "Background picture" })[s.name],
        computeHelper: (s) => ({ forecast: "Hours need a weather service that has them.", video: "Off: a drawn sky.", color_icons: "Drawn icons in place of the plain ones, in the pop-up too.", quips: "A remark about the weather, in place of its name, such as Sunny.", image: "A link to a picture, shown instead of the moving sky." })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a weather entity"); }
    getGridOptions() { return { columns: 12, rows: this._c?.forecast === "both" ? 6 : 4, min_columns: 6, min_rows: 2 }; }
    getCardSize() { return 5; }
    connectedCallback() { this._sub(); this._film(); }
    _near() { this._film(); }
    disconnectedCallback() { this._untext(); for (const k of ["_unsub", "_unsubH"]) { this[k]?.then((u) => u()).catch(() => {}); this[k] = null; } }
    set hass(h) { super.hass = h; if (this.isConnected) this._sub(); }
    // forecast: hours or both. A service without hours (2 in its supported features) shows the days in their place
    _hours() { return ["hours", "both"].includes(this._c.forecast) && !!(num(this._s(this._c.entity)?.attributes.supported_features, 0) & 2); }
    // The card is redrawn when the weather changes. The video element is kept and moved into the new card in the
    // same step, so it plays on without restarting; a new one is made only when the clip itself changes.
    _paint() { super._paint(); this._film(); }
    _art() { return this._c.color_icons ? wxDrawn(this, !!this._c.detail && !this._h.themes?.darkMode) : ""; }
    _more(id) { if (this._c.color_icons && id && this._c.more_info !== "home-assistant") popup(id, { ...POPUP_OPTS.get(id), color_icons: true }); else super._more(id); }
    // The clip only loads and plays while the card is on the screen or close to it, and never with "reduce motion" on:
    // the still picture behind it shows then
    _film() {
      if ((NEAR && this._far !== false) || matchMedia("(prefers-reduced-motion: reduce)").matches) { this._vid?.pause(); return; }
      const bg = this.shadowRoot.querySelector(".bg[data-clip]");
      if (!bg) return;
      let v = this._vid;
      if (!v || v.dataset.src !== bg.dataset.clip) {
        v = document.createElement("video");
        v.muted = v.loop = v.autoplay = v.playsInline = v.disablePictureInPicture = true;
        v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("disableremoteplayback", ""); v.setAttribute("aria-hidden", "true");
        v.preload = "auto"; v.dataset.src = v.src = bg.dataset.clip;
        this._vid = v;
      }
      if (v.parentNode !== bg) bg.prepend(v);
      if (v.paused) v.play().catch(() => {});
    }
    _sub() {
      if (!this._h || !this._c?.entity) return;
      const first = !this._unsub, ask = (k, to, forecast_type) => {
        this[k] = this._h.connection.subscribeMessage((m) => { this[to] = m.forecast || []; this._redraw(); }, { type: "weather/subscribe_forecast", forecast_type, entity_id: this._c.entity });
        this[k].catch(() => { this[k] = null; }); };
      if (first) ask("_unsub", "_fc", "daily");
      // the hours too: for the strip and the rain chart of detail, and for forecast: hours
      if (!this._unsubH && (this._c.detail ? first : this._hours())) ask("_unsubH", "_hr", "hourly");
    }
    _act(act, el) { if (act === "wxday") { const i = +el.dataset.i; this._wxDay = this._wxDay === i ? -1 : i; this._redraw(); } else if (act === "close") this._fire("halcyon-close"); }
    _deps() { return [this._c.entity]; }
    _quip() { return this._c.quips && !this._c.detail ? quip(this, "sky", this._c.entity) ?? "\u00a0" : ""; }
    _extra() { return new Date().getHours() + "|" + this._quip(); }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      if (this._c.detail) return this._detail(s);
      const a = s.attributes, h = this.hour ?? new Date().getHours(), lang = this._h.locale?.language || navigator.language, compact = this._c.forecast === false; // hour: the theme editor shows each sky
      let sky = WX_SKY[s.state] || "cloud";
      if (sky === "day") sky = partOfDay(h) === "night" ? "night" : partOfDay(h);
      // offline: the word for it, a dash for the temperature, and no high and low from a forecast that may be old
      const off = wxOff(s), today = off ? null : this._fc?.[0];
      const q = this._quip(), said = q && `<div class="c quip">${marked(q)}</div>`, facts = [today?.temperature != null ? hiLo(today) : "",
        !compact && a.humidity != null ? `${say("humidity")} ${fmt(num(a.humidity), 0)}%` : "",
        a.wind_speed != null ? `${say("wind")} ${fmt(num(a.wind_speed), 0)} ${esc(a.wind_speed_unit || "")}` : ""].filter(Boolean).join(" · ");
      const clip = !this._c.image && this._c.video !== false ? wxClip(s.state, partOfDay(h) === "night") : "", own = this._c.videos?.[clip];
      const bg = this._c.image ? ` style="background-image:url('${cssUrl(this._c.image)}'); background-size:cover; background-position:center"`
        : clip ? ` data-clip="${esc(own || CLIPS + "wx-" + clip + ".mp4")}"${own ? "" : ` style="background-image:url('${CLIPS}wx-${clip}.jpg')"`}` : "";
      const icon = `<ha-icon class="big ${["sunny", "partlycloudy", "clear-night"].includes(s.state) ? "sun" : ""}" icon="${off ? "mdi:cloud-off-outline" : WX_ICON[s.state] || "mdi:weather-cloudy"}"></ha-icon>`;
      const cls = `wrap sky ${sky}${this._c.image ? " photo" : clip ? " film" : ""}`, name = esc(this._c.name || a.friendly_name), cond = esc(off ? say("offline") : wx(s.state));
      if (compact) return `<div class="${cls} compact" data-act="more" data-e="${esc(this._c.entity)}"><div class="bg"${bg}></div>
        <div><div class="muted">${name}${q ? "" : ` · ${cond}`}</div><div class="t disp">${deg(a.temperature)}</div>${said}<div class="muted small">${facts}</div></div>${icon}</div>`;
      const cell = (when, icon, t, low) => `<div class="d"><small>${esc(when)}</small>
          <ha-icon icon="${icon}"></ha-icon><b>${deg(t)}</b>${low}</div>`;
      const now = Date.now(), wantH = this._hours(), next = wantH ? (this._hr || []).filter((f) => Date.parse(f.datetime) > now - 36e5).slice(0, 12) : [];
      // no hours to show, though the service said it has them: the days
      const days = (wantH && this._c.forecast === "hours" && (next.length || !this._hr) ? [] : this._fc || []).slice(0, 5).map((f) => cell(new Date(f.datetime).toLocaleDateString(lang, { weekday: "short" }), WX_ICON[f.condition] || "mdi:weather-cloudy", f.temperature, `<small>${Number.isFinite(num(f.templow)) ? deg(f.templow) : "&nbsp;"}</small>`)).join("");
      // the hours: as many of these as fit beside each other (see .hours), and under them the chance of rain from 30%, or how much where the service gives no chance
      const rain = (f) => { const p = num(f.precipitation_probability), mm = num(f.precipitation, 0); return p >= 30 ? `${Math.round(p)}%` : !Number.isFinite(p) && mm >= 0.1 ? `${fmt(mm, mm < 10 ? 1 : 0)} ${a.precipitation_unit || "mm"}` : ""; }, rainy = next.some(rain);
      const hours = next.map((f) => cell(Date.parse(f.datetime) <= now ? say("now") : new Date(f.datetime).toLocaleTimeString(lang, { ...hm(this._h), hour: "numeric", minute: undefined }), wxAt(f.condition, f.datetime), f.temperature,
        rainy ? `<small>${esc(rain(f)) || "&nbsp;"}</small>` : "")).join("");
      return `<div class="${cls}" data-act="more" data-e="${esc(this._c.entity)}"><div class="bg"${bg}></div>
        <div class="now"><div><div class="muted">${name}</div>
          <div class="t disp">${deg(a.temperature)}</div>${said || `<div class="c">${cond}</div>`}
          <div class="muted small">${facts}</div></div>${icon}</div>
        ${hours ? `<div class="days hours glass">${hours}</div>` : ""}${days ? `<div class="days glass">${days}</div>` : ""}</div>`;
    }
  }
  // detail: true is the whole forecast (the weather pop-up uses it): a day opens to its sky, a tip, the hours, and
  // humidity, daylight, wind and rain tiles; the other days are rows with their range. locale sets the language of days and hours.
  WeatherCard.prototype._detail = function (w) {
    const a = w.attributes, days = this._fc || [], hourly = this._hr || [], lang = this._c.locale || this._h.locale?.language || navigator.language;
    const hr = new Date().getHours(), darkNow = partOfDay(hr) === "night";
    const isNight = (t) => partOfDay(new Date(t).getHours()) === "night";
    const dir = (b) => (b == null ? "" : say("compass").split(" ")[Math.round((((b % 360) + 360) % 360) / 45) % 8]);
    const windWord = (v) => (v < 12 ? say("wind.light") : v < 29 ? say("wind.breezy") : v < 50 ? say("wind.windy") : say("wind.strong"));
    const hm = (t) => new Date(t).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" }), hh = (t) => new Date(t).toLocaleTimeString(lang, { hour: "2-digit" });
    const sun = this._s("sun.sun")?.attributes || {}, wu = a.wind_speed_unit || "km/h", pu = a.precipitation_unit || "mm";
    const lo = Math.min(...days.map((d) => num(d.templow, num(d.temperature, 0)))), hi = Math.max(...days.map((d) => num(d.temperature, 0))), span = Math.max(1, hi - lo);
    const sel = this._wxDay ?? 0;
    const CC = { sunny: "var(--halcyon-chart-yellow, #f5d76e)", "clear-night": "#b9c4ff", partlycloudy: "#f2c76b", cloudy: "#a9b6cc", fog: "#b7c0cf", rainy: "var(--halcyon-chart-cyan, #6fb8ff)", pouring: "var(--halcyon-chart-cyan, #5a9dff)",
      lightning: "var(--halcyon-chart-purple, #c79bff)", "lightning-rainy": "var(--halcyon-chart-purple, #c79bff)", snowy: "#e3ecff", "snowy-rainy": "#cfe0ff", hail: "#cfe0ff", windy: "var(--halcyon-chart-teal, #5ec4b6)", "windy-variant": "var(--halcyon-chart-teal, #5ec4b6)", exceptional: "var(--halcyon-chart-red, #ff7a90)" };
    const cc = (st, t) => (st === "sunny" && t && isNight(t) ? CC["clear-night"] : CC[st] || "#a9b6cc");
    const F = this._unit?.() === "°F" || /F/.test(a.temperature_unit || ""), tc = (t) => { if (F) t = (t - 32) / 1.8; return t <= 0 ? "var(--halcyon-chart-cyan, #9cc2ff)" : t <= 7 ? "var(--halcyon-chart-cyan, #6fd3ff)" : t <= 14 ? "var(--halcyon-chart-green, #7ee2a8)" : t <= 21 ? "var(--halcyon-chart-yellow, #f5d76e)" : t <= 27 ? "var(--halcyon-chart-orange, #ffb36b)" : "var(--halcyon-chart-red, #ff7a90)"; };
    const ic = (st, t) => `<ha-icon icon="${wxAt(st, t)}" style="color:${cc(st, t)}"></ha-icon>`;
    const dayName = (d, i) => (i === 0 ? say("today") : i === 1 ? say("tomorrow") : new Date(d.datetime).toLocaleDateString(lang, { weekday: "short" }));
    const tile = (cls, label, value, unit, art, foot) => `<div class="wb ${cls}"><small>${esc(label)}</small><b>${value}${unit ? `<i>${esc(unit)}</i>` : ""}</b><div class="art">${art}</div><span>${foot}</span></div>`;
    const open = (d, i) => {
      const key = new Date(d.datetime).toDateString(), today = i === 0;
      const hrs = hourly.filter((x) => new Date(x.datetime).toDateString() === key && (today || new Date(x.datetime).getHours() >= 6)).slice(0, 24);
      const wet = hrs.filter((x) => num(x.precipitation, 0) >= 0.1), mm = hrs.length ? wet.reduce((t, x) => t + num(x.precipitation, 0), 0) : num(d.precipitation, 0);
      const rain = wet.length ? say("rain.from", { time: hm(wet[0].datetime), mm: `${fmt(mm, mm < 10 ? 1 : 0)} ${pu}` }) : mm >= 0.5 ? say("rain.about", { mm: `${Math.round(mm)} ${pu}` }) : today ? say("rain.none_today") : say("rain.dry_day");
      const st = today ? w.state : d.condition, wind = num(today ? a.wind_speed : d.wind_speed, NaN), uv = num(today ? a.uv_index : d.uv_index, NaN);
      const hum = num(today ? a.humidity : d.humidity, NaN), bear = today ? a.wind_bearing : d.wind_bearing, hiT = num(d.temperature, 0);
      const tip = wet.length || mm >= 0.5 ? [say("tip.umbrella"), "mdi:umbrella", "var(--halcyon-chart-cyan, #6fb8ff)"] : (F ? hiT < 37 : hiT < 3) ? [say("tip.cold"), "mdi:snowflake-thermometer", "var(--halcyon-chart-cyan, #9cc2ff)"]
        : Number.isFinite(wind) && wind >= 30 ? [say("tip.windy"), "mdi:weather-windy", "var(--halcyon-chart-teal, #5ec4b6)"] : (F ? hiT >= 50 : hiT >= 10) ? [say("tip.laundry"), "mdi:tshirt-crew-outline", "var(--halcyon-chart-green, #7ee2a8)"]
        : [say("tip.walk"), "mdi:walk", "var(--halcyon-chart-green, #7ee2a8)"];
      // the tiles: humidity ring, daylight arc, wind compass, rain by the hour
      const hv = Number.isFinite(hum) ? Math.max(0, Math.min(100, hum)) : null;
      const tiles = [tile("hum", say("humidity"), hv == null ? "–" : Math.round(hv), "%", ART.ring(hv ?? NaN), hv == null ? "" : hv < 35 ? say("air.dry") : hv <= 60 ? say("air.comfortable") : hv <= 80 ? say("air.humid") : say("air.very_humid"))];
      if (sun.next_rising && sun.next_setting) {
        const tod = (t) => { const x = new Date(t); return x.getHours() * 60 + x.getMinutes(); }, r = tod(sun.next_rising), e = tod(sun.next_setting), len = Math.max(1, e - r);
        const nowM = hr * 60 + new Date().getMinutes(), f = today ? Math.max(0, Math.min(1, (nowM - r) / len)) : null, ang = f == null ? null : Math.PI * (1 - f);
        const sx = 60 + 48 * Math.cos(ang), sy = 56 - 48 * Math.sin(ang);
        const art = `<svg viewBox="0 0 120 64" aria-hidden="true"><path d="M12 56 A48 48 0 0 1 108 56" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-dasharray="3 4"/>
          ${f != null && f > 0 ? `<path d="M12 56 A48 48 0 0 1 ${sx.toFixed(1)} ${sy.toFixed(1)}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>` : ""}<line x1="4" y1="56" x2="116" y2="56" stroke="#fff" stroke-opacity=".35"/>
          ${f != null && f > 0 && f < 1 ? `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="6" fill="#fff6c8"/><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="11" fill="#fff6c8" fill-opacity=".3"/>` : ""}</svg>`;
        tiles.push(tile("sun", `${say("weather.daylight")}${Number.isFinite(uv) ? ` · UV ${Math.round(uv)}` : ""}`, `${Math.floor(len / 60)}h ${String(len % 60).padStart(2, "0")}m`, "", art, `↑ ${hm(sun.next_rising)} &nbsp; ↓ ${hm(sun.next_setting)}`));
      }
      const to = bear == null ? null : (num(bear, 0) + 180) % 360;
      const comp = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="none" stroke="#fff" stroke-opacity=".3"/><circle cx="50" cy="50" r="26" fill="none" stroke="#fff" stroke-opacity=".18"/>
        <text x="50" y="13.5" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">N</text>
        ${to == null ? "" : `<g transform="rotate(${to.toFixed(0)} 50 50)"><path d="M50 18 L58 40 L50 35 L42 40 Z" fill="#fff"/><line x1="50" y1="35" x2="50" y2="72" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`}</svg>`;
      tiles.push(tile("wind", say("wind"), Number.isFinite(wind) ? Math.round(wind) : "–", ` ${wu}`, comp, `${Number.isFinite(wind) ? windWord(wind) : ""}${bear != null ? `, ${say("wind.from", { dir: dir(num(bear, 0)) })}` : ""}`));
      const cols = hrs.filter((_, k) => k % Math.max(1, Math.ceil(hrs.length / 12)) === 0).slice(0, 12);
      const mx = Math.max(1, ...cols.map((c) => num(c.precipitation, 0)));
      const rainArt = cols.length ? `<div class="dots" style="--n:${cols.length}">${cols.map((c) => { const pv = num(c.precipitation, 0), n = pv >= 0.1 ? Math.max(1, Math.ceil((pv / mx) * 5)) : 0;
          return `<div>${[5, 4, 3, 2, 1].map((l) => `<i class="${l <= n ? "on" : ""}"></i>`).join("")}</div>`; }).join("")}</div><div class="dots-x"><span>${hh(cols[0].datetime)}</span><span>${hh(cols[cols.length - 1].datetime)}</span></div>`
        : ART.icon(mm >= 0.5 ? "mdi:weather-pouring" : "mdi:umbrella-closed-variant");
      tiles.push(tile("rain", say("rain"), fmt(mm, mm > 0 && mm < 10 ? 1 : 0), ` ${pu}`, rainArt, mm >= 0.5 ? (mm >= 15 ? say("rain.heavy") : mm >= 4 ? say("rain.steady") : say("rain.light")) : say("rain.none")));
      const night = today && darkNow, clip = this._c.video !== false && !this._c.image ? wxClip(st, night) : "", own = this._c.videos?.[clip];
      const bg = this._c.image ? ` style="background-image:url('${cssUrl(this._c.image)}')"` : clip ? ` data-clip="${esc(own || CLIPS + "wx-" + clip + ".mp4")}"${own ? "" : ` style="background-image:url('${CLIPS}wx-${clip}.jpg')"`}` : "";
      // a reading that isn't there is left out or a dash, never NaN°: the day's low on some services, all of them while one is offline
      const range = [today && Number.isFinite(num(d.temperature)) ? `↑ ${deg(d.temperature)}` : "", Number.isFinite(num(d.templow)) ? `↓ ${deg(d.templow)}` : ""].filter(Boolean).join("  ");
      return `<div class="sw-d open"><button class="sw-ban" data-act="wxday" data-i="${i}" aria-expanded="true"><div class="bg"${bg}></div>
          <div class="sw-dt"><small>${esc(today ? say("today") : new Date(d.datetime).toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "short" }))}</small><b>${esc(today && wxOff(w) ? say("offline") : wx(st))}</b></div>
          <div class="sw-dtemp"><b>${deg(today ? a.temperature : d.temperature)}</b><span>${range}</span></div></button>
        <div class="sw-body"><div class="sw-tip" style="--c:${tip[2]}"><span><ha-icon icon="${tip[1]}"></ha-icon></span><div><b>${esc(tip[0])}</b><small>${esc(rain)}</small></div></div>
          ${hrs.length ? `<div class="sw-hours">${hrs.map((x, k) => { const t = num(x.temperature); return `<div class="${today && k === 0 ? "cur" : ""}"><span>${today && k === 0 ? say("now") : hh(x.datetime)}</span>
            ${ic(x.condition, x.datetime)}<b${Number.isFinite(t) ? ` style="color:${tc(t)}"` : ""}>${deg(t)}</b>${num(x.precipitation, 0) >= 0.1 ? `<em>${fmt(num(x.precipitation), 1)}</em>` : ""}</div>`; }).join("")}</div>` : ""}
          <div class="bento">${tiles.join("")}</div></div></div>`;
    };
    const row = (d, i) => { const l = num(d.templow, num(d.temperature)), h = num(d.temperature);
      return `<button class="sw-d" data-act="wxday" data-i="${i}" aria-expanded="false"><span>${esc(dayName(d, i))}</span>${ic(d.condition)}<em>${num(d.precipitation, 0) >= 0.5 ? `${Math.round(num(d.precipitation))} ${esc(pu)}` : ""}</em>
        <i>${deg(l)}</i><div class="rng"><b style="left:${((l - lo) / span) * 100}%;right:${100 - ((h - lo) / span) * 100}%;background:linear-gradient(90deg, ${tc(l)}, ${tc(h)})"></b></div><i${Number.isFinite(h) ? ` style="color:${tc(h)}"` : ""}>${deg(h)}</i></button>`; };
    const head = this._c.close ? `<header class="sw-head"><span class="ap" style="color:${cc(w.state, darkNow ? "2000-01-01T22:00:00" : null)}"><ha-icon icon="${wxAt(w.state, darkNow ? "2000-01-01T22:00:00" : null)}"></ha-icon></span>
        <div class="tt"><small>${esc(this._c.name || a.friendly_name || "")}</small><b>${say("weather")}</b></div><button class="x" data-act="close" aria-label="${say("close")}"><ha-icon icon="mdi:close"></ha-icon></button></header>` : "";
    return `<div class="sw">${head}<div class="sw-list">${days.map((d, i) => (i === sel ? open(d, i) : row(d, i))).join("") || `<div class="empty muted">${say("weather.waiting")}</div>`}</div>
      ${a.attribution ? `<div class="sw-attr">${esc(a.attribution)}</div>` : ""}</div>`;
  };
  WeatherCard.css = SKY + `
    .bg::before { display:none; }
    .photo .bg::after, .film .bg::after { background:linear-gradient(90deg, color-mix(in srgb, var(--halcyon-shade, rgb(13,16,22)) 78%, transparent) 0%, color-mix(in srgb, var(--halcyon-shade, rgb(13,16,22)) 35%, transparent) 60%, color-mix(in srgb, var(--halcyon-shade, rgb(13,16,22)) 15%, transparent) 100%), linear-gradient(0deg, color-mix(in srgb, var(--halcyon-shade, rgb(13,16,22)) 50%, transparent), transparent 60%); }
    .film.night .bg::after { background:linear-gradient(90deg, color-mix(in srgb, var(--halcyon-shade, rgb(8,10,16)) 70%, transparent) 0%, color-mix(in srgb, var(--halcyon-shade, rgb(8,10,16)) 25%, transparent) 70%); }
    .film .bg { background-color:#1a2130; background-size:cover; background-position:center; }
    .bg video { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; pointer-events:none; }
    .film.storm .bg::before { display:block; inset:0; width:auto; height:auto; border-radius:0; filter:none; box-shadow:none; z-index:1;
      background:radial-gradient(80% 90% at 65% 10%, rgba(215,225,255,.85), rgba(170,185,255,.2) 60%, transparent); opacity:0; animation:halcyon-bolt 9s linear infinite; }
    @keyframes halcyon-bolt { 0%, 84%, 100% { opacity:0; } 85% { opacity:.9; } 86% { opacity:.15; } 87.5% { opacity:.7; } 90% { opacity:0; } }
    @media (prefers-reduced-motion: reduce) { .bg video { display:none; } .film.storm .bg::before { animation:none; } }
    .wrap { position:relative; height:100%; min-height:140px; box-sizing:border-box; padding:calc(24px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; justify-content:space-between; gap:16px; cursor:pointer; }
    .wrap > div:not(.bg) { text-shadow:0 1px 12px rgba(0,0,0,.45); }
    .now { display:flex; justify-content:space-between; gap:12px; }
    .t { font-size:clamp(48px, 6vw, 68px); font-family:var(--halcyon-number-font, var(--halcyon-font-display, inherit)); font-weight:calc(var(--halcyon-number-weight, 600) + var(--halcyon-weight-shift, 0)); line-height:1; margin:6px 0 4px; }
    .c { font-size:18px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); margin-bottom:4px; }
    .small { font-size:13px; }
    .quip { font-size:15px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); line-height:1.3; max-width:40ch; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; } .quip b { font-weight:calc(800 + var(--halcyon-weight-shift, 0)); }
    .big { --mdc-icon-size:64px; flex:none; filter:drop-shadow(0 6px 18px rgba(0,0,0,.25)); }
    .big.sun { color:var(--halcyon-weather-sun, #ffc46b); }
    .compact { flex-direction:row; align-items:center; min-height:150px; }
    .compact .t { font-size:44px; font-family:var(--halcyon-number-font, var(--halcyon-font-display, inherit)); font-weight:calc(var(--halcyon-number-weight, 650) + var(--halcyon-weight-shift, 0)); letter-spacing:-.02em; margin:4px 0; }
    .compact .big { width:76px; text-align:center; color:#e9edf5; } .compact .big.sun { color:var(--halcyon-weather-sun, #ffc46b); }
    .days { display:grid; grid-template-columns:repeat(5, 1fr); gap:4px; padding:10px 6px; border-radius:calc(18px * var(--halcyon-round, 1)); }
    .d { display:flex; flex-direction:column; align-items:center; gap:4px; --mdc-icon-size:24px; }
    .d small { font-size:12px; color:rgba(255,255,255,.78); } .d b { font-size:15px; }
    /* one line of hours: the ones that don't fit go to a second line, which has no height */
    .hours { grid-template-columns:repeat(auto-fit, minmax(50px, 1fr)); grid-template-rows:auto; grid-auto-rows:0; row-gap:0; } .hours .d { overflow:hidden; } .hours small { white-space:nowrap; }
    /* a quip takes two lines: with the next five days it still fits four rows on a phone. So do the hours, and both fit six */
    .wrap:has(.quip):has(.days), .wrap:has(.hours) { padding-block:14px; gap:8px; } .wrap:has(.quip, .hours) .days { padding-block:5px; } .wrap:has(.quip, .hours) .d { gap:2px; }
    .wrap:has(.days) .quip ~ .small, .wrap:has(.hours) .now .small { line-height:1.2; } .wrap:has(.quip, .hours):has(.days) .t { font-size:44px; margin:2px 0; } .wrap:has(.quip, .hours):has(.days) .big { --mdc-icon-size:52px; }
  `;

  // ---------- Room: temperature and humidity, and a toggle for each device
  // On: the whole tile takes the theme's highlight; running devices get their own colour (Room and Devices cards;
  // colors: false keeps the highlight for every kind)
  const TILE_ON = /* css */ `
    .tog { transition:background .25s, color .25s; }
    .tog.on { background:var(--hx-g, none), var(--halcyon-on, var(--state-active-color, var(--primary-color))); color:var(--halcyon-on-ink, var(--halcyon-ink, #111)); box-shadow:var(--halcyon-on-shadow, none); }
    .tog.on .bubble { background:color-mix(in srgb, currentColor 12%, transparent); color:inherit; }
    .tog.on ha-state-icon { color:inherit; }
    .tog.on .muted { color:inherit; }
    :host(:not([one-color])) .tog.on.k-climate { background:var(--hx-g, none), var(--hx-kind_climate, var(--halcyon-kind-climate, #1d727a)); color:var(--hx-kind_climate-ink, var(--halcyon-kind-ink, #fff)); }
    :host(:not([one-color])) .tog.on.k-fan, :host(:not([one-color])) .tog.on.k-humidifier { background:var(--hx-g, none), var(--hx-kind_fan, var(--halcyon-kind-fan, #257450)); color:var(--hx-kind_fan-ink, var(--halcyon-kind-ink, #fff)); }
    :host(:not([one-color])) .tog.on.k-vacuum, :host(:not([one-color])) .tog.on.k-lawn_mower, :host(:not([one-color])) .tog.on.k-valve { background:var(--hx-g, none), var(--hx-kind_vacuum, var(--halcyon-kind-vacuum, #3a6aa6)); color:var(--hx-kind_vacuum-ink, var(--halcyon-kind-ink, #fff)); }
    :host(:not([one-color])) .tog.on.k-media_player { background:var(--hx-g, none), var(--hx-kind_media, var(--halcyon-kind-media, #a84a63)); color:var(--hx-kind_media-ink, var(--halcyon-kind-ink, #fff)); }
    :host(:not([one-color])) .tog.on.k-lock, :host(:not([one-color])) .tog.on.k-binary_sensor { background:var(--hx-g, none), var(--hx-kind_lock, var(--halcyon-kind-lock, #a5512f)); color:var(--hx-kind_lock-ink, var(--halcyon-kind-ink, #fff)); }
    :host(:not([one-color])) .tog.on.k-cover { background:color-mix(in srgb, var(--halcyon-on, var(--primary-color)) 26%, var(--halcyon-surface-2, rgba(127,127,127,.12))); color:inherit; }
  `;

  // lamp_colors: a light that is on takes the lamp's own colour (see lampVars), softer over the page's colour the dimmer it is.
  // The text is black or white by the luminance of that mix, so it reads at 4.5:1 or more on any lamp, in any theme; a browser
  // that can't work that out gets the full colour and the text picked for it. No shine on it, which would change the contrast.
  // Monochrome has no colours, so there a light keeps the theme's highlight
  const LAMP_INK = (c) => `color(from ${c} xyz-d65 calc(.9505 * clamp(0, (.179 - y) * 99999, 1)) clamp(0, (.179 - y) * 99999, 1) calc(1.089 * clamp(0, (.179 - y) * 99999, 1)))`;
  const LAMP_ON = /* css */ `
    @container style(--halcyon-lamp-colors: on) and (not style(--halcyon-style: monochrome)) {
      [style^="--lamp:"] { --lc:var(--lamp); --li:var(--lamp-ink); }
      @supports (color: ${LAMP_INK("color-mix(in srgb, red 50%, blue)")}) {
        [style^="--lamp:"] { --lc:color-mix(in srgb, var(--lamp) var(--lamp-p), var(--halcyon-bg, var(--primary-background-color, #fff))); --li:${LAMP_INK("var(--lc)")}; }
      }
      .tog.on[style^="--lamp:"] { background:var(--lc); color:var(--li); box-shadow:inset 0 0 0 1px color-mix(in srgb, currentColor 16%, transparent); }
      .tog.on[style^="--lamp:"] button:focus-visible { outline-color:currentColor; }
      .tog.on[style^="--lamp:"] .sw.on { background:currentColor; box-shadow:none; } .tog.on[style^="--lamp:"] .sw.on i { background:var(--lc); box-shadow:none; }
      .tog.on[style^="--lamp:"] .dd .warn b { color:inherit; text-decoration:underline; }
    }
  `;

  // ---------- A cover or valve as a row: its icon, name and "Open · 70%" on the left, up, stop and down on the right.
  // controls: true on a device of the Room or Devices card. Only the buttons it can do (open 1, close 2, stop 8 in its
  // supported features); up greys out once it is fully open or while it opens, down once it is closed or while it closes.
  const MOVES = ["cover", "valve"];
  const moveText = (card, s) => { const p = s?.attributes?.current_position;
    return p == null || ["unavailable", "unknown"].includes(s.state) ? card._state(s) : `${card._state(s)} · ${fmt(num(p), 0)}%`; };
  // lock: the name of an open door or window linked to this cover: down waits until it is closed
  const moveButtons = (card, id, lock = "") => {
    const s = card._s(id); if (!s) return "";
    const d = id.split(".")[0], v = d === "valve" ? "valve" : "cover", a = s.attributes, f = num(a.supported_features, 0), p = a.current_position == null ? null : num(a.current_position);
    const gone = ["unavailable", "unknown"].includes(s.state);
    const top = s.state === "opening" || (p != null ? p >= 100 : s.state === "open"), bottom = s.state === "closing" || (p != null ? p <= 0 : s.state === "closed");
    return [["open", "mdi:arrow-up", 1, top], ["stop", "mdi:stop", 8, false], ["close", "mdi:arrow-down", 2, bottom]]
      .filter(([, , bit]) => (f ? f & bit : bit !== 8))
      .map(([k, icon, , end]) => { const wait = k === "close" && lock ? say("door.waits", { name: lock }) : "";
        return `<button class="mvb" data-act="call" data-svc="${d}.${k}_${v}" data-e="${esc(id)}" aria-label="${esc(wait || say(k))}" title="${esc(wait || say(k))}"${end || gone || wait ? " disabled" : ""}><ha-icon icon="${icon}"></ha-icon></button>`; }).join("");
  };
  // power: a device's power sensor on the Room card, as " · 45 W" after its state. One that is off says it only while it still draws something
  const usesText = (card, x, on) => { const w = x.power ? wattsOf(card._s(x.power)) : null; return w == null || (!on && Math.abs(w) < 0.5) ? "" : ` · ${wattText(w)}`; };
  const moveRow = (card, x, room, lock = "") => { const s = card._s(x.entity), nm = card._name(x.entity, x.name), on = card._isOn(s);
    return `<div class="crow k-${esc(x.entity.split(".")[0])}${on ? " on" : ""}" role="group" aria-label="${esc(nm)}">
      <button class="bubble" data-act="more" data-e="${esc(x.entity)}" aria-label="${esc(nm)}">${x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : card._icon(x.entity)}</button>
      <button class="tx" data-act="more" data-e="${esc(x.entity)}"><b>${esc(card._short(x.entity, x.name, room))}</b><small class="${lock ? "warn" : "muted"}">${esc(lock ? say("window.stays", { name: lock }) : moveText(card, s) + usesText(card, x, on))}</small></button>
      <div class="cbs">${moveButtons(card, x.entity, lock)}</div></div>`; };
  // the editor's "Lights in their own colour" field
  const LAMP_FIELD = { name: "lamp_colors", selector: { select: { mode: "dropdown", options: [{ value: "theme", label: "As the theme says" }, { value: "on", label: "On" }, { value: "off", label: "Off" }] } }, values: { theme: undefined, on: true, off: false } };
  const LAMP_HELP = "A light that is on takes the lamp's colour, softer when it is dimmed. A colour you picked for the card or the tile goes first.";
  // the editor's "Up, stop and down" field: the covers and valves of entities that have controls: true
  const MOVE_HELP = "Covers and valves shown as a row with up, stop and down on the right, instead of a switch.";
  const MOVE_FIELD = { name: "ed_move_rows", selector: { entity: { multiple: true, domain: MOVES } } };
  const moveData = (c) => ({ ed_move_rows: (Array.isArray(c.entities) ? c.entities : []).map(item).filter((x) => x.entity && x.controls === true).map((x) => x.entity) });
  const moveSave = (config, old) => {
    if (!("ed_move_rows" in config)) return;
    const want = new Set(ids(config.ed_move_rows)), was = (Array.isArray(old?.entities) ? old.entities : []).map(item); delete config.ed_move_rows;
    if (!Array.isArray(config.entities)) return;
    config.entities = config.entities.map((x) => { const id = typeof x === "string" ? x : x?.entity; if (!id) return x;
      const o = { ...(typeof x === "object" ? x : was.find((w) => w.entity === id) || { entity: id }) }, on = want.has(id) && MOVES.includes(id.split(".")[0]);
      if (on === (o.controls === true)) return x; // unchanged: the editor puts back what it had
      if (on) o.controls = true; else delete o.controls;
      return o; });
  };
  const isRow = (x) => x.controls === true && MOVES.includes(x.entity.split(".")[0]);
  // the up, stop and down buttons, also in the Adaptive card's head (actions_inline)
  const MOVE_BTN_CSS = `
    .cbs { display:flex; gap:4px; flex:none; }
    .mvb { width:44px; height:44px; display:grid; place-items:center; --mdc-icon-size:24px; border-radius:var(--halcyon-circle, 50%); color:var(--halcyon-text, var(--primary-text-color)); transition:background .2s; }
    .mvb:hover:not(:disabled) { background:color-mix(in srgb, currentColor 10%, transparent); }
    .mvb:active:not(:disabled) { background:color-mix(in srgb, currentColor 16%, transparent); }
    .mvb:disabled { opacity:.35; cursor:default; }
  `;
  const MOVE_CSS = `
    .crow .tx small.warn { white-space:normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; line-height:1.3; color:color-mix(in srgb, #ff8a3d 62%, var(--halcyon-text, var(--primary-text-color))); }
    .crow .tx small.warn::before { content:""; display:inline-block; width:7px; height:7px; margin-right:6px; border-radius:50%; background:var(--halcyon-chart-orange, #ff8a3d); vertical-align:1px; }
    @container style(--halcyon-style: tactile) { .crow { box-shadow:var(--halcyon-well-shadow, none); } }
    .crows { display:flex; flex-direction:column; gap:8px; }
    .crow { display:flex; align-items:center; gap:12px; min-height:56px; padding:8px 8px 8px 10px; box-sizing:border-box; min-width:0;
      border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); box-shadow:var(--halcyon-tile-shadow, none); }
    .crow .bubble { width:44px; height:44px; --mdc-icon-size:22px; background:var(--halcyon-surface, rgba(127,127,127,.14)); }
    .crow.on .bubble { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 16%, transparent); color:var(--halcyon-accent, var(--primary-color)); }
    .crow { container:crow / inline-size; } .crow > * { flex-shrink:0; } .crow > .tx { flex-shrink:1; }
    /* a narrow card: smaller buttons, then no icon, so up, stop and down always fit */
    @container crow (max-width:300px) { .crow .mvb { width:36px; height:36px; --mdc-icon-size:22px; } .crow .cbs { gap:0; } }
    @container crow (max-width:230px) { .crow > .bubble { display:none; } }
    .crow .tx { flex:1; min-width:0; text-align:left; display:flex; flex-direction:column; }
    .crow .tx b { font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .crow .tx small { font-size:13px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-variant-numeric:tabular-nums; }
  ` + MOVE_BTN_CSS;

  class RoomCard extends HalcyonCard {
    static getStubConfig(hass) {
      return { type: "custom:halcyon-room-card", name: "Living room", icon: "mdi:sofa-outline", temperature: stub(hass, ["sensor"], isTemp)[0],
        entities: stub(hass, ["light", "switch", "fan"]).slice(0, 4) };
    }
    // the editor's power sensor for each device, saved as that device's own power
    static editorData(c) { return { ...moveData(c), ...Object.fromEntries(this._devs(c).map((x, i) => [`ed_power_${i}`, x.power])) }; }
    static editorSave(config, old) {
      moveSave(config, old);
      this._devs(old).forEach((x, i) => {
        const k = `ed_power_${i}`, has = k in config, v = config[k] || undefined; delete config[k];
        if (!has || v === x.power || !Array.isArray(config.entities)) return;
        config.entities = config.entities.map((e) => { if (item(e).entity !== x.entity) return e;
          const o = { ...x, ...item(e), power: v }; if (!v) delete o.power; return o; });
      });
    }
    static _devs(c) { return (Array.isArray(c?.entities) ? c.entities : []).map(item).filter((x) => x.entity); }
    static getConfigForm(c, h) {
      const watt = { entity: { domain: "sensor", device_class: "power" } }, devs = this._devs(c);
      return { schema: [
        { type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] },
        { type: "grid", name: "", schema: [{ name: "temperature", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
          { name: "humidity", selector: { entity: { domain: "sensor", device_class: "humidity" } } }] },
        { name: "entities", selector: { entity: { multiple: true } } },
        LAMP_FIELD,
        MOVE_FIELD,
        { type: "expandable", name: "", title: "Climate and shade", icon: "mdi:window-shutter-cog", schema: [
          { type: "grid", name: "", schema: [{ name: "climate", selector: { entity: { domain: "climate" } } }, { name: "climate_name", selector: { text: {} } }] },
          { name: "shutters", selector: { entity: { multiple: true, domain: "cover" } } },
          { name: "windows", selector: { entity: { multiple: true, domain: ["binary_sensor", "input_boolean"] } } },
          { name: "shade_position", selector: { number: { min: 0, max: 100, step: 5, mode: "slider", unit_of_measurement: "%" } } },
          { name: "shutter_presets", selector: { object: {} } },
        ] },
        { type: "expandable", name: "", title: "Power use", icon: "mdi:flash-outline", count: devs.filter((x) => x.power).length + (c?.power ? 1 : 0), schema: [
          ...devs.map((x, i) => ({ name: `ed_power_${i}`, label: x.name || h?.states[x.entity]?.attributes.friendly_name || x.entity, selector: watt })),
          { name: "power", selector: watt },
        ] },
        { name: "navigation_path", selector: { text: {} } },
      ], computeLabel: (s) => ({ name: "Name", icon: "Icon", temperature: "Temperature", humidity: "Humidity", entities: "Devices",
        lamp_colors: "Lights in their own colour", ed_move_rows: "Up, stop and down", climate: "Thermostat", climate_name: "Its name on the card", shutters: "Shutters, moved together", windows: "Windows and doors", shade_position: "Shade",
        shutter_presets: "Presets", power: "The whole room", navigation_path: "Page to open" })[s.name],
      computeHelper: (s) => ({ entities: "Each gets an on and off switch.", lamp_colors: LAMP_HELP + " The room glows softly in the same colours.", ed_move_rows: MOVE_HELP, navigation_path: "Opens when the name is tapped, such as /dashboard-home/kitchen.",
        climate: "A line with the room and target temperature, and − and +. Tap it for the thermostat.",
        shutters: "One line with up, stop and down for all of them. Tap its name to see each one.",
        windows: "Contacts. An open one shows on the lines, and warns while it heats or cools. In YAML, cover: links a door to a shutter, whose down then waits until it is closed.",
        shade_position: "Where the Shade button moves the shutters. Empty: 30%.",
        shutter_presets: "Your own buttons in place of Open, Shade and Closed: a list of { name, position, icon }. [] for none. In YAML.",
        power: "A power sensor for the room. Empty: the devices above, added up." })[s.name] };
    }
    getGridOptions() { return { columns: 6, rows: "auto", min_columns: 6 }; }
    _deps() { return [this._c.temperature, this._c.humidity, ...ids(this._c.entities), this._c.climate, ...ids(this._c.shutters), ...ids(this._c.windows), this._c.power, ...(this._c.entities || []).map((x) => x?.power)]; }
    _extra() { return this._shadeOpen ? "1" : ""; }
    // ---- climate and shade: the windows and doors that are open, and the shutters each of them holds up
    _wins() { return (Array.isArray(this._c.windows) ? this._c.windows : []).map(item).filter((x) => x.entity && ["on", "open"].includes(this._s(x.entity)?.state)); }
    _locks() { const m = new Map(); for (const w of this._wins()) for (const c of [].concat(w.cover || [])) if (!m.has(c)) m.set(c, this._name(w.entity, w.name)); return m; }
    _shutters() { return (Array.isArray(this._c.shutters) ? this._c.shutters : []).map(item).filter((x) => x.entity && this._s(x.entity)); }
    _presets() {
      if (Array.isArray(this._c.shutter_presets)) return this._c.shutter_presets.filter(plain).map((x) => ({ name: x.name ?? `${x.position}%`, icon: x.icon, p: num(x.position) })).filter((x) => Number.isFinite(x.p));
      if (!this._shutters().some((x) => num(this._s(x.entity).attributes.supported_features, 0) & 4)) return [];
      return [{ name: say("open"), icon: "mdi:arrow-collapse-up", p: 100 }, { name: say("shade"), icon: "mdi:weather-sunny-off", p: Math.min(100, Math.max(0, num(this._c.shade_position, 30))) }, { name: say("close"), icon: "mdi:arrow-collapse-down", p: 0 }];
    }
    _act(act, el) {
      if (act === "shade-list") { this._shadeOpen = !this._shadeOpen; return this._redraw(); }
      if (act === "temp") {
        const id = this._c.climate, s = this._s(id); if (!s) return;
        const a = s.attributes, step = num(a.target_temp_step, this._h.config.unit_system.temperature === "°F" ? 1 : 0.5), d = num(el.dataset.d) * step;
        const lim = (v) => Math.min(num(a.max_temp, 99), Math.max(num(a.min_temp, -99), v));
        if (a.temperature != null) return this._call("climate.set_temperature", { entity_id: id, temperature: lim(num(a.temperature) + d) });
        if (a.target_temp_low != null) return this._call("climate.set_temperature", { entity_id: id, target_temp_low: lim(num(a.target_temp_low) + d), target_temp_high: lim(num(a.target_temp_high) + d) });
        return;
      }
      if (act !== "shade") return;
      // all the shutters at once; one held up by an open door stays where it is on the way down
      const op = el.dataset.op, lock = this._locks(), all = this._shutters().map((x) => x.entity), pos = (id) => num(this._s(id).attributes.current_position, NaN);
      if (op === "open" || op === "stop") return this._call(`cover.${op}_cover`, { entity_id: all });
      if (op === "close") { const l = all.filter((id) => !lock.has(id)); return l.length && this._call("cover.close_cover", { entity_id: l }); }
      const p = num(el.dataset.p), ok = all.filter((id) => !(lock.has(id) && !(pos(id) <= p))).filter((id) => num(this._s(id).attributes.supported_features, 0) & 4 || p >= 100 || p <= 0);
      if (!ok.length) return;
      if (p >= 100 && !ok.some((id) => num(this._s(id).attributes.supported_features, 0) & 4)) return this._call("cover.open_cover", { entity_id: ok });
      if (p <= 0 && !ok.some((id) => num(this._s(id).attributes.supported_features, 0) & 4)) return this._call("cover.close_cover", { entity_id: ok });
      return this._call("cover.set_cover_position", { entity_id: ok, position: p });
    }
    _climateLine(wins) {
      const id = this._c.climate, s = this._s(id); if (!s) return "";
      const a = s.attributes, off = ["off", "unavailable", "unknown"].includes(s.state), t = (v) => `${fmt(num(v), Number.isInteger(num(v)) ? 0 : 1)}°`;
      const act = a.hvac_action, heat = act ? act === "heating" : ["heat", "heat_cool", "auto"].includes(s.state), cool = act ? act === "cooling" : s.state === "cool";
      let how = this._state(s); if (act && !off) try { how = this._h.formatEntityAttributeValue(s, "hvac_action") || how; } catch { how = act; }
      const target = a.temperature != null ? t(a.temperature) : a.target_temp_low != null ? `${t(a.target_temp_low)}–${t(a.target_temp_high)}` : "";
      const now = a.current_temperature != null ? t(a.current_temperature) : "";
      const waste = wins.length && !off && (heat || cool) ? say(heat ? "window.heating" : "window.cooling") : "";
      const line = waste || [now && target && !off ? `${now} → ${target}` : now || target, how].filter(Boolean).join(" · ");
      const can = !off && target;
      return `<div class="crow in${!off ? " on" : ""}" role="group" aria-label="${esc(this._name(id))}">
        <button class="bubble" data-act="more" data-e="${esc(id)}" aria-label="${esc(this._name(id))}">${this._icon(id)}</button>
        <button class="tx" data-act="more" data-e="${esc(id)}"><b>${esc(this._c.climate_name || say("climate.line"))}</b><small class="${waste ? "warn" : "muted"}">${esc(line)}</small></button>
        <div class="cbs"><button class="mvb" data-act="temp" data-d="-1" aria-label="${say("lower")}" title="${say("lower")}"${can ? "" : " disabled"}><ha-icon icon="mdi:minus"></ha-icon></button>
          <button class="mvb" data-act="temp" data-d="1" aria-label="${say("raise")}" title="${say("raise")}"${can ? "" : " disabled"}><ha-icon icon="mdi:plus"></ha-icon></button></div></div>`;
    }
    // where a list of shutters stands together, and its up, stop and down buttons (the Shutters card draws them too)
    _shade(list, wins) {
      const lock = this._locks(), all = list.map((x) => this._s(x.entity)), live = all.filter((x) => !["unavailable", "unknown"].includes(x.state)), st = live.length ? live : all;
      const at = (x) => (x.attributes.current_position == null ? null : num(x.attributes.current_position)), ps = st.some((x) => at(x) != null) ? st.map((x) => at(x) ?? (x.state === "closed" ? 0 : 100)) : []; // one without a position is all the way up or down
      const f = st.reduce((m, x) => m | (num(x.attributes.supported_features, 0) || 11), 0), open = st.filter((x) => x.state !== "closed").length;
      const top = st.every((x) => x.state === "opening" || (at(x) != null ? at(x) >= 100 : x.state === "open"));
      const down = st.filter((x) => !lock.has(x.entity_id)), bottom = !down.length || down.every((x) => x.state === "closing" || (at(x) != null ? at(x) <= 0 : x.state === "closed"));
      const winNote = wins.length ? (wins.length === 1 ? say("window.open", { name: this._name(wins[0].entity, wins[0].name) }) : say("windows.open", { n: wins.length })) : "";
      const held = [...lock.keys()].find((c) => list.some((x) => x.entity === c)), note = held ? say("window.stays", { name: lock.get(held) }) : winNote;
      const b = (op, icon, word, off, why) => `<button class="mvb" data-act="shade" data-op="${op}" aria-label="${esc(why || word)}" title="${esc(why || word)}"${off || !live.length ? " disabled" : ""}><ha-icon icon="${icon}"></ha-icon></button>`;
      const cur = (p) => st.every((x) => at(x) === p);
      return { live, open, note, avg: ps.length ? Math.round(ps.reduce((a, c) => a + c, 0) / ps.length) : null,
        buttons: `${b("open", "mdi:arrow-up", say("open"), top)}${f & 8 ? b("stop", "mdi:stop", say("stop")) : ""}${b("close", "mdi:arrow-down", say("close"), bottom, held && bottom && down.length < st.length ? say("door.waits", { name: lock.get(held) }) : "")}`,
        presets: this._presets().map((x) => `<button class="${cur(x.p) ? "cur" : ""}" data-act="shade" data-op="pos" data-p="${x.p}">${x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : ""}${esc(x.name)}</button>`),
        each: () => `<div class="crows each">${list.map((x) => moveRow(this, x, this._c.name, lock.get(x.entity) || "")).join("")}</div>` };
    }
    _shadeLines(wins) {
      const list = this._shutters();
      if (!list.length) { const note = wins.length ? (wins.length === 1 ? say("window.open", { name: this._name(wins[0].entity, wins[0].name) }) : say("windows.open", { n: wins.length })) : "";
        return (this._c.windows || []).length && !this._c.climate ? `<div class="crow in" role="group" aria-label="${say("windows")}"><span class="bubble"><ha-icon icon="mdi:window-closed-variant"></ha-icon></span>
        <span class="tx"><b>${say("windows")}</b><small class="${note ? "warn" : "muted"}">${esc(note || say("windows.closed"))}</small></span></div>` : ""; }
      const S = this._shade(list, wins), { note, open } = S;
      const sub = S.avg != null ? say("shutters.pos", { n: list.length, pos: fmt(S.avg, 0) }) : say("shutters.open", { n: open, all: list.length });
      return `<div class="crow in${open ? " on" : ""}" role="group" aria-label="${say("shutters")}">
        <button class="bubble" data-act="shade-list" aria-expanded="${!!this._shadeOpen}" aria-label="${say("shutters")}"><ha-icon icon="mdi:window-shutter${open ? "-open" : ""}"></ha-icon></button>
        <button class="tx" data-act="shade-list" aria-expanded="${!!this._shadeOpen}"><b>${say("shutters")}<ha-icon class="chev${this._shadeOpen ? " up" : ""}" icon="mdi:chevron-down"></ha-icon></b>
          <small class="${note ? "warn" : "muted"}">${esc(note ? `${sub} · ${note}` : sub)}</small></button>
        <div class="cbs">${S.buttons}</div></div>
        ${S.presets.length ? `<div class="pre">${S.presets.join("")}</div>` : ""}
        ${this._shadeOpen ? S.each() : ""}`;
    }
    // the light in the room: the brightest lamp for the icon, and up to three different colours for the glow
    _glow(list) {
      const lit = list.map((x) => lampTile(this, x)).filter(Boolean); if (!lit.length) return "";
      const cols = [...new Map(lit.map((l) => [l.col, l])).values()].slice(0, 3);
      return lampVars(lit.reduce((a, b) => (b.pct > a.pct ? b : a)), cols.map((l, i) => `;--g${i + 1}:${l.col.replace(")", `,${(0.1 + l.pct * 0.001).toFixed(3)})`)}`).join(""));
    }
    // what the room uses now: its own sensor, or the devices' sensors added up, each once. power: false leaves it out
    _uses(list) {
      const own = this._c.power; if (own === false) return "";
      const w = (own ? [own] : [...new Set(list.map((x) => x.power).filter(Boolean))]).map((id) => wattsOf(this._s(id))).filter((x) => x != null);
      return w.length ? wattText(w.reduce((a, b) => a + b, 0)) : "";
    }
    _html() {
      const list = (this._c.entities || []).map(item).filter((x) => x.entity);
      const on = list.filter((x) => this._isOn(this._s(x.entity))).length;
      const uses = this._uses(list), t = this._s(this._c.temperature), hu = this._s(this._c.humidity);
      const sub = [t ? `${fmt(num(t.state), 1)}°` : "", hu ? `${fmt(num(hu.state), 0)}%` : ""].filter(Boolean).join(" · ");
      const head = this._c.navigation_path ? `data-act="nav" data-path="${esc(this._c.navigation_path)}"` : this._c.temperature ? `data-act="more" data-e="${esc(this._c.temperature)}"` : "";
      const lock = this._locks(), wins = this._wins(), rows = list.filter(isRow).map((x) => moveRow(this, x, this._c.name, lock.get(x.entity) || "")).join("");
      const cl = this._climateLine(wins), sh = this._shadeLines(wins);
      const block = cl || sh ? `<div class="shade">${cl}${cl && sh ? '<hr>' : ""}${sh}</div>` : "";
      const tiles = list.filter((x) => !isRow(x)).map((x) => { const s = this._s(x.entity); return `
        <div class="tog k-${esc(x.entity.split(".")[0])} ${this._isOn(s) ? "on" : ""}" title="${esc(this._name(x.entity, x.name))}"${tilePaint(this, x, this._isOn(s))}>
          <button class="bubble" data-act="toggle" data-e="${esc(x.entity)}" aria-label="${esc(this._turn(this._name(x.entity, x.name), this._isOn(s)))}">${this._icon(x.entity)}</button>
          <button class="tx" data-act="more" data-e="${esc(x.entity)}"><b>${esc(this._short(x.entity, x.name, this._c.name))}</b><small class="muted">${esc(this._state(s) + usesText(this, x, this._isOn(s)))}</small></button></div>`; }).join("");
      return `<div class="wrap ${on ? "lit" : ""}"${this._glow(list)}>
        <button class="head" ${head}><span class="bubble ${on ? "on" : ""}"><ha-icon icon="${esc(this._c.icon || "mdi:sofa-outline")}"></ha-icon></span>
          <span class="tx"><b class="disp">${esc(this._c.name || say("room"))}</b><small class="muted">${sub || "&nbsp;"}</small></span>
          <span class="count muted">${list.length ? (on ? say("count_on", { n: on }) : say("all_off")) : ""}${uses ? `<b><ha-icon icon="mdi:flash"></ha-icon>${esc(uses)}</b>` : ""}</span></button>
        ${tiles ? `<div class="grid">${tiles}</div>` : ""}${rows ? `<div class="crows">${rows}</div>` : ""}${block}</div>`;
    }
  }
  RoomCard.css = `${MOVE_CSS}
    ha-card { container:card / inline-size; }
    /* climate and shade: a thermostat line and a shutters line in one panel */
    .shade { display:flex; flex-direction:column; padding:4px; border-radius:calc(26px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); box-shadow:var(--halcyon-tile-shadow, none); }
    .shade .crow.in { background:none; box-shadow:none; }
    .shade hr { border:0; height:var(--halcyon-line-width, 1px); margin:0 14px; background:var(--halcyon-line, rgba(127,127,127,.2)); }
    .shade .tx b { display:flex; align-items:center; gap:2px; } .chev { --mdc-icon-size:18px; opacity:.6; transition:transform .2s; } .chev.up { transform:rotate(180deg); }
    .pre { display:flex; flex-wrap:wrap; gap:6px; padding:0 10px 10px 66px; }
    .pre button { display:flex; align-items:center; gap:6px; min-height:36px; padding:0 14px; font-size:13.5px; --mdc-icon-size:16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1));
      background:var(--halcyon-surface, rgba(127,127,127,.14)); color:var(--halcyon-text-2, var(--primary-text-color)); }
    .pre button.cur { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .crows.each { padding:0 6px 6px; }
    @container card (max-width:380px) { .pre { padding-left:10px; } }
    @media (prefers-reduced-motion: reduce) { .chev { transition:none; } }
    .wrap { height:100%; box-sizing:border-box; padding:calc(16px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; }
    .wrap.lit { background:radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--halcyon-on, var(--state-active-color, #ffc107)) 16%, transparent), transparent 60%); }
    .head { display:flex; align-items:center; gap:12px; width:100%; }
    .head .bubble { width:44px; height:44px; --mdc-icon-size:22px; }
    .tx { display:flex; flex-direction:column; min-width:0; flex:1; }
    .tx b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .tx small { font-size:13px; }
    .count { font-size:13px; flex:none; display:flex; flex-direction:column; align-items:flex-end; gap:2px; font-variant-numeric:tabular-nums; }
    .count b { display:flex; align-items:center; gap:2px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-text, var(--primary-text-color)); --mdc-icon-size:14px; }
    .grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(130px, 1fr)); gap:8px; }
    .tog { display:flex; align-items:center; gap:10px; padding:8px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); min-width:0; }
    .tog .bubble { width:40px; height:40px; --mdc-icon-size:18px; background:var(--halcyon-surface, rgba(127,127,127,.14)); } ${OWN_OFF}
    .tog .tx b { font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .tog .tx small { font-size:12px; }
    ${TILE_ON}
    .tog:active { transform:scale(.98); }
    .tog .tx { text-align:left; }
    ${LAMP_ON}
    /* the room glows in the colours of its lamps, a little more the brighter they are. It stands still */
    @container style(--halcyon-lamp-colors: on) and (not style(--halcyon-style: monochrome)) {
      .wrap.lit[style^="--lamp:"] { background:radial-gradient(120% 90% at 0% 0%, var(--g1), transparent 65%), radial-gradient(90% 80% at 100% 0%, var(--g2, transparent), transparent 65%), radial-gradient(100% 70% at 60% 100%, var(--g3, transparent), transparent 65%); }
      .wrap.lit[style^="--lamp:"] > .head .bubble.on { background:var(--lc); color:var(--li); }
      .wrap.lit[style^="--lamp:"] > .head .muted { color:var(--halcyon-text-2, var(--primary-text-color)); }
    }
  `;

  // The two dials of the Climate and Shutters cards, 270° from the bottom left (0) to the bottom right (1), lit from one point to
  // another: an arc with knobs, or a ring of ticks with a dot
  const dialArc = (from, to, knobs, off) => {
    const R = 80, arc = 2 * Math.PI * R * 0.75, xy = (t) => { const g = (135 + 270 * t) * Math.PI / 180; return [100 + R * Math.cos(g), 100 + R * Math.sin(g)]; };
    const at = (t) => xy(t).map((v) => v.toFixed(2)).join(" "), seg = (t0, t1) => `M ${at(t0)} A ${R} ${R} 0 ${(t1 - t0) * 270 > 180 ? 1 : 0} 1 ${at(t1)}`;
    return `<svg viewBox="0 0 200 200" aria-hidden="true" style="--g:${(arc / 30).toFixed(3)};--o:${((from * arc) % (arc / 30)).toFixed(3)}"><path class="track" d="${seg(0, 1)}"/>${off ? "" : `${to > from ? `<path class="val" d="${seg(from, to)}"/>` : ""}${knobs.filter(Number.isFinite).map((t) => { const [x, y] = xy(t); return `<circle class="knob" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9"/>`; }).join("")}`}</svg>`;
  };
  const dialTicks = (from, to, dot, off) => {
    const N = 54, at = (t, r) => { const g = (135 + 270 * t) * Math.PI / 180; return [120 + r * Math.cos(g), 120 + r * Math.sin(g)].map((v) => v.toFixed(1)); };
    const ticks = Array.from({ length: N }, (_, i) => { const t = i / (N - 1), [x1, y1] = at(t, 98), [x2, y2] = at(t, 112);
      return `<line class="${!off && t >= from - 1e-6 && t <= to + 1e-6 ? "lit" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }).join("");
    const [cx, cy] = Number.isFinite(dot) ? at(dot, 105) : [];
    return `<svg viewBox="0 0 240 240" aria-hidden="true"><circle class="face" cx="120" cy="120" r="86"/>${ticks}${cx ? `<circle class="cur" cx="${cx}" cy="${cy}" r="6"/>` : ""}</svg>`;
  };

  // ---------- Climate: a dial with the target, the room temperature, +/- and the modes (an arc, or a ring of ticks)
  let dial = null, dialL = null; // halcyon-dial.js: what dial: ring looks like and how it is set
  class ClimateCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-climate-card", entity: stub(hass, ["climate"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "climate" } } }, { name: "name", selector: { text: {} } },
        { name: "dial", selector: { select: { mode: "dropdown", options: [{ value: "arc", label: "Arc with a knob" }, { value: "ticks", label: "Ring of ticks, room temperature in the middle" }, { value: "ring", label: "Ring of ticks with a handle to drag" }, { value: "ring-arc", label: "Arc with a handle to drag" }] } } }],
        computeLabel: (s) => ({ entity: "Thermostat or air conditioner", name: "Name", dial: "Dial" })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a climate entity"); }
    getGridOptions() { return { columns: 6, rows: 5, min_columns: 6, min_rows: 4 }; }
    getCardSize() { return 6; }
    _deps() { return [this._c.entity, this._c.humidity].filter(Boolean); }
    _hand() { return this._c?.dial === "ring" || this._c?.dial === "ring-arc"; }
    _art() {
      if (!this._hand() || dial) return this._hand() && dial.css || "";
      dialL ||= import(besideThis("halcyon-dial.js")).then((m) => { dial = m; }, () => { dial = {}; }); dialL.then(() => this._redraw()); return "";
    }
    _paint() { if (this._up?.isConnected) return; super._paint(); const el = this._hand() && dial?.wire && this.shadowRoot.querySelector(".rd[tabindex]"); if (el) dial.wire(this, el); } // (not while the ring is held)
    _act(act, el) {
      const s = this._s(this._c.entity); if (!s) return;
      if (this._hand() && dial?.act) return dial.act(this, act, el);
      const a = s.attributes, step = num(a.target_temp_step, this._h.config.unit_system.temperature === "°F" ? 1 : 0.5), d = act === "up" ? step : act === "down" ? -step : 0;
      if (act === "mode") return this._call("climate.set_hvac_mode", { entity_id: this._c.entity, hvac_mode: el.dataset.mode });
      if (!d) return;
      if (a.temperature != null) return this._call("climate.set_temperature", { entity_id: this._c.entity, temperature: num(a.temperature) + d });
      if (a.target_temp_low != null) return this._call("climate.set_temperature", { entity_id: this._c.entity, target_temp_low: num(a.target_temp_low) + d, target_temp_high: num(a.target_temp_high) + d });
    }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      if (this._hand() && !dial) return ""; // on its way
      if (this._hand() && dial.html) return dial.html(this, s, { esc, say, word2, has, fmt, icons: MI });
      if (this._c.dial === "ticks" || this._c.dial === "ring") return this._ticks(s);
      const a = s.attributes, lo = num(a.min_temp, 7), hi = num(a.max_temp, 35), dual = a.temperature == null && a.target_temp_low != null;
      const target = dual ? num(a.target_temp_low) : num(a.temperature), target2 = dual ? num(a.target_temp_high) : NaN;
      const act = a.hvac_action || s.state, mode = s.state;
      const tone = /heat/.test(act) ? "heat" : /cool/.test(act) ? "cool" : mode === "off" ? "off" : "idle";
      const f = (v) => Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
      const from = dual ? f(target) : 0, to = dual ? f(target2) : f(target);
      const cur = num(a.current_temperature);
      const modes = (a.hvac_modes || []).slice(0, 5).map((m) => `<button class="mode ${m === mode ? "on" : ""}" data-act="mode" data-mode="${esc(m)}" title="${esc(word2("mode", m))}"><ha-icon icon="${MI[m] || "mdi:thermostat"}"></ha-icon></button>`).join("");
      return `<div class="wrap ${tone}">
        <button class="name" data-act="more" data-e="${esc(this._c.entity)}"><b class="disp">${esc(this._name(this._c.entity, this._c.name))}</b><small class="muted">${esc(a.hvac_action && has(`hvac.${a.hvac_action}`) ? say(`hvac.${a.hvac_action}`) : word2("mode", mode))}</small></button>
        <div class="dial">${dialArc(from, to, [f(target), f(target2)], mode === "off")}
          <div class="mid"><div class="tgt disp ${dual && mode !== "off" ? "dual" : ""}">${mode === "off" ? say("off") : dual ? `${fmt(target, Number.isInteger(target) ? 0 : 1)}–${fmt(target2, Number.isInteger(target2) ? 0 : 1)}<span>°</span>` : `${fmt(target, 1)}<span>°</span>`}</div>
            <div class="muted"><ha-icon icon="mdi:home-thermometer-outline"></ha-icon> ${fmt(cur, 1)}°</div></div>
          <button class="pm minus" data-act="down" aria-label="${say("lower")}"><ha-icon icon="mdi:minus"></ha-icon></button>
          <button class="pm plus" data-act="up" aria-label="${say("raise")}"><ha-icon icon="mdi:plus"></ha-icon></button></div>
        <div class="modes">${modes}</div></div>`;
    }
    // A ring of ticks lit up to the target, a dot at the room temperature, and labelled mode buttons
    _ticks(s) {
      const a = s.attributes, lo = num(a.min_temp, 7), hi = num(a.max_temp, 35), mode = s.state, off = mode === "off";
      const dual = a.temperature == null && a.target_temp_low != null;
      const target = dual ? num(a.target_temp_low) : num(a.temperature), target2 = dual ? num(a.target_temp_high) : NaN, cur = num(a.current_temperature);
      const act = a.hvac_action || mode, tone = /heat/.test(act) ? "heat" : /cool/.test(act) ? "cool" : off ? "off" : "idle";
      const f = (v) => Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
      const area = (() => { const e = this._h.entities?.[this._c.entity], dv = this._h.devices?.[e?.device_id], id = e?.area_id || dv?.area_id; return this._h.areas?.[id]?.name || ""; })();
      // humidity: a sensor shown next to the room; area: your own words for the room
      const hs = this._s(this._c.humidity), hum = hs && Number.isFinite(num(hs.state)) ? `${Math.round(num(hs.state))}%` : "";
      const order = ["heat", "cool", "heat_cool", "auto", "dry", "fan_only"];
      const list = [...order.filter((m) => (a.hvac_modes || []).includes(m)).slice(0, 3), ...((a.hvac_modes || []).includes("off") ? ["off"] : [])];
      const f1 = (x) => fmt(x, Number.isInteger(x) ? 0 : 1);
      const set = !Number.isFinite(target) ? "" : dual ? say("climate.set_to", { t: `${f1(target)}–${f1(target2)}` }) : say("climate.set_to", { t: f1(target) });
      return `<div class="tk ${tone}${off ? " is-off" : ""}">
        <button class="hd" data-act="more" data-e="${esc(this._c.entity)}"><b class="disp">${esc(this._name(this._c.entity, this._c.name))}</b><span class="muted">${esc([this._c.area ?? area, hum].filter(Boolean).join(" · "))}</span></button>
        <div class="td">${dialTicks(dual ? f(target) : 0, dual ? f(target2) : f(target), f(cur), off)}
          <div class="tt">${off || dual || !Number.isFinite(target)
            ? `<small>${esc(off ? say("off") : word2("mode", mode))} · ${say("inside")}</small><b class="disp">${fmt(cur, 1)}°</b><span>${esc(set)}</span>`
            : `<small>${esc(has(`hvac_to.${a.hvac_action}`) ? say(`hvac_to.${a.hvac_action}`) : say("climate.set"))}</small><b class="disp">${f1(target)}°</b><span><i class="dot"></i>${say("inside")} ${fmt(cur, 1)}°</span>`}</div></div>
        ${off ? "" : `<div class="pm2"><button data-act="down" aria-label="${say("lower")}"><ha-icon icon="mdi:minus"></ha-icon></button><button data-act="up" aria-label="${say("raise")}"><ha-icon icon="mdi:plus"></ha-icon></button></div>`}
        <div class="hv" style="--n:${list.length || 1}">${list.map((m) => `<button class="m-${esc(m)} ${m === mode ? "on" : ""}" data-act="mode" data-mode="${esc(m)}"><ha-icon icon="${MI[m] || "mdi:thermostat"}"></ha-icon>${esc(word2("mode", m))}</button>`).join("")}</div></div>`;
    }
  }
  // the words over the set point while it works
  const MI = { off: "mdi:power", heat: "mdi:fire", cool: "mdi:snowflake", heat_cool: "mdi:sun-snowflake-variant", auto: "mdi:thermostat-auto", dry: "mdi:water-percent", fan_only: "mdi:fan" };
  const DIAL_CSS = `
    .wrap { height:100%; box-sizing:border-box; padding:16px; display:flex; flex-direction:column; gap:6px; --tone:var(--halcyon-accent, var(--primary-color)); }
    .heat { --tone:var(--halcyon-heat, var(--state-climate-heat-color, #ff8a3d)); } .cool { --tone:var(--halcyon-cool, var(--state-climate-cool-color, #4aa3ff)); } .off { --tone:var(--halcyon-muted, #888); }
    .name { display:flex; flex-direction:column; } .name b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .name small { font-size:13px; }
    .dial { position:relative; flex:1; min-height:170px; display:grid; place-items:center; }
    .dial svg { width:min(100%, 230px); height:auto; max-height:100%; }
    .track, .val { fill:none; stroke-width:14; stroke-linecap:round; }
    .track { stroke:color-mix(in srgb, currentColor 13%, transparent); }
    .val { stroke:var(--tone); }
    .knob { fill:#fff; stroke:var(--tone); stroke-width:5; }
    /* the middle is as wide as the arc, and its text shrinks with it: two cards side by side on a phone have an arc of 120px */
    .mid { position:absolute; inset:0; margin:auto; width:min(100%, 230px); container-type:size; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; pointer-events:none; }
    .tgt { font-size:min(44px, 25cqw); font-family:var(--halcyon-number-font, var(--halcyon-font-display, inherit)); font-weight:calc(var(--halcyon-number-weight, 600) + var(--halcyon-weight-shift, 0)); line-height:1; font-variant-numeric:tabular-nums; white-space:nowrap; } .tgt span { font-size:.55em; vertical-align:top; }
    .tgt.dual { font-size:min(30px, 17cqw); letter-spacing:-.02em; } .tgt.dual span { font-size:.6em; }
    .mid .muted { font-size:min(14px, 11cqw); display:flex; align-items:center; gap:4px; max-width:68%; white-space:nowrap; --mdc-icon-size:1.15em; } .mid .muted:not(:has(ha-icon)) { display:block; overflow:hidden; text-overflow:ellipsis; }
    .pm { position:absolute; bottom:4px; width:42px; height:42px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .minus { left:calc(50% - 74px); } .plus { right:calc(50% - 74px); }
    .modes { display:flex; justify-content:center; gap:8px; }
    .mode { width:44px; height:40px; border-radius:calc(12px * var(--halcyon-round, 1)); display:grid; place-items:center; --mdc-icon-size:19px; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .mode.on { background:var(--tone); color:#fff; }
    .tk { height:100%; box-sizing:border-box; padding:calc(22px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:10px; --tone:var(--halcyon-accent, var(--primary-color)); }
    .tk.heat { --tone:var(--halcyon-heat, #ff9a52); } .tk.cool { --tone:var(--halcyon-cool, #6cb6ff); }
    .hd { display:flex; justify-content:space-between; align-items:baseline; gap:12px; width:100%; }
    .hd b { font-size:19px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .hd span { font-size:14px; }
    .td { position:relative; flex:1; min-height:0; display:grid; place-items:center; }
    .td svg { height:100%; width:100%; max-height:260px; }
    .td line { stroke:color-mix(in srgb, var(--halcyon-muted, #888) 45%, transparent); stroke-width:3.2; stroke-linecap:round; }
    .td line.lit { stroke:var(--tone); }
    .is-off .td line { stroke:color-mix(in srgb, var(--halcyon-muted, #888) 28%, transparent); }
    .td .face { fill:var(--halcyon-surface-2, rgba(127,127,127,.08)); stroke:color-mix(in srgb, currentColor 6%, transparent); }
    .td .cur { fill:var(--halcyon-text, var(--primary-text-color)); stroke:var(--ha-card-background, var(--card-background-color, #1c1c1c)); stroke-width:3; }
    .tt { position:absolute; inset:0; container-type:size; display:flex; flex-direction:column; align-items:center; justify-content:center; pointer-events:none; }
    .tt small { text-transform:uppercase; letter-spacing:.12em; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .tt b { font-size:min(46px, 24cqw); white-space:nowrap; font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 700) + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; line-height:1.1; font-variant-numeric:tabular-nums; }
    .tt span { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .tt .dot { display:inline-block; width:7px; height:7px; border-radius:50%; background:#fff; margin-right:6px; vertical-align:1px; }
    .is-off .tt b { color:var(--halcyon-muted, var(--secondary-text-color)); }
    .pm2 { display:flex; justify-content:center; gap:16px; }
    .pm2 button { width:44px; height:44px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; border:1px solid color-mix(in srgb, currentColor 14%, transparent); --mdc-icon-size:20px; }
    .hv { display:grid; grid-template-columns:repeat(var(--n), minmax(0, 1fr)); gap:8px; margin-top:auto; container-type:inline-size; }
    .hv button { height:44px; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); font-size:14px;
      display:flex; align-items:center; justify-content:center; gap:6px; --mdc-icon-size:17px; min-width:0; padding:0 6px; white-space:nowrap; }
    @container (max-width: 250px) { .hv button ha-icon { display:none; } }
    .hv button ha-icon { opacity:.75; } .hv button.on ha-icon { opacity:1; }
    .hv button.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .hv .m-heat.on { background:var(--halcyon-heat, #ff9a52); color:#24140a; } .hv .m-cool.on { background:var(--halcyon-cool, #6cb6ff); color:#0a1624; }
  `;
  ClimateCard.css = DIAL_CSS;

  // ---------- Shutters: all of a room's shutters on the Climate card's dial, with up, stop and down, presets, and a row for each
  class ShuttersCard extends RoomCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-shutters-card", entities: stub(hass, ["cover"]).slice(0, 3) }; }
    static getConfigForm() {
      return { schema: [{ name: "name", selector: { text: {} } },
        { name: "entities", required: true, selector: { entity: { multiple: true, domain: "cover" } } },
        { name: "dial", selector: { select: { mode: "dropdown", options: [{ value: "arc", label: "Arc with a knob" }, { value: "ticks", label: "Ring of ticks" }, { value: "none", label: "No dial (compact)" }] } } },
        { name: "list", default: true, selector: { boolean: {} } },
        { name: "windows", selector: { entity: { multiple: true, domain: ["binary_sensor", "input_boolean"] } } },
        { name: "shade_position", selector: { number: { min: 0, max: 100, step: 5, mode: "slider", unit_of_measurement: "%" } } },
        { name: "shutter_presets", selector: { object: {} } }],
      computeLabel: (s) => ({ name: "Name", entities: "Shutters, blinds and curtains", dial: "Dial", list: "A row for each one", windows: "Windows and doors", shade_position: "Shade", shutter_presets: "Presets" })[s.name],
      computeHelper: (s) => ({ name: "Such as the room. Empty: Shutters.", entities: "Moved together with the buttons under the dial.", dial: "The two of the Climate card, or none for a compact card with the position beside the name.",
        list: "Off: the rows show after a tap on the name.", windows: "Contacts. An open one shows on the card. In YAML, cover: links a door to a shutter, whose down then waits until it is closed.",
        shade_position: "Where the Shade button moves them. Empty: 30%.", shutter_presets: "Your own buttons in place of Open, Shade and Closed: a list of { name, position, icon }. [] for none. In YAML." })[s.name] };
    }
    static editorData() { return {}; }
    static editorSave() {}
    _check(c) { if (!Array.isArray(c.entities)) throw new Error("Pick the shutters: entities is a list of covers"); }
    getCardSize() { return 6; }
    _deps() { return [...ids(this._c.entities), ...ids(this._c.windows)]; }
    _extra() { return String(this._shadeOpen); }
    _shutters() { return this._c.entities.map(item).filter((x) => x.entity && this._s(x.entity)); }
    _act(act, el) { if (act !== "shade-list") return super._act(act, el); this._shadeOpen = !this._rows(); this._redraw(); }
    _rows() { return this._shadeOpen ?? this._c.list !== false; }
    _html() {
      const c = this._c, list = this._shutters(); if (!list.length) return c.entities.length ? this._missing(ids(c.entities)[0]) : `<div class="empty muted">${say("no_entity")}</div>`;
      const S = this._shade(list, this._wins()), many = list.length > 1, open = many && this._rows(), ticks = c.dial === "ticks", off = !S.live.length;
      // the word is Home Assistant's own for a shutter that moves, else for one that is open
      const say1 = S.live.find((x) => /ing$/.test(x.state)) || S.live.find((x) => x.state !== "closed") || S.live[0] || this._s(list[0].entity), word = this._state(say1);
      const part = S.avg != null ? S.avg / 100 : S.open / list.length, big = off ? "–" : S.avg != null ? `${fmt(S.avg, 0)}<span>%</span>` : `${S.open}<span>/${S.live.length}</span>`;
      const head = many ? `data-act="shade-list" aria-expanded="${open}"` : `data-act="more" data-e="${esc(list[0].entity)}"`;
      const sub = S.note || (many ? say("shutters.open", { n: off ? 0 : S.open, all: list.length }) : "");
      const compact = c.dial === "none", pos = `${off ? "–" : S.avg != null ? `${fmt(S.avg, 0)}<span>%</span>` : `${S.open}<span>/${S.live.length}</span>`}`;
      return `<div class="${compact ? "cp" : ticks ? "tk" : "wrap"} sh${S.open && !off ? "" : " is-off"}">
        <button class="shd" ${head}><b class="disp">${esc(c.name || (many ? say("shutters") : this._name(list[0].entity, list[0].name)))}${many ? `<ha-icon class="chev${open ? " up" : ""}" icon="mdi:chevron-down"></ha-icon>` : ""}</b>${sub ? `<small class="${S.note ? "warn" : "muted"}">${esc(sub)}</small>` : ""}</button>
        ${compact ? `<div class="cpv disp" title="${esc(word)}">${pos}</div>` : ticks ? `<div class="td">${dialTicks(0, part, NaN, off || !part)}<div class="tt"><small>${esc(word)}</small><b class="disp">${big}</b></div></div>`
          : `<div class="dial">${dialArc(0, part, [part], off)}<div class="mid"><div class="tgt disp">${big}</div><div class="muted">${esc(word)}</div></div></div>`}
        <div class="pm2">${S.buttons}</div>
        ${S.presets.length ? `<div class="hv" style="--n:${Math.min(4, S.presets.length)}">${S.presets.join("")}</div>` : ""}
        ${open ? S.each() : ""}</div>`;
    }
  }
  ShuttersCard.css = `${MOVE_CSS}${DIAL_CSS}
    .shd { display:flex; flex-direction:column; width:100%; text-align:left; } .shd b { display:flex; align-items:center; gap:2px; font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .tk .shd b { font-size:19px; }
    .shd small { font-size:13px; } .shd .warn { color:color-mix(in srgb, #ff8a3d 62%, var(--halcyon-text, var(--primary-text-color))); }
    .shd .warn::before { content:""; display:inline-block; width:7px; height:7px; margin-right:6px; border-radius:50%; background:var(--halcyon-chart-orange, #ff8a3d); vertical-align:1px; }
    .chev { --mdc-icon-size:18px; opacity:.6; transition:transform .2s; } .chev.up { transform:rotate(180deg); }
    .sh .dial, .sh .td { flex:1 0 auto; min-height:170px; } .sh .td svg { height:auto; max-width:250px; } .sh .tt b span { font-size:.55em; color:inherit; }
    .hv button.cur { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); } .hv { margin-top:4px; }
    .each { margin-top:6px; }
    /* no dial: the name and the position share one line, the buttons follow */
    .cp { height:100%; box-sizing:border-box; padding:calc(16px * var(--halcyon-pad, 1)); display:flex; flex-wrap:wrap; align-content:flex-start; align-items:center; gap:10px 12px; } .cp .shd { flex:1 1 0; min-width:0; width:auto; } .cp .pm2, .cp .hv, .cp .each { flex:0 0 100%; margin-top:0; }
    .cpv { font-size:26px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; } .cpv span { font-size:.55em; opacity:.7; }
    .cp.is-off .cpv { opacity:.55; }
    /* two cards side by side in a narrow column: the buttons get smaller and stay round, and the words stay inside theirs */
    ha-card { container:card / inline-size; } .sh .pm2 button { flex:0 1 44px; height:auto; aspect-ratio:1; }
    @container card (max-width:230px) { .sh .pm2 { gap:8px; } .sh .hv { gap:4px; } .sh .hv button { font-size:12.5px; padding:0 2px; } }
    .wrap .pm2 { margin-top:-34px; } .wrap .pm2 button { border:0; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    @media (prefers-reduced-motion: reduce) { .chev { transition:none; } }
  `;

  // ---------- Media: artwork, title, progress and controls
  // pictures and details for the media page (lookup: true), shared by every media card and kept in this browser
  const MEDIA_INFO = { data: null, busy: new Set(), bad: new Set() }; // bad: pictures that did not load, left out after that
  const mediaLookup = async (x) => {
    const j = (u) => fetch(u, { referrerPolicy: "no-referrer" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    // text only: everything from each "<" to the next ">" goes, so no "<" can be left behind
    const strip = (h) => String(h || "").split("<").map((p, i) => (i ? p.slice(p.indexOf(">") + 1 || p.length) : p)).join("").replace(/>/g, "").replace(/\s+/g, " ").trim();
    const norm = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const ep = String(x.sub || "").match(/S(\d+)\s*[:.]?\s*E(\d+)/i);
    try {
      if (x.kind === "series") {
        const s = await j(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(x.title)}`); if (!s) return null;
        const T = `https://api.tvmaze.com/shows/${s.id}`;
        const [imgs, e, nx] = await Promise.all([j(`${T}/images`), ep ? j(`${T}/episodebynumber?season=${+ep[1]}&number=${+ep[2]}`) : null,
          ep ? j(`${T}/episodebynumber?season=${+ep[1]}&number=${+ep[2] + 1}`).then((y) => y || j(`${T}/episodebynumber?season=${+ep[1] + 1}&number=1`)) : null]);
        const bgs = (imgs || []).filter((i) => i.type === "background"), b = bgs.find((i) => i.main) || bgs[0];
        // a broadcast episode is shorter than its slot (adverts); streaming ones run their full length
        const rt = e?.runtime || s.averageRuntime || s.runtime || 0, tv = !!s.network && !s.webChannel;
        return { bg: b?.resolutions?.original?.url || "", poster: s.image?.original || "", still: e?.image?.original || e?.image?.medium || "",
          year: (s.premiered || "").slice(0, 4), genres: (s.genres || []).slice(0, 3), rating: s.rating?.average || null,
          summary: strip(e?.summary) || strip(s.summary), epName: e?.name || "", len: rt ? Math.round((tv ? (rt <= 30 ? rt * 0.8 : rt <= 60 ? rt * 0.72 : rt) : rt) * 60) : 0,
          season: ep ? +ep[1] : null, ep: ep ? +ep[2] : null, next: nx ? { s: nx.season, e: nx.number, name: nx.name || "" } : null };
      }
      const q = await j(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=4&prop=description|pageprops&ppprop=wikibase_item&gsrsearch=${encodeURIComponent(x.title + " film")}`);
      const pg = Object.values(q?.query?.pages || {}).sort((a, b) => a.index - b.index).find((p) => /\b(film|movie)\b/i.test(p.description || "") && norm(p.title).startsWith(norm(x.title)));
      if (!pg) return null;
      const qid = pg.pageprops?.wikibase_item;
      const [sm, wd] = await Promise.all([j(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pg.title.replace(/ /g, "_"))}`),
        qid ? j(`https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&origin=*&property=P2047&entity=${qid}`) : null]);
      const dv = wd?.claims?.P2047?.[0]?.mainsnak?.datavalue?.value, amt = Math.abs(parseFloat(dv?.amount || "0"));
      const len = !amt ? 0 : /Q11574$/.test(dv.unit || "") ? amt : /Q25235$/.test(dv.unit || "") ? amt * 3600 : amt * 60;
      const d = pg.description || "", yr = d.match(/\b(19|20)\d\d\b/);
      const g = d.replace(/^\d{4}\s*/, "").replace(/\s*(directed )?by .*$/i, "").replace(/\b(film|movie)\b/ig, "").replace(/\b(19|20)\d\d\b/, "").trim();
      return { poster: sm?.originalimage?.source || sm?.thumbnail?.source || "", year: yr ? yr[0] : "", genres: g ? [g.charAt(0).toUpperCase() + g.slice(1)] : [],
        summary: strip(sm?.extract), len: Math.round(len) };
    } catch { return null; }
  };

  // the lookup's answers, kept in this browser (the newest 60); redraw runs once an answer arrives
  const NOW_LEN = new Map(); // an app's real length per title, read once with now_seek
  // Options for an entity's pop-up (its name, room, apps...), set by any card: popups: { entity_id: {...} } or popup: {...} on an item of entities
  const POPUP_OPTS = new Map();
  const mediaInfo = (x, redraw) => {
    const K = "halcyon-media-info-2", k = `${x.kind}|${x.title}|${x.sub || ""}`;
    if (!MEDIA_INFO.data) { try { MEDIA_INFO.data = JSON.parse(localStorage.getItem(K) || "{}"); } catch { MEDIA_INFO.data = {}; } }
    const c = MEDIA_INFO.data[k];
    if (c && (c.v || Date.now() - c.t < 30 * 60000)) return c.v || {};
    if (!MEDIA_INFO.busy.has(k)) { MEDIA_INFO.busy.add(k);
      mediaLookup(x).then((v) => { const D = MEDIA_INFO.data; D[k] = { t: Date.now(), v: v || null };
        const ks = Object.keys(D); if (ks.length > 60) ks.sort((a, b) => D[a].t - D[b].t).slice(0, ks.length - 60).forEach((z) => delete D[z]);
        try { localStorage.setItem(K, JSON.stringify(D)); } catch { /* storage full */ }
        redraw(); }).finally(() => MEDIA_INFO.busy.delete(k)); }
    return {};
  };

  const JOIN_CSS = `
    .joins > small { display:block; font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); margin:0 0 8px 2px; }
    .joins > div { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(210px, 100%), 1fr)); gap:8px; }
    .joins button { display:flex; align-items:center; gap:12px; min-width:0; min-height:52px; padding:8px 14px; box-sizing:border-box; --mdc-icon-size:21px;
      border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .joins button span { flex:1; min-width:0; display:flex; flex-direction:column; } .joins b, .joins span small { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .joins b { font-size:14.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .joins span small { font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .joins button > :is(ha-icon, ha-state-icon) { flex:none; } .joins button:not(.on) > ha-icon { opacity:.6; }
    .joins .on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); } .joins .on span small { color:inherit; opacity:.85; }
    .joins button:active { transform:scale(.98); }`;
  class MediaCard extends HalcyonCard {
    static editorNeeds(c, h) { return [...(c.now ? nowNeeds(h, c.now, adbOf(h, [c.entity])) : []), ...privacyNeeds(c)]; }
    static getStubConfig(hass) { return { type: "custom:halcyon-media-card", entity: stub(hass, ["media_player"], (s) => s.state === "playing")[0] || stub(hass, ["media_player"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "media_player" } } }, { name: "name", selector: { text: {} } }, { name: "artwork", selector: { entity: {} } },
        { name: "group", selector: { boolean: {} } }, { name: "speakers", selector: { entity: { multiple: true, filter: { domain: "media_player", supported_features: [524288] } } } }],
        computeLabel: (s) => ({ entity: "Player", name: "Name", artwork: "Artwork from", group: "Group speakers", speakers: "Speakers to group with" })[s.name],
        computeHelper: (s) => ({ artwork: "An image or a sensor with a picture to show in place of the player's own, such as a video's thumbnail.", group: "A button under the player for each speaker that can play in step with it.", speakers: "Empty: every speaker of the same integration." })[s.name] };
    }
    static options = ["detail", "recent", "attribute", "play", "actions", "kinds", "now", "now_app", "lookup", "subtitle", "status_on", "status_off", "play_where", "icon", "locale"]; // options it reads that its editor doesn't show
    _check(c) { if (!c.entity && !c.recent) throw new Error("Pick a media player"); }
    _grouping() { return !this._c?.detail && this._c?.group !== false && (this._c?.group === true || favIds(this._c?.speakers).length > 0); }
    getGridOptions() { return this._c?.detail ? { columns: "full", rows: "auto" } : this._grouping() ? { columns: 12, rows: "auto", min_columns: 6 } : { columns: 12, rows: 3, min_columns: 6, min_rows: 3 }; }
    getCardSize() { return this._c?.detail ? 12 : 3; }
    _deps() { return [this._c.entity, this._text(this._c.artwork), this._c.recent, this._c.now, ...(this._grouping() ? this._mates(this._c.entity, this._c.speakers) : [])].filter(Boolean); }
    _extra() { return `${this._flt || ""}|${this._pick ?? ""}|${this._sure || ""}|${this._note || ""}|${this._busyOn() ? this._busy.k : ""}|${Math.floor(Date.now() / 60000)}`; }
    // a short line at the bottom of the page after a tap (an action's toast:, play's toast: and toast_off:), gone after 3 seconds
    _toast(t) { if (!t) return; this._note = t; this._redraw(); clearTimeout(this._noteT); this._noteT = setTimeout(() => { this._note = ""; this._redraw(); }, 3200); }
    _busyOn() { return !!this._busy && Date.now() < this._busy.until; }
    // an action as it applies to this title: when_watched: { name, icon, data, toast } takes over for a title already watched
    _spec(k, x) { const a = k === "play" ? this._c.play : (this._c.actions || [])[+k]; return a && x?.watched && a.when_watched ? { ...a, ...a.when_watched } : a; }
    _change(ev) { if (ev.target.classList.contains("vol")) this._call("media_player.volume_set", { entity_id: this._c.entity, volume_level: ev.target.value / 100 }); }
    // ---- detail: true, a page of what was watched lately: recent: a sensor whose attribute (recent, or items) is a list of
    // { title, sub, kind, at, pos (seconds), len (seconds), done, poster, backdrop }. play: { action, data } runs for the
    // picked title, and actions: [{ name, icon, action, data, confirm }] are its other buttons. In data, "{title}", "{id}",
    // "{kind}", "{season}" and "{episode}" (read from a sub such as S1:E7) are filled in from the title.
    _items() {
      const st = this._s(this._c.recent), a = st?.attributes || {}, raw = a[this._c.attribute] || a.recent || a.items;
      return (Array.isArray(raw) ? raw : []).filter((x) => x?.title).map((x, i) => {
        const sub = String(x.sub ?? x.subtitle ?? ""), se = sub.match(/S(\d+)\s*[:.·]?\s*E(\d+)/i);
        return { ...x, i, sub, poster: x.poster || x.image || "", image: x.backdrop || x.image || x.poster || "", pos: num(x.pos, 0), len: num(x.len ?? x.duration, 0),
          done: x.done === true || String(x.done).toLowerCase() === "true", season: se ? +se[1] : undefined, episode: se ? +se[2] : undefined }; });
    }
    _fill(data, x) { return fillData(data, x); }
    _run(spec, x) {
      if (!/^[a-z_]+\.[a-z0-9_]+$/.test(spec?.action || "")) return;
      const [d, sv] = spec.action.split("."); this._fire("haptic", "light");
      this._h.callService(d, sv, this._fill(spec.data, x)).catch((e) => console.warn("halcyon-media-card", e?.message || e));
    }
    _act(act, el) {
      if (act === "flt") { this._flt = el.dataset.f; this._redraw(); }
      if (act === "pick") { const y = this._items().find((z) => z.i === +el.dataset.i); this._pick = y ? `${y.kind}|${y.title}` : null; this._sure = null; this._redraw(); }
      if (act === "run") {
        const x = this._items().find((y) => y.i === +el.dataset.i); if (!x) return;
        const k = el.dataset.k, spec = this._spec(k, x); if (!spec) return;
        if (spec.confirm && this._sure !== `${k}|${x.i}`) { this._sure = `${k}|${x.i}`; this._redraw(); return; }
        this._sure = null; this._run(spec, x);
        const on = !["off", "unavailable", "standby", undefined].includes(this._s(this._c.entity)?.state), t = (v) => (v ? String(v).replace(/\{(\w+)\}/g, (_, n) => x[n] ?? "") : "");
        // play: busy shows its words on the button for a while (busy_seconds, or 6 seconds with the TV on and 15 with it off)
        if (k === "play" && spec.busy) { const ms = 1000 * num(spec.busy_seconds, on ? 6 : 15); this._busy = { k: x.i, until: Date.now() + ms }; clearTimeout(this._busyT); this._busyT = setTimeout(() => this._redraw(), ms + 50); }
        this._toast(t(k === "play" && !on && spec.toast_off ? spec.toast_off : spec.toast)); this._redraw();
      }
    }
    // now: a sensor whose state is the title playing, with status (playing, paused), position and anchor (when the position
    // was read, in seconds); now_app keeps it to one app (its app_id attribute)
    _now() {
      const s = this._s(this._c.now), a = s?.attributes || {};
      if (!s || (this._c.now_app && a.app_id !== this._c.now_app) || !["playing", "paused"].includes(a.status)) return null;
      return { title: s.state, status: a.status, anchor: num(a.anchor, 0), position: num(a.position, 0) };
    }
    // lookup: true finds pictures and details online, in the browser: series on TVmaze, films on Wikipedia and Wikidata, and
    // backdrops and logos by IMDb id (an item's id, such as tt0944947) from metahub. Answers are kept in this browser.
    _info(x) { return this._c.lookup ? mediaInfo(x, () => this._redraw()) : {}; }
    _view(x, now) {
      const i = this._info(x), id = /^tt\d+$/.test(x.id || "") ? x.id : "", norm = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const live = !!now && norm(now.title) === norm(x.title);
      let pos = x.pos;
      if (live) pos = now.status === "playing" && now.anchor > 0 ? Math.floor((Date.now() / 1000 - now.anchor) / 60) * 60 : Math.max(0, now.position);
      const len = x.len || i.len || 0, pct = len ? Math.min(1, pos / len) : 0, ep = String(x.sub || "").match(/S(\d+)\s*[:.]?\s*E(\d+)(?:\s*[-–:·]\s*(.+))?/i);
      const mh = this._c.lookup && id ? (kind, size) => `https://images.metahub.space/${kind}/${size}/${id}/img` : null, ok = (u) => (u && !MEDIA_INFO.bad.has(u) ? u : "");
      return { ...x, info: i, live, liveState: live ? now.status : "", pos, len, pct, watched: x.done || (x.kind === "movie" && len > 0 && pct >= 0.9),
        ep: ep ? { s: +ep[1], e: +ep[2], name: ep[3] || i.epName || "" } : null,
        bg: ok(mh ? mh("background", "large") : "") || ok(x.backdrop) || ok(i.bg) || ok(i.still), bg2: ok(i.bg) || ok(i.still) || ok(x.backdrop), logo: ok(mh ? mh("logo", "medium") : x.logo),
        poster: ok(x.poster ? x.poster.replace("/poster/small/", "/poster/medium/") : "") || ok(x.poster) || ok(i.poster),
        wide: ok(i.still) || ok(i.bg) || ok(x.backdrop) || ok(mh ? mh("background", "medium") : "") || ok(x.image) };
    }
    _page() {
      if (!this._imgHook) { this._imgHook = true; // a picture that fails is left out from then on (the title shows instead of a logo)
        this.shadowRoot.addEventListener("error", (e) => { if (e.target.tagName === "IMG" && e.target.src && !MEDIA_INFO.bad.has(e.target.src)) { MEDIA_INFO.bad.add(e.target.src); this._redraw(); } }, true); }
      const items = this._items(), p = this._s(this._c.entity), now = this._now(), V = items.map((x) => this._view(x, now));
      const ago = (iso) => { const t = Date.parse(iso || ""); if (!t) return ""; const m = Math.round((Date.now() - t) / 60000);
        if (m < 2) return say("watch.just_now"); if (m < 60) return say("ago.min", { n: m }); const h = Math.round(m / 60); if (h < 24) return say("ago.h", { n: h });
        const d = Math.round(h / 24); return d === 1 ? say("yesterday") : d < 7 ? say("ago.days", { n: d }) : new Date(t).toLocaleDateString(this._c.locale || (TONGUE === "en" ? "en-GB" : TONGUE), { day: "numeric", month: "short" }); };
      const clock = (sec) => { sec = Math.max(0, Math.round(sec)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); return h ? `${h} h ${m} min` : `${m} min`; };
      const KIND = { series: say("series_all"), movie: say("films"), ...(this._c.kinds || {}) };
      const on = p && !["off", "unavailable", "standby", "unknown"].includes(p.state), watching = V.filter((v) => !v.watched), watched = V.filter((v) => v.watched);
      const head = `<header class="hd"><span class="sq"><ha-icon icon="${esc(this._c.icon || "mdi:movie-open-play")}"></ha-icon></span><div><small>${esc(this._c.subtitle ?? (p ? this._name(this._c.entity, this._c.name) : ""))}</small>
        <b class="disp">${esc(this._c.title || say("watch.title"))}</b><span>${V.length ? `${say("watch.titles", { n: V.length })} · ${say("watch.in_progress", { n: watching.length })}` : say("watch.yours")}</span></div>
        ${p ? `<button class="pill ${on ? "ok" : ""}" data-act="more" data-e="${esc(this._c.entity)}"><i></i>${esc(on ? this._c.status_on || say("on") : this._c.status_off || say("off"))}</button>` : ""}</header>`;
      const key = (v) => `${v.kind}|${v.title}`;
      const x = V.find((v) => key(v) === this._pick) || V.find((v) => v.live) || watching[0] || V[0];
      let hero = `<div class="none">${say("watch.none")}</div>`;
      if (x) {
        const I = x.info, se = x.ep ? `S${x.ep.s}:E${x.ep.e}` : "", where = this._c.play_where ? `<small>${esc(this._c.play_where)}</small>` : "";
        const busy = this._busyOn() && this._busy.k === x.i;
        const btn = (k, icon, label, main) => `<button class="${main ? "go" : "sec"}${this._sure === `${k}|${x.i}` ? " warn" : ""}${main && busy ? " busy" : ""}" data-act="run" data-k="${k}" data-i="${x.i}"><ha-icon icon="${esc(main && busy ? "mdi:loading" : icon)}"></ha-icon>${esc(label)}${main && !busy ? where : ""}</button>`;
        const btns = [this._c.play ? btn("play", "mdi:play", busy ? this._c.play.busy : x.watched ? say("watch.again") : x.pos > 60 ? (se ? say("watch.resume_ep", { ep: se }) : say("resume")) : say("play"), true) : "",
          ...(this._c.actions || []).map((_, k) => { const a = this._spec(k, x); return btn(k, a.icon || "mdi:dots-horizontal", this._sure === `${k}|${x.i}` ? (typeof a.confirm === "string" ? a.confirm : say("tap_again")) : a.name || word(String(a.action).split(".")[1] || ""), false); })].join("");
        const meta = [I.year, x.kind === "series" ? say("series") : x.kind === "movie" ? say("film") : KIND[x.kind] || "", ...(I.genres || []).slice(0, 2), x.len && x.kind === "movie" ? clock(x.len) : ""].filter(Boolean).map(esc).join(`<i class="dt"></i>`)
          + (I.rating ? `<span class="star"><ha-icon icon="mdi:star"></ha-icon>${(+I.rating).toFixed(1)}</span>` : "");
        const status = x.live ? `<span class="live ${x.liveState}"><i></i>${x.liveState === "playing" ? say("watch.playing_tv") : say("watch.paused_tv")}</span>`
          : x.watched ? `<span class="chip ok"><ha-icon icon="mdi:check"></ha-icon>${say("watched")}</span>` : x.at ? `<span class="chip">${esc(ago(x.at))}</span>` : "";
        const left = x.len && x.pos ? Math.max(0, x.len - x.pos) : 0;
        hero = `<div class="hero" style="--pic:url('${cssUrl(x.bg2 || x.poster)}')"><div class="bg">${x.bg ? `<img alt="" src="${esc(x.bg)}" data-alt="${esc(x.bg2)}">` : x.poster ? `<img class="blur" alt="" src="${esc(x.poster)}">` : ""}</div>
          <div class="hx">${status ? `<div class="top">${status}</div>` : ""}
            <div class="logo">${x.logo ? `<img alt="${esc(x.title)}" src="${esc(x.logo)}">` : ""}<b class="disp">${esc(x.title)}</b></div>
            ${meta ? `<div class="meta">${meta}</div>` : ""}
            ${x.ep ? `<div class="epl">${say("season_episode", { s: x.ep.s, e: x.ep.e })}${x.ep.name ? ` · ${esc(x.ep.name)}` : ""}</div>` : x.sub && !this._c.lookup ? `<div class="epl">${esc(x.sub)}</div>` : ""}
            ${I.summary ? `<p class="sum">${esc(I.summary)}</p>` : ""}
            ${x.pct > 0.01 && !x.watched ? `<div class="pr"><i style="width:${(x.pct * 100).toFixed(1)}%"></i></div><small>${left ? say("np.left", { time: clock(left) }) : say("watch.in", { time: clock(x.pos) })}</small>`
              : !x.len && x.pos > 60 && !x.watched ? `<small>${esc(say("watch.stopped", { time: clock(x.pos) }))}</small>` : ""}
            ${btns ? `<div class="btns">${btns}</div>` : ""}</div>${x.poster ? `<div class="poster"><img alt="" src="${esc(x.poster)}"></div>` : ""}</div>`;
      }
      const kinds = [...new Set(items.map((y) => y.kind).filter(Boolean))], flt = kinds.includes(this._flt) ? this._flt : "";
      const chips = kinds.length ? `<div class="chips">${[["", say("all"), V.length], ...kinds.map((k) => [k, KIND[k] || word(k), V.filter((y) => y.kind === k).length])].map(([k, l, n]) =>
        `<button class="${flt === k ? "cur" : ""}" data-act="flt" data-f="${esc(k)}">${esc(l)}<small>${n}</small></button>`).join("")}</div>` : "";
      const pass = (v) => !flt || v.kind === flt, cur = (v) => (x && key(v) === key(x) ? " cur" : "");
      const icon = (v) => (v.kind === "series" ? "mdi:television-classic" : "mdi:movie-open-outline");
      const playBtn = (v) => (this._c.play ? `<button class="wp" data-act="run" data-k="play" data-i="${v.i}" aria-label="${esc(say("play_name", { name: v.title }))}"><ha-icon icon="mdi:play"></ha-icon></button>` : "");
      const wide = (v) => `<div class="it${cur(v)}" data-act="pick" data-i="${v.i}" role="button" tabindex="0"><div class="im"><ha-icon class="ph" icon="${icon(v)}"></ha-icon>${v.wide ? `<img alt="" loading="lazy" src="${esc(v.wide)}">` : ""}
          ${v.live ? `<span class="live sm ${v.liveState}"><i></i>${v.liveState === "playing" ? say("playing") : say("paused")}</span>` : ""}${playBtn(v)}
          ${v.pct > 0.01 ? `<div class="bar"><i style="width:${(v.pct * 100).toFixed(1)}%"></i></div>` : ""}</div>
        <div class="tx"><b>${esc(v.title)}</b><span>${v.ep ? `S${v.ep.s}:E${v.ep.e}${v.ep.name ? ` · ${esc(v.ep.name)}` : ""}` : esc([v.info.year, v.kind === "movie" ? say("film") : v.sub].filter(Boolean).join(" · "))}</span>
        <em>${v.live ? say("watch.on_tv") : esc(ago(v.at))}</em></div></div>`;
      const poster = (v) => `<div class="it ps${cur(v)}" data-act="pick" data-i="${v.i}" role="button" tabindex="0"><div class="im"><ha-icon class="ph" icon="${icon(v)}"></ha-icon>${v.poster ? `<img alt="" loading="lazy" src="${esc(v.poster)}">` : ""}
          <span class="ok"><ha-icon icon="mdi:check"></ha-icon></span>${playBtn(v)}</div>
        <div class="tx"><b>${esc(v.title)}</b><span>${esc([v.info.year, v.kind === "series" ? say("series") : say("film")].filter(Boolean).join(" · "))}</span></div></div>`;
      const W = watching.filter(pass), D = watched.filter(pass);
      return `<div class="mpg">${head}${hero}${chips}${W.length ? `<section><h3>${say("continue_watching")}</h3><div class="grid">${W.map(wide).join("")}</div></section>` : ""}
        ${D.length ? `<section><h3>${say("watched")}</h3><div class="grid ps">${D.map(poster).join("")}</div></section>` : ""}${this._note ? `<div class="toast" role="status"><ha-icon icon="mdi:television-play"></ha-icon>${esc(this._note)}</div>` : ""}</div>`;
    }
    _html() {
      if (this._c.detail) return this._page();
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      const a = s.attributes, off = ["off", "unavailable", "standby"].includes(s.state), playing = s.state === "playing";
      const pic = this._playerPic(s);
      const title = a.media_title || (off ? say("off") : say("nothing_playing")), sub = a.media_artist || a.media_album_name || a.app_name || a.media_series_title || "";
      const dur = num(a.media_duration), pos = num(a.media_position);
      const pct = dur > 0 && Number.isFinite(pos) ? Math.min(100, pos / dur * 100) : 0;
      const b = (svc, icon, label, cls = "") => `<button class="ctl ${cls}" data-act="call" data-svc="media_player.${svc}" data-e="${esc(this._c.entity)}" aria-label="${label}"><ha-icon icon="${icon}"></ha-icon></button>`;
      return `<div class="wrap ${pic ? "art" : ""}">${pic ? `<div class="blur" style="background-image:url('${cssUrl(pic)}')"></div>` : ""}
        <button class="cover" data-act="more" data-e="${esc(this._c.entity)}" aria-label="${esc(this._name(this._c.entity, this._c.name))}">${pic ? `<img src="${esc(pic)}" alt="">` : `<ha-icon icon="mdi:music-note-outline"></ha-icon>`}</button>
        <div class="info"><button class="who muted" data-act="more" data-e="${esc(this._c.entity)}">${this._icon(this._c.entity)} ${esc(this._name(this._c.entity, this._c.name))}</button>
          <div class="title disp">${esc(title)}</div><div class="sub muted">${esc(sub)}</div>
          ${pct ? `<div class="bar"><i style="width:${pct.toFixed(1)}%"></i></div>` : ""}
          <div class="row">${off ? b("turn_on", "mdi:power", say("turn_on"), "main") : `${b("media_previous_track", "mdi:skip-previous", say("previous"))}${b("media_play_pause", playing ? "mdi:pause" : "mdi:play", playing ? say("pause") : say("play"), "main")}${b("media_next_track", "mdi:skip-next", say("next"))}
            ${Number.isFinite(num(a.volume_level)) ? `<input class="vol" type="range" min="0" max="100" value="${Math.round(num(a.volume_level) * 100)}" style="--p:${Math.round(num(a.volume_level) * 100)}%" aria-label="${say("volume")}">` : ""}`}</div></div></div>${this._grouping() ? this._joinBlock(this._c.entity, this._c.speakers) : ""}`;
    }
  }
  MediaCard.css = `
    ${JOIN_CSS}
    ha-card > .joins { padding:14px 16px 16px; } ha-card:has(> .joins) { display:flex; flex-direction:column; } .wrap:has(+ .joins) { height:auto; flex:1 0 auto; }
    .mpg { display:flex; flex-direction:column; gap:20px; padding:calc(22px * var(--halcyon-pad, 1)); }
    ha-card:has(.mpg .toast) { overflow:clip; } /* clips the corners without stopping the toast from staying in view */
    .mpg .hd { display:flex; align-items:center; gap:14px; } .mpg .hd > div { flex:1; display:flex; flex-direction:column; min-width:0; } .mpg .hd b { font-size:24px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); line-height:1.15; letter-spacing:-.01em; margin-top:1px; }
    .mpg .hd small { font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); } .mpg .hd span { font-size:12.5px; margin-top:2px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .sq { flex:none; width:48px; height:48px; display:grid; place-items:center; border-radius:calc(16px * var(--halcyon-round, 1)); --mdc-icon-size:24px; background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); --mdc-icon-size:22px; }
    .pill { display:inline-flex; align-items:center; gap:7px; padding:7px 12px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:12px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap;
      background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); } .pill.ok { color:var(--halcyon-text, var(--primary-text-color)); }
    .pill i { width:7px; height:7px; border-radius:50%; background:color-mix(in srgb, currentColor 40%, transparent); } .pill.ok i { background:#4fd18b; box-shadow:0 0 0 4px rgba(79,209,139,.15); }
    .hero { position:relative; display:flex; min-height:420px; border-radius:calc(24px * var(--halcyon-round, 1)); overflow:hidden; color:#fff; background:#0b0d12; isolation:isolate; }
    .hero .bg { position:absolute; inset:0; z-index:-1; background:var(--pic) center / cover no-repeat; }
    .hero .bg::before { content:""; position:absolute; inset:0; background:inherit; filter:blur(30px) saturate(1.2); transform:scale(1.15); opacity:.5; }
    .hero .bg img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:center 25%; } .hero .bg img.blur { filter:blur(28px) saturate(1.3); transform:scale(1.2); }
    .hero .bg::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg, color-mix(in srgb, var(--halcyon-shade, rgb(9,11,16)) 96%, transparent) 0%, color-mix(in srgb, var(--halcyon-shade, rgb(9,11,16)) 85%, transparent) 34%, color-mix(in srgb, var(--halcyon-shade, rgb(9,11,16)) 35%, transparent) 64%, color-mix(in srgb, var(--halcyon-shade, rgb(9,11,16)) 10%, transparent) 100%), linear-gradient(0deg, color-mix(in srgb, var(--halcyon-shade, rgb(9,11,16)) 90%, transparent) 0%, color-mix(in srgb, var(--halcyon-shade, rgb(9,11,16)) 0%, transparent) 45%); }
    .hero { align-items:flex-end; gap:28px; padding:32px 34px; box-sizing:border-box; }
    .hx { flex:1; min-width:0; max-width:620px; display:flex; flex-direction:column; gap:12px; } .hx .top { display:flex; gap:8px; }
    .hx .chip, .live { display:inline-flex; align-items:center; gap:5px; font-style:normal; font-size:11.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); padding:5px 10px; border-radius:999px; background:rgba(255,255,255,.12); color:#e6e9f2; --mdc-icon-size:14px; width:max-content; }
    .hx .chip.ok { background:rgba(79,209,139,.18); color:#bff0d4; }
    .live { gap:7px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); padding:5px 11px; background:rgba(255,72,96,.2); color:#ffd0d7; } .live i { width:7px; height:7px; border-radius:50%; background:#ff4860; }
    .live.paused { background:rgba(255,255,255,.14); color:#e6e9f2; } .live.paused i { background:#c9cede; }
    .logo { min-height:40px; display:flex; align-items:flex-end; } .logo img { max-width:min(380px, 80%); max-height:110px; object-fit:contain; object-position:left bottom; filter:drop-shadow(0 6px 24px rgba(0,0,0,.6)); }
    .logo b { font-size:40px; line-height:1.05; font-weight:calc(800 + var(--halcyon-weight-shift, 0)); letter-spacing:-.02em; text-shadow:0 4px 30px rgba(0,0,0,.5); } .logo:has(img) b { display:none; }
    .meta { display:flex; flex-wrap:wrap; align-items:center; gap:8px; font-size:13px; color:#c9cede; font-weight:calc(550 + var(--halcyon-weight-shift, 0)); } .meta .dt { width:3px; height:3px; border-radius:50%; background:#6c7488; display:inline-block; }
    .star { display:inline-flex; align-items:center; gap:3px; margin-left:4px; padding:2px 8px; border-radius:7px; background:rgba(245,197,24,.16); color:#f5d76e; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:14px; }
    .epl { font-size:14px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); color:#fff; }
    .sum { margin:0; max-width:560px; font-size:13.5px; line-height:1.55; color:#b9bfcd; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
    .hx .pr { width:100%; max-width:420px; height:5px; border-radius:99px; background:rgba(255,255,255,.18); overflow:hidden; } .hx .pr i { display:block; height:100%; border-radius:inherit; background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
    .hx > small { font-size:12px; margin-top:-6px; color:var(--halcyon-muted, #9aa3b5); }
    .btns { display:flex; flex-wrap:wrap; gap:10px; margin-top:4px; }
    .btns button { display:inline-flex; align-items:center; gap:7px; height:48px; padding:0 16px; border-radius:calc(16px * var(--halcyon-round, 1)); font-size:13.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:20px; }
    .btns .go { gap:8px; padding:0 22px 0 16px; background:#fff; color:#0d1016; font-size:15px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:24px; box-shadow:var(--halcyon-control-shadow, 0 10px 30px rgba(0,0,0,.35)); } .btns .go small { font-size:12px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:#5d6576; }
    .btns .sec { background:rgba(255,255,255,.12); color:#fff; backdrop-filter:blur(12px); } .btns .sec.warn { background:rgba(255,72,96,.28); color:#ffd7dc; }
    .btns .go.busy { opacity:.85; pointer-events:none; } .btns .go.busy ha-icon { animation:hx-spin 1s linear infinite; } @keyframes hx-spin { to { transform:rotate(360deg); } }
    .mpg .toast { position:sticky; bottom:12px; align-self:center; margin:14px auto 0; width:max-content; max-width:calc(100% - 24px); display:flex; align-items:center; gap:9px; padding:11px 18px; border-radius:calc(999px * var(--halcyon-round, 1));
      background:color-mix(in srgb, var(--halcyon-surface-2, #1c2030) 92%, transparent); backdrop-filter:blur(calc(18px * var(--halcyon-blur, 1))); -webkit-backdrop-filter:blur(calc(18px * var(--halcyon-blur, 1))); border:1px solid var(--halcyon-line, rgba(255,255,255,.1)); font-size:13.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); box-shadow:0 12px 30px rgba(0,0,0,.3); z-index:3; }
    .mpg .toast ha-icon { color:var(--halcyon-accent, var(--primary-color)); --mdc-icon-size:20px; }
    .hero .poster { flex:none; width:180px; aspect-ratio:2/3; border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.08); transform:rotate(1.5deg); background:#1c212b; }
    .hero .poster img { width:100%; height:100%; object-fit:cover; display:block; }
    .chips { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:-4px; }
    .chips button { display:inline-flex; align-items:center; gap:7px; height:34px; padding:0 14px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0));
      background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .chips button small { font-size:11px; padding:1px 7px; border-radius:99px; background:color-mix(in srgb, currentColor 12%, transparent); }
    .chips button.cur { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    .mpg h3 { margin:0 2px 12px; font-size:16px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); }
    .mpg .grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(250px, 1fr)); gap:16px; } .mpg .grid.ps { grid-template-columns:repeat(auto-fill, minmax(140px, 1fr)); }
    .it { cursor:pointer; min-width:0; outline:none; }
    .im { position:relative; aspect-ratio:16/9; border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; display:grid; place-items:center; background:color-mix(in srgb, currentColor 8%, transparent); box-shadow:0 0 0 1px color-mix(in srgb, currentColor 7%, transparent); }
    .ps .im { aspect-ratio:2/3; } .im .ph { --mdc-icon-size:30px; opacity:.35; }
    .im img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; z-index:1; }
    .it:not(.ps) .im::after { content:""; position:absolute; inset:0; z-index:1; background:linear-gradient(0deg, color-mix(in srgb, var(--halcyon-shade, rgb(0,0,0)) 55%, transparent), transparent 50%); }
    .it.cur .im { box-shadow:0 0 0 2px var(--halcyon-accent, var(--primary-color)); }
    .wp { position:absolute; z-index:3; right:10px; bottom:12px; display:grid; place-items:center; width:40px; height:40px; border-radius:50%; background:rgba(255,255,255,.95); color:#0d1016; --mdc-icon-size:22px; box-shadow:var(--halcyon-control-shadow, 0 8px 20px rgba(0,0,0,.4)); opacity:0; }
    .it:hover .wp, .it.cur .wp, .it:focus-visible .wp { opacity:1; }
    .im .live.sm { position:absolute; z-index:3; left:10px; top:10px; font-size:10.5px; padding:4px 9px; }
    .im .bar { position:absolute; z-index:2; left:12px; right:60px; bottom:16px; height:4px; border-radius:99px; background:rgba(255,255,255,.25); overflow:hidden; } .im .bar i { display:block; height:100%; border-radius:inherit; background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
    .ps .ok { position:absolute; z-index:2; top:8px; right:8px; width:24px; height:24px; border-radius:50%; display:grid; place-items:center; background:rgba(79,209,139,.9); color:#0d1016; --mdc-icon-size:16px; }
    .it .tx { display:flex; flex-direction:column; gap:2px; padding:10px 2px 0; min-width:0; }
    .it .tx b { font-size:14px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .it .tx span { font-size:12px; opacity:.75; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .it .tx em { font-style:normal; font-size:11.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .none { padding:24px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    @container (max-width: 760px) { .hero { min-height:0; padding:150px 18px 20px; border-radius:calc(20px * var(--halcyon-round, 1)); } .hero .bg img { object-position:center top; }
      .hero .bg::after { background:linear-gradient(0deg, color-mix(in srgb, var(--halcyon-shade, rgb(9,11,16)) 97%, transparent) 0%, color-mix(in srgb, var(--halcyon-shade, rgb(9,11,16)) 85%, transparent) 45%, color-mix(in srgb, var(--halcyon-shade, rgb(9,11,16)) 25%, transparent) 80%, color-mix(in srgb, var(--halcyon-shade, rgb(9,11,16)) 10%, transparent) 100%); }
      .hero .poster { display:none; } .logo img { max-height:80px; } .logo b { font-size:30px; } .sum { font-size:13px; } }
    ha-card:has(.mpg) { container-type:inline-size; }
    .wrap { position:relative; height:100%; box-sizing:border-box; padding:16px; display:flex; gap:18px; align-items:center; }
    .blur { position:absolute; inset:-30px; z-index:-1; background-size:cover; background-position:center; filter:blur(36px) saturate(1.4); opacity:var(--halcyon-media-blur, .55); }
    .art { color:#fff; } .art::after { content:""; position:absolute; inset:0; z-index:-1; background:linear-gradient(90deg, color-mix(in srgb, var(--halcyon-media-shade, var(--halcyon-shade, rgb(0,0,0))) 66%, transparent), color-mix(in srgb, var(--halcyon-media-shade, var(--halcyon-shade, rgb(0,0,0))) 42%, transparent)); }
    .art .muted { color:rgba(255,255,255,.9); }
    .cover { flex:none; width:clamp(96px, 30%, 150px); aspect-ratio:1; border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; display:grid; place-items:center;
      background:var(--halcyon-surface-2, rgba(127,127,127,.15)); box-shadow:0 12px 30px rgba(0,0,0,.3); --mdc-icon-size:40px; }
    .cover img { width:100%; height:auto; aspect-ratio:1; object-fit:cover; display:block; } /* (a % height has no size to follow in the square box, so a tall poster showed its top, not its middle) */
    .info { min-width:0; flex:1; display:flex; flex-direction:column; gap:4px; }
    .who { display:flex; align-items:center; gap:6px; font-size:13px; --mdc-icon-size:16px; }
    .title { font-size:20px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .sub { font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .bar { height:4px; border-radius:2px; background:rgba(127,127,127,.3); margin:8px 0 2px; overflow:hidden; } .bar i { display:block; height:100%; background:currentColor; border-radius:2px; }
    .row { display:flex; align-items:center; gap:6px; margin-top:6px; }
    .ctl { flex:none; width:40px; height:40px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; --mdc-icon-size:22px; }
    .ctl:hover { background:rgba(127,127,127,.15); }
    .ctl.main { width:48px; height:48px; background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); --mdc-icon-size:26px; }
    .art .ctl.main { background:#fff; color:#111; }
    /* the slider shrinks first and is left out when there's no room for it */
    .row { min-width:0; container-type:inline-size; } .vol { min-width:0; }
    @container (max-width:190px) { .vol { display:none; } }
    .vol { flex:1; max-width:160px; height:36px; margin-left:8px; accent-color:currentColor; cursor:pointer; }
  `;

  // ---------- Favourites: pictures of playlists, stations and albums; a tap asks which speaker plays it
  // favorites: [{ name, media (what the editor's media field saves) or media_content_id + media_content_type, image, target, speakers, enqueue }]
  // speakers: the speakers to choose from (empty: every player that can play media); target on a favourite plays it there straight away
  const FAV_LAST = "halcyon-favorites-last";
  const favIds = (x) => ids([].concat(x || []));
  // players that can play media (feature 512): a TV's other integrations (ADB, a YouTube status player) can't
  const PLAYERS = { entity: { multiple: true, filter: { domain: "media_player", supported_features: [512, 2048] } } };
  const FAV_TYPES = [{ value: "music", label: "Music or a radio stream (music)" }, { value: "playlist", label: "Playlist (playlist)" }, { value: "video", label: "Video (video)" },
    { value: "url", label: "A link the TV opens in its app (url)" }, { value: "channel", label: "TV channel (channel)" }];
  // a favourite without a picture shows its platform's logo, found from its link, ID or Android TV app
  const FAV_BRANDS = [[/youtu\.?be|tizentube/i, "mdi:youtube", "#ff0033"], [/spotify/i, "mdi:spotify", "#1ed760"], [/netflix/i, "mdi:netflix", "#e50914"],
    [/twitch/i, "mdi:twitch", "#9146ff"], [/plex/i, "mdi:plex", "#e5a00d"], [/soundcloud/i, "mdi:soundcloud", "#ff5500"], [/music\.apple|apple\.com|com\.apple/i, "mdi:apple", ""],
    [/radio|icecast|shoutcast|stream\.|\.(mp3|aac|m3u8?|pls)(\?|$)/i, "mdi:radio", ""]];
  const favBrand = (id, type) => { const m = FAV_BRANDS.find(([re]) => re.test(String(id || "")) || re.test(String(type || ""))); return m ? { icon: m[1], color: m[2] } : null; };
  // Apps on TVs. Every TV integration opens apps its own way, so each app carries its id in each store.
  // A TV's own app list (its source list) is asked first; these ids are the fallback. Anything else typed in "app" is used as it is.
  const TV_APPS = {
    youtube: { name: "YouTube", android: "com.google.android.youtube.tv", roku: "837", tizen: "111299001912", webos: "youtube.leanback.v4", apple: "com.google.ios.youtube" },
    netflix: { name: "Netflix", android: "com.netflix.ninja", roku: "12", tizen: "3201907018807", webos: "netflix", apple: "com.netflix.Netflix" },
    spotify: { name: "Spotify", android: "com.spotify.tv.android", roku: "22297", tizen: "3201606009684", webos: "spotify-beehive", apple: "com.spotify.client" },
    prime: { name: "Prime Video", android: "com.amazon.amazonvideo.livingroom", roku: "13", tizen: "3201910019365", webos: "amazon", apple: "com.amazon.aiv.AIVApp" },
    disney: { name: "Disney+", android: "com.disney.disneyplus", roku: "291097", tizen: "3201901017640", webos: "com.disney.disneyplus-prod", apple: "com.disney.disneyplus" },
    plex: { name: "Plex", android: "com.plexapp.android", roku: "13535", tizen: "3201512006963", webos: "cdp-30", apple: "com.plexapp.plex" },
    twitch: { name: "Twitch", android: "tv.twitch.android.app", roku: "50539" },
    kodi: { name: "Kodi", android: "org.xbmc.kodi" },
  };
  const tvApp = (v) => { const t = String(v || "").trim(); if (!t) return null; const low = t.toLowerCase().replace(/[^a-z0-9]/g, "");
    const k = Object.keys(TV_APPS).find((x) => x === low || TV_APPS[x].name.toLowerCase().replace(/[^a-z0-9]/g, "") === low || Object.values(TV_APPS[x]).includes(t));
    return k ? { key: k, ...TV_APPS[k] } : { key: "", name: t, raw: t }; };
  const ytIds = (t) => ({ v: (/(?:[?&]v=|youtu\.be\/|\/shorts\/|\/live\/|\/embed\/)([\w-]{11})/.exec(t) || [])[1], l: (/[?&]list=([\w-]+)/.exec(t) || [])[1] });
  // How one player plays one favourite: { s: "domain.service", d: data } and maybe a note on what it can't do, or { err }.
  const tvRoute = (h, eid, f) => {
    const st = h.states[eid], plat = h.entities?.[eid]?.platform || "", feat = st?.attributes.supported_features || 0, who = st?.attributes.friendly_name || eid;
    if (!st) return { err: say("fav.gone", { name: eid }) };
    const id = String(f.id || ""), yt = /youtu\.?be/i.test(id) ? { ...ytIds(id), ...(f.ytv && !ytIds(id).v ? { v: f.ytv } : {}) } : null;
    const app = tvApp(f.app || (f.type === "app" ? id : yt ? "youtube" : "")), pm = (type, cid, extra) => ({ s: "media_player.play_media", d: { entity_id: eid, media_content_type: type, media_content_id: cid, ...(extra ? { extra } : {}) } });
    const adb = (cmd) => ({ s: "androidtv.adb_command", d: { entity_id: eid, command: cmd } });
    // a link (not an app): start that video or stream where the TV can
    if (id && f.type !== "app") {
      if (yt && (yt.v || yt.l)) {
        if (plat === "cast") return pm("cast", JSON.stringify({ app_name: "youtube", media_id: yt.v || "", ...(yt.l ? { playlist_id: yt.l } : {}) }));
        if (plat === "roku" && yt.v) return pm("app", "837", { content_id: yt.v, media_type: "live" });
        if (plat === "androidtv") return adb(`am start -a android.intent.action.VIEW -d "${id.replace(/"/g, "")}"`);
        if (plat === "androidtv_remote" || plat === "apple_tv") return pm("url", id);
        if (!["webostv", "samsungtv", "roku"].includes(plat) && feat & 512) return pm(f.type, id);
      } else {
        if (plat === "androidtv" && /^https?:\/\//.test(id) && !/^(music|audio)/.test(f.type) && !/\.(mp3|aac|m3u8?|pls|ogg|flac)(\?|$)/i.test(id)) return adb(`am start -a android.intent.action.VIEW -d "${id.replace(/"/g, "")}"`);
        if (feat & 512) return pm(f.type, id);
        return { err: say("fav.no_links", { name: who }) };
      }
    }
    if (!app) return { err: say("fav.cant_play", { name: who }) };
    const only = yt ? { note: say("fav.only_youtube", { name: who }) } : {};
    // the TV's own app list comes first: it holds the names the TV itself uses
    const n = app.name.toLowerCase(), src = (st.attributes.source_list || []).find((x) => String(x).toLowerCase() === n) || (st.attributes.source_list || []).find((x) => String(x).toLowerCase().startsWith(n));
    if (src && feat & 2048) return { s: "media_player.select_source", d: { entity_id: eid, source: src }, ...only };
    const pick = (k) => app[k] || app.raw;
    if (plat === "androidtv_remote" && pick("android")) return { ...pm("app", pick("android")), ...only };
    if (plat === "androidtv" && pick("android")) return { s: "media_player.select_source", d: { entity_id: eid, source: pick("android") }, ...only };
    if (plat === "samsungtv" && pick("tizen")) return { ...pm("app", pick("tizen")), ...only };
    if (plat === "roku" && pick("roku")) return { ...pm("app", pick("roku")), ...only };
    if (plat === "apple_tv" && pick("apple")) return { ...pm("app", pick("apple")), ...only };
    if (plat === "webostv" && pick("webos")) return { s: "webostv.command", d: { entity_id: eid, command: "system.launcher/launch", payload: { id: pick("webos") } }, ...only };
    if (plat === "cast") return { err: say("fav.cast_cant_open", { app: app.name }) };
    return { err: feat & 2048 ? say("fav.cant_open_listed", { name: who, app: app.name }) : say("fav.cant_open", { name: who, app: app.name }) };
  };
  // players that can open an app: switching source (2048) is enough
  const APP_PICK = { select: { mode: "dropdown", custom_value: true, options: Object.values(TV_APPS).map((a) => ({ value: a.name, label: a.name })) } };
  const canApp = (st) => !!((st?.attributes.supported_features || 0) & (512 | 2048));
  // a favourite's tile, on the Favourites card and in a player's pop-up
  const FAV_CSS = `
    .fg { display:grid; grid-template-columns:repeat(auto-fill, minmax(var(--fs), 1fr)); gap:14px; }
    .fi { display:flex; flex-direction:column; gap:6px; min-width:0; text-align:left; padding:0; background:none; color:inherit; cursor:pointer; }
    .fi .im { position:relative; aspect-ratio:1; border-radius:calc(16px * var(--halcyon-round, 1)); overflow:hidden; display:grid; place-items:center; --mdc-icon-size:36px;
      background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); box-shadow:0 0 0 1px color-mix(in srgb, currentColor 7%, transparent); }
    .fi .im img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
    .fi .im[style*="--fav-brand"], dialog.fd header .ph[style*="--fav-brand"] { color:var(--fav-brand); background:color-mix(in srgb, var(--fav-brand) 14%, var(--halcyon-surface-2, rgba(127,127,127,.12))); }
    .fi .im[style*="--fav-brand"] { --mdc-icon-size:46px; }
    .fi .im img.sm, dialog.fd header img.sm { inset:22%; width:56%; height:56%; object-fit:contain; border-radius:calc(10px * var(--halcyon-round, 1)); }
    .fi .im:has(img:not(.sm)) > ha-icon { visibility:hidden; } .fi .im:has(img.sm) { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .fi.on .im { box-shadow:0 0 0 2px var(--halcyon-accent, var(--primary-color)); }
    .fi .im em { position:absolute; right:8px; bottom:8px; width:30px; height:30px; border-radius:50%; display:grid; place-items:center; --mdc-icon-size:18px;
      background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    .fi b { font-size:13.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; padding:0 2px; }
    .fi small { margin-top:-4px; padding:0 2px; font-size:12px; color:var(--halcyon-accent, var(--primary-color)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .fi:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:3px; border-radius:calc(16px * var(--halcyon-round, 1)); }`;
  // One list for the whole dashboard: a Favourites card with no list of its own shows the dashboard's. That is
  // halcyon: { favorites: [...] } at the top of the dashboard's configuration, or else the list of the first Favourites card that
  // has one. Read once for each configuration of the dashboard
  let FAV_SHARED = { cfg: null, raw: null, list: null, from: "", n: 0 }, FAV_ROOT = null;
  const favFull = (l) => Array.isArray(l) && l.some(plain);
  const favShared = () => {
    if (!FAV_ROOT?.isConnected) FAV_ROOT = glanceRoot() || null; // (the dashboard's own element stays while its page is open)
    const S = FAV_SHARED, L = FAV_ROOT?.lovelace, cfg = L?.config || null, raw = L?.rawConfig || null;
    if (S.cfg === cfg && S.raw === raw) return S;
    let list = [raw?.halcyon?.favorites, cfg?.halcyon?.favorites].find(favFull) || null, from = list ? "settings" : "";
    const look = (x, view) => { if (list || !x || typeof x !== "object") return;
      if (x.type === "custom:halcyon-favorites-card" && favFull(x.favorites)) { list = x.favorites; from = `view:${view}`; return; }
      for (const v of Array.isArray(x) ? x : Object.values(x)) look(v, view); };
    for (const v of Array.isArray(cfg?.views) ? cfg.views : []) look(v, plain(v) ? String(v.title || v.path || "") : "");
    return (FAV_SHARED = { cfg, raw, list, from, n: S.n + 1 });
  };
  class FavoritesCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-favorites-card", favorites: [] }; }
    static getConfigForm() {
      return { schema: [
        { name: "title", selector: { text: {} } },
        { name: "favorites", selector: LIST([["name", "Name", TXT], ["media", "Pick from your media", { media: {} }],
          ["media_content_id", "Or a link or ID", TXT], ["media_content_type", "What the link is", { select: { mode: "dropdown", custom_value: true, options: FAV_TYPES } }],
          ["app", "Or open an app on the TV", APP_PICK],
          ["image", "Picture", { media: { accept: ["image/*"], image_upload: true, hide_content_type: true } }],
          ["icon", "Icon when there's no picture", IC], ["target", "Always play on", PLAYERS], ["speakers", "Speakers to pick from", PLAYERS]], "name") },
        { name: "speakers", selector: PLAYERS },
        { name: "size", selector: { select: { mode: "dropdown", options: [{ value: "small", label: "Small" }, { value: "medium", label: "Medium" }, { value: "large", label: "Large" }] } } },
        { name: "group", selector: { boolean: {} } },
      ],
      computeLabel: (f) => ({ title: "Title", favorites: "Favourites", speakers: "Speakers to pick from", size: "Picture size", group: "Group speakers so they play in step" })[f.name],
      computeHelper: (f) => ({ title: "Empty: Favourites.", favorites: "Pick what to play from your media, type a link or ID, or open an app on a TV. What you pick brings its own picture unless you add one.",
        speakers: "Empty: every speaker and player that can play media.", size: "Empty: medium.",
        group: "With several speakers, the ones that can be grouped join the first. This changes their grouping until you change it back." })[f.name] };
    }
    static options = ["enqueue", "last_first"];
    // the editor shows one speaker as a list and a picture given as a link in the picture field
    static editorData(c) {
      if (!Array.isArray(c.favorites)) return {};
      return { favorites: c.favorites.map((f) => { if (!plain(f)) return f; const g = { ...f };
        if (typeof g.image === "string" && g.image) g.image = { media_content_id: g.image, media_content_type: "image/*" };
        for (const k of ["target", "speakers"]) if (typeof g[k] === "string") g[k] = [g[k]];
        return g; }) };
    }
    static editorSees = ["favorites"];
    // what the editor tells you before you find out on the sofa: players that need ADB, players that can't do what a favourite asks
    static editorNotes(c, h) {
      if (!favFull(c.favorites)) { const s = favShared(), n = (s.list || []).filter(plain).length, where = s.from === "settings" ? "It is in the dashboard's configuration, under halcyon: favorites." : s.from.slice(5) ? `It is the list of the Favourites card on ${s.from.slice(5)}: change it there.` : "It is the list of the dashboard's first Favourites card that has one: change it there.";
        return s.list ? [{ type: "info", title: "Shows the dashboard's list", text: `This card has no favourites of its own, so it shows the dashboard's ${n === 1 ? "one favourite" : `${n} favourites`}. ${where} Add a favourite here to give this card its own list.` }] : []; }
      if (!h || !Array.isArray(c.favorites)) return [];
      const out = new Map(), add = (type, text, title, fav, link) => { const n = out.get(text) || { type, text, title, link, favs: [] }; if (fav && !n.favs.includes(fav)) n.favs.push(fav); out.set(text, n); };
      const favs = c.favorites.filter(plain).map((f) => { const m = plain(f.media) ? f.media : {}; return { ...f, id: f.media_content_id || m.media_content_id || "", type: f.media_content_type || m.media_content_type || "music" }; });
      for (const f of favs) {
        const ps = [...new Set([...favIds(f.target), ...(favIds(f.speakers).length ? favIds(f.speakers) : favIds(c.speakers))])];
        for (const id of ps) {
          const st = h.states[id], plat = h.entities?.[id]?.platform, who = st?.attributes.friendly_name || id;
          if (plat === "androidtv") add("info", `${who} works over ADB (Android Debug Bridge). Keep debugging switched on in the TV's developer options. The first time, the TV asks you to allow Home Assistant: tick Always allow.`, "Needs ADB", "", ADB_DOCS);
          if (st && !canApp(st)) { add("warning", `${who} can't play or open apps from Home Assistant. Pick another player. A TV often has several, one for each integration, and only some of them can.`); continue; }
          if (!(f.id || f.app)) continue;
          const r = tvRoute(h, id, f), name = f.name || f.app || "A favourite";
          if (r.err) add("warning", r.err, "", name); else if (r.note) add("info", r.note, "", name);
          if (plat === "androidtv_remote" && (f.app || /youtu\.?be/i.test(f.id))) add("info", `${who} opens apps through the Android TV Remote. A link opens in the app the TV picks for it, so an app that replaces YouTube (such as SmartTube or TizenTube) may need its own player.`);
        }
      }
      return [...out.values()].map((n) => ({ ...n, text: n.favs.length ? `${n.text} For ${n.favs.length > 3 ? `${n.favs.slice(0, 3).join(", ")} and ${n.favs.length - 3} more` : n.favs.join(", ")}.` : n.text }));
    }
    static editorSave(config, old) {
      if (!Array.isArray(config.favorites)) return;
      const was = Array.isArray(old?.favorites) ? old.favorites : [], same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
      config.favorites = config.favorites.map((f, i) => { if (!plain(f)) return f; const g = { ...f }, o = plain(was[i]) ? was[i] : {};
        // the newer of the two wins: picking media drops a typed link, typing a link drops the picked media
        if (g.media_content_id && plain(g.media) && g.media.media_content_id) {
          if (!same(g.media, o.media)) { delete g.media_content_id; delete g.media_content_type; } else delete g.media;
        }
        if (!g.media_content_id) delete g.media_content_type;
        if (plain(g.media) && !g.media.media_content_id && !g.media.entity_id) delete g.media;
        if (plain(g.image) && typeof o.image === "string" && g.image.media_content_id === o.image) g.image = o.image; // a link stays a link
        if (plain(g.image) && !g.image.media_content_id) delete g.image;
        if (!g.name && plain(g.media) && g.media.metadata?.title) g.name = String(g.media.metadata.title); // the list in the editor shows names
        for (const k of ["target", "speakers"]) { if (Array.isArray(g[k]) && g[k].length === 1) g[k] = g[k][0]; if (Array.isArray(g[k]) && !g[k].length) delete g[k]; }
        return g; });
    }
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 4 }; }
    getCardSize() { return 3; }
    // its own list, or the dashboard's when it has none (a player's panel only ever has its own)
    _list() { return favFull(this._c.favorites) ? this._c.favorites : favShared().list || []; }
    _favs() { return (this._list ? this._list() : Array.isArray(this._c.favorites) ? this._c.favorites : []).filter(plain).map((f, i) => {
      const m = plain(f.media) ? f.media : {}, md = m.metadata || {};
      return { ...f, i, id: f.media_content_id || m.media_content_id || "", type: f.media_content_type || m.media_content_type || "music", name: f.name || md.title || say("fav.one"), thumb: md.thumbnail || "", brand: favBrand(`${f.app || ""} ${f.media_content_id || m.media_content_id || ""}`, f.media_content_type || m.media_content_type) };
    }).filter((f) => f.id || f.app).map((f) => f.id || !f.app ? f : { ...f, name: f.name === say("fav.one") ? tvApp(f.app).name : f.name }); }
    // every speaker that can play media (feature 512), unless the card or the favourite lists its own
    _speakers(f) {
      const own = favIds(f?.speakers).length ? favIds(f.speakers) : favIds(this._c.speakers);
      const can = (st) => (f?.app || f?.type === "app") ? canApp(st) : (st.attributes.supported_features & 512);
      const l = own.length ? own : statesOf(this._h, "media_player").filter((s) => can(s) && s.state !== "unavailable").map((s) => s.entity_id);
      const last = (() => { try { return localStorage.getItem(FAV_LAST); } catch { return null; } })();
      return this._c.last_first === false || !last || !l.includes(last) ? l : [last, ...l.filter((x) => x !== last)];
    }
    _deps() { const f = this._favs(); return [...new Set([...f.flatMap((x) => this._speakers(x)), ...f.flatMap((x) => favIds(x.target))])]; }
    _extra() { return `${this._open ?? ""}|${this._imgs ? Object.values(this._imgs).map((x) => x.url).join(",") : ""}|${favFull(this._c.favorites) ? "" : favShared().n}`; }
    // a picture: a link, or an upload (Home Assistant signs a link for it, asked again before it runs out)
    _img(v) {
      const id = typeof v === "string" ? v : v?.media_content_id; if (!id) return "";
      if (!/^media-source:\/\//.test(id)) return id;
      this._imgs ||= {}; const R = this._imgs[id];
      if (R && (R.url || Date.now() - R.at < 30e3) && !(R.url && Date.now() - R.at > 3e5)) return R.url || "";
      this._imgs[id] = { at: Date.now(), url: R?.url || "" };
      this._h.callWS({ type: "media_source/resolve_media", media_content_id: id, expires: 3600 })
        .then((r) => { this._imgs[id] = { at: Date.now(), url: r.url }; this._redraw(); }).catch(() => {});
      return this._imgs[id].url;
    }
    // which speakers are playing this favourite now
    _on(f) { const app = !f.id && f.app ? tvApp(f.app).name.toLowerCase() : "";
      return statesOf(this._h, "media_player").filter((s) => !["off", "standby", "unavailable"].includes(s.state)
        && (app ? [s.attributes.app_name, s.attributes.source].some((x) => String(x || "").toLowerCase() === app) : s.state === "playing" && s.attributes.media_content_id && s.attributes.media_content_id === f.id)).map((s) => s.entity_id); }
    // remember: the speaker picked last goes first next time (last_first: false keeps your order)
    async _play(f, targets, remember) {
      const t = favIds(targets); if (!t.length) return;
      const yt = /youtu\.?be/i.test(f.id || "") ? ytIds(f.id) : null;
      if (yt?.l && !yt.v && t.some((id) => ["cast", "roku"].includes(this._h.entities?.[id]?.platform))) {
        const v = /^RD[\w-]{11}$/.test(yt.l) ? yt.l.slice(2) : await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/playlist?list=${yt.l}`)}`)
          .then((r) => r.ok ? r.json() : {}).then((j) => (/\/vi\/([\w-]{11})\//.exec(j.thumbnail_url || "") || [])[1]).catch(() => undefined);
        if (v) f = { ...f, ytv: v };
      }
      if (remember) try { localStorage.setItem(FAV_LAST, t[0]); } catch {}
      this._fire("haptic", "light");
      const enq = f.enqueue ?? this._c.enqueue, err = (e) => this._fire("hass-notification", { message: e?.message || String(e) });
      // group: true joins the speakers that can be grouped (feature 524288) to the first, so they play in step; the rest each play it too
      const join = (f.group ?? this._c.group) === true && t.length > 1 && (this._s(t[0])?.attributes.supported_features & 524288)
        ? t.slice(1).filter((id) => this._s(id)?.attributes.supported_features & 524288) : [];
      // an app, or a link on a TV that needs its own way in (Cast, Roku, ADB...), goes player by player
      const own = new Map(t.map((id) => { const r = tvRoute(this._h, id, f); return [id, r.s === "media_player.play_media" && r.d.media_content_id === f.id && r.d.media_content_type === f.type ? null : r]; }));
      for (const [, r] of own) if (r) (r.err ? Promise.reject(new Error(r.err)) : this._h.callService(r.s.split(".")[0], r.s.split(".")[1], r.d)).catch(err);
      const plain = t.filter((id) => !own.get(id)); if (!plain.length) return;
      const play = (ent) => this._h.callService("media_player", "play_media", { entity_id: ent.length === 1 ? ent[0] : ent, media_content_id: f.id, media_content_type: f.type, ...(enq ? { enqueue: enq } : {}) });
      const j = join.filter((id) => plain.includes(id)), rest = plain.filter((id) => id !== plain[0] && !j.includes(id));
      (j.length && plain[0] === t[0] ? this._h.callService("media_player", "join", { entity_id: t[0], group_members: j }).then(() => play([t[0], ...rest])) : play(plain)).catch(err);
    }
    _act(act, el) {
      const f = this._favs().find((x) => x.i === +el.dataset.i);
      if (act === "fav" && f) { if (favIds(f.target).length) return this._play(f, f.target); this._open = f.i; this._multi = false; this._sel = new Set(); this._redraw(); this._dlg(); }
      // in the list: a tap plays there; Pick several ticks speakers first; Everywhere plays on all of them
      else if (act === "favto" && f) {
        if (this._multi) { const e = el.dataset.e; this._sel.has(e) ? this._sel.delete(e) : this._sel.add(e); this._dlg(); }
        else { this._play(f, el.dataset.e, true); this._shut(); } }
      else if (act === "favmulti") { this._multi = !this._multi; this._sel = new Set(); this._dlg(); }
      else if (act === "favall" && f) { this._play(f, this._speakers(f).filter((id) => this._s(id))); this._shut(); }
      else if (act === "favgo" && f && this._sel?.size) { this._play(f, this._speakers(f).filter((id) => this._sel.has(id)), true); this._shut(); }
      else if (act === "favx") this._shut();
    }
    _shut() { this.shadowRoot.querySelector("dialog.fd")?.close(); }
    // the speaker list: a dialog of its own, so it stays open while the card redraws
    _dlg() {
      const f = this._favs().find((x) => x.i === this._open); if (!f) return;
      let d = this.shadowRoot.querySelector("dialog.fd");
      if (!d) { d = document.createElement("dialog"); d.className = "fd"; d.setAttribute("data-keep", "");
        d.addEventListener("close", () => { this._open = null; d.remove(); });
        d.addEventListener("click", (ev) => { if (ev.target === d) d.close(); });
        this.shadowRoot.append(d); }
      this._dlgFill(d, f);
      if (!d.open) { d.showModal(); backCloses(d, () => d.close()); }
    }
    _dlgFill(d, f) {
      const on = this._on(f), pic = this._img(f.image) || f.thumb;
      d.setAttribute("aria-label", say("fav.play_name_on", { name: f.name })); d.classList.toggle("multi", !!this._multi);
      d.innerHTML = `<header tabindex="-1" autofocus><span class="ph"${!f.icon && f.brand?.color ? ` style="--fav-brand:${f.brand.color}"` : ""}><ha-icon icon="${esc(f.icon || f.brand?.icon || "mdi:music")}"></ha-icon>${pic ? `<img src="${esc(pic)}" alt="" onload="if(this.naturalWidth<120)this.classList.add('sm')" onerror="this.remove()">` : ""}</span>
        <span class="tx"><small>${say("fav.play_on")}</small><b>${esc(f.name)}</b></span><button class="x" data-act="favx" aria-label="${say("close")}"><ha-icon icon="mdi:close"></ha-icon></button></header>
        <div class="sp">${this._speakers(f).map((id) => { const s = this._s(id); if (!s) return ""; const a = s.attributes;
          const line = on.includes(id) ? say("fav.this") : s.state === "playing" ? (a.media_title ? say("playing_name", { name: a.media_title }) : say("playing")) : s.state === "paused" ? say("paused") : ["off", "standby"].includes(s.state) ? say("off") : say("fav.free");
          const tick = this._multi && this._sel?.has(id);
          return `<button data-act="favto" data-i="${f.i}" data-e="${esc(id)}" class="${on.includes(id) ? "cur" : ""} ${tick ? "tick" : ""}" ${this._multi ? `role="checkbox" aria-checked="${tick}"` : ""}><ha-state-icon data-e="${esc(id)}"></ha-state-icon><span class="tx"><b>${esc(this._name(id))}</b><small>${esc(line)}</small></span>
            <ha-icon class="go" icon="${this._multi ? (tick ? "mdi:checkbox-marked-circle" : "mdi:checkbox-blank-circle-outline") : "mdi:play"}"></ha-icon></button>`; }).join("") || `<p class="none">${say("fav.no_speakers")}</p>`}</div>
        ${this._speakers(f).filter((id) => this._s(id)).length > 1 ? `<footer>${this._multi
          ? `<button class="sec" data-act="favmulti" data-i="${f.i}">${say("back")}</button><button class="pri" data-act="favgo" data-i="${f.i}" ${this._sel?.size ? "" : "disabled"}><ha-icon icon="mdi:play"></ha-icon>${this._sel?.size ? say("fav.play_on_n", { n: this._sel.size }) : say("fav.pick")}</button>`
          : `<button class="sec" data-act="favmulti" data-i="${f.i}"><ha-icon icon="mdi:checkbox-multiple-marked-circle-outline"></ha-icon>${say("fav.several")}</button><button class="sec" data-act="favall" data-i="${f.i}"><ha-icon icon="mdi:speaker-multiple"></ha-icon>${say("fav.everywhere")}</button>`}</footer>` : ""}`;
      d.querySelectorAll("ha-state-icon").forEach((el) => { el.hass = this._h; el.stateObj = this._s(el.dataset.e); });
    }
    // only: the players that count as playing it (empty: any)
    _favTiles(F, only) {
      return `<div class="fg">${F.map((f) => { const pic = this._img(f.image) || f.thumb, on = this._on(f).filter((id) => !only || only(f).includes(id)), who = on.filter((id) => id !== this._c.entity);
          return `<button class="fi ${on.length ? "on" : ""}" data-act="fav" data-i="${f.i}" aria-label="${esc(say("play_name", { name: f.name }))}"><span class="im"${!f.icon && f.brand?.color ? ` style="--fav-brand:${f.brand.color}"` : ""}><ha-icon icon="${esc(f.icon || f.brand?.icon || "mdi:music")}"></ha-icon>${pic ? `<img src="${esc(pic)}" alt="" loading="lazy" onload="if(this.naturalWidth<200)this.classList.add('sm')" onerror="this.remove()">` : ""}
            ${on.length ? `<em><ha-icon icon="mdi:volume-high"></ha-icon></em>` : ""}</span><b>${esc(f.name)}</b>${who.length ? `<small>${esc(who.map((id) => this._name(id)).join(", "))}</small>` : ""}</button>`; }).join("")}</div>`;
    }
    _html() {
      const F = this._favs();
      if (this._open != null) { const d = this.shadowRoot.querySelector("dialog.fd"), f = F.find((x) => x.i === this._open); if (d && f) queueMicrotask(() => this._dlgFill(d, f)); }
      const size = { small: 96, large: 170 }[this._c.size] || 128;
      return `<div class="fav" style="--fs:${size}px">${this._c.title === "" ? "" : `<h3>${esc(this._c.title || say("fav.title"))}</h3>`}
        ${F.length ? this._favTiles(F)
        : `<p class="none">${say("fav.empty")}</p>`}</div>`;
    }
  }
  FavoritesCard.css = `
    .fav { padding:calc(18px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:12px; }
    .fav h3 { margin:0 2px; font-size:16px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); }
    ${FAV_CSS}
    .fav .none, dialog.fd .none { margin:0; padding:6px 2px; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    dialog.fd { width:min(420px, calc(100vw - 24px)); max-height:min(640px, calc(100vh - 40px)); box-sizing:border-box; padding:16px; border:0; overflow:auto;
      border-radius:calc(24px * var(--halcyon-round, 1)); background:var(--halcyon-surface, var(--card-background-color, #1c1f27)); color:var(--halcyon-text, var(--primary-text-color));
      box-shadow:0 30px 80px rgba(0,0,0,.45); }
    dialog.fd::backdrop { background:rgba(0,0,0,.5); backdrop-filter:blur(calc(6px * var(--halcyon-blur, 1))); }
    dialog.fd header { display:flex; align-items:center; gap:12px; margin-bottom:12px; outline:none; }
    dialog.fd header .ph { position:relative; flex:none; width:52px; height:52px; border-radius:calc(12px * var(--halcyon-round, 1)); overflow:hidden; display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    dialog.fd header .ph img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; } dialog.fd header .ph:has(img:not(.sm)) > ha-icon { visibility:hidden; }
    dialog.fd .tx { flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; }
    dialog.fd .tx small { font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    dialog.fd .tx b { font-size:17px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    dialog.fd .x { flex:none; width:40px; height:40px; border-radius:50%; display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:inherit; }
    dialog.fd .sp { display:flex; flex-direction:column; gap:8px; }
    dialog.fd .sp button { display:flex; align-items:center; gap:12px; min-height:56px; padding:8px 14px; border-radius:calc(16px * var(--halcyon-round, 1)); text-align:left; color:inherit;
      background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:22px; }
    dialog.fd .sp button.cur { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 22%, transparent); }
    dialog.fd .sp .go { opacity:.7; }
    dialog.fd .sp button.tick { box-shadow:inset 0 0 0 2px var(--halcyon-accent, var(--primary-color)); } dialog.fd .sp button.tick .go { opacity:1; color:var(--halcyon-accent, var(--primary-color)); }
    dialog.fd footer { display:flex; gap:8px; margin-top:12px; } dialog.fd footer button { flex:1; display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:44px; padding:0 14px;
      border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:13.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:19px; color:inherit; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    dialog.fd footer .pri { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); } dialog.fd footer .pri:disabled { opacity:.5; }
  `;

  const MODE_ICONS = [[/home|welcome|arriv/i, "mdi:home-heart"], [/movie|cinema|tv|film/i, "mdi:movie-open-outline"], [/night|sleep|bed/i, "mdi:weather-night"],
    [/away|leav|out/i, "mdi:door-open"], [/morning|wake/i, "mdi:weather-sunset-up"], [/dinner|eat|cook/i, "mdi:silverware-fork-knife"], [/relax|chill|read/i, "mdi:sofa-outline"],
    [/party/i, "mdi:party-popper"], [/work|focus/i, "mdi:laptop"], [/clean/i, "mdi:broom"], [/off|all off/i, "mdi:power"]];
  // what a button can say about its icons: its own, the one while it is on, and a small one that shows whether something else is on
  const MODE_LOOK = [["icon", "Icon", "Empty: the device's own, or one that fits the name."], ["icon_on", "Icon while on", "While the button is lit, or what it watches is on. Empty: the same icon."],
    ["indicator", "Show whether this is on", "A small icon on the button, such as for the automation a script turns on and off.", { entity: {} }],
    ["indicator_icon", "Small icon while that is on", "Empty: a tick."], ["indicator_icon_off", "Small icon while that is off", "Empty: an empty circle."]];
  // ---------- Modes: big buttons for scenes, scripts and switches, or for each option of a dropdown helper
  class ModesCard extends HalcyonCard {
    static getStubConfig(hass) {
      const sel = stub(hass, ["input_select", "select"], (s) => /mode/i.test(s.entity_id))[0];
      return sel ? { type: "custom:halcyon-modes-card", title: "Modes", entity: sel, columns: 2 } : { type: "custom:halcyon-modes-card", entities: stub(hass, ["scene", "script"]).slice(0, 4) };
    }
    // Icons in the editor: a fold-out for each button, or for each option of the dropdown, read from and saved into that item
    static iconRows(c, h) {
      if (c?.entities?.length) return (Array.isArray(c.entities) ? c.entities : []).map(item).map((x) => ({ of: x, name: x.name || h?.states[x.entity]?.attributes.friendly_name || x.entity || "" }));
      return (h?.states[c?.entity]?.attributes.options || []).map((o) => { const v = c.options?.[o], x = typeof v === "string" ? { name: v } : v || {}; return { of: x, key: o, name: x.name || o }; });
    }
    static editorData(c, h) { return Object.fromEntries(this.iconRows(c, h).map((x, i) => [`ed_icons_${i}`, Object.fromEntries(MODE_LOOK.filter(([k]) => x.of[k] != null).map(([k]) => [k, x.of[k]]))])); }
    static editorSave(config, old, h) {
      const rows = this.iconRows(old, h), was = this.editorData(old, h), same = JSON.stringify(ids(config.entities)) === JSON.stringify(ids(old?.entities));
      rows.forEach((x, i) => {
        const key = `ed_icons_${i}`, v = config[key]; delete config[key];
        if (!v || !same || !MODE_LOOK.some(([k]) => (v[k] || "") !== (was[key][k] || ""))) return;
        const o = { ...x.of }; for (const [k] of MODE_LOOK) if (v[k]) o[k] = v[k]; else delete o[k];
        if (x.key === undefined) config.entities = config.entities.map((e, n) => (n !== i ? e : Object.keys(o).length === 1 ? o.entity : o));
        else { const { [x.key]: gone, ...rest } = config.options || {}, n = Object.keys(o); config.options = n.length ? { ...rest, [x.key]: n.join() === "name" ? o.name : o } : rest; if (!Object.keys(config.options).length) delete config.options; }
      });
    }
    static getConfigForm(c, h) {
      const rows = c ? this.iconRows(c, h) : [], data = c ? this.editorData(c, h) : {}, set = (i) => Object.keys(data[`ed_icons_${i}`]).length;
      return { schema: [{ name: "title", selector: { text: {} } },
        { name: "entities", selector: { entity: { multiple: true, domain: ["scene", "script", "input_boolean", "switch", "automation", "button", "input_button"] } } },
        { name: "entity", selector: { entity: { domain: ["input_select", "select"] } } },
        { name: "style", selector: { select: { mode: "dropdown", options: [{ value: "panel", label: "Buttons in a panel" }, { value: "compact", label: "Slim buttons in a panel" }, { value: "chips", label: "One row of pills" }] } } },
        { name: "columns", selector: { number: { min: 1, max: 6, mode: "slider" } } },
        ...(rows.length ? [{ type: "expandable", name: "", title: "Icons", icon: "mdi:emoticon-outline", count: rows.reduce((n, x, i) => n + set(i), 0), schema: rows.map((x, i) => ({ type: "expandable", name: `ed_icons_${i}`, title: x.name, count: set(i),
          schema: MODE_LOOK.map(([name, label, helper, selector = { icon: {} }]) => ({ name, label, helper, selector })) })) }] : []),
        { type: "expandable", name: "", title: "Text on the buttons", icon: "mdi:format-text", schema: [
          { name: "subtitles", selector: { text: { multiline: true } } },
          { name: "options", selector: { object: {} } },
        ] }],
        computeLabel: (s) => ({ title: "Title", entities: "Buttons", entity: "Or a dropdown helper", subtitles: "Line under each button",
          columns: "Buttons per row", style: "Style", options: "Names for the dropdown's options" })[s.name],
        computeHelper: (s) => ({ title: "Optional.", entities: "Scenes, scripts or switches.", entity: "One button for each of its options, the current one lit.",
          subtitles: "One line per button, in order.", columns: "Empty: all in one row, or as many as fit with slim buttons.", style: "Empty: buttons in a panel.", options: "Such as All Record: 24/7." })[s.name] };
    }
    getGridOptions() { return this._c?.style === "compact" ? { columns: 12, rows: "auto", min_columns: 6 } : { columns: 12, rows: 2, min_columns: 6, min_rows: 2 }; }
    _deps() { return [this._c.entity, ...ids(this._c.entities), ...[...(this._c.entities || []), ...Object.values(this._c.options || {})].flatMap((x) => [x?.when_entity, x?.indicator])].filter(Boolean); }
    // after, before: "HH:MM"; after later than before goes past midnight. YAML can read an unquoted 10:00 as 600, which is its minutes
    _mins(t) { const m = /^(\d{1,2}):(\d{2})/.exec(String(t ?? "")); return typeof t === "number" ? t : m ? +m[1] * 60 + +m[2] : null; }
    _timed() { return (this._c.entities || []).some((x) => this._mins(x?.after) != null || this._mins(x?.before) != null); }
    _due(x) {
      const a = this._mins(x.after), b = this._mins(x.before), d = new Date(), n = d.getHours() * 60 + d.getMinutes();
      return a != null && b != null && a > b ? n >= a || n < b : (a == null || n >= a) && (b == null || n < b);
    }
    _extra() { const d = new Date(); return this._timed() ? `${d.getHours()}:${d.getMinutes()}` : ""; }
    connectedCallback() { clearInterval(this._t); this._t = setInterval(() => { if (this._c && this._timed()) this._paint(); }, 5000); }
    disconnectedCallback() { this._untext(); clearInterval(this._t); }
    // with every button hidden by its conditions the card steps aside, and Home Assistant closes the gap. It stays on the page to come back.
    // While the dashboard is edited it always shows
    connectedWhileHidden = true;
    set preview(v) { if (v !== this._pv) { this._pv = v; if (this._h && this._c) this._redraw(); } }
    get preview() { return this._pv; }
    _away(v) {
      if (this.hidden === v) return;
      this.hidden = v; this._fire("card-visibility-changed", { value: !v });
    }
    // Home Assistant shows no message for a call from a custom card, so a button says itself whether it worked: why not, or "Ran ..." for what has no state to show it
    _toggle(id) {
      const p = super._toggle(id), name = this._name(id, (this._c.entities || []).map(item).find((x) => x.entity === id)?.name);
      Promise.resolve(p).then(() => { if (p && /^(script|scene|button|input_button)\./.test(id)) this._note(say("modes.ran", { name })); }, (e) => this._note(say("modes.failed", { name, error: e?.message || e?.error?.message || String(e) })));
      return p;
    }
    _note(message) { this._fire("hass-notification", { message }); }
    _act(act, el) { if (act === "opt") Promise.resolve(this._call(`${this._c.entity.split(".")[0]}.select_option`, { entity_id: this._c.entity, option: el.dataset.o })).catch((e) => this._note(say("modes.failed", { name: el.dataset.o, error: e?.message || String(e) }))); }
    _html() {
      const subs = String(this._c.subtitles || "").split("\n").map((x) => x.trim());
      const guess = (n) => MODE_ICONS.find(([k]) => k.test(n))?.[1];
      // x: the button's own settings. indicator: a small icon that shows whether another device is on
      const btn = (on, attrs, x, icon, name, sub) => {
        const w = this._s(x.indicator), lit = !!w && this._isOn(w), ic = ((on || lit) && x.icon_on) || icon;
        const ind = !w ? "" : `<ha-icon class="ind${lit ? " lit" : ""}" role="img" aria-label="${esc(`${this._name(x.indicator)}: ${this._state(w)}`)}" icon="${esc(lit ? x.indicator_icon || "mdi:check-circle" : x.indicator_icon_off || "mdi:circle-outline")}"></ha-icon>`;
        return `<button class="m ${on ? "on" : ""}" ${attrs}><span class="bubble">${ic ? `<ha-icon icon="${esc(ic)}"></ha-icon>` : this._icon(x.entity)}</span><span class="mt"><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>${ind}</button>`;
      };
      const sel = this._s(this._c.entity), own = this._c.options || {};
      // options: { "All Record": "24/7" } or { "All Record": { name: "24/7", icon: "mdi:record" } }
      const opt = (o) => (typeof own[o] === "string" ? { name: own[o] } : own[o] || {});
      // a dropdown and scripts together: the scripts run, and the one named like the dropdown's state is lit
      const buttons = sel && !this._c.entities?.length
        ? (sel.attributes.options || []).map((o, i) => btn(sel.state === o, `data-act="opt" data-o="${esc(o)}"`, opt(o), opt(o).icon || guess(opt(o).name || o) || "mdi:circle-medium", opt(o).name || o, subs[i]))
        : (this._c.entities || []).map(item).filter((x) => x.entity).map((x, i) => {
          if (!this._when(x) || !this._due(x)) return "";
          const s = this._s(x.entity), name = this._name(x.entity, x.name);
          const on = this._hxState === "off" ? false : sel ? sel.state === (x.option || name) : ["switch", "input_boolean", "automation"].includes(x.entity.split(".")[0]) && s?.state === "on";
          const ic = x.icon || s?.attributes.icon || guess(this._name(x.entity, x.name));
          return btn(on, `data-act="toggle" data-e="${esc(x.entity)}"`, x, ic, name, x.secondary ?? subs[i]); }).filter(Boolean);
      // (also when visibility took them all out: this._given has them all)
      const none = !buttons.length && ids(this._given?.entities ?? this._c.entities).length > 0;
      this._away(none && !this._pv && !this._pk && !inPreview(this));
      if (none) return `<div class="empty muted">${say("modes.not_now")}</div>`;
      if (!buttons.length) return `<div class="empty muted">${say("modes.empty")}</div>`;
      const n = Math.max(1, Math.min(6, num(this._c.columns) || 2)), cols = this._c.columns ? ` cols c${n}" style="--cols:${n}` : "";
      // compact: slim buttons, two in a row at most on a phone; halcyon-ui.css keeps such a card as tall as they are there
      const slim = this._c.style === "compact"; this.toggleAttribute("slim", slim);
      if (this._c.style === "chips") return `<div class="row chips">${buttons.join("")}</div>`;
      if (slim) return `${this._c.title ? `<div class="h disp">${esc(this._c.title)}</div>` : ""}<div class="row slim" style="--few:${this._c.columns ? Math.min(2, n) : 2}; --many:${this._c.columns ? n : "auto-fit"}">${buttons.join("")}</div>`;
      return `${this._c.title ? `<div class="h disp">${esc(this._c.title)}</div>` : ""}<div class="row${cols}">${buttons.join("")}</div>`;
    }
  }
  ModesCard.css = `
    :host([hidden]) { display:none !important; }
    ha-card { padding:calc(18px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; container-type:inline-size; }
    .h { font-size:18px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); padding:0 2px; }
    /* many buttons in a narrow card: icon over a one-line name, so nothing spills out of its button */
    @container (max-width:380px) { .row.cols.c3 .m, .row.cols.c4 .m, .row.cols.c5 .m, .row.cols.c6 .m { flex-direction:column; justify-content:center; text-align:center; gap:4px; padding:8px 6px; } }
    @container (max-width:560px) { .row.cols.c4 .m, .row.cols.c5 .m, .row.cols.c6 .m { flex-direction:column; justify-content:center; text-align:center; gap:4px; padding:8px 6px; } }
    @container (max-width:380px) { .row.cols.c3 .m .mt { align-items:center; max-width:100%; } }
    @container (max-width:560px) { .row.cols.c4 .m .mt, .row.cols.c5 .m .mt, .row.cols.c6 .m .mt { align-items:center; max-width:100%; } }
    .row.cols .m .mt b { overflow:hidden; max-width:100%; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow-wrap:anywhere; }
    @container (max-width:560px) { .row.cols.c4 .m .mt small, .row.cols.c5 .m .mt small, .row.cols.c6 .m .mt small { display:none; } }
    .row { flex:1; display:grid; grid-auto-flow:column; grid-auto-columns:minmax(120px, 1fr); gap:10px; overflow-x:auto; overflow-y:hidden; scrollbar-width:none; }
    .m { display:flex; flex-direction:column; justify-content:space-between; gap:12px; padding:12px; border-radius:calc(18px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); box-shadow:var(--halcyon-button-shadow, none); min-height:84px; min-width:0; }
    .row.cols { grid-auto-flow:row; grid-template-columns:repeat(var(--cols), minmax(0, 1fr)); grid-auto-rows:minmax(48px, 1fr); overflow:visible; }
    .row.cols .m { flex-direction:row; align-items:center; justify-content:flex-start; gap:12px; min-height:48px; padding:10px 16px; }
    .row.cols .bubble { width:auto; height:auto; background:none; color:inherit; }
    .mt { display:flex; flex-direction:column; min-width:0; line-height:1.25; }
    /* indicator: in the corner of a tall button, at the end of a flat one */
    .m { position:relative; } .ind { flex:none; --mdc-icon-size:18px; color:var(--halcyon-muted, var(--secondary-text-color)); } .ind.lit { color:var(--halcyon-accent, var(--primary-color)); } .m.on .ind { color:inherit; }
    .row:not(.cols, .chips, .slim) .ind { position:absolute; top:12px; inset-inline-end:12px; } .row.cols .ind, .slim .ind { margin-inline-start:auto; }
    .mt b { font-size:15px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .mt small { font-size:12.5px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted, var(--secondary-text-color)); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
    .m.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); box-shadow:var(--halcyon-button-shadow, var(--halcyon-on-shadow, none)); } .m.on .bubble { background:rgba(255,255,255,.22); color:inherit; }
    .row.cols .m.on .bubble { background:none; }
    .m.on .mt small { color:inherit; }
    .m:active { transform:scale(.98); }
    /* one row in a tall card: the buttons grow to 152px, or to their words, then stay in the middle */
    .row:not(.cols, .chips, .slim) { grid-template-rows:minmax(84px, 1fr); align-items:center; }
    .row:not(.cols, .chips, .slim) > .m { height:100%; max-height:152px; min-height:min-content; }
    /* style: compact. The words get two lines: a name and its line under it, or a long name, which then takes the place of that line */
    ha-card:has(.slim) { gap:12px; }
    .row.slim { flex:none; grid-auto-flow:row; grid-template-columns:repeat(var(--many), minmax(min(170px, 100%), 1fr)); gap:8px; overflow:visible; }
    @container (max-width:560px) { .row.slim { grid-template-columns:repeat(var(--few), minmax(0, 1fr)); } }
    .slim .m { flex-direction:row; align-items:center; justify-content:flex-start; gap:10px; min-height:44px; padding:5px 12px; border-radius:calc(14px * var(--halcyon-round, 1)); --mdc-icon-size:20px; }
    .slim .m:only-child { grid-column:1 / -1; }
    .slim .bubble, .slim .m.on .bubble { flex:none; width:auto; height:auto; background:none; color:inherit; }
    .slim .mt { max-height:34px; overflow:hidden; }
    .slim .mt b { flex:none; font-size:14px; line-height:17px; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; overflow-wrap:anywhere; }
    .slim .mt small { flex:none; display:block; font-size:12px; line-height:17px; white-space:nowrap; text-overflow:ellipsis; }
    /* style: chips */
    ha-card:has(.chips) { background:none; border:0; box-shadow:none; backdrop-filter:none; -webkit-backdrop-filter:none; padding:0; overflow:visible; }
    .row.chips { display:flex; gap:10px; overflow-x:auto; overflow-y:hidden; scrollbar-width:none; padding:12px 8px 22px; margin:-12px -8px -22px; scroll-padding-inline:8px; }
    .row.chips::-webkit-scrollbar { display:none; }
    .chips .m { flex:none; flex-direction:row; align-items:center; justify-content:flex-start; min-height:0; height:38px; gap:7px; padding:0 calc(14px * var(--halcyon-pad, 1)) 0 calc(11px * var(--halcyon-pad, 1));
      /* a pill's ends are half its height (19px): roundness and corners square them off, and above that they stay round. There is no panel here, so look.corners shapes the pills */
      border-radius:calc(var(--halcyon-corners, min(var(--halcyon-pill, 999px), 19px)) * var(--halcyon-round, 1)); background:var(--halcyon-surface, var(--card-background-color)); border:var(--halcyon-line-width, 1px) solid var(--halcyon-line, rgba(127,127,127,.18)); font-size:14px; --mdc-icon-size:17px; }
    .chips .m.on { border-color:transparent; background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); } .chips .bubble { width:auto; height:auto; background:none !important; color:inherit; }
    .chips .mt small { display:none; } .chips .mt b { font-size:14px; }
  `;

  // ---------- Energy: today or this week, a bar for each day or hour, the cost, and which devices used it (Home Assistant's long-term statistics)
  const E_COLORS = ["var(--halcyon-accent, var(--primary-color))", "var(--halcyon-chart-green, #6fd3a8)", "var(--halcyon-chart-orange, #ffb36b)", "var(--halcyon-chart-cyan, #6fd3ff)", "var(--halcyon-chart-red, #ff7a90)", "var(--halcyon-chart-purple, #c79bff)", "var(--halcyon-chart-yellow, #f5d76e)", "var(--halcyon-chart-teal, #5ec4b6)"];
  // coloured reading tiles and a tip line, shared by the device panels and the energy page
  const TIP_CSS = `
    .tip { display:flex; align-items:center; gap:12px; padding:11px 13px; border-radius:calc(16px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--c) 12%, var(--halcyon-surface-2, rgba(127,127,127,.08))); }
    .tip > span { flex:none; width:40px; height:40px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--c); color:#10141c; --mdc-icon-size:21px; }
    .tip > div { display:flex; flex-direction:column; min-width:0; } .tip b { font-size:15.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .tip small { font-size:13px; color:var(--halcyon-text-2, var(--halcyon-muted)); } /* the second text colour: the muted one is too faint on the tinted box */
  `;
  const BENTO_CSS = `
    .bento { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
    .wb { position:relative; text-align:left; display:grid; grid-template-columns:minmax(0,1fr) auto; grid-template-rows:auto auto 1fr; column-gap:6px; padding:11px 13px; border-radius:calc(18px * var(--halcyon-round, 1)); color:#fff; overflow:hidden; box-shadow:inset 0 1px 0 rgba(255,255,255,.25); cursor:default; }
    .wb[data-act] { cursor:pointer; }
    .wb::before { content:""; position:absolute; inset:0; background:radial-gradient(120% 70% at 80% 0%, rgba(255,255,255,.28), transparent 60%); pointer-events:none; } .wb > * { position:relative; }
    /* a long title wraps onto a second line beside the gauge, so it neither runs under it nor cuts off at half the tile */
    .wb small { grid-column:1; grid-row:1; position:relative; z-index:1; font-size:12px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); line-height:1.25; overflow:hidden; overflow-wrap:break-word;
      display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; }
    .wb > b { grid-column:1; grid-row:2; font-size:22px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); letter-spacing:-.02em; line-height:1.2; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .wb > b i { font-style:normal; font-size:12px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    /* a long value (a range like 20–28.8°): smaller as the card narrows, so it fits beside the gauge */
    .wb > b.lng { font-size:clamp(18px, 4.8cqi, 22px); }
    /* words that don't fit one line (a programme such as "Cottons 40°") wrap to a second line, smaller, before they're cut */
    .wb > b.wrap, .bento .wb > b.wrap { white-space:normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; font-size:clamp(15px, 3.8cqi, 19px); line-height:1.12; }
    .wb > span { grid-column:1 / -1; grid-row:3; align-self:end; margin-top:6px; font-size:12px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .art { grid-column:2; grid-row:1 / 3; width:48px; height:46px; display:flex; align-items:center; justify-content:center; } .art svg { width:100%; height:100%; } .art .big { --mdc-icon-size:34px; opacity:.9; }
    /* each kind has its colour, or the theme's own for that kind (halcyon-tile-temp and so on); a theme with halcyon-art-bg gives every other tile but a warning that one colour */
    .wb { background:var(--hx-g, none), var(--wbt, var(--halcyon-art-bg, var(--wbg, var(--halcyon-surface-2, rgba(127,127,127,.14))))); } .wb.warn { background:var(--hx-g, none), var(--wbt, var(--wbg)); } .wb.idle { background-image:none; }
    .wb.temp { --wbt:var(--halcyon-tile-temp); --wbg:#d52a3a; } .wb.power { --wbt:var(--halcyon-tile-power); --wbg:#aa5520; } .wb.air { --wbt:var(--halcyon-tile-air); --wbg:#127a5a; }
    .wb.sky { --wbt:var(--halcyon-tile-sky); --wbg:#3462e6; } .wb.time { --wbt:var(--halcyon-tile-time); --wbg:#5a58da; } .wb.net { --wbt:var(--halcyon-tile-net); --wbg:#1c7689; }
    .wb.warn { --wbt:var(--halcyon-tile-warn); --wbg:#c1452f; } .wb.hum { --wbt:var(--halcyon-tile-hum); --wbg:#216ad4; } .wb.sun { --wbt:var(--halcyon-tile-sun); --wbg:#be4723; }
    .wb.wind { --wbt:var(--halcyon-tile-wind); --wbg:#8048e6; } .wb.rain { --wbt:var(--halcyon-tile-rain); --wbg:#b2317e; } .wb.own { --wbt:initial; --wbg:var(--c); }
    .wb.idle { --wbt:initial; --wbg:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:inherit; box-shadow:none; } .wb.idle::before { display:none; } .wb.idle > b, .wb.idle .art { opacity:.7; }
    .wb.idle .art svg { filter:invert(var(--halcyon-dark-invert, 0)); }
    /* the styled looks (Glass, Mono and the rest): a quiet tile keeps white text on the tile colour */
    @container style(--halcyon-style: glass) or style(--halcyon-style: mono) or style(--halcyon-style: mission) or style(--halcyon-style: tactile) or style(--halcyon-style: dot) or style(--halcyon-style: monochrome) or style(--halcyon-style: minimal) or style(--halcyon-style: condensed) { .wb.idle { color:#fff; } .wb.idle .art svg { filter:none; } }
  `;
  WeatherCard.css += BENTO_CSS + `
    .sw { display:flex; flex-direction:column; gap:12px; padding:calc(16px * var(--halcyon-pad, 1)); }
    .sw-head { display:flex; align-items:center; gap:12px; }
    .sw-head .ap { width:48px; height:48px; flex:none; border-radius:calc(15px * var(--halcyon-round, 1)); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:26px; }
    .sw-head .tt { flex:1; min-width:0; display:flex; flex-direction:column; } .sw-head small { font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); } .sw-head b { font-size:20px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); letter-spacing:-.01em; }
    .sw-head .x { width:40px; height:40px; flex:none; border:0; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:transparent; color:var(--halcyon-muted); cursor:pointer; --mdc-icon-size:20px; }
    .sw-list { display:flex; flex-direction:column; gap:6px; }
    .sw-d { display:grid; grid-template-columns:76px 24px 40px 30px 1fr 30px; align-items:center; gap:8px; height:48px; padding:0 14px; border:0; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12));
      font:inherit; font-size:14.5px; color:inherit; text-align:left; cursor:pointer; --mdc-icon-size:21px; }
    .sw-d:hover { background:color-mix(in srgb, var(--halcyon-hi, #fff) 7%, transparent); }
    .sw-d > span { font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .sw-d em { font-style:normal; font-size:12px; color:var(--halcyon-chart-cyan, #6fd3ff); }
    .sw-d i { font-style:normal; color:var(--halcyon-muted, var(--secondary-text-color)); text-align:right; font-variant-numeric:tabular-nums; } .sw-d i:last-child { color:inherit; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); text-align:left; }
    .sw-d.open { display:flex; flex-direction:column; align-items:stretch; gap:0; height:auto; padding:0; border-radius:calc(22px * var(--halcyon-round, 1)); overflow:hidden; cursor:default; margin:4px 0; }
    .sw-d.open:hover { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .sw-ban { position:relative; isolation:isolate; display:flex; justify-content:space-between; align-items:flex-end; gap:12px; height:118px; padding:14px 16px; background:#1a2130; border:0; font:inherit; color:#fff; text-align:left; cursor:pointer; overflow:hidden; }
    .sw-ban .bg { position:absolute; inset:0; background-color:#1a2130; background-size:cover; background-position:center; } .sw-ban .bg::before { display:none; }
    .sw-ban .bg::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg, color-mix(in srgb, var(--halcyon-shade, rgb(10,13,20)) 5%, transparent) 0%, color-mix(in srgb, var(--halcyon-shade, rgb(10,13,20)) 55%, transparent) 100%); }
    .sw-ban > :not(.bg) { position:relative; z-index:1; }
    .sw-dt { display:flex; flex-direction:column; gap:1px; min-width:0; text-shadow:0 1px 8px rgba(0,0,0,.45); } .sw-dt small { font-size:13px; color:#eef0f6; } .sw-dt b { font-size:22px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    .sw-dtemp { display:flex; flex-direction:column; align-items:flex-end; text-shadow:0 1px 10px rgba(0,0,0,.45); }
    .sw-dtemp b { font-size:50px; font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 600) + var(--halcyon-weight-shift, 0)); letter-spacing:-.05em; line-height:.95; } .sw-dtemp span { font-size:13px; color:#eef0f6; white-space:pre; }
    .sw-body { display:flex; flex-direction:column; gap:16px; padding:14px 16px 16px; }
    .sw-tip { display:flex; align-items:center; gap:12px; padding:10px 12px; border-radius:calc(16px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--c) 10%, color-mix(in srgb, var(--halcyon-hi, #fff) 3%, transparent)); }
    .sw-tip > span { flex:none; width:38px; height:38px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--c); color:#10141c; --mdc-icon-size:21px; }
    .sw-tip > div { display:flex; flex-direction:column; min-width:0; } .sw-tip b { font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .sw-tip small { font-size:12.5px; color:var(--halcyon-text-2, var(--halcyon-muted, var(--secondary-text-color))); }
    .sw-hours { display:flex; gap:2px; overflow-x:auto; overflow-y:hidden; scrollbar-width:none; margin:0 -16px; padding:0 16px; scroll-padding-inline:16px; scroll-snap-type:x proximity; }
    .sw-hours::after { content:""; flex:none; width:16px; } .sw-hours::-webkit-scrollbar { display:none; }
    .sw-hours > div { flex:none; width:50px; display:flex; flex-direction:column; align-items:center; gap:6px; padding:8px 0; border-radius:calc(14px * var(--halcyon-round, 1)); scroll-snap-align:start; --mdc-icon-size:22px; }
    .sw-hours > div.cur { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 14%, transparent); }
    .sw-hours span { font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); } .sw-hours b { font-size:15.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .sw-hours em { font-size:10.5px; font-style:normal; color:var(--halcyon-chart-cyan, #6fb8ff); margin-top:-3px; }
    .sw .wb.sun .art { width:48px; margin-right:-7px; } .sw .wb.rain .art { width:70px; flex-direction:column; }
    .dots { display:grid; grid-template-columns:repeat(var(--n), 1fr); gap:2px; width:100%; } .dots > div { display:flex; flex-direction:column; align-items:center; gap:2px; }
    .dots i { width:4px; height:4px; border-radius:50%; background:rgba(255,255,255,.22); } .dots i.on { background:#fff; box-shadow:0 0 6px rgba(255,255,255,.7); }
    .dots-x { display:flex; justify-content:space-between; width:100%; font-size:9px; opacity:.8; margin-top:3px; }
    .rng { position:relative; height:6px; border-radius:calc(6px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--halcyon-hi, #fff) 7%, transparent); }
    .rng b { position:absolute; top:0; bottom:0; border-radius:inherit; min-width:6px; }
    .sw-attr { font-size:11px; color:var(--halcyon-muted, var(--secondary-text-color)); text-align:center; opacity:.7; }
  `;
  // ---- grid carbon: how much CO2 a kWh from the grid stands for, such as from Electricity Maps
  // a level by the two limits (150 and 400 g/kWh when not given): its word, colour and icon
  const carbonLimits = (o) => { const clean = num(o?.clean_below, 150); return { clean, dirty: Math.max(clean, num(o?.dirty_above, 400)) }; };
  const carbonLevel = (g, L) => (!Number.isFinite(g) ? { key: "none", col: "#9aa3b2", icon: "mdi:molecule-co2" } : g < L.clean ? { key: "clean", col: "var(--halcyon-chart-green, #7ee2a8)", icon: "mdi:leaf" }
    : g <= L.dirty ? { key: "mixed", col: "var(--halcyon-chart-orange, #ffb36b)", icon: "mdi:transmission-tower" } : { key: "dirty", col: "var(--halcyon-chart-red, #ff7a90)", icon: "mdi:factory" });
  // a sensor in kg for each kWh, as grams
  const carbonScale = (s) => (/^\s*kg/i.test(s?.attributes.unit_of_measurement || "") ? 1000 : 1);
  const grams = (g) => (!Number.isFinite(g) ? "–" : g < 1000 ? `${fmt(g, g < 10 ? 1 : 0)} g` : `${fmt(g / 1000, g < 1e5 ? 1 : 0)} kg`);
  const pctOf = (s) => { const v = num(s?.state); return Number.isFinite(v) ? Math.round(Math.min(100, Math.max(0, v))) : NaN; };
  // grams of CO2 for hours of use: each hour's kWh times that hour's average; an hour without one takes the nearest hour that has it, else the reading now.
  // use: [[time, kWh]], means: a Map from time to g/kWh
  const carbonOf = (use, means, now) => {
    const known = [...means.keys()];
    return use.reduce((a, [t, v]) => { if (!(v > 0)) return a;
      const k = means.has(t) ? t : known.reduce((b, x) => (b == null || Math.abs(x - t) < Math.abs(b - t) ? x : b), null);
      return a + v * (k == null ? now : means.get(k)); }, 0);
  };
  class EnergyCard extends HalcyonCard {
    static options = ["statistic", "cost", "tariff", "entities"]; // options it reads that its editor doesn't show
    static getStubConfig(hass) { return { type: "custom:halcyon-energy-card", entity: stub(hass, ["sensor"], (s) => s.attributes.device_class === "energy")[0], power: stub(hass, ["sensor"], (s) => s.attributes.device_class === "power")[0] }; }
    static getConfigForm() {
      return { schema: [
        { type: "grid", name: "", schema: [{ name: "entity", selector: { entity: { domain: "sensor", device_class: "energy" } } },
          { name: "power", selector: { entity: { domain: "sensor", device_class: "power" } } }] },
        { name: "name", selector: { text: {} } },
        { name: "devices", selector: { entity: { multiple: true, domain: "sensor", device_class: "energy" } } },
        { type: "grid", name: "", schema: [{ name: "price", selector: { number: { min: 0, max: 10, step: 0.001, mode: "box" } } }, { name: "detail", selector: { boolean: {} } }] },
        { type: "expandable", name: "carbon", title: "Grid carbon", icon: "mdi:molecule-co2", schema: [
          { name: "entity", label: "Carbon intensity", helper: "In g/kWh, such as from Electricity Maps. On a whole page, empty: the one Electricity Maps gives you.", selector: { entity: { domain: "sensor" } } },
          { name: "fossil", label: "Share of fossil fuels", helper: "In %. Empty: the one from the same device.", selector: { entity: { domain: "sensor" } } },
          { name: "energy", label: "Energy from the grid", helper: "In kWh, for a home with solar panels. Empty: the energy meter above.", selector: { entity: { domain: "sensor", device_class: "energy" } } },
          { type: "grid", name: "", schema: [{ name: "clean_below", label: "Clean below", helper: "Empty: 150", selector: { number: { min: 0, max: 2000, step: 1, mode: "box", unit_of_measurement: "g/kWh" } } },
            { name: "dirty_above", label: "Dirty above", helper: "Empty: 400", selector: { number: { min: 0, max: 2000, step: 1, mode: "box", unit_of_measurement: "g/kWh" } } }] }] }],
        computeLabel: (s) => ({ entity: "Energy meter", power: "Power now", name: "Name", devices: "Devices", price: "Price per kWh", detail: "Whole energy page" })[s.name],
        computeHelper: (s) => ({ entity: "In kWh. On a whole page, empty: the sum of the devices.", power: "Optional.",
          devices: "Their own energy sensors, listed underneath. On a whole page, empty: the devices in the Energy settings.",
          price: "Optional: shows what it cost.", detail: "Tiles, tariff, Today, Week and Month, and where it went." })[s.name] };
    }
    _check(c) { if (!c.entity && !c.statistic && !c.detail && !c.devices?.length) throw new Error("Pick an energy sensor"); }
    getGridOptions() { return this._c?.detail ? { columns: "full", rows: "auto" } : { columns: 6, rows: 6, min_columns: 6, min_rows: 4 }; }
    getCardSize() { return this._c?.detail ? 14 : 7; }
    _main() { return this._c.statistic || this._c.entity; }
    // your list, or (on a page) the devices in Home Assistant's Energy settings; each { entity, name, power }
    _devs() {
      const own = (this._c.devices || []).map(item).filter((x) => x.entity);
      return (own.length ? own : this._prefs || []).map((x, i) => ({ id: x.entity, name: this._name(x.entity, x.name), power: x.power || this._powerOf(x.entity), list: x.list, col: E_COLORS[i % E_COLORS.length] }));
    }
    // the power sensor beside an energy sensor of the same name (sensor.tv_energy and sensor.tv_power), when you didn't give one
    _powerOf(id) { const p = String(id || "").replace(/_energy(_total)?$/, "_power"); return p !== id && this._s(p) ? p : undefined;
    }
    // the grid's carbon: { id, fossil, energy, L }. carbon: { entity, fossil, energy, clean_below, dirty_above }, true to find the sensors, false for none.
    // A whole page finds Electricity Maps' sensors by itself, unless the page already lists them under entities
    _co2() {
      const o = this._c.carbon, own = plain(o) ? o : {}, asked = o === true || Object.values(own).some((x) => x != null && x !== "");
      if (o === false || !(asked || this._c.detail)) return null;
      const E = this._h?.entities || {};
      if (this._emOf !== E) { this._emOf = E; this._em = Object.keys(E).filter((id) => E[id].platform === "co2signal" && !E[id].hidden); }
      const find = (key, unit, dev) => this._em.find((id) => (!dev || E[id].device_id === dev) && (E[id].translation_key ? E[id].translation_key === key : unit.test(this._s(id)?.attributes.unit_of_measurement || "")));
      const id = own.entity || find("carbon_intensity", /\/kWh$/i); if (!id) return null;
      if (!asked && ids(this._c.entities).includes(id)) return null;
      const dev = E[id]?.device_id;
      return { id, fossil: own.fossil || (dev ? find("fossil_fuel_percentage", /^%$/, dev) : undefined), energy: own.energy || undefined, L: carbonLimits(own) };
    }
    // what both layouts show: the reading now, its level, the low-carbon share and the home's grams today
    _co2Now() {
      const c = this._co2(); if (!c) return null;
      const s = this._s(c.id), k = carbonScale(s), g = num(s?.state) * k, fossil = pctOf(this._s(c.fossil)), st = this._st, d0 = new Date(); d0.setHours(0, 0, 0, 0);
      let home = NaN;
      if (st) {
        const means = new Map((st.co2?.[c.id] || []).filter((r) => Number.isFinite(r.mean)).map((r) => [new Date(r.start).getTime(), r.mean * k]));
        const list = [c.energy || this._main() || this._devs().map((d) => d.id)].flat();
        const use = list.flatMap((id) => (st.hour?.[id] || []).map((r) => [new Date(r.start).getTime(), num(r.change, 0)])).filter(([t]) => t >= d0.getTime());
        if (use.length && (means.size || Number.isFinite(g))) home = carbonOf(use, means, g);
      }
      return { ...c, g, v: carbonLevel(g, c.L), low: 100 - fossil, home };
    }
    _tar() { const t = this._c.tariff || {}; return [t.day_price, t.night_price, t.night_from, t.night_to, t.cheap_sunday].filter((x) => typeof x === "string" && x.includes(".")); }
    _deps() { const c = this._c.cost || {}; const g = this._co2(); return [this._main(), this._c.power, g?.id, g?.fossil, c.today, c.week, c.month, ...this._devs().flatMap((d) => [d.id, d.power]), ...this._tar(), ...ids(this._c.entities)].filter(Boolean); }
    _extra() { return `${this._range || (this._c.detail ? "day" : "week")}|${this._st?.at || 0}|${new Date().getHours()}`; }
    set hass(h) { super.hass = h; const t = Date.now(); if (!this._at || t - this._at > 5 * 60 * 1000) { this._at = t; this._load(); } }
    get hass() { return this._h; }
    _act(act, el) { if (act === "range") { this._range = el.dataset.r; this._redraw(); } }
    // a device (its energy or its power) opens its energy panel, with this card's tariff and its colour; the card's popups: can add to it
    _more(id) {
      const g = this._co2();
      if (g && g.id === id && this._c.more_info !== "home-assistant" && this._s(id))
        return popup(id, { name: say("carbon.title"), footer: say("energy.full_history"), footer_icon: "mdi:chart-line", ...(POPUP_OPTS.get(id) || {}), card: "control",
          carbon: { fossil: g.fossil, clean_below: g.L.clean, dirty_above: g.L.dirty }, home: g.energy || this._main() || this._devs().map((x) => x.id) });
      const d = this._devs().find((x) => x.id === id || (x.power && x.power === id));
      if (!d || this._c.more_info === "home-assistant" || !this._s(d.id)) return super._more(id);
      popup(d.id, { card: "control", name: d.name, power: d.power || undefined, chart_color: d.col, tariff: this._c.tariff, price: this._c.price, home: this._main() || this._devs().map((x) => x.id),
        area: say("energy.use_estimated"), footer: say("energy.full_history"), footer_icon: "mdi:chart-line", ...(POPUP_OPTS.get(d.id) || {}) });
    }
    async _load() {
      if (!this._c || !this._h) return;
      if (this._c.detail && !this._c.devices?.length && !this._prefs) {
        const p = await this._h.callWS({ type: "energy/get_prefs" }).catch(() => null);
        this._prefs = (p?.device_consumption || []).filter((d) => this._s(d.stat_consumption)).map((d) => {
          const guess = d.stat_consumption.replace(/_energy$/, "_power");
          return { entity: d.stat_consumption, name: d.name, power: d.stat_rate || (this._s(guess) ? guess : null) }; });
      }
      const g = this._co2(), list = [...new Set([this._main(), g?.energy, ...this._devs().map((d) => d.id)].filter(Boolean))]; if (!list.length) return;
      const d0 = new Date(); d0.setHours(0, 0, 0, 0);
      // from the start of last month (this month and the one before, for the comparison), hours from yesterday
      const from = new Date(d0.getFullYear(), d0.getMonth() - 1, 1), hFrom = new Date(d0.getTime() - 864e5);
      const q = (start, period) => this._h.callWS({ type: "recorder/statistics_during_period", start_time: start.toISOString(), statistic_ids: list, period, types: ["change"], units: { energy: "kWh" } });
      const air = g ? this._h.callWS({ type: "recorder/statistics_during_period", start_time: hFrom.toISOString(), statistic_ids: [g.id], period: "hour", types: ["mean"] }).catch(() => ({})) : {};
      try { const [day, hour, co2] = await Promise.all([q(from, "day"), q(hFrom, "hour"), air]); this._st = { day, hour, co2, at: Date.now() }; } catch { this._st = { day: {}, hour: {}, at: Date.now() }; }
      this._redraw();
    }
    _sum(rows, from, to = Infinity) { return (rows || []).filter((r) => { const t = new Date(r.start).getTime(); return t >= from && t < to; }).reduce((a, r) => a + Math.max(0, num(r.change, 0)), 0); }
    // kWh between two times, from the meter, or the devices added up when there is no meter
    _kwh(k, from, to, id) {
      const m = this._st?.[k] || {}, one = id || this._main();
      return one ? this._sum(m[one], from, to) : this._devs().reduce((a, d) => a + this._sum(m[d.id], from, to), 0);
    }
    _money(lang) {
      const cur = this._h.config.currency || "EUR", f = {};
      return (x, p = 2) => (Number.isFinite(x) ? (f[p] ||= new Intl.NumberFormat(lang, { style: "currency", currency: cur, minimumFractionDigits: p, maximumFractionDigits: p })).format(x) : "–");
    }
    _html() {
      const lang = this._h.locale?.language || navigator.language;
      if (this._c.detail) return this._page(lang);
      const range = this._range || "week", st = this._st;
      const d0 = new Date(); d0.setHours(0, 0, 0, 0);
      const mon = new Date(d0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
      const month = new Date(d0); month.setDate(1);
      // the week is the last seven days, the seven bars
      const since = range === "day" ? d0.getTime() : d0.getTime() - 6 * 864e5;
      const main = this._main(), rows = st?.day?.[main] || [];
      const total = range === "day" ? this._kwh("hour", since) : this._kwh("day", since);
      const prev = range === "day" ? 0 : this._kwh("day", since - 7 * 864e5, since);
      // the first day with any data, for "Since Mon" while there is less than a week of it
      const ids1 = main ? [main] : this._devs().map((d) => d.id);
      const first = Math.min(...ids1.flatMap((id) => (st?.day?.[id] || []).filter((r) => num(r.change, 0) > 0).map((r) => new Date(r.start).getTime())));
      let bars;
      if (range === "day") {
        const now = new Date().getHours(), vals = Array.from({ length: 24 }, (_, i) => { const t = d0.getTime() + i * 36e5; return st && t <= Date.now() ? this._kwh("hour", t, t + 36e5) : null; });
        const max = Math.max(0.001, ...vals.map((v) => v || 0));
        bars = `<div class="bars day">${vals.map((v, i) => `<div class="bar ${i === now ? "now" : ""} ${v == null ? "none" : ""}"><i style="--h:${v == null ? 0 : Math.max(3, v / max * 100).toFixed(1)}%"></i><span>${i % 6 === 0 ? i : ""}</span></div>`).join("")}</div>`;
      } else {
        const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(d0); d.setDate(d.getDate() - 6 + i); const e = new Date(d); e.setDate(e.getDate() + 1); return { d, v: st ? this._kwh("day", d.getTime(), e.getTime()) : null }; });
        const max = Math.max(0.001, ...days.map((x) => x.v || 0));
        bars = `<div class="bars">${days.map((x, i) => `<div class="bar ${i === 6 ? "now" : ""} ${!x.v ? "none" : ""}"><small>${x.v ? fmt(x.v, 1) : ""}</small><i style="--h:${x.v ? Math.max(3, x.v / max * 100).toFixed(1) : 60}%"></i><span>${esc(x.d.toLocaleDateString(lang, { weekday: "short" }))}</span></div>`).join("")}</div>`;
      }
      // a new meter, or one Home Assistant keeps no history for: say so instead of drawing empty bars
      const empty = st && !Number.isFinite(first);
      if (empty) {
        const meter = (id) => ["total", "total_increasing"].includes(this._s(id)?.attributes.state_class);
        const label = main ? this._s(main)?.attributes.friendly_name || main : say("energy.these_devices");
        bars = `<div class="nodata muted">${ids1.every(meter) ? esc(say("energy.no_use")) : esc(say("energy.no_history", { name: label }))}</div>`;
      }
      const p = this._s(this._c.power), w = num(p?.state);
      const delta = range !== "day" && prev > 0.05 ? Math.round(((total - prev) / prev) * 100) : null;
      const chip = range === "day" ? esc(say("energy.today")) : delta != null ? esc(say("energy.vs_last_week", { p: `${delta > 0 ? "+" : ""}${delta}` }))
        : Number.isFinite(first) && first > since ? esc(say("energy.since", { day: new Date(first).toLocaleDateString(lang, { weekday: "short" }) })) : esc(say("energy.last_7"));
      const chips = [chip, p && Number.isFinite(w) ? `<i></i>${w >= 1000 ? fmt(w / 1000, 2) + " kW" : fmt(w, 0) + " W"} ${esc(say("energy.now"))}` : ""].filter(Boolean);
      // cost: your cost sensors (cost: { today, week, month }) when given, else the kWh times one price
      let cost = "";
      const C = this._c.cost || {}, money = this._money(lang), cv = (id) => num(this._s(id)?.state);
      const dayRange = range === "day";
      if (C.today || C.week || C.month) {
        const a = dayRange ? cv(C.today) : cv(C.week), b = cv(C.month);
        cost = `<div class="cost muted">${esc(say(dayRange ? "energy.cost_today" : "energy.cost_week", { a: money(a), b: money(b) }))}</div>`;
      } else if (num(this._c.price) > 0) {
        const pr = num(this._c.price);
        cost = `<div class="cost muted">${esc(say(dayRange ? "energy.cost_today" : "energy.cost_week", { a: money(total * pr), b: money(this._kwh("day", month.getTime()) * pr) }))}</div>`;
      }
      // the biggest users (top, 4 when not given); a device with list: false counts in the total but is not listed (standby)
      const all = this._devs().map((d) => ({ ...d, v: range === "day" ? this._kwh("hour", since, Infinity, d.id) : this._kwh("day", since, Infinity, d.id) }));
      const devs = all.filter((d) => d.list !== false && d.v > 0.005).sort((a, b) => b.v - a.v).slice(0, num(this._c.top) || 4);
      const uSum = Math.max(total, devs.reduce((a, d) => a + d.v, 0), 0.0001);
      const users = devs.length ? `<div class="eu">${devs.map((x, i) => `<button class="u" data-act="more" data-e="${esc(x.id)}"><i style="background:${E_COLORS[i % E_COLORS.length]}"></i><span>${esc(x.name)}</span><b>${fmt(x.v, x.v < 10 ? 2 : 1)} kWh</b><em>${fmt(Math.min(100, x.v / uSum * 100), 0)}%</em></button>`).join("")}</div>` : "";
      return `<div class="wrap"><div class="hd"><button class="t disp" data-act="more" data-e="${esc(main || "")}">${esc(this._c.name || say("energy.energy"))}</button>
          <div class="seg">${[["day", say("energy.day")], ["week", say("energy.week")]].map(([k, l]) => `<button class="${range === k ? "on" : ""}" data-act="range" data-r="${k}">${esc(l)}</button>`).join("")}</div></div>
        <div class="kwh"><b class="disp">${st && !empty ? fmt(total, total < 10 ? 2 : 1) : "–"}</b><span>kWh</span>${chips.map((c, i) => `<em class="${i ? "now" : ""}">${c}</em>`).join("")}</div>
        ${cost}${this._co2Row()}${bars}${users}</div>`;
    }
    // the grid's carbon as one line, on the small card
    _co2Row() {
      const g = this._co2Now(); if (!g) return "";
      const ok = Number.isFinite(g.g);
      return `<button class="co2l" style="--c:${g.v.col}" data-act="more" data-e="${esc(g.id)}"><span><ha-icon icon="${g.v.icon}"></ha-icon></span><b>${ok ? `${fmt(g.g, 0)} g/kWh` : esc(say("carbon.title"))}</b>
        <em>${esc(say(`carbon.${g.v.key}`))}</em>${Number.isFinite(g.home) ? `<small>${esc(say("carbon.today_short", { v: grams(g.home) }))}</small>` : ""}</button>`;
    }
    // and as a box on the page: the reading on a bar with the two limits, the low-carbon share and the home's CO2 today
    _co2Box() {
      const g = this._co2Now(); if (!g) return "";
      const ok = Number.isFinite(g.g), top = Math.max(g.L.dirty * 1.5, 1), at = (x) => Math.min(100, Math.max(0, (x / top) * 100)).toFixed(1);
      return `<h3><span>${esc(say("carbon.title"))}</span></h3><button class="box co2" style="--c:${g.v.col}" data-act="more" data-e="${esc(g.id)}">
        <span class="ct"><span class="sq"><ha-icon icon="${g.v.icon}"></ha-icon></span><span class="cv"><b>${ok ? fmt(g.g, 0) : "–"}<i> g/kWh</i></b><small>${esc(say(`carbon.${g.v.key}`))}</small></span>
          ${Number.isFinite(g.low) ? `<em>${esc(say("carbon.low", { p: g.low }))}</em>` : ""}</span>
        <span class="cs" style="--a:${at(g.L.clean)}%;--b:${at(g.L.dirty)}%">${ok ? `<i style="left:${at(g.g)}%"></i>` : ""}</span>
        ${Number.isFinite(g.home) ? `<small>${esc(say("carbon.today", { v: grams(g.home) }))}</small>` : ""}</button>`;
    }
    // ---- the whole page (detail: true)
    _page(lang) {
      const st = this._st, R = this._range || "day", now = new Date(), d0 = new Date(now); d0.setHours(0, 0, 0, 0);
      const DAY = 864e5, money = this._money(lang), kwh = (x) => (Number.isFinite(x) ? (x < 10 ? fmt(x, 2) : String(Math.round(x * 10) / 10).replace(".", fmt(1.5, 1)[1])) : "–");
      const v = (x) => (typeof x === "number" || /^\s*-?[\d.]+\s*$/.test(x ?? "") ? +x : num(this._s(x)?.state)); // (a price typed in the editor is text)
      const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
      // tariff: { day_price, night_price, night_from, night_to, cheap_sunday }, each a number, a time or an entity
      const T = this._c.tariff || {}, hhmm = (x, d) => String(this._s(x)?.state || x || d).slice(0, 5), mins = (t) => { const [a, b] = t.split(":").map(Number); return a * 60 + b; };
      const pDay = v(T.day_price ?? this._c.price), pNight = v(T.night_price), nS = hhmm(T.night_from, "23:00"), nE = hhmm(T.night_to, "07:00");
      const sunday = T.cheap_sunday ? this._s(T.cheap_sunday)?.state === "on" : false, two = Number.isFinite(pNight);
      const cheapAt = (d) => two && ((sunday && d.getDay() === 0) || (() => { const m = d.getHours() * 60 + d.getMinutes(), a = mins(nS), b = mins(nE); return a > b ? m >= a || m < b : m >= a && m < b; })());
      const night = cheapAt(now);
      // the range, by hour or by day, and the same stretch before it
      const mon = add(d0, -((d0.getDay() + 6) % 7)), m1 = new Date(d0.getFullYear(), d0.getMonth(), 1);
      let bars = [], k = "day", from, prevFrom, prevTo, label, prevLabel;
      if (R === "day") {
        k = "hour"; from = d0; prevFrom = add(d0, -1); prevTo = new Date(now - DAY); label = say("today"); prevLabel = say("energy.yesterday_by_now");
        for (let h = 0; h < 24; h++) { const t = d0.getTime() + h * 36e5; bars.push({ t, e: t + 36e5, lab: h % 6 === 0 ? `${String(h).padStart(2, "0")}:00` : "", tip: `${String(h).padStart(2, "0")}:00`, now: h === now.getHours(), cheap: cheapAt(new Date(t)) }); }
      } else if (R === "week") {
        from = mon; prevFrom = add(mon, -7); prevTo = add(d0, -6); label = say("energy.this_week"); prevLabel = say("energy.last_week_by_now");
        for (let i = 0; i < 7; i++) { const d = add(mon, i); bars.push({ t: d.getTime(), e: add(d, 1).getTime(), lab: d.toLocaleDateString(lang, { weekday: "short" }), tip: d.toLocaleDateString(lang, { weekday: "long" }), now: d.getTime() === d0.getTime(), cheap: two && sunday && d.getDay() === 0 }); }
      } else {
        const n = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
        from = m1; prevFrom = new Date(d0.getFullYear(), d0.getMonth() - 1, 1); prevTo = new Date(d0.getFullYear(), d0.getMonth() - 1, d0.getDate() + 1); label = say("energy.this_month"); prevLabel = say("energy.last_month_by_now");
        for (let i = 1; i <= n; i++) { const d = new Date(d0.getFullYear(), d0.getMonth(), i); bars.push({ t: d.getTime(), e: add(d, 1).getTime(), lab: i === 1 || i % 5 === 0 ? String(i) : "", tip: d.toLocaleDateString(lang, { day: "numeric", month: "long" }), now: i === d0.getDate(), cheap: two && sunday && d.getDay() === 0 }); }
      }
      for (const b of bars) { b.fut = b.t > now.getTime(); b.v = st && !b.fut ? this._kwh(k, b.t, b.e) : 0; }
      const total = st ? this._kwh(k, from.getTime()) : NaN, prev = st ? this._kwh(k, prevFrom.getTime(), prevTo.getTime()) : NaN;
      const delta = prev > 0.05 && Number.isFinite(total) ? Math.round(((total - prev) / prev) * 100) : null;
      const C = this._c.cost || {}, priced = (x) => (Number.isFinite(pDay) ? x * pDay : NaN);
      const costOf = (r, kw) => (C[r] ? v(C[r]) : priced(kw));
      const tToday = st ? this._kwh("hour", d0.getTime()) : NaN, tWeek = st ? this._kwh("day", mon.getTime()) : NaN, tMonth = st ? this._kwh("day", m1.getTime()) : NaN;
      const cost = costOf(R === "day" ? "today" : R === "week" ? "week" : "month", total), mCost = costOf("month", tMonth);
      const dim = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate(), proj = mCost > 0 ? (mCost / (now.getDate() - 1 + now.getHours() / 24 + 1e-4)) * dim : NaN;
      const devs = this._devs(), watts = v(this._c.power);
      const live = devs.map((d) => ({ ...d, w: v(d.power) })).filter((d) => Number.isFinite(d.w)).sort((a, b) => b.w - a.w);
      const W = (w) => (w >= 1000 ? fmt(w / 1000, 2) + " kW" : fmt(w, w < 10 && Math.abs(w - Math.round(w)) >= 0.05 ? 1 : 0) + " W");
      const tile = (cls, art, l, val, unit, foot, e) => `<button class="wb ${cls}" ${e ? `data-act="more" data-e="${esc(e)}"` : 'tabindex="-1"'}><small>${esc(l)}</small>
        <b>${esc(val)}${unit ? `<i>${esc(unit)}</i>` : ""}</b><div class="art">${art}</div><span>${esc(foot || "")}&nbsp;</span></button>`;
      const tiles = `<div class="bento">${tile("time", ART.ring(Math.min(100, (watts / 2000) * 100)), say("energy.using_now"), Number.isFinite(watts) ? fmt(watts, 0) : "–", "W", live[0] ? say("energy.most", { name: live[0].name }) : "", this._c.power)}
        ${tile("time", ART.icon("mdi:calendar-today"), say("today"), kwh(tToday), "kWh", money(costOf("today", tToday)), C.today)}
        ${tile("time", ART.icon("mdi:calendar-week"), say("energy.this_week"), kwh(tWeek), "kWh", money(costOf("week", tWeek)), C.week)}
        ${tile("time", ART.icon("mdi:calendar-month"), say("energy.this_month"), kwh(tMonth), "kWh", Number.isFinite(proj) ? say("energy.by_month_end", { cost: money(mCost), all: money(proj, 0) }) : money(mCost), C.month)}</div>`;
      const rate = Number.isFinite(pDay) ? money(night ? pNight : pDay, 4) : "";
      const head = `<header class="eh"><span class="sq"><ha-icon icon="mdi:lightning-bolt"></ha-icon></span><div><small>${this._main() ? esc(this._name(this._main())) : (devs.length ? say("energy.estimated_from", { n: devs.length }) : say("energy.estimated_yours"))}</small>
        <b class="disp">${esc(this._c.name || say("energy.energy"))}</b><span>${Number.isFinite(watts) ? say("energy.w_right_now", { w: fmt(watts, 0) }) : say("energy.no_live_power")}${rate ? ` · ${say(night ? "energy.cheap_rate_at" : "energy.day_rate_at", { price: esc(rate) })}` : ""}</span></div>
        <button class="pill" data-act="nav" data-path="/energy" aria-label="${say("energy.detailed_charts")}" title="${say("energy.detailed_charts")}"><ha-icon icon="mdi:chart-box-outline"></ha-icon><span>${say("energy.detailed_charts")}</span></button></header>`;
      const sunNow = sunday && now.getDay() === 0;
      const tip = !Number.isFinite(pDay) ? "" : `<div class="tip" style="--c:${night ? "var(--halcyon-chart-green, #7ee2a8)" : "var(--halcyon-chart-orange, #ffb36b)"}"><span><ha-icon icon="${sunNow ? "mdi:calendar-star" : night ? "mdi:weather-night" : "mdi:white-balance-sunny"}"></ha-icon></span><div>
        <b>${!two ? say("energy.price_per_kwh") : sunNow ? say("energy.cheap_all_day_today") : night ? say("energy.cheap_rate_now") : say("energy.day_rate_now")}</b>
        <small>${esc(!two ? say("energy.per_kwh", { price: money(pDay, 4) }) : sunNow ? say("energy.sunday_until_midnight", { price: money(pNight, 4) }) : night ? say("energy.per_kwh_until", { price: money(pNight, 4), time: nE }) : say(sunday ? "energy.cheap_starts_sunday" : "energy.cheap_starts", { price: money(pDay, 4), time: nS }))}</small></div></div>`;
      const maxV = Math.max(0.001, ...bars.map((b) => b.v));
      const chart = `<div class="ec"><div class="et"><div><div class="tot"><b class="disp">${kwh(total)}</b><span>kWh</span></div>
          <div class="meta">${esc(label)}${Number.isFinite(cost) ? ` · <b>${esc(money(cost))}</b>` : ""}${delta != null ? ` <em class="${delta > 0 ? "up" : "down"}">${esc(say("energy.vs", { p: `${delta > 0 ? "+" : ""}${delta}`, then: prevLabel }))}</em>` : ""}</div></div>
          <div class="seg">${[["day", say("today")], ["week", say("energy.week")], ["month", say("energy.month")]].map(([r, l]) => `<button class="${R === r ? "on" : ""}" data-act="range" data-r="${r}">${l}</button>`).join("")}</div></div>
        <div class="chart"><div class="grid"><span>${kwh(maxV)}</span><span>${kwh(maxV / 2)}</span><span>0</span></div>
          <div class="cb">${bars.map((b) => `<div class="cbar ${b.now ? "now" : ""} ${b.cheap ? "cheap" : ""}" title="${esc(b.tip)} · ${b.fut ? say("energy.not_yet") : kwh(b.v) + " kWh"}"><i style="height:${b.fut ? 0 : Math.max(1.5, (b.v / maxV) * 100).toFixed(1)}%"></i></div>`).join("")}</div>
          <div class="cx">${bars.map((b) => `<span>${esc(b.lab)}</span>`).join("")}</div></div>
        ${two ? `<div class="lg"><span><i class="d"></i>${say("energy.day_rate")}</span><span><i class="c"></i>${say("energy.cheap_rate")}</span><span><i class="n"></i>${R === "day" ? say("energy.this_hour") : say("today")}</span></div>` : ""}</div>`;
      const users = devs.map((d) => ({ ...d, v: st ? this._kwh(k, from.getTime(), Infinity, d.id) : 0 })).sort((a, b) => b.v - a.v);
      const uTot = Math.max(total || 0, users.reduce((a, d) => a + d.v, 0), 1e-4), perKwh = cost > 0.004 && total > 0 ? cost / total : NaN;
      const where = users.length ? users.map((d) => `<button class="dv ${d.v < 5e-4 ? "zero" : ""}" data-act="more" data-e="${esc(d.id)}"><i class="dot" style="background:${d.col}"></i>
          <span class="n"><b>${esc(d.name)}</b><small>${say("energy.share_of", { p: Math.round((d.v / uTot) * 100), what: esc(label.toLowerCase()) })}${Number.isFinite(perKwh) ? ` · ${say("energy.about", { cost: esc(money(d.v * perKwh)) })}` : ""}</small></span>
          <span class="br"><em style="width:${d.v < 5e-4 ? 0 : Math.max(2, (d.v / Math.max(users[0].v, 1e-4)) * 100).toFixed(1)}%;background:${d.col}"></em></span><b class="k">${kwh(d.v)}<small> kWh</small></b></button>`).join("")
        : `<div class="none muted">${st ? say("energy.nothing_measured") : say("loading_now")}</div>`;
      const wMax = Math.max(1, ...live.map((d) => d.w));
      const lives = live.length ? live.map((d) => `<button class="lv" data-act="more" data-e="${esc(d.power)}"><i class="dot" style="background:${d.col}"></i><span>${esc(d.name)}</span>
          <span class="br"><em style="width:${Math.max(2, (d.w / wMax) * 100).toFixed(1)}%;background:${d.col}"></em></span><b>${W(d.w)}</b></button>`).join("") : `<div class="none muted">${say("energy.no_live_readings")}</div>`;
      const rateRow = (on, icon, name, price, when) => `<div class="rt ${on ? "on" : ""}"><span class="sq"><ha-icon icon="${icon}"></ha-icon></span><div><b>${esc(name)}</b><span>${esc(when)}</span></div><b class="p">${esc(money(price, 4))}<small>/kWh</small></b></div>`;
      const tariff = !Number.isFinite(pDay) ? "" : `<h3><span>${say("energy.tariff")}</span>${T.cheap_sunday ? `<button class="pill ok ${sunday ? "on" : ""}" data-act="toggle" data-e="${esc(T.cheap_sunday)}">${say(sunday ? "energy.cheap_sunday_on" : "energy.cheap_sunday_off")}</button>` : ""}</h3>
        ${two ? rateRow(!night, "mdi:white-balance-sunny", say("energy.day_rate"), pDay, say("energy.from_to", { from: nE, to: nS })) + rateRow(night, "mdi:weather-night", say("energy.cheap_rate"), pNight, say(sunday ? "energy.from_to_sunday" : "energy.from_to", { from: nS, to: nE })) : rateRow(true, "mdi:flash", say("energy.price"), pDay, say("energy.all_day"))}`;
      // more: [{ entity, name, max, foot }], each under its own heading; with max, a bar of how much of max is used
      const more = (this._c.entities || []).map(item).filter((x) => this._s(x.entity)).map((x) => { const st = this._s(x.entity), n = num(st.state), pct = x.max > 0 && Number.isFinite(n) ? Math.min(100, (n / x.max) * 100) : null;
        return `<h3><span>${esc(this._name(x.entity, x.name))}</span></h3><button class="box" data-act="more" data-e="${esc(x.entity)}"><span class="row"><span>${esc(x.label || say("now"))}</span>
          ${pct != null ? `<span class="br"><em style="width:${Math.max(2, pct).toFixed(1)}%;background:${pct >= 100 ? "var(--halcyon-chart-orange, #ffb36b)" : "var(--halcyon-chart-green, #7ee2a8)"}"></em></span>` : ""}<b>${esc(((r) => r.v + r.u)(this._value(st, x)))}</b></span>${x.foot ? `<small>${esc(this._text(x.foot))}</small>` : ""}</button>`; }).join("");
      // two panels of their own, each an ha-card, so the theme draws them like any other card
      return `<div class="pg"><ha-card class="main">${head}${tip}${tiles}${chart}<h3><span>${say("energy.where_it_went")}<small>${esc(label.toLowerCase())}</small></span></h3><div class="dvs">${where}</div></ha-card>
        <ha-card class="side">${this._co2Box()}<h3><span>${say("energy.right_now")}</span><b class="w">${Number.isFinite(watts) ? fmt(watts, 0) + " W" : "–"}</b></h3><div class="lvs">${lives}</div>${tariff}${more}</ha-card></div>`;
    }
  }
  EnergyCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:calc(22px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:12px; }
    .hd { display:flex; align-items:center; justify-content:space-between; gap:12px; }
    .t { font-size:19px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    .seg { display:flex; padding:4px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
    .seg button { min-height:40px; padding:6px 14px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .seg button.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .kwh { display:flex; align-items:baseline; gap:10px 8px; flex-wrap:wrap; }
    .wrap { container-type:inline-size; }
    .kwh b { font-size:clamp(32px, 10.5cqi, 42px); font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 700) + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; line-height:1.1; font-variant-numeric:tabular-nums; }
    .kwh span { font-size:17px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .kwh em { font-style:normal; font-size:13px; line-height:28px; height:28px; padding:0 11px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); white-space:nowrap;
      color:var(--halcyon-muted, var(--secondary-text-color)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
    .kwh em i { display:inline-block; width:6px; height:6px; border-radius:50%; background:var(--success-color, #3ec46d); margin-right:6px; vertical-align:middle; position:relative; top:-1px; }
    .cost { font-size:13.5px; margin-top:-4px; }
    .bars { flex:1; min-height:64px; display:flex; align-items:stretch; gap:10px; }
    .nodata { flex:1; min-height:64px; display:flex; align-items:center; justify-content:center; text-align:center; padding:12px 8px; font-size:13px; line-height:1.45; border:1px dashed color-mix(in srgb, currentColor 18%, transparent); border-radius:calc(14px * var(--halcyon-round, 1)); }
    .bars.day { gap:3px; }
    .bar { flex:1; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; gap:6px; min-width:0; }
    .bar i { width:100%; height:var(--h); border-radius:calc(10px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 36%, transparent); }
    .bars.day .bar i { border-radius:calc(4px * var(--halcyon-round, 1)); }
    .bar.now i { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
    .bar.none i { background:transparent; border:1.5px dashed color-mix(in srgb, currentColor 14%, transparent); box-sizing:border-box; }
    .bar span { font-size:12px; height:14px; line-height:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .bar small { font-size:11px; font-variant-numeric:tabular-nums; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .bar.now small { color:inherit; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .eu { display:grid; gap:8px; padding-top:12px; border-top:1px solid color-mix(in srgb, currentColor 8%, transparent); }
    .u { display:grid; grid-template-columns:8px 1fr auto 40px; align-items:center; gap:10px; font-size:14px; width:100%; }
    .u i { width:8px; height:8px; border-radius:50%; } .u span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .u b { font-weight:calc(600 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; } .u em { font-style:normal; text-align:right; color:var(--halcyon-muted, var(--secondary-text-color)); font-variant-numeric:tabular-nums; }
    /* the page: two panels, a main one and a side one; one column on narrow screens */
    ha-card:has(.pg) { container-type:inline-size; background:none; border:none; box-shadow:none; backdrop-filter:none; -webkit-backdrop-filter:none; overflow:visible; }
    .pg { display:grid; grid-template-columns:minmax(0, 1fr); gap:calc(18px * var(--halcyon-gap, 1)); align-items:start; }
    @container (min-width:880px) { .pg { grid-template-columns:minmax(0, 1fr) minmax(300px, 34%); } }
    .main, .side { display:flex; flex-direction:column; gap:14px; min-width:0; padding:calc(clamp(16px, 1.6cqi + 10px, 22px) * var(--halcyon-pad, 1)); box-sizing:border-box; height:auto; }
    /* a narrow card: the charts button as an icon so the title keeps the width */
    @container (max-width:600px) { .main, .side { gap:calc(16px * var(--halcyon-gap, 1)); } header .pill > span { display:none; } header .pill { width:40px; padding:0; justify-content:center; } }
    ${TIP_CSS}
    ${BENTO_CSS}
    /* the theme's art colour where it sets one (the styled looks), else a deep tint of the accent */
    .bento .wb { min-height:112px; padding:14px 16px; background:var(--hx-g, none), var(--wbt, var(--halcyon-art-bg, color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 42%, #171a40)));
      box-shadow:var(--halcyon-tile-shadow, inset 0 0 0 1px color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 45%, transparent)); } .bento .wb > b { font-size:clamp(21px, 4.6cqi, 26px); } .bento .art { width:52px; height:52px; }
    /* narrow (a phone): smaller tiles, so the numbers fit beside their picture */
    @container (max-width:560px) { .bento .wb { min-height:0; padding:calc(10px * var(--halcyon-pad, 1)) calc(12px * var(--halcyon-pad, 1)); } .bento .wb small { font-size:11.5px; } .bento .art { width:50px; height:46px; } .bento .wb > span { white-space:normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; } }
    h3 { display:flex; align-items:center; justify-content:space-between; gap:10px; margin:8px 2px 0; font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    h3 small { font-size:13px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); margin-left:6px; color:var(--halcyon-muted, var(--secondary-text-color)); } h3 .w { color:var(--halcyon-accent, var(--primary-color)); font-variant-numeric:tabular-nums; }
    .muted, .none { color:var(--halcyon-muted, var(--secondary-text-color)); } .none { font-size:13.5px; padding:6px 2px; }
    .sq { flex:none; width:46px; height:46px; display:grid; place-items:center; border-radius:calc(14px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 8%, transparent); --mdc-icon-size:22px; }
    .eh { display:flex; align-items:center; gap:14px; } .eh > div { flex:1; min-width:0; display:flex; flex-direction:column; gap:1px; }
    .eh small, .eh span { font-size:13.5px; color:var(--halcyon-muted, var(--secondary-text-color)); } .eh b { font-size:24px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); line-height:1.25; }
    .eh .sq { color:var(--halcyon-accent, var(--primary-color)); }
    .pill { display:inline-flex; align-items:center; gap:6px; height:36px; padding:0 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap;
      background:color-mix(in srgb, currentColor 6%, transparent); border:1px solid color-mix(in srgb, currentColor 12%, transparent); --mdc-icon-size:17px; }
    .pill.ok.on { color:var(--halcyon-chart-green, #7ee2a8); background:color-mix(in srgb, var(--halcyon-chart-green, #7ee2a8) 12%, transparent); border-color:color-mix(in srgb, var(--halcyon-chart-green, #7ee2a8) 30%, transparent); }
    .ec { display:flex; flex-direction:column; gap:14px; padding:18px 18px 14px; border-radius:calc(22px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, color-mix(in srgb, currentColor 5%, transparent)); }
    .et { display:flex; justify-content:space-between; align-items:flex-end; gap:12px; flex-wrap:wrap; }
    .tot b { font-size:clamp(38px, 8cqi, 44px); font-family:var(--halcyon-number-font, inherit); font-weight:calc(var(--halcyon-number-weight, 700) + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; line-height:1; font-variant-numeric:tabular-nums; } .tot span { font-size:15px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); margin-left:6px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .meta { display:flex; align-items:center; flex-wrap:wrap; gap:4px 10px; margin-top:8px; font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); } .meta b { color:var(--halcyon-text, var(--primary-text-color)); }
    .meta em { font-style:normal; font-size:12.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); padding:3px 9px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); }
    .meta em.down { color:var(--halcyon-chart-green, #7ee2a8); background:color-mix(in srgb, var(--halcyon-chart-green, #7ee2a8) 14%, transparent); } .meta em.up { color:var(--halcyon-chart-red, #ff7a90); background:color-mix(in srgb, var(--halcyon-chart-red, #ff7a90) 14%, transparent); }
    .ec .seg button { min-height:44px; padding:6px 20px; font-size:15px; }
    .chart { display:grid; grid-template-columns:36px 1fr; grid-template-rows:180px auto; column-gap:8px; row-gap:8px; }
    .grid { display:flex; flex-direction:column; justify-content:space-between; font-size:11px; color:var(--halcyon-muted, var(--secondary-text-color)); text-align:right; }
    .cb { display:flex; align-items:flex-end; gap:4px; border-bottom:1px solid color-mix(in srgb, currentColor 14%, transparent);
      background:linear-gradient(color-mix(in srgb, currentColor 8%, transparent) 1px, transparent 1px) 0 0 / 100% 50%; }
    .cbar { flex:1; height:100%; display:flex; align-items:flex-end; min-width:0; }
    .cbar i { width:100%; min-height:3px; border-radius:calc(6px * var(--halcyon-round, 1)) calc(6px * var(--halcyon-round, 1)) 0 0; background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 55%, transparent); }
    .cbar.cheap i { background:color-mix(in srgb, var(--halcyon-chart-green, #7ee2a8) 65%, transparent); } .cbar.now i { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
    .cx { grid-column:2; display:flex; gap:4px; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); } .cx span { flex:1; min-width:0; white-space:nowrap; overflow:visible; }
    .lg { display:flex; gap:18px; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); } .lg i { display:inline-block; width:9px; height:9px; border-radius:3px; margin-right:6px; }
    .lg .d { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 55%, transparent); } .lg .c { background:var(--halcyon-chart-green, #7ee2a8); } .lg .n { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
    .dvs, .lvs { display:flex; flex-direction:column; gap:8px; }
    .dv, .lv, .box { display:grid; align-items:center; gap:12px; width:100%; box-sizing:border-box; border-radius:calc(16px * var(--halcyon-round, 1)); text-align:left;
      background:color-mix(in srgb, currentColor 5%, transparent); border:1px solid color-mix(in srgb, currentColor 6%, transparent); }
    .dv { grid-template-columns:10px minmax(120px, 1.1fr) minmax(60px, 2fr) 92px; gap:14px; padding:12px 16px; border-radius:calc(18px * var(--halcyon-round, 1)); } .dv.zero { opacity:.5; }
    .lv { grid-template-columns:10px minmax(0, 1.2fr) minmax(40px, 1fr) 62px; gap:10px; padding:10px 14px; font-size:14px; }
    .dv .br, .lv .br { height:8px; border-radius:999px; } .dv .br em, .lv .br em { border-radius:inherit; } .dv .k { font-size:15px; } .lv > b { font-size:14px; }
    @container (max-width:560px) { .dv { grid-template-columns:10px minmax(0, 1fr) 84px; } .dv .br { display:none; } .chart { grid-template-rows:150px auto; } }
    .dot { width:10px; height:10px; border-radius:50%; } .n { display:flex; flex-direction:column; min-width:0; } .n b { font-size:15px; font-weight:calc(620 + var(--halcyon-weight-shift, 0)); } .n small { font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .lv > span:not(.br), .n b, .n small { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .br { height:6px; border-radius:3px; background:color-mix(in srgb, currentColor 10%, transparent); overflow:hidden; } .br em { display:block; height:100%; border-radius:3px; }
    .k, .lv > b { font-variant-numeric:tabular-nums; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; text-align:right; } .k small { font-weight:calc(500 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .rt { display:flex; align-items:center; gap:14px; padding:16px 18px; border-radius:calc(18px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 5%, transparent); border:1.5px solid transparent; }
    .rt.on { border-color:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 70%, transparent); background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 10%, transparent); }
    .rt.on .sq { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    .rt > div { flex:1; display:flex; flex-direction:column; gap:2px; min-width:0; } .rt b { font-size:16px; }
    .rt span:not(.sq) { font-size:13.5px; color:var(--halcyon-muted, var(--secondary-text-color)); } .rt .p { font-size:17px; font-variant-numeric:tabular-nums; white-space:nowrap; } .rt .p small { font-size:12px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .box { grid-template-columns:1fr; gap:6px; padding:14px 18px; } .box .row { display:grid; grid-template-columns:auto 1fr auto; align-items:center; gap:12px; font-size:14.5px; }
    .box .row > span:first-child { color:var(--halcyon-muted, var(--secondary-text-color)); } .box b { font-variant-numeric:tabular-nums; } .box > small { font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    /* the grid's carbon: the colour is on the icon and the bar only, with a word beside it, so the text stays readable in every theme */
    .co2 { gap:12px; } .ct { display:flex; align-items:center; gap:14px; min-width:0; } .co2 .sq, .co2l > span { background:var(--c); color:#10141c; }
    .cv { flex:1; min-width:0; display:flex; flex-direction:column; } .cv b { font-size:22px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); line-height:1.2; white-space:nowrap; } .cv i { font-style:normal; font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .cv small { font-size:13.5px; color:var(--halcyon-muted, var(--secondary-text-color)); } .ct em { font-style:normal; font-size:13.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); text-align:right; }
    .cs { position:relative; display:block; height:8px; margin:3px 0; border-radius:999px; background:linear-gradient(90deg, var(--halcyon-chart-green, #7ee2a8) 0 calc(var(--a) - 1px), transparent 0 calc(var(--a) + 1px), var(--halcyon-chart-orange, #ffb36b) 0 calc(var(--b) - 1px), transparent 0 calc(var(--b) + 1px), var(--halcyon-chart-red, #ff7a90) 0); }
    .cs i { position:absolute; top:50%; width:14px; height:14px; margin:-7px 0 0 -7px; box-sizing:border-box; border-radius:50%; background:#fff; border:3px solid #10141c; }
    .co2l { display:flex; align-items:center; gap:8px; width:100%; min-height:32px; font-size:14px; text-align:left; white-space:nowrap; } .co2l > span { flex:none; width:26px; height:26px; display:grid; place-items:center; border-radius:var(--halcyon-circle, 50%); --mdc-icon-size:16px; }
    .co2l b { font-weight:calc(600 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; } .co2l em { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; font-style:normal; color:var(--halcyon-muted, var(--secondary-text-color)); } .co2l small { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  `;

  // ---------- Energy tips: your use today, this week and this month, and tips worked out from your own history (halcyon-card-energy-tips.js)
  class EnergyTipsCard extends cardFile("energy-tips", EnergyCard) {
    static getStubConfig(hass) { const s = EnergyCard.getStubConfig(hass); return { type: "custom:halcyon-energy-tips-card", entity: s.entity, power: s.power }; }
    _check() {} // with nothing set, it takes the Energy settings
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
    getCardSize() { return 6; }
  }

  // ---------- Sensor: a value with a line of the last hours (long-term statistics, or the history if there are none)
  class SensorCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-sensor-card", entity: stub(hass, ["sensor"], isTemp)[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "sensor" } } },
        { type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] },
        { name: "hours", selector: { number: { min: 1, max: 168, mode: "box" } } },
        { type: "expandable", name: "", title: "How the value reads", icon: "mdi:numeric", schema: [
          { type: "grid", name: "", schema: [{ name: "format", selector: { select: { mode: "dropdown", options: [{ value: "bytes", label: "Size (bytes to MB, GB)" }, { value: "duration", label: "Time (seconds to hours)" }] } } },
            { name: "precision", selector: { number: { min: 0, max: 4, mode: "box" } } }] },
          { name: "states", selector: { object: {} } },
        ] }],
        computeLabel: (s) => ({ entity: "Reading", name: "Name", icon: "Icon", hours: "Hours of history", format: "Show the value as", precision: "Decimals",
          states: "Names for values" })[s.name],
        computeHelper: (s) => ({ hours: "Default 24.", states: "Such as 0: OK." })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a sensor"); }
    getGridOptions() { return { columns: 6, rows: 2, min_columns: 3, min_rows: 2 }; }
    _deps() { return [this._c.entity]; }
    _extra() { return this._pts ? this._pts.length + ":" + this._pts.at(-1) : "-"; }
    set hass(h) { super.hass = h; const t = Date.now(); if (!this._at || t - this._at > 5 * 60 * 1000) { this._at = t; this._load(); } }
    async _load() {
      const id = this._c?.entity; if (!id || !this._h) return;
      const hours = num(this._c.hours, 24), start = new Date(Date.now() - hours * 3600e3).toISOString();
      try {
        const r = await this._h.callWS({ type: "recorder/statistics_during_period", start_time: start, statistic_ids: [id], period: hours > 48 ? "day" : "hour", types: ["mean", "state"] });
        let pts = (r[id] || []).map((x) => num(x.mean ?? x.state)).filter(Number.isFinite);
        if (pts.length < 3) {
          const hr = await this._h.callWS({ type: "history/history_during_period", start_time: start, entity_ids: [id], minimal_response: true, no_attributes: true });
          pts = (hr[id] || []).map((x) => num(x.s)).filter(Number.isFinite);
        }
        this._pts = pts; this._paint();
      } catch { this._pts = []; this._paint(); }
    }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      const pts = [...(this._pts || []), num(s.state)].filter(Number.isFinite);
      let path = "", area = "";
      if (pts.length > 1) {
        const lo = Math.min(...pts), hi = Math.max(...pts), span = hi - lo;
        // a value that never changed is a calm line in the middle, not one lying on the bottom edge
        const xy = pts.map((v, i) => [(i / (pts.length - 1)) * 100, span ? 36 - ((v - lo) / span) * 30 - 3 : 20]);
        path = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
        area = `${path} L100 40 L0 40 Z`;
      }
      const r = this._value(s, this._c), value = `${esc(r.v)}${r.u ? `<small>${esc(r.u.trim())}</small>` : ""}`;
      return `<button class="wrap" data-act="more" data-e="${esc(this._c.entity)}">
        <div class="top"><span class="bubble">${this._c.icon ? `<ha-icon icon="${esc(this._c.icon)}"></ha-icon>` : this._icon(this._c.entity)}</span>
          <span class="muted n">${esc(this._name(this._c.entity, this._c.name))}</span></div>
        <div class="v disp">${value}</div>
        ${path ? `<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="${area}"/><path class="l" d="${path}" vector-effect="non-scaling-stroke"/></svg>` : ""}</button>`;
    }
  }
  SensorCard.css = `
    .wrap { position:relative; width:100%; height:100%; box-sizing:border-box; padding:calc(14px * var(--halcyon-pad, 1)) calc(16px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:6px; overflow:hidden; }
    .top { display:flex; align-items:center; gap:10px; position:relative; z-index:1; } .bubble { width:34px; height:34px; --mdc-icon-size:18px; }
    .n { font-size:14px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .v { font-size:30px; font-family:var(--halcyon-number-font, var(--halcyon-font-display, inherit)); font-weight:calc(var(--halcyon-number-weight, 600) + var(--halcyon-weight-shift, 0)); line-height:1.1; position:relative; z-index:1; font-variant-numeric:tabular-nums; } .v small { font-size:15px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); margin-left:3px; opacity:.7; }
    svg { position:absolute; left:0; right:0; bottom:0; width:100%; height:max(22px, min(38%, calc(100% - 96px))); }
    .wrap { padding-bottom:28px; } /* room for the graph on a short card (22px tall there); on a taller card the words sit well above it */
    .a { fill:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 18%, transparent); }
    .l { fill:none; stroke:var(--halcyon-accent, var(--primary-color)); stroke-width:2; stroke-linejoin:round; stroke-linecap:round; }
  `;

  // ---------- People: who is home
  class PeopleCard extends HalcyonCard {
    static getStubConfig(hass) { const p = stub(hass, ["person"]); return { type: "custom:halcyon-people-card", entities: (p.length ? p : stub(hass, ["device_tracker"])).slice(0, 4) }; }
    static getConfigForm() {
      return { schema: [{ name: "entities", selector: { entity: { multiple: true, domain: ["person", "device_tracker"] } } }],
        computeLabel: (x) => (x.name === "entities" ? "People" : undefined) }; // the rest: the shared names
    }
    static editorNeeds(c, h) {
      const own = ids(c.entities), who = (own.length ? own : c.detail ? Object.keys(h.states) : []).filter((id) => id.startsWith("person.") && h.states[id]);
      if (!who.length) return [];
      const names = (l) => l.map((id) => h.states[id].attributes.friendly_name || id).join(", "), tr = (id) => h.states[id].attributes.device_trackers || [];
      const none = who.filter((id) => !tr(id).length), gps = who.filter((id) => tr(id).some((t) => h.states[t]?.attributes.source_type === "gps"));
      return [none.length ? { ok: false, name: "A phone to follow", text: `${names(none)}: no device yet. Install the Home Assistant app on the phone, then pick that phone under Settings > People.` } : { ok: true, name: "A phone to follow", text: "Everyone here has a device." },
        ...(gps.length ? [{ ok: null, name: "Location on the phone", text: `For ${names(gps)}: allow location "Always" for the Home Assistant app, or places update late or not at all.` }] : [])];
    }
    static options = ["detail", "zones", "hours_to_show"]; // options it reads that its editor doesn't show
    getGridOptions() { return this._c?.detail ? { columns: "full", rows: "auto" } : { columns: 6, rows: 3, min_columns: 6, min_rows: 3 }; }
    getCardSize() { return this._c?.detail ? 12 : 3; }
    // ---- detail: true, a whole map page: Home Assistant's map on the left, who is where, the phone's battery, how long a
    // route to draw, people and places on the right. people: your entities, or every person; places: zones, or every zone.
    _people() { const own = (this._c.entities || []).map(item).filter((x) => x.entity); return own.length ? own : this._pick(["person"]).map((entity) => ({ entity })); }
    _zones() { const own = ids(this._c.zones); return (own.length ? own : this._pick(["zone"], (s) => !s.attributes.passive))
      .sort((a, b) => (a === "zone.home" ? -1 : b === "zone.home" ? 1 : 0)); }
    _trackers() { return this._people().flatMap((x) => this._s(x.entity)?.attributes.device_trackers || []); }
    _deps() { return this._c.detail ? [...this._people().map((x) => x.entity), ...this._trackers(), ...this._zones()] : ids(this._c.entities); }
    _extra() { return this._c.detail ? String(this._hrs()) : ""; }
    _hrs() { return this._hours ?? num(this._c.hours_to_show, 12); }
    _act(act, el) { if (act === "hours") { this._hours = +el.dataset.h; this._paint(); } }
    _paint() {
      if (!this._c?.detail || !this._h) return super._paint();
      const box = this.shadowRoot.querySelector(".mp");
      // the map stays where it is; only the words around it are drawn again
      if (!box || this._drawnFor !== this._c) { this._drawnFor = this._c; this._sig = null; super._paint(); }
      else { const sig = this._shown() + "|" + this._extra() + "|" + this._deps().map((id) => { const x = this._s(id); return x ? x.state + "|" + x.last_updated : "-"; }).join(",");
        if (sig !== this._psig) { this._psig = sig; const [hd, sd] = this._parts(); box.querySelector(".hd").innerHTML = hd; box.querySelector(".sd").innerHTML = sd; } }
      this._mount();
    }
    async _mount() {
      const dark = !!this._h.themes?.darkMode, ents = [...this._people().map((x) => x.entity), ...this._zones()], key = `${this._hrs()}|${dark}|${ents.join()}`;
      if (this._mapKey !== key) {
        this._mapKey = key; this._map = null;
        try {
          const helpers = await window.loadCardHelpers(); if (this._mapKey !== key) return;
          const cfg = { type: "map", theme_mode: dark ? "dark" : "light", entities: ents };
          if (this._hrs()) cfg.hours_to_show = this._hrs();
          this._map = helpers.createCardElement(cfg); this._map.layout = "grid"; // fill the box instead of a fixed shape
        } catch { return; }
      }
      if (!this._map) return;
      this._map.hass = this._h;
      const slot = this.shadowRoot.querySelector(".slot"); if (slot && this._map.parentNode !== slot) slot.replaceChildren(this._map);
    }
    _parts() {
      const st = this._h.states, home = st["zone.home"]?.attributes, rad = (d) => (d * Math.PI) / 180;
      const dist = (a, b) => { if (a?.latitude == null || b?.latitude == null) return NaN;
        const x = Math.sin(rad(b.latitude - a.latitude) / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(rad(b.longitude - a.longitude) / 2) ** 2;
        return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)); };
      const ago = (iso) => { const m = (Date.now() - Date.parse(iso)) / 60000; return !Number.isFinite(m) ? "" : m < 1 ? say("ago.now") : m < 90 ? say("ago.min", { n: Math.round(m) }) : m < 2880 ? say("ago.h", { n: Math.round(m / 60) }) : say("ago.days", { n: Math.round(m / 1440) }); };
      const where = (p) => (p.state === "home" ? say("home") : p.state === "not_home" ? say("away") : st[`zone.${p.state}`]?.attributes.friendly_name || this._state(p));
      const km = (d) => (!Number.isFinite(d) ? "–" : d < 1 ? `${Math.round(d * 1000)} m` : `${fmt(d, d < 10 ? 1 : 0)} km`);
      const info = this._people().map((x) => this._s(x.entity) && { x, p: this._s(x.entity) }).filter(Boolean).map(({ x, p }) => {
        const tr = (p.attributes.device_trackers || []).map((t) => st[t]).find((t) => t && t.attributes.latitude !== undefined);
        return { x, p, tr, name: this._name(x.entity, x.name), d: p.state === "home" ? 0 : dist(p.attributes.latitude != null ? p.attributes : tr?.attributes, home), bat: num(tr?.attributes.battery_level, NaN) }; });
      const away = info.filter((i) => i.p.state !== "home"), f = info[0];
      const hd = `<span class="sq"><ha-icon icon="mdi:map-marker-radius-outline"></ha-icon></span><div><small>${say("people.places")}</small><b class="disp">${esc(this._c.title || say("people.map"))}</b>
        <span>${!info.length ? say("people.none") : away.length ? say("people.some_away", { n: away.length, all: info.length }) : say("people.all_home")}</span></div>`;
      const tip = !f ? this._tipHtml(say("people.no_one"), say("people.add"), "mdi:account-question-outline", "#8a93a5")
        : f.p.state === "home" ? this._tipHtml(say("people.is_home", { name: f.name }), say("people.since", { ago: ago(f.p.last_changed) }), "mdi:home-account", "var(--halcyon-chart-green, #7ee2a8)")
        : this._tipHtml(f.p.state === "not_home" ? say("people.is_away", { name: f.name }) : say("people.is_at", { name: f.name, place: where(f.p), place_low: where(f.p).toLowerCase() }), say("people.left", { km: km(f.d), ago: ago(f.p.last_changed) }), "mdi:walk", "var(--halcyon-chart-blue, #8e9dff)");
      const tile = (cls, l, v, u, art, foot) => `<div class="wb ${cls}"><small>${esc(l)}</small><b>${esc(v ?? "–")}${u ? `<i>${esc(u)}</i>` : ""}</b><div class="art">${art}</div><span>${esc(foot || "")}&nbsp;</span></div>`;
      const tiles = f ? `<div class="bento">${tile(f.p.state === "home" ? "net" : "sky", say("people.from_home"), f.p.state === "home" ? say("home") : km(f.d), "", ART.icon(f.p.state === "home" ? "mdi:home-outline" : "mdi:map-marker-distance"), where(f.p))}
        ${tile(f.bat < 20 ? "warn" : "air", say("people.battery"), Number.isFinite(f.bat) ? Math.round(f.bat) : null, "%", ART.battery(f.bat), f.tr?.attributes.friendly_name || "")}</div>` : "";
      const hrs = this._hrs(), chips = `<div class="sec"><small>${say("people.route")}</small><div class="chips">${[[0, say("off")], [3, "3 h"], [12, "12 h"], [24, "24 h"]].map(([h, l]) =>
        `<button class="${hrs === h ? "cur" : ""}" data-act="hours" data-h="${h}"><ha-icon icon="${h ? "mdi:map-marker-path" : "mdi:map-marker-off-outline"}"></ha-icon>${l}</button>`).join("")}</div></div>`;
      const rows = info.map((i) => { const pic = i.p.attributes.entity_picture;
        return `<button class="it" data-act="more" data-e="${esc(i.x.entity)}"><span class="ic ${i.p.state === "home" ? "on" : ""}">${pic ? `<img alt="" src="${esc(pic)}">` : `<ha-icon icon="mdi:account-outline"></ha-icon>`}</span>
          <span class="tt"><b>${esc(i.name)}</b><small>${esc(where(i.p))}${i.p.state !== "home" && Number.isFinite(i.d) ? ` · ${say("people.km_away", { km: km(i.d) })}` : ""} · ${ago(i.p.last_changed)}</small></span>${Number.isFinite(i.bat) ? `<em>${Math.round(i.bat)}%</em>` : ""}</button>`; }).join("");
      const zrows = this._zones().map((id) => { const z = this._s(id); if (!z) return ""; const n = info.filter((i) => (id === "zone.home" ? i.p.state === "home" : `zone.${i.p.state}` === id)).length;
        return `<button class="it" data-act="more" data-e="${esc(id)}"><span class="ic ${n ? "on" : ""}"><ha-icon icon="${esc(z.attributes.icon || "mdi:map-marker-outline")}"></ha-icon></span>
          <span class="tt"><b>${esc(this._name(id))}</b><small>${say("people.radius", { m: Math.round(num(z.attributes.radius, 0)) })} · ${n ? say("people.here", { n }) : say("people.nobody_here")}</small></span></button>`; }).join("");
      return [hd, `${tip}${tiles}${chips}<h3>${say("people")}</h3>${rows || `<div class="none">${say("people.none")}</div>`}<h3>${say("people.zones")}</h3>${zrows}`];
    }
    _tipHtml(t, sub, icon, c) { return `<div class="tip" style="--c:${c}"><span><ha-icon icon="${esc(icon)}"></ha-icon></span><div><b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div></div>`; }
    _html() {
      if (this._c.detail) { const [hd, sd] = this._parts(); return `<div class="mp"><ha-card class="mm"><header class="hd">${hd}</header><div class="slot"></div></ha-card><ha-card class="sd">${sd}</ha-card></div>`; }
      const list = (this._c.entities || []).map(item).filter((x) => x.entity);
      const home = list.filter((x) => this._s(x.entity)?.state === "home").length;
      const people = list.map((x) => { const s = this._s(x.entity), n = this._name(x.entity, x.name), at = s?.state === "home", pic = s?.attributes.entity_picture;
        const where = at ? say("home") : s?.state === "not_home" ? say("away") : this._state(s);
        return `<button class="p ${at ? "home" : ""}" data-act="more" data-e="${esc(x.entity)}"><span class="av">${pic ? `<img src="${esc(pic)}" alt="">` : esc(n.trim().charAt(0).toUpperCase())}<i></i></span>
          <b>${esc(n.split(" ")[0])}</b><small class="muted">${esc(where)}</small></button>`; }).join("");
      return `<div class="wrap"><div class="h"><b class="disp">${say("people")}</b><span class="muted">${list.length ? (home ? say("people.home_count", { n: home }) : say("people.nobody_home")) : ""}</span></div><div class="row">${people}</div></div>`;
    }
  }
  PeopleCard.css = `
    ha-card:has(.mp) { container-type:inline-size; background:none; border:none; box-shadow:none; backdrop-filter:none; -webkit-backdrop-filter:none; overflow:visible; }
    .mp { display:grid; grid-template-columns:minmax(0, 1fr); gap:calc(18px * var(--halcyon-gap, 1)); align-items:start; }
    @container (min-width:880px) { .mp { grid-template-columns:minmax(0, 1fr) minmax(300px, 34%); } }
    .mm, .sd { display:flex; flex-direction:column; gap:12px; min-width:0; padding:calc(22px * var(--halcyon-pad, 1)); box-sizing:border-box; height:auto; }
    .hd { display:flex; align-items:center; gap:14px; } .hd > div { display:flex; flex-direction:column; min-width:0; } .hd b { font-size:24px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); line-height:1.25; }
    .hd small, .hd span { font-size:13.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .sq { flex:none; width:46px; height:46px; display:grid; place-items:center; border-radius:calc(14px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 8%, transparent); color:var(--halcyon-accent, var(--primary-color)); --mdc-icon-size:22px; }
    .slot { height:max(420px, calc(100vh - 260px)); border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; }
    .slot > * { display:block; height:100%; --ha-card-border-radius:0; }
    ${TIP_CSS}
    ${BENTO_CSS}
    .bento .wb { min-height:96px; }
    .sec > small { display:block; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); margin:0 0 8px 2px; }
    .chips { display:flex; flex-wrap:wrap; gap:8px; }
    .chips button { display:inline-flex; align-items:center; gap:6px; height:40px; padding:0 14px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:14px;
      background:color-mix(in srgb, currentColor 6%, transparent); --mdc-icon-size:17px; }
    .chips button.cur { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .sd h3 { margin:8px 2px 0; font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .none { font-size:13.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .it { display:flex; align-items:center; gap:12px; width:100%; padding:10px 14px; box-sizing:border-box; text-align:left; border-radius:calc(16px * var(--halcyon-round, 1));
      background:color-mix(in srgb, currentColor 5%, transparent); border:1px solid color-mix(in srgb, currentColor 6%, transparent); }
    .ic { flex:none; width:40px; height:40px; display:grid; place-items:center; border-radius:calc(12px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 8%, transparent); overflow:hidden; --mdc-icon-size:20px; }
    .ic.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); } .ic img { width:100%; height:100%; object-fit:cover; }
    .tt { flex:1; display:flex; flex-direction:column; min-width:0; } .tt b { font-size:15px; } .tt small { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .it em { font-style:normal; font-size:13.5px; font-variant-numeric:tabular-nums; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .wrap { height:100%; box-sizing:border-box; padding:calc(14px * var(--halcyon-pad, 1)) calc(16px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:12px; }
    .h { display:flex; justify-content:space-between; align-items:baseline; } .h b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .h span { font-size:13px; }
    .row { display:flex; gap:14px; overflow-x:auto; overflow-y:hidden; scrollbar-width:none; }
    .p { display:flex; flex-direction:column; align-items:center; gap:3px; min-width:64px; }
    .av { position:relative; width:52px; height:52px; border-radius:50%; display:grid; place-items:center; font-size:20px; font-weight:calc(650 + var(--halcyon-weight-shift, 0));
      background:color-mix(in srgb, currentColor 14%, transparent); box-shadow:inset 0 0 0 1px color-mix(in srgb, currentColor 18%, transparent); filter:grayscale(1); opacity:.7; }
    .av img { width:100%; height:100%; border-radius:50%; object-fit:cover; }
    .av i { position:absolute; right:-2px; bottom:-2px; width:13px; height:13px; border-radius:50%; background:var(--halcyon-muted, #888); box-shadow:0 0 0 3px var(--ha-card-background, var(--card-background-color, #fff)); }
    .home .av { filter:none; opacity:1; box-shadow:0 0 0 2px var(--halcyon-on, var(--primary-color)); }
    .home .av i { background:var(--success-color, #3ec46d); }
    .p b { font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .p small { font-size:12px; }
  `;

  // ---------- Security: the alarm with arm buttons (or a summary when there is none), the state of each thing you watch, and one action button
  const BAD_CLASS = ["door", "window", "opening", "garage_door", "problem", "smoke", "moisture", "gas", "safety", "tamper", "carbon_monoxide"];
  class SecurityCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-security-card", alarm: stub(hass, ["alarm_control_panel"])[0],
      entities: [...stub(hass, ["lock"]).slice(0, 2), ...stub(hass, ["binary_sensor"], (s) => ["door", "window", "opening", "motion", "garage_door"].includes(s.attributes.device_class)).slice(0, 2)] }; }
    static getConfigForm() {
      return { schema: [{ name: "alarm", selector: { entity: { domain: "alarm_control_panel" } } },
        { name: "entities", selector: { entity: { multiple: true } } },
        { name: "message", selector: { text: {} } },
        { name: "action", selector: { entity: { domain: ["switch", "input_boolean", "light", "script", "scene", "button", "input_button", "lock", "camera"] } } }],
        computeLabel: (s) => ({ alarm: "Alarm", entities: "What to watch", message: "Second line", action: "Button at the bottom" })[s.name],
        computeHelper: (s) => ({ alarm: "Optional.", entities: "Locks, doors, windows, cameras or servers.", message: "Optional.", action: "Optional." })[s.name] };
    }
    getGridOptions() { return { columns: 6, rows: "auto", min_columns: 6, min_rows: 3 }; } // as tall as its list: an open door is never out of sight
    _deps() { return [this._c.alarm, item(this._c.action).entity, ...ids(this._c.entities)]; }
    _act(act, el) {
      if (act !== "arm") return;
      const a = this._s(this._c.alarm); if (!a) return;
      if (a.attributes.code_format) return this._more(this._c.alarm); // needs a code: Home Assistant's own keypad
      this._call(`alarm_control_panel.${el.dataset.svc}`, { entity_id: this._c.alarm });
    }
    // bad: open, unlocked or a problem; lost: a lock, door, window or cover that is offline, unknown or not there, so nobody
    // knows whether it is closed; ok: closed, locked or running; idle: off or missing
    _look(s, id) {
      const d = String(s?.entity_id || id || "").split(".")[0], guard = ["binary_sensor", "lock", "cover"].includes(d);
      if (!s) return guard ? "lost" : "idle";
      if (["unlocked", "open", "opening", "jammed", "triggered", "problem"].includes(s.state) || (d === "binary_sensor" && s.state === "on" && BAD_CLASS.includes(s.attributes.device_class))) return "bad";
      if (guard) return ["unavailable", "unknown"].includes(s.state) ? "lost" : "ok";
      return ["off", "unavailable", "unknown", "idle", "standby"].includes(s.state) ? "idle" : "ok";
    }
    _html() {
      const a = this._s(this._c.alarm), st = a?.state || "";
      const list = (this._c.entities || []).map(item).filter((x) => x.entity);
      // what can't be checked needs a look as much as what is open: the card never says "all secure" about a door it can't see
      const looks = list.map((x) => this._look(this._s(x.entity), x.entity)), issues = looks.filter((k) => k === "bad").length, lost = looks.filter((k) => k === "lost").length;
      const rows = list.map((x, i) => { const s = this._s(x.entity), k = looks[i] === "lost" ? "bad" : looks[i];
        return `<button class="r" data-act="more" data-e="${esc(x.entity)}"><span class="ic ${k}">${x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : this._icon(x.entity)}</span>
          <span class="n">${esc(this._name(x.entity, x.name))}</span><b class="${k}"><i></i>${esc(x.states ? this._value(s, x).v : this._state(s))}</b></button>`; }).join("");
      let head;
      if (a) {
        const AL = { disarmed: [say("alarm.disarmed"), "mdi:shield-off-outline", "off"], armed_home: [say("alarm.home"), "mdi:shield-home", "on"], armed_away: [say("alarm.away"), "mdi:shield-lock", "on"],
          armed_night: [say("alarm.night"), "mdi:shield-moon", "on"], armed_vacation: [say("alarm.vacation"), "mdi:shield-airplane", "on"], arming: [say("alarm.arming"), "mdi:shield-sync", "warn"],
          pending: [say("alarm.pending"), "mdi:shield-alert-outline", "warn"], triggered: [say("alarm.triggered"), "mdi:bell-ring", "alert"] }[st] || [this._state(a), "mdi:shield-outline", "off"];
        const btn = (svc, label, on) => `<button class="arm ${on ? "on" : ""}" data-act="arm" data-svc="${svc}">${label}</button>`;
        head = `<button class="al ${AL[2]}" data-act="more" data-e="${esc(this._c.alarm)}"><span class="shield"><ha-icon icon="${AL[1]}"></ha-icon></span>
          <span class="tx"><b class="disp">${esc(AL[0])}</b><small class="muted">${esc(this._text(this._c.message) || (list.length ? (issues ? say("open_count", { n: issues }) : lost ? say("security.lost", { n: lost }) : say("security.closed")) : this._name(this._c.alarm)))}</small></span></button>
          <div class="arms">${btn("alarm_disarm", say("off"), st === "disarmed")}${btn("alarm_arm_home", say("arm.home"), st === "armed_home")}${btn("alarm_arm_away", say("arm.away"), st === "armed_away")}${btn("alarm_arm_night", say("arm.night"), st === "armed_night")}</div>`;
      } else {
        head = `<div class="al"><span class="lk ${issues || lost ? "warn" : ""}"><ha-icon icon="${issues || lost ? "mdi:shield-alert-outline" : "mdi:shield-check-outline"}"></ha-icon></span>
          <span class="tx"><b class="disp">${issues || lost ? say("security.need_look", { n: issues + lost }) : say("security.secure")}</b><small class="muted">${esc(this._text(this._c.message) || (issues ? say("security.open") : lost ? say("security.lost", { n: lost }) : say("security.closed")))}</small></span></div>`;
      }
      const ai = item(this._c.action), ac = ai.entity, as = this._s(ac);
      let action = "";
      if (ac) {
        const d = ac.split(".")[0], n = this._name(ac, ai.name), onoff = ["switch", "input_boolean", "light", "camera"].includes(d);
        const label = d === "lock" ? (as?.state === "locked" ? say("unlock_name", { name: n }) : say("lock_name", { name: n })) : onoff ? this._turn(n, this._isOn(as) || as?.state === "recording" || as?.state === "streaming") : n;
        // your own icon, and another while it is on (the button then turns it off)
        const on = this._isOn(as) || as?.state === "recording" || as?.state === "streaming", ic = on && ai.icon_on ? ai.icon_on : ai.icon;
        action = `<button class="wide" data-act="toggle" data-e="${esc(ac)}">${ic ? `<ha-icon icon="${esc(ic)}"></ha-icon>` : this._icon(ac)}${esc(label)}</button>`;
      }
      return `<div class="wrap">${head}<div class="list">${rows}</div>${action}</div>`;
    }
  }
  SecurityCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:calc(22px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; }
    .al { display:flex; align-items:center; gap:14px; text-align:left; }
    .shield { width:52px; height:52px; flex:none; border-radius:calc(18px * var(--halcyon-round, 1)); display:grid; place-items:center; --mdc-icon-size:28px; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .al.on .shield { background:var(--success-color, #3ec46d); color:#fff; } .al.warn .shield { background:var(--warning-color, #f5a524); color:#1f1700; } .al.alert .shield { background:var(--error-color, #e5484d); color:#fff; }
    .lk { width:52px; height:52px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; --mdc-icon-size:24px; background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .lk.warn { background:var(--warning-color, #f5a524); color:#1f1700; }
    .tx { display:flex; flex-direction:column; min-width:0; } .tx b { font-size:19px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .tx small { font-size:14px; }
    .arms { display:grid; grid-template-columns:repeat(4, 1fr); gap:4px; padding:4px; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .arm { height:40px; border-radius:calc(10px * var(--halcyon-round, 1)); text-align:center; font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .arm.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    /* rows that don't fit wrap into a hidden second column, so a row is shown whole or not at all; in a taller card the rows share the room that's left */
    .list { flex:1 1 auto; display:flex; flex-direction:column; flex-wrap:wrap; align-content:flex-start; column-gap:40px; row-gap:4px; min-height:0; overflow:hidden; }
    .list > * { flex:1 0 auto; max-height:84px; width:100%; }
    .r { display:grid; grid-template-columns:30px 1fr auto; align-items:center; gap:12px; min-height:40px; width:100%; font-size:15px; }
    .n { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .ic { width:30px; height:30px; border-radius:calc(10px * var(--halcyon-round, 1)); display:grid; place-items:center; --mdc-icon-size:17px;
      background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .ic.ok { color:color-mix(in srgb, var(--success-color, #3ec46d) 70%, var(--primary-text-color)); }
    .ic.bad { color:var(--halcyon-warn-text, var(--halcyon-warn, var(--warning-color, #f5a524))); background:color-mix(in srgb, var(--halcyon-warn, var(--warning-color, #f5a524)) 14%, transparent); }
    .r b { display:inline-flex; align-items:center; gap:7px; font-size:14px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); white-space:nowrap; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .r b i { width:7px; height:7px; border-radius:50%; background:currentColor; opacity:.5; }
    .r b.ok { color:var(--halcyon-text, var(--primary-text-color)); }
    .r b.ok i { background:var(--success-color, #3ec46d); opacity:1; box-shadow:0 0 0 3px color-mix(in srgb, var(--success-color, #3ec46d) 15%, transparent); }
    /* "needs a look" stays amber even in themes without colour, so it never looks like "all good" */
    .r b.bad { color:var(--halcyon-warn-text, var(--halcyon-warn, var(--warning-color, #f5a524))); } .r b.bad i { background:var(--halcyon-warn, var(--warning-color, #f5a524)); opacity:1; }
    .wide { margin-top:auto; height:46px; flex:none; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); border:1px solid color-mix(in srgb, currentColor 18%, transparent);
      display:flex; align-items:center; justify-content:center; gap:8px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); font-size:14px; --mdc-icon-size:18px; text-align:center; }
    .wide:hover { background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
  `;

  // ---------- Light: a big brightness slider and a few colours. How the slider moves, and more of what the light can do (controls), are in halcyon-light.js
  let lgt = null, lgtL = null;
  class LightCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-light-card", entity: stub(hass, ["light"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "light" } } }, { name: "name", selector: { text: {} } }, { name: "controls", selector: { boolean: {} } }],
        computeLabel: (s) => ({ entity: "Light", name: "Name", controls: "More controls" })[s.name],
        computeHelper: (s) => ({ controls: "Colour, colour temperature and effects, if the light has them." })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a light"); }
    getGridOptions() { return { columns: this._c?.controls ? 12 : 6, rows: 3, min_columns: this._c?.fluid && !(this._c.grid_options?.rows < 2) ? 3 : 6, min_rows: 1 }; }
    _deps() { return [this._c.entity]; }
    _art() {
      if (lgt) return lgt.css;
      lgtL ||= import(besideThis("halcyon-light.js")).then((m) => { lgt = m; }, () => { lgt = { css: "" }; });
      lgtL.then(() => this._redraw()); return "";
    }
    _change(ev) { lgt?.change?.(this, ev.target); }
    // Home Assistant says "grid" to a card in a sections view, after it has given it the devices. It is three rows high there until someone resizes it
    set layout(v) { if (v !== this._lay) { this._lay = v; this._redraw(); } }
    get layout() { return this._lay; }
    _rows() { return this._c.grid_options?.rows ?? this._c.layout_options?.grid_rows ?? (this._lay === "grid" ? 3 : undefined); }
    _act(act, el) {
      if (act !== "color") return lgt?.act?.(this, act, el);
      const name = this._name(this._c.entity, this._c.name), colour = el.getAttribute("aria-label"); this._want = null;
      this._call("light.turn_on", { entity_id: this._c.entity, rgb_color: JSON.parse(el.dataset.rgb) })?.then?.(() => this._say(`${name}: ${colour}`), () => {});
    }
    _paint() {
      if (this._up?.isConnected) return; // a finger is on the slider: the card is drawn once it lets go
      const at = this.shadowRoot.querySelector(".sws")?.scrollLeft; super._paint(); // the row of colours stays where it was scrolled to
      if (at) { const row = this.shadowRoot.querySelector(".sws"); if (row) row.scrollLeft = at; }
      lgt?.still?.(this);
      const bar = this.shadowRoot.querySelector(".slider");
      if (!bar || bar.__wired) return;
      bar.__wired = true;
      const show = (p) => { bar.style.setProperty("--p", p + "%"); this.shadowRoot.querySelector(".pc").textContent = p + "%"; bar.setAttribute("aria-valuenow", p); bar.setAttribute("aria-valuetext", p ? p + "%" : say("off")); };
      const send = (p) => lgt?.hold?.(this, p) || this._call(p ? "light.turn_on" : "light.turn_off", { entity_id: this._c.entity, ...(p ? { brightness_pct: p } : {}) });
      // a fluid card's slider stands up once its height is three quarters of its width (halcyon-shapes.js draws it so)
      const up = () => !!this._c.fluid && bar.offsetHeight * 4 >= bar.offsetWidth * 3;
      bar.addEventListener("focus", () => bar.setAttribute("aria-orientation", up() ? "vertical" : "horizontal"));
      // the keyboard: arrows move it 5%, Page Up and Page Down 20%, Home turns the light off and End makes it fully bright.
      // The light follows once you stop pressing (_key holds the value until then, so a redraw doesn't undo it)
      bar.addEventListener("keydown", (ev) => {
        if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
        const now = num(bar.getAttribute("aria-valuenow"), 0), by = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 20, PageDown: -20, Home: -100, End: 100 }[ev.key];
        if (!by) return;
        ev.preventDefault();
        const p = Math.min(100, Math.max(0, now + by)); if (p === now) return;
        this._key = p; show(p);
        clearTimeout(this._keyT); this._keyT = setTimeout(() => { this._key = null; send(p); }, 300);
      });
      lgt?.wire?.(this, bar, show, send, up);
    }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      const on = s.state === "on", now = on ? Math.max(1, Math.round(num(s.attributes.brightness, 255) / 2.55)) : 0, pct = this._key ?? lgt?.level?.(this, now) ?? now, rows = this._rows(), low = rows <= 2; // halcyon-light.js has layouts for one row, two and three
      const lamp = lampOf(s), col = lamp?.col || "var(--halcyon-on, var(--state-light-active-color, #ffc94d))";
      const modes = s.attributes.supported_color_modes || [];
      const colors = modes.some((m) => ["hs", "rgb", "rgbw", "rgbww", "xy"].includes(m))
        ? [["warm_white", 255, 180, 107], ["soft_white", 255, 228, 196], ["white", 255, 255, 255], ["blue", 120, 170, 255], ["purple", 190, 130, 255], ["pink", 255, 110, 160]].map(([n, ...c]) => `<button class="sw" data-act="color" data-rgb="[${c}]" style="background:rgb(${c})" aria-label="${say(`colour.${n}`)}"></button>`).join("") : "";
      const x = (this._c.controls || this._c.fluid || low) && lgt?.html?.(this, s, [say("light.brightness", { name: this._name(this._c.entity, this._c.name) }), say("colour"), say("light.temperature"), say("light.effect"), say("brightness")], (now, next) => say("light.next", { now, next })) || {};
      return `<div class="wrap ${on ? "on" : ""}${low ? " low" : rows === 3 ? " mid" : ""}${rows < 2 ? " one" : ""}" style="--lc:${col}">
        <div class="top"><button class="bubble" data-act="toggle" data-e="${esc(this._c.entity)}" aria-label="${esc(this._turn(this._name(this._c.entity, this._c.name), this._isOn(this._s(this._c.entity))))}">${this._icon(this._c.entity)}</button>
          <button class="tx" data-act="more" data-e="${esc(this._c.entity)}"><b class="disp">${esc(this._name(this._c.entity, this._c.name))}</b><small class="muted"><span class="st">${on ? say("on") : say("off")}</span><span class="pc">${pct}%</span></small></button>${x.tabs || ""}</div>
        ${this._c.fluid ? '<div class="sv">' : ""}${x.bar || `<div class="slider" role="slider" tabindex="0" aria-label="${esc(say("light.brightness", { name: this._name(this._c.entity, this._c.name) }))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-valuetext="${pct ? pct + "%" : say("off")}" style="--p:${pct}%"><i></i></div>`}${this._c.fluid ? "</div>" : ""}
        ${colors || x.fx || x.pick ? `<div class="lb">${colors ? `<div class="sws" role="group" aria-label="${say("colour")}">${colors}</div>` : ""}${x.pick || ""}${x.fx || ""}</div>` : ""}</div>`;
    }
  }
  LightCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:calc(16px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; }
    .top { display:flex; align-items:center; gap:12px; } .bubble { width:44px; height:44px; --mdc-icon-size:22px; }
    .on .bubble { background:var(--lc); color:#1a1a1a; box-shadow:0 0 24px color-mix(in srgb, var(--lc) 55%, transparent); }
    .tx { display:flex; flex-direction:column; } .tx b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .tx small { font-size:13px; }
    .slider { position:relative; flex:1; min-height:52px; border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; cursor:ew-resize; touch-action:pan-y;
      background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .sv { flex:1; min-height:52px; display:flex; } .on .st, .wrap:has(.go) .st, .wrap:not(.on, :has(.go)) .pc { display:none; }
    .slider:focus { outline:none; } .slider:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:3px; }
    .slider i { position:absolute; inset:4px; border-radius:calc(18px * var(--halcyon-round, 1) - 4px); --r:calc(10px * var(--halcyon-round, 1)); clip-path:inset(0 calc(100% - var(--f, var(--p))) 0 0 round 0 var(--r) var(--r) 0); background:var(--lc); }
    @container style(--halcyon-style: dot) { .slider i { inset:0; clip-path:none; border-radius:0; } }
    @container style(--halcyon-style: monochrome) { .slider i { background:var(--hx-g, none), var(--halcyon-on, var(--lc)); } }
    .sws, .lb { display:flex; gap:10px; } /* on a narrow card the row scrolls sideways; what goes on past its edge fades out */
    .sws { min-width:0; overflow-x:auto; overflow-y:hidden; overscroll-behavior-x:contain; scrollbar-width:none; margin:-4px; padding:4px 18px 4px 4px; -webkit-mask-image:linear-gradient(90deg, #000 calc(100% - 18px), transparent); mask-image:linear-gradient(90deg, #000 calc(100% - 18px), transparent); }
    .sws::-webkit-scrollbar { display:none; } .sw { width:36px; height:36px; flex:none; border-radius:50%; box-shadow:inset 0 0 0 1px rgba(0,0,0,.12); }
  `;

  // ---------- Agenda: the next events from one or more calendars
  class AgendaCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-agenda-card", entities: stub(hass, ["calendar"]).slice(0, 2) }; }
    static getConfigForm() {
      return { schema: [{ name: "entities", selector: { entity: { multiple: true, domain: "calendar" } } }, { name: "days", selector: { number: { min: 1, max: 30, mode: "box" } } }],
        computeLabel: (s) => ({ entities: "Calendars", days: "Days ahead (default 7)" })[s.name] };
    }
    getGridOptions() { return { columns: 6, rows: 4, min_columns: 6, min_rows: 3 }; }
    _deps() { return ids(this._c.entities); }
    _extra() { return this._ev ? this._ev.length + ":" + (this._ev[0]?.summary || "") : "-"; }
    set hass(h) { super.hass = h; const t = Date.now(); if (!this._at || t - this._at > 10 * 60 * 1000) { this._at = t; this._load(); } }
    async _load() {
      const cals = ids(this._c?.entities); if (!cals.length || !this._h) return;
      const start = new Date(), end = new Date(Date.now() + num(this._c.days, 7) * 864e5);
      const q = `start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`;
      const all = await Promise.all(cals.map((c, i) => this._h.callApi("GET", `calendars/${c}?${q}`).then((r) => r.map((e) => ({ ...e, cal: i }))).catch(() => [])));
      const when = (x) => new Date(x.dateTime || x.date || x);
      this._ev = all.flat().sort((a, b) => when(a.start) - when(b.start)).slice(0, 6).map((e) => ({ summary: e.summary, cal: e.cal, s: when(e.start), e: when(e.end), allDay: !!e.start.date }));
      this._paint();
    }
    _html() {
      const lang = this._h.locale?.language || navigator.language, ev = this._ev || [];
      const day = (d) => { const t = new Date(); t.setHours(0, 0, 0, 0); const n = Math.round((new Date(d).setHours(0, 0, 0, 0) - t) / 864e5);
        return n === 0 ? say("today") : n === 1 ? say("tomorrow") : d.toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "short" }); };
      let last = "", out = "";
      for (const e of ev) { const d = day(e.s); if (d !== last) { out += `<div class="day muted">${esc(d)}</div>`; last = d; }
        out += `<div class="ev c${e.cal % 4}"><i></i><span class="tx"><b>${esc(e.summary)}</b><small class="muted">${e.allDay ? say("agenda.all_day") : `${esc(e.s.toLocaleTimeString(lang, hm(this._h)))}–${esc(e.e.toLocaleTimeString(lang, hm(this._h)))}`}</small></span></div>`; }
      return `<div class="wrap"><div class="h"><span class="bubble"><ha-icon icon="mdi:calendar-blank-outline"></ha-icon></span><b class="disp">${say("agenda")}</b></div>
        ${out || `<div class="muted">${this._ev ? say("agenda.nothing") : say("loading")}</div>`}</div>`;
    }
  }
  AgendaCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:calc(16px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:8px; overflow:hidden; }
    .h { display:flex; align-items:center; gap:10px; margin-bottom:4px; } .h b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .h .bubble { width:34px; height:34px; --mdc-icon-size:18px; }
    .day { font-size:12px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); text-transform:var(--halcyon-label-case, none); letter-spacing:.02em; margin-top:4px; }
    .ev { display:flex; gap:12px; align-items:stretch; }
    .ev i { width:4px; border-radius:2px; background:var(--cc); flex:none; }
    .c0 { --cc:var(--halcyon-accent, var(--primary-color)); } .c1 { --cc:var(--halcyon-chart-orange, #f5a524); } .c2 { --cc:var(--halcyon-chart-green, #3ec46d); } .c3 { --cc:var(--halcyon-chart-red, #e5484d); }
    .tx { display:flex; flex-direction:column; min-width:0; } .tx b { font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .tx small { font-size:12px; }
  `;

  // what a list has left, for a line under its name
  const todoLeft = (s) => { const n = num(s?.state); return n > 0 ? say("todo.left", { n }) : ""; };
  // ---------- To-do: a list's open items with a tap to tick one, a field to add one, and the done ones (halcyon-card-todo.js)
  class TodoCard extends cardFile("todo") {
    static getStubConfig(hass) { return { type: "custom:halcyon-todo-card", entity: stub(hass, ["todo"])[0] }; }
    _check(c) { if (!c.entity) throw new Error("Pick a to-do list"); }
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6, min_rows: 2 }; } // as wide as its section and as tall as its list; with rows of your own the list scrolls
  }

  // ---------- Vacuum: status, battery and the main buttons
  class VacuumCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-vacuum-card", entity: stub(hass, ["vacuum"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "vacuum" } } },
        { name: "battery", selector: { entity: { domain: "sensor", device_class: "battery" } } }, { name: "name", selector: { text: {} } }],
        computeLabel: (s) => ({ entity: "Vacuum", battery: "Battery", name: "Name" })[s.name],
        computeHelper: (s) => ({ battery: "Optional: when the battery is a separate reading." })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a vacuum"); }
    getGridOptions() { return { columns: 6, rows: 3, min_columns: 6, min_rows: 2 }; }
    _deps() { return [this._c.entity, this._c.battery]; }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      const bat = num(this._s(this._c.battery)?.state ?? s.attributes.battery_level), busy = ["cleaning", "returning"].includes(s.state);

      const b = (svc, icon, label, cls = "") => `<button class="ctl ${cls}" data-act="call" data-svc="vacuum.${svc}" data-e="${esc(this._c.entity)}"><ha-icon icon="${icon}"></ha-icon><small>${label}</small></button>`;
      return `<div class="wrap ${busy ? "busy" : ""}">
        <button class="top" data-act="more" data-e="${esc(this._c.entity)}"><span class="bot"><ha-icon icon="mdi:robot-vacuum"></ha-icon></span>
          <span class="tx"><b class="disp">${esc(this._name(this._c.entity, this._c.name))}</b><small class="muted">${esc(has(`vacuum.${s.state}`) ? say(`vacuum.${s.state}`) : this._state(s))}${s.attributes.fan_speed ? ` · ${esc(s.attributes.fan_speed)}` : ""}</small></span>
          ${Number.isFinite(bat) ? `<span class="bat" style="--b:${bat}%"><i></i>${fmt(bat, 0)}%</span>` : ""}</button>
        <div class="row">${s.state === "cleaning" ? b("pause", "mdi:pause", say("pause"), "main") : b("start", "mdi:play", say("vacuum.clean"), "main")}${b("return_to_base", "mdi:home-import-outline", say("vacuum.dock"))}${b("locate", "mdi:map-marker-question-outline", say("vacuum.find"))}</div></div>`;
    }
  }
  VacuumCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:calc(16px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; justify-content:space-between; gap:14px; }
    .top { display:flex; align-items:center; gap:14px; width:100%; }
    .bot { width:56px; height:56px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; --mdc-icon-size:30px; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .busy .bot { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .tx { flex:1; display:flex; flex-direction:column; min-width:0; } .tx b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .tx small { font-size:13px; }
    .bat { display:flex; align-items:center; gap:6px; font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .bat i { width:26px; height:12px; border-radius:3px; border:1.5px solid currentColor; position:relative; opacity:.8; background:linear-gradient(90deg, currentColor var(--b), transparent var(--b)); background-clip:content-box; padding:1px; }
    .row { flex:1; max-height:110px; display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; }
    .ctl { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; padding:10px 4px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:22px; }
    .ctl small { font-size:12px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .ctl.main { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  `;

  WelcomeCard.glassLook = glassRules(".panel, .chip, .pp, .pcp, .npe", ".muted, p, .ph, .px small, .px .pa, .chip small");
  WeatherCard.glassLook = glassRules(".days", ".muted, .d small");
  // the player keeps a white play button and bar on artwork, and the page a white Play, unless an accent is picked
  MediaCard.glassLook = ({ accent: a, ink }) => (a ? `.art .ctl.main, .btns .go { background:${a} !important; color:${ink} !important; } .bar i { background:${a} !important; } .vol { accent-color:${a}; }` : "");

  // ---------- Halcyon pop-up: opens for an entity with the matching Halcyon card inside, and a way to Home Assistant's own pop-up
  // Use it from: Halcyon cards (default), any card's tap action (action: fire-dom-event, halcyon_popup: light.kitchen),
  // Halcyon.popup("light.kitchen") in your own code, or for every card with the integration option "Use Halcyon pop-ups everywhere".
  const POPUP_CARD = { remote: "control", light: "light", climate: "control", water_heater: "control", humidifier: "control", fan: "control", media_player: "control", vacuum: "control", sensor: "sensor", alarm_control_panel: "security", weather: "weather", calendar: "agenda", todo: "todo" };
  const POPUP_CSS = `
    .hx-bad { display:none !important; }
    dialog { box-sizing:border-box; width:min(420px, calc(100vw - 32px)); max-height:min(760px, calc(100dvh - 24px)); padding:0; border:0; overflow:hidden;
      border-radius:var(--ha-dialog-border-radius, 28px); color:var(--primary-text-color); font-family:var(--halcyon-font, inherit);
      background:var(--halcyon-dialog, var(--halcyon-surface, var(--ha-dialog-surface-background, var(--card-background-color, #fff))));
      outline:1px solid color-mix(in srgb, var(--halcyon-hi, #fff) 8%, transparent); outline-offset:-1px;
      box-shadow:0 30px 80px color-mix(in srgb, var(--halcyon-lo, #000) 50%, transparent); }
    /* behind the pop-up the page darkens towards the bottom, without blur, so the page stays readable through glass */
    :host dialog[open]::backdrop { background:radial-gradient(120% 90% at 50% 100%, color-mix(in srgb, var(--halcyon-scrim, #05070c) 62%, transparent), color-mix(in srgb, var(--halcyon-scrim, #05070c) 82%, transparent)) !important;
      -webkit-backdrop-filter:none !important; backdrop-filter:none !important; }
    /* Glass: a clear pane with a sheen, frosting what is behind it */
    @container style(--halcyon-style: glass) {
      :host dialog[open] { background:linear-gradient(150deg, color-mix(in srgb, var(--halcyon-hi, #fff) 14%, transparent), color-mix(in srgb, var(--halcyon-hi, #fff) 3%, transparent) 45%, color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent)),
          color-mix(in srgb, var(--halcyon-bg, #0b0e13) 22%, transparent) !important; outline:0;
        -webkit-backdrop-filter:blur(calc(44px * var(--halcyon-blur, 1))) saturate(1.9) brightness(1.05) !important; backdrop-filter:blur(calc(44px * var(--halcyon-blur, 1))) saturate(1.9) brightness(1.05) !important;
        box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--halcyon-hi, #fff) 16%, transparent), inset 0 1px 0 color-mix(in srgb, var(--halcyon-hi, #fff) 30%, transparent), 0 24px 60px color-mix(in srgb, var(--halcyon-lo, #000) 35%, transparent) !important; }
    }
    @media (max-width:640px) {
      dialog { width:100vw; max-width:100vw; margin:auto 0 0; border-radius:var(--ha-bottom-sheet-border-radius, 28px) var(--ha-bottom-sheet-border-radius, 28px) 0 0;
        max-height:calc(100dvh - var(--safe-area-inset-top, env(safe-area-inset-top, 0px)) - 10px); }
      /* inside .in, whose height is limited, so the last button stays above the phone's own bar in a tall pop-up too */
      .in { box-sizing:border-box; padding-bottom:var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)); }
      .grab { display:block !important; position:relative; touch-action:none; }
      .grab::before { content:""; position:absolute; inset:-10px -50vw -8px; } /* the whole top strip takes the finger */
      dialog::backdrop { opacity:var(--hx-dim, 1); transition:opacity var(--hx-dim-t, 0s) linear; }
    }
    /* a phone's sheet slides up as it opens; .mv: a finger or the way down has taken over, .still: one pop-up replaced another */
    @media (max-width:640px) and (prefers-reduced-motion: no-preference) {
      dialog[open]:not(.mv, .still) { animation:hx-up .36s cubic-bezier(.32,.72,0,1); }
      dialog[open]:not(.mv, .still)::backdrop { animation:hx-dim .28s ease-out; }
    }
    @keyframes hx-up { from { transform:translateY(100%); } }
    @keyframes hx-dim { from { opacity:0; } }
    /* a pop-up of pieces (the Canvas card's): as wide as its big-screen arrangement needs */
    @media (min-width:641px) { dialog.cv { width:min(var(--cvw, 560px), calc(100vw - 32px)); } }
    .in { display:flex; flex-direction:column; max-height:inherit; }
    .grab { display:none; width:40px; height:5px; border-radius:3px; background:rgba(127,127,127,.4); margin:10px auto -4px; }
    header { display:flex; align-items:center; gap:12px; padding:16px 16px 4px 20px; }
    header .tx { flex:1; min-width:0; display:flex; flex-direction:column; }
    header b { font-size:18px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-family:var(--halcyon-font-display, inherit); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    header small { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    button { font:inherit; color:inherit; background:none; border:0; padding:0; cursor:pointer; }
    .in:focus { outline:none; }
    dialog.own header { display:none; } dialog.own .body { padding-top:8px; }
    .x { width:40px; height:40px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:20px; }
    .body { overflow-y:auto; overscroll-behavior:contain; padding:4px 8px; }
    .body > * { display:block; min-height:var(--h, 0); }
    .gen { display:flex; flex-direction:column; align-items:center; gap:16px; padding:24px 12px; }
    .gen .big { width:96px; height:96px; border-radius:50%; display:grid; place-items:center; --mdc-icon-size:44px; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .gen .big.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .gen .st { font-size:28px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); font-family:var(--halcyon-font-display, inherit); }
    .gen .row { display:flex; gap:10px; }
    .pill { padding:10px 18px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); display:flex; align-items:center; gap:8px; --mdc-icon-size:20px; }
    .pill.main { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    a.pill { color:inherit; text-decoration:none; }
    .pill[disabled] { opacity:.5; cursor:default; }
    /* an update: the two versions, its progress, its notes, Back up first, Install and Skip */
    .upd { display:flex; flex-direction:column; gap:14px; padding:12px 8px 16px; }
    .upd .top { display:flex; align-items:center; gap:14px; }
    .upd .big { width:56px; height:56px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; overflow:hidden; --mdc-icon-size:28px; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .upd .big.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .upd .big img { width:100%; height:100%; object-fit:contain; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .upd .top .tx { min-width:0; display:flex; flex-direction:column; gap:2px; }
    .upd .top b { font-size:18px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-family:var(--halcyon-font-display, inherit); }
    .upd small, .upd .muted { color:var(--halcyon-muted, var(--secondary-text-color)); font-size:13px; }
    .upd .ver { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:10px; padding:14px 16px; border-radius:calc(18px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .upd .ver > span { min-width:0; display:flex; flex-direction:column; gap:2px; }
    .upd .ver > span:last-child { text-align:right; }
    .upd .ver b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); overflow-wrap:anywhere; }
    .upd .ver ha-icon { --mdc-icon-size:20px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .upd .bar { height:8px; border-radius:4px; overflow:hidden; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .upd .bar i { display:block; height:100%; border-radius:inherit; background:var(--halcyon-on, var(--primary-color)); transition:width .3s; }
    .upd .bar.wait i { width:35%; }
    @media (prefers-reduced-motion: no-preference) { .upd .bar.wait i { animation:hx-wait 1.4s ease-in-out infinite; } }
    @keyframes hx-wait { from { transform:translateX(-100%); } to { transform:translateX(290%); } }
    .upd .md { font-size:14px; line-height:1.5; overflow-wrap:anywhere; }
    .upd .md.txt { white-space:pre-wrap; }
    .upd .notes { max-height:320px; overflow-y:auto; padding:12px 14px; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .upd .opt { display:flex; align-items:center; gap:12px; padding:10px 14px; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); text-align:left; }
    .upd .opt .tx { flex:1; display:flex; flex-direction:column; gap:2px; }
    .upd .sw { width:40px; height:24px; flex:none; border-radius:12px; position:relative; background:color-mix(in srgb, currentColor 22%, transparent); transition:background .2s; }
    .upd .sw::after { content:""; position:absolute; top:3px; left:3px; width:18px; height:18px; border-radius:50%; background:var(--halcyon-surface, var(--card-background-color, #fff)); transition:transform .2s; }
    .upd .opt[aria-checked="true"] .sw { background:var(--halcyon-on, var(--primary-color)); }
    .upd .opt[aria-checked="true"] .sw::after { transform:translateX(16px); }
    .upd .row { display:flex; flex-wrap:wrap; gap:10px; }
    .upd .row .main { flex:1; justify-content:center; }
    .upd .err { color:var(--halcyon-warn-text, var(--halcyon-warn, var(--warning-color, #f5a524))); font-size:14px; }
    footer, .body > footer { display:flex; padding:0 10px 10px; }
    footer.set, .body > footer.set { display:var(--halcyon-simple, flex); } /* simple mode (the theme menu) sets it to none: no way into settings */
    footer .more { flex:1; display:flex; align-items:center; justify-content:center; gap:8px; height:44px; border-radius:calc(14px * var(--halcyon-round, 1)); color:var(--halcyon-muted, var(--secondary-text-color)); font-size:14px; --mdc-icon-size:18px; }
    @media (hover:hover) { footer .more:hover { background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:inherit; } }
  `;

  // ---------- Devices: every device in one panel, with a tab for each room and a search field; large tiles add a switch and readings
  const DEVICE_DOMAINS = ["light", "switch", "fan", "cover", "climate", "media_player", "lock", "humidifier", "vacuum", "valve", "lawn_mower", "input_boolean"];
  const SWITCHABLE = ["light", "switch", "fan", "input_boolean", "media_player", "humidifier", "climate", "cover", "valve", "lock", "vacuum", "siren"];
  // A hold: a finger (or the mouse) kept still on a part of the card for half a second. find(ev) gives what to run there, or
  // nothing. Moving more than 10 px, such as a scroll, calls it off. The click that follows a hold is dropped, wherever it lands,
  // and so are the menu and the text selection a phone starts by itself (the .holds class)
  const onHold = (card, find) => {
    let p = null;
    const drop = (ev) => { ev.stopImmediatePropagation(); ev.preventDefault(); };
    const listen = (on) => { for (const [n, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]]) window[on ? "addEventListener" : "removeEventListener"](n, f, true); };
    const free = () => window.removeEventListener("click", drop, true);
    const off = () => { if (p) { clearTimeout(p.t); listen(false); p = null; } };
    const move = (ev) => { if (p && ev.pointerId === p.id && !p.ran && Math.hypot(ev.clientX - p.x, ev.clientY - p.y) > 10) off(); };
    const end = (ev) => { if (!p || ev.pointerId !== p.id) return; if (p.ran) setTimeout(free, 250); off(); };
    card.shadowRoot.addEventListener("pointerdown", (ev) => {
      off(); free(); if (!ev.isPrimary || ev.button || ev.ctrlKey || card._pk) return; // _pk: in the editor's preview
      const run = find(ev); if (!run) return;
      p = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, t: setTimeout(() => { if (!p) return; p.ran = true; window.addEventListener("click", drop, true); if (card.isConnected) run(); }, 500) };
      listen(true);
    });
    card.shadowRoot.addEventListener("contextmenu", (ev) => { if (p && ev.pointerType !== "mouse") ev.preventDefault(); });
  };
  class DevicesCard extends HalcyonCard {
    static getStubConfig() { return { type: "custom:halcyon-devices-card", title: "Devices", tabs: true, search: true, columns: 3, rows: 3 }; }
    static getConfigForm() {
      return { schema: [
        { name: "title", selector: { text: {} } },
        { name: "entities", selector: { entity: { multiple: true } } },
        MOVE_FIELD,
        { name: "hide", selector: { entity: { multiple: true } } },
        { name: "style", selector: { select: { mode: "dropdown", options: [{ value: "compact", label: "Compact tiles" }, { value: "large", label: "Large tiles with a switch and readings" }] } } },
        { name: "tabs", selector: { select: { mode: "dropdown", options: [{ value: "always", label: "Always" }, { value: "phone", label: "Only on a phone" }, { value: "never", label: "Never" }] } }, values: { always: undefined, phone: "phone", never: false } },
        { name: "search", selector: { boolean: {} }, default: true },
        { name: "active_filter", selector: { boolean: {} } },
        { type: "grid", name: "", schema: [{ name: "columns", selector: { number: { min: 2, max: 6, mode: "slider" } } },
          { name: "rows", selector: { number: { min: 0, max: 12, mode: "slider" } } }] },
        LAMP_FIELD,
        { name: "hold_action", selector: { ui_action: { actions: ["more-info", "toggle", "navigate", "url", "perform-action", "none"] } } },
      ], computeLabel: (s) => ({ title: "Title", entities: "Devices", lamp_colors: "Lights in their own colour", ed_move_rows: "Up, stop and down", hold_action: "When you hold a tile", hide: "Leave out", style: "Tiles", tabs: "A tab for each room",
        search: "Search field", active_filter: "A button for what's on", columns: "Tiles per row", rows: "Rows before Show all" })[s.name],
      computeHelper: (s) => ({ active_filter: "Shows only the devices that are on, until you press it again.", entities: "Empty: every light, switch, fan, cover, lock and player.", lamp_colors: LAMP_HELP, ed_move_rows: MOVE_HELP + " Only for the ones in Devices.", hold_action: "Empty: nothing. An action without a target works on the tile's device.", hide: "Only while Devices is empty.", style: "Empty: compact tiles.", rows: "0: no limit." })[s.name] };
    }
    static editorData(c) { return moveData(c); }
    static editorSave(config, old) { moveSave(config, old); }
    getGridOptions() { return { columns: "full", rows: "auto", min_columns: 6 }; }
    getCardSize() { return 6; }
    _list() {
      const h = this._h, reg = h.entities || {}, devs = h.devices || {};
      const chosen = (this._c.entities || []).map(item).filter((x) => x.entity && h.states[x.entity]);
      // the automatic list only changes when entities, devices or areas do, so it is kept until then
      const by = chosen.length ? null : byDomain(h);
      if (by && this._auto?.by === by && this._auto.reg === reg && this._auto.devs === devs && this._auto.c === this._c) return this._auto.out;
      const hide = new Set(ids(this._c.hide));
      const list = chosen.length ? chosen : DEVICE_DOMAINS.flatMap((d) => by.get(d) || [])
        .filter((id) => !hide.has(id) && !(reg[id] && (reg[id].hidden || reg[id].entity_category))).map((entity) => ({ entity }));
      const area = (id) => reg[id]?.area_id || devs[reg[id]?.device_id]?.area_id || null;
      const rank = (id) => DEVICE_DOMAINS.indexOf(id.split(".")[0]);
      // a device's room: its area, or the room you wrote for it (a name, not an entity whose state is the room)
      const out = list.map((x) => ({ ...x, area: x.area || (typeof x.room === "string" && x.room && !/^[a-z_]+\.[a-z0-9_]+$/.test(x.room) ? x.room : area(x.entity)) }));
      // your own list keeps its order; the automatic one goes lights first, then switches, fans and so on
      if (chosen.length) return out;
      out.sort((a, b) => rank(a.entity) - rank(b.entity) || (a.area ? 0 : 1) - (b.area ? 0 : 1));
      this._auto = { by, reg, devs, out, c: this._c };
      return out;
    }
    _deps() { if (!this._h) return []; const l = this._list(); return [...ids(l), ...l.flatMap((x) => [...(x.data || []).map((r) => r.entity), ...ids(x.media), ...(x.looks || []).map((k) => k.entity)]).filter(Boolean)]; }
    _extra() { return `${this._room || ""}|${this._q || ""}|${this._all ? 1 : 0}|${this._active ? 1 : 0}|${Math.floor(Date.now() / 60000)}`; }
    // hold_action: a Home Assistant action for a tile held down: its own, or the card's for every tile
    _holdOf(x) { const a = x?.hold_action ?? this._c.hold_action; return plain(a) && a.action && a.action !== "none" ? { entity: x.entity, ...a } : null; }
    _act(act, el) {
      if (act === "room") { this._room = el.dataset.room || ""; this._all = false; this._redraw(); }
      if (act === "all") { this._all = !this._all; this._redraw(); }
      if (act === "active") { this._active = !this._active; this._all = false; this._redraw(); }
    }
    _paint() {
      if (!this._h || !this._c) return;
      // the search field stays in place while you type; only the tiles below it are redrawn
      const input = this.shadowRoot.querySelector("input.q"), focused = input && this.shadowRoot.activeElement === input;
      const tabs = () => this.shadowRoot.querySelector(".tabs"), was = tabs(), at = was?.scrollLeft, room = this._room;
      super._paint();
      // the tabs stay where they were scrolled to, and a tab you picked at the edge comes into view whole
      const back = () => {
        const row = tabs(); if (!row || row === was) return;
        const on = this._shownRoom !== room && row.querySelector(".on"), r = row.getBoundingClientRect(); row.scrollLeft = at || 0;
        if (on) { const b = on.getBoundingClientRect(); row.scrollLeft += Math.min(0, b.left - r.left - 4) + Math.max(0, b.right - r.right + 4); this._shownRoom = room; }
      };
      // (a new ha-card shows its contents a moment later)
      if (tabs() !== was) Promise.resolve(this.shadowRoot.querySelector("ha-card")?.updateComplete).then(back);
      if (focused) { const q = this.shadowRoot.querySelector("input.q"); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
    }
    // Readings on a large tile: your own (data: [{entity, attribute, name, unit}]) or a sensible one for the kind of device
    _data(x, s) {
      const show = (v, u, l) => ({ v, u, l });
      // when: on or off shows a reading only then; skip: values to leave out; short: 9.4k for 9447; warn: below this it turns amber
      if (x.data) { const on = this._isOn(s); return x.data.filter((r) => !r.when || (r.when === "on") === on).map((r) => {
        const st = this._s(r.entity || x.entity), raw = r.attribute ? st?.attributes?.[r.attribute] : st?.state;
        if (raw == null || raw === "" || ["unknown", "unavailable"].includes(raw) || (r.skip || []).map(String).includes(String(raw))) return null;
        const n = Number(raw), isN = typeof raw !== "boolean" && raw !== "" && Number.isFinite(n);
        if (r.short && isN && Math.abs(n) >= 1000) return { ...show((n / 1000).toFixed(Math.abs(n) >= 10000 ? 0 : 1) + "k", "", r.name || ""), warn: false };
        const { v, u } = this._value(st, r); if (r.format === "remaining" && v === "–") return null;  // nothing playing: leave it out
        return { ...show(v, u, r.name || ""), warn: r.warn != null && isN && n < num(r.warn) }; }).filter(Boolean); }
      if (!s) return [];
      const a = s.attributes, d = s.entity_id.split(".")[0], on = this._isOn(s);
      if (d === "climate" && a.current_temperature != null) return [show(fmt(num(a.current_temperature), 1), "°", say("room")), ...(on && a.temperature != null ? [show(fmt(num(a.temperature), 1), "°", say("target"))] : [])];
      if (d === "fan" && on && a.percentage != null) return [show(fmt(num(a.percentage), 0), "%", say("speed"))];
      if (d === "light" && on && Number.isFinite(num(a.brightness))) return [show(Math.round(num(a.brightness) / 2.55), "%", say("brightness"))];
      if (d === "vacuum" && a.battery_level != null) return [show(fmt(num(a.battery_level), 0), "%", say("battery"))];
      if (d === "humidifier" && a.humidity != null) return [show(fmt(num(a.humidity), 0), "%", say("target"))];
      if (d === "cover" && a.current_position != null) return [show(fmt(num(a.current_position), 0), "%", say("open_state"))];
      if (d === "media_player" && on && Number.isFinite(num(a.volume_level))) return [show(Math.round(num(a.volume_level) * 100), "%", say("volume"))];
      return [];
    }
    _html() {
      const h = this._h, areas = h.areas || {}, all = this._list(), large = this._c.style === "large";
      const rooms = [...new Set(all.map((x) => !x.all_rooms && x.area).filter(Boolean))].map((a) => ({ id: a, name: areas[a]?.name || a }));
      const q = (this._q || "").toLowerCase();
      // active_filter: a button beside the tabs that leaves only what is on
      const only = this._c.active_filter === true && this._active;
      const shown = all.filter((x) => (!this._room || x.all_rooms || x.area === this._room) && (!only || this._isOn(this._s(x.entity)))
        && (!q || `${this._name(x.entity, x.name)} ${areas[x.area]?.name || ""}`.toLowerCase().includes(q)));
      const on = all.filter((x) => this._isOn(this._s(x.entity))).length;
      const tabs = this._c.tabs !== false && rooms.length > 1 ? `<nav class="tabs${this._c.tabs === "phone" ? " ph" : ""}" role="tablist">${[{ id: "", name: say("all") }, ...rooms].map((r) =>
        `<button class="tab ${r.id === (this._room || "") ? "on" : ""}" role="tab" data-act="room" data-room="${esc(r.id)}">${esc(r.name)}</button>`).join("")}</nav>` : "";
      const search = this._c.search !== false ? `<label class="sb"><ha-icon icon="mdi:magnify"></ha-icon><input class="q" type="search" placeholder="${say("devices.search")}" value="${esc(this._q || "")}"></label>` : "";
      const cols = Math.max(2, Math.min(6, num(this._c.columns) || 3)), rows = this._c.rows === 0 ? 0 : num(this._c.rows) || 3;
      // a cover or valve with controls: true is a row with up, stop and down, under the tiles
      const lines = shown.filter(isRow).map((x) => moveRow(this, x)).join(""), tl = shown.filter((x) => !isRow(x));
      const cap = rows && !q && !this._all && tl.length > cols * rows ? cols * rows - 1 : tl.length;
      const more = cap < tl.length ? `<button class="more" data-act="all"><b>${say("show_all")}</b><small class="muted">${say("devices.count", { n: tl.length })}</small></button>`
        : this._all ? `<button class="more" data-act="all"><b>${say("show_fewer")}</b></button>` : "";
      const tiles = tl.slice(0, cap).map((x) => {
        const s = this._s(x.entity), d = x.entity.split(".")[0], isOn = this._isOn(s), gone = !s || s.state === "unavailable";
        let icon = x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : this._icon(x.entity);
        // a player shows what it plays; media: [other players] lends the title of one that plays on the same screen (a cast or app player)
        const np = isOn && [x.entity, ...ids(x.media)].map((id) => this._s(id)).find((m) => m?.entity_id.startsWith("media_player.") && ["playing", "paused"].includes(m.state) && m.attributes.media_title);
        // status: words or a template for the line under the name while it says something; the tile then takes the busy colour
        // (alert: {entity, state} makes it the warning colour instead). room: the place to name when the device has no area
        const st8 = x.status != null ? this._text(x.status) : "", alert = x.alert && this._s(x.alert.entity)?.state === String(x.alert.state ?? "on");
        const place = x.room || (x.area && areas[x.area] ? areas[x.area].name : "");
        // a climate device that is on says its set point too: "Heat · 28° · Living room"
        const t8 = s && x.entity.startsWith("climate.") && !["off", "unavailable"].includes(s.state) && Number.isFinite(num(s.attributes.temperature)) ? ` · ${fmt(num(s.attributes.temperature), Number.isInteger(num(s.attributes.temperature)) ? 0 : 1)}°` : "";
        const sub = st8 ? esc(st8) : np ? esc(np.attributes.media_title) : `${esc(this._state(s))}${t8}${!this._room && place ? ` · ${esc(place)}` : ""}`;
        const busy = st8 && this._hxState !== "off" ? (alert ? " busy alert" : " busy") : "";
        // looks: [{ status (the line starts with it) and/or entity, attribute, state; icon, color }]: the first that fits sets the
        // tile's icon and its busy colour, such as a pause icon while the line says "Paused", or an app's icon while it plays
        const look = (x.looks || []).find((k) => {
          if (k.status != null && !st8.startsWith(String(k.status))) return false;
          if (k.state == null) return k.status != null;
          const e = this._s(k.entity || x.entity), v = k.attribute ? e?.attributes[k.attribute] : e?.state;
          return [].concat(k.state).map(String).includes(String(v));
        });
        if (look?.icon) icon = `<ha-icon icon="${esc(look.icon)}"></ha-icon>`;
        const holds = this._holdOf(x) ? " holds" : "";
        const lamp = !large && isOn ? lampTile(this, x) : null;
        if (!large) return `<div class="tog k-${esc(d)} ${isOn ? "on" : ""}${holds}"${lamp ? lampVars(lamp) : ""}>
          <button class="bubble" data-act="toggle" data-e="${esc(x.entity)}" aria-label="${esc(this._turn(this._name(x.entity, x.name), isOn))}">${icon}</button>
          <button class="tx" data-act="more" data-e="${esc(x.entity)}"><b>${esc(this._short(x.entity, x.name))}</b><small class="muted">${sub}</small></button></div>`;
        const data = this._data(x, s).slice(0, 3).map((r) => `<span${r.warn ? ' class="warn"' : ""}><b>${esc(r.v)}${r.u ? `<small>${esc(r.u.trim())}</small>` : ""}</b><span class="muted">${esc(r.l)}</span></span>`).join("");
        // color: the tile while on; busy_color: the tile while its status line says something (a colour or a gradient)
        const ink = x.color_ink ? `; --busy-ink:${esc(x.color_ink)}` : "";
        // a busy colour that is just the kind's own (as older setups wrote it) counts as unset, so Style > Each kind can change it
        const bc = x.busy_color && String(x.busy_color).replace(/\s+/g, "") !== BUSY_DEF[d] ? x.busy_color : null;
        const paint = busy && (look?.color || bc) ? ` style="--busy:${esc(look?.color || bc)}${look?.color ? "" : ink}"` : busy ? "" : tilePaint(this, x, isOn);
        return `<div class="tog dev k-${esc(d)} ${isOn && !busy ? "on" : ""}${busy} ${gone ? "gone" : ""}${holds}" data-act="more" data-e="${esc(x.entity)}" role="group" aria-label="${esc(this._name(x.entity, x.name))}"${paint}>
          <div class="dt"><span class="bubble">${icon}</span>${SWITCHABLE.includes(d) ? `<button class="sw ${isOn ? "on" : ""}" data-act="toggle" data-e="${esc(x.entity)}" role="switch" aria-checked="${isOn}" aria-label="${esc(this._turn(this._name(x.entity, x.name), isOn))}"${gone ? " disabled" : ""}><i></i></button>` : ""}</div>
          ${data ? `<div class="dd">${data}</div>` : ""}<button class="dm" data-act="more" data-e="${esc(x.entity)}"><b class="dn">${esc(this._short(x.entity, x.name))}</b><small class="ds muted">${sub}</small></button></div>`; }).join("");
      return `<div class="wrap${large ? " large" : ""}" style="--cols:${cols}">
        <div class="head"><b class="disp">${esc(this._c.title ?? say("devices"))}</b><span class="muted">${say("devices.on", { n: on, all: all.length })}</span>${search}</div>
        ${this._c.active_filter === true ? `<div class="bar">${tabs}<button class="tab af${only ? " on" : ""}" data-act="active" aria-pressed="${!!only}"><ha-icon icon="mdi:filter-variant"></ha-icon>${say("devices.active")}</button></div>` : tabs}${tiles || more || !lines ? `<div class="grid">${tiles || `<div class="empty muted">${say(only && !q ? "now.nothing_on" : "nothing_here")}</div>`}${more}</div>` : ""}${lines ? `<div class="crows">${lines}</div>` : ""}</div>`;
    }
    constructor() {
      super();
      this.shadowRoot.addEventListener("input", (e) => { if (e.target.matches("input.q")) { this._q = e.target.value; this._redraw(); } });
      onHold(this, (ev) => {
        const tile = ev.composedPath().find((n) => n.classList?.contains("holds")), id = (tile?.dataset.e ? tile : tile?.querySelector("[data-e]"))?.dataset.e;
        const a = id && this._holdOf(this._list().find((x) => x.entity === id));
        return a && !(a.action === "toggle" && tile.classList.contains("hx-busy")) ? () => this._hassAction(a) : null; });
    }
  }
  DevicesCard.css = `${MOVE_CSS}
    .large .crows { flex:none; }
    ha-card { container:card / inline-size; }
    .wrap { height:100%; box-sizing:border-box; padding:calc(18px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; }
    .head { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
    .head b { font-size:19px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .head > span { font-size:13px; }
    .large .head { justify-content:space-between; } .large .head > span { font-size:14px; }
    .sb { margin-left:auto; display:flex; align-items:center; gap:8px; height:40px; padding:0 14px; width:min(260px, 100%); box-sizing:border-box;
      border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:18px; }
    .q { flex:1; min-width:0; background:none; border:0; outline:none; color:var(--halcyon-text, var(--primary-text-color)); font:inherit; font-size:14px; }
    @media (min-width:641px) { .tabs.ph { display:none; } } /* tabs: phone */
    .tabs { display:flex; gap:4px; padding:4px; overflow-x:auto; overflow-y:hidden; scrollbar-width:none; align-self:flex-start; max-width:100%; box-sizing:border-box;
      border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
    .tab { min-height:40px; padding:8px 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); white-space:nowrap; font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .tab.on { background:var(--hx-g, none), var(--halcyon-nav-on, var(--halcyon-on, var(--primary-color))); color:var(--halcyon-nav-on-ink, var(--halcyon-on-ink, var(--halcyon-ink, #fff))); box-shadow:var(--halcyon-button-shadow, var(--halcyon-nav-on-shadow, none)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .bar { display:flex; align-items:center; gap:12px; } .bar .tabs { min-width:0; }
    .af { flex:none; margin-left:auto; display:flex; align-items:center; gap:8px; --mdc-icon-size:18px; background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
    .grid { display:grid; grid-template-columns:repeat(var(--cols), minmax(0, 1fr)); grid-auto-rows:minmax(118px, auto); gap:calc(12px * var(--halcyon-gap, 1)); }
    .tog { display:flex; flex-direction:column; justify-content:space-between; gap:12px; padding:14px; border-radius:calc(20px * var(--halcyon-round, 1));
      background:var(--halcyon-surface-2, rgba(127,127,127,.1)); box-shadow:var(--halcyon-tile-shadow, none); min-width:0; }
    .tog .bubble { width:42px; height:42px; --mdc-icon-size:21px; background:var(--halcyon-surface, rgba(127,127,127,.14)); }
    .holds, .holds * { -webkit-touch-callout:none; -webkit-user-select:none; user-select:none; } /* a long press is ours, not the phone's */
    .tx { display:flex; flex-direction:column; min-width:0; text-align:left; }
    .tx b { font-size:15px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .tx small { font-size:12.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    ${TILE_ON}
    /* a tile whose status line says something: the deep accent of the panel tiles, or the warning colour */
    .tog.busy { background:var(--hx-g, none), color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 42%, #171a40); color:#fff; box-shadow:var(--halcyon-tile-shadow, none); }
    /* each kind of device has its own colour while busy (busy_color sets one per device) */
    .tog.busy.k-climate { background:var(--hx-g, none), var(--hx-kind_climate, var(--halcyon-kind-climate, #238690)); color:var(--hx-kind_climate-ink, var(--halcyon-kind-ink, #fff)); }
    .tog.busy.k-fan, .tog.busy.k-humidifier { background:var(--hx-g, none), var(--hx-kind_fan, var(--halcyon-kind-fan, #2d8960)); color:var(--hx-kind_fan-ink, var(--halcyon-kind-ink, #fff)); }
    .tog.busy.k-vacuum, .tog.busy.k-lawn_mower { background:var(--hx-g, none), var(--hx-kind_vacuum, var(--halcyon-kind-vacuum, #447cc0)); color:var(--hx-kind_vacuum-ink, var(--halcyon-kind-ink, #fff)); }
    .tog.busy.k-media_player { background:var(--hx-g, none), var(--hx-kind_media, var(--halcyon-kind-media, #be5974)); color:var(--hx-kind_media-ink, var(--halcyon-kind-ink, #fff)); }
    .tog.busy[style*="--busy"] { background:var(--busy); color:var(--busy-ink, #fff); } ${OWN_OFF}
    /* the styled looks paint a busy tile in their art colour instead */
    @container style(--halcyon-style: glass) or style(--halcyon-style: mono) or style(--halcyon-style: mission) or style(--halcyon-style: tactile) or style(--halcyon-style: dot) or style(--halcyon-style: monochrome) or style(--halcyon-style: minimal) or style(--halcyon-style: condensed) {
      .tog.busy:not(.alert) { background:var(--hx-g, none), var(--halcyon-art-bg, var(--halcyon-surface-2)) !important; }
    }
    ${LAMP_ON}
    .tog.busy.alert { background:var(--hx-g, none), #c0563a; }
    .tog.busy .bubble { background:color-mix(in srgb, currentColor 14%, transparent); color:inherit; } .tog.busy .muted { color:color-mix(in srgb, currentColor 82%, transparent); }
    .dd .warn b { color:var(--halcyon-chart-orange, #ffb36b); } .tog.busy .dd .warn b { color:#ffe08a; }
    .tog:active, .more:active { transform:scale(.98); }
    .more { display:flex; flex-direction:column; justify-content:flex-end; padding:14px; border-radius:calc(20px * var(--halcyon-round, 1));
      border:1px dashed color-mix(in srgb, var(--halcyon-hi, currentColor) 22%, transparent); }
    .more b { font-size:15px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .more small { font-size:12.5px; }
    .large { padding:calc(22px * var(--halcyon-pad, 1)); gap:18px; }
    .large .grid { flex:1; min-height:0; grid-auto-rows:minmax(0, 1fr); gap:calc(14px * var(--halcyon-gap, 1)); }
    .dev { gap:0; justify-content:flex-start; padding:16px; border-radius:calc(22px * var(--halcyon-round, 1)); cursor:pointer; overflow:hidden; min-height:0; container:tile / inline-size; }
    /* The tile is a group of two buttons side by side, its switch and its name (which opens the device), never one inside the
       other: a keyboard and a screen reader reach each. A tap anywhere else on the tile opens the device too */
    .dm { all:unset; display:flex; flex-direction:column; min-width:0; cursor:pointer; } .dm:focus-visible { outline:none; }
    .dev:has(.dm:focus-visible) { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
    .dev.gone > .dt { opacity:.45; } /* offline: the icon and switch fade; the name and "Offline" stay readable (fading the whole tile left them near 2:1) */
    .dev.gone .dn { color:var(--halcyon-text-2, var(--primary-text-color)); } .dev.gone { box-shadow:inset 0 0 0 var(--halcyon-line-width, 1px) var(--halcyon-offline-line, var(--halcyon-line, rgba(127,127,127,.2))); background:transparent; }
    .dt { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:auto; }
    .dd { display:flex; gap:16px; margin-top:14px; min-width:0; }
    .dd > span { display:flex; flex-direction:column; min-width:0; }
    .dd b { font-size:19px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); letter-spacing:-.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-variant-numeric:tabular-nums; }
    .dd b small { font-size:12px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); margin-left:2px; }
    .dd .muted { font-size:12px; white-space:nowrap; }
    .dn { font-size:16px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); margin-top:12px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .ds { font-size:13.5px; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .sw { width:48px; height:28px; flex:none; position:relative; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 18%, transparent); }
    .sw:disabled { opacity:.35; pointer-events:none; }
    .sw i { position:absolute; top:3px; left:3px; width:22px; height:22px; border-radius:var(--halcyon-circle, 50%); background:#fff; transition:transform .2s, background .2s; }
    .sw.on { background:var(--halcyon-ink, rgba(0,0,0,.5)); } .sw.on i { transform:translateX(20px); background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
    /* Tactile: a pressed-in track with a raised knob, the accent behind a white knob when on */
    @container style(--halcyon-style: tactile) { .sw { box-shadow:var(--halcyon-well-shadow, none); } .sw i { box-shadow:var(--halcyon-on-shadow, none); } .sw.on { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); } .sw.on i { background:#fff; } }
    @container tile (max-width:170px) { .dd > span:nth-child(n+3) { display:none; } .dd { gap:12px; } }
    @container card (max-width:520px) {
      .grid { grid-template-columns:repeat(2, minmax(0, 1fr)); } .sb { width:100%; }
      /* a phone: two readings per tile, as on a wide screen, in tiles at least 118px tall. The grid keeps its own height,
         so a card given a fixed height (rows in its layout, or the editor's preview) scrolls instead of squeezing the tiles together */
      .large { padding:calc(18px * var(--halcyon-pad, 1)); overflow-y:auto; scrollbar-width:thin; }
      .large .grid { flex:none; grid-auto-rows:minmax(118px, auto); gap:calc(10px * var(--halcyon-gap, 1)); }
      .dev { min-height:118px; padding:calc(14px * var(--halcyon-pad, 1)); border-radius:calc(20px * var(--halcyon-round, 1)); } .dn { font-size:15px; margin-top:14px; } .ds { font-size:13px; }
      .dd { gap:12px; margin-top:12px; } .dd > span:nth-child(n+3) { display:none; } .dd b { font-size:17px; max-width:9ch; }
      .sw { width:40px; height:24px; } .sw i { width:18px; height:18px; } .sw.on i { transform:translateX(16px); }
    }
  `;

  // ---------- Camera: a still that refreshes every 10 seconds while it is on screen; tap for the live view. With a title it sits in a frame.
  class CameraCard extends HalcyonCard {
    static editorNeeds(c, h) {
      const s = h.states[c.entity]; if (!c.live || !s) return [];
      const ok = !!((s.attributes.supported_features || 0) & 2);
      return [{ ok, name: "Live video", text: ok ? "This camera streams." : "This camera doesn't stream to Home Assistant, so live video won't work. Turn it off, or pick the camera's stream." }];
    }
    static getStubConfig(hass) { return { type: "custom:halcyon-camera-card", entity: stub(hass, ["camera"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "camera" } } }, { name: "name", selector: { text: {} } },
        { name: "live", selector: { boolean: {} } }, { name: "navigation_path", selector: { text: {} } },
        { type: "expandable", name: "", title: "Frame", icon: "mdi:image-frame", schema: [
          { type: "grid", name: "", schema: [{ name: "title", selector: { text: {} } }, { name: "subtitle", selector: { text: {} } }] },
        ] }],
        computeLabel: (s) => ({ entity: "Camera", name: "Name", title: "Title above the picture", subtitle: "Text beside the title",
          live: "Live video in the card", navigation_path: "Page to open" })[s.name],
        computeHelper: (s) => ({ title: "Puts the picture in a frame.", live: "Needs a camera that streams, and uses more data.",
          navigation_path: "Opens when tapped, such as your camera page. Empty: the camera itself opens." })[s.name] };
    }
    // a page when navigation_path (or a tap_action that navigates) is set, else the camera's own dialog
    _tapAttr() {
      const path = this._c.navigation_path || (this._c.tap_action?.action === "navigate" ? this._c.tap_action.navigation_path : "");
      return path ? `data-act="nav" data-path="${esc(path)}"` : `data-act="more" data-e="${esc(this._c.entity)}"`;
    }
    getGridOptions() { return { columns: 12, rows: 4, min_rows: 2 }; }
    constructor() {
      super();
      this._feed = new CamFeed({ start: (n, url) => (this._c.live ? this._play(n) : this._still(n, url)), drop: () => this._drop(), change: () => this._status(), away: () => document.hidden || this._far });
    }
    // Live: the video keeps running, so the card is not redrawn when the camera's picture token changes, only when it goes on or off
    _deps() { return this._c.live ? [] : [this._c.entity]; }
    _extra() { return this._c.live ? String(this._s(this._c.entity)?.state) : ""; }
    connectedCallback() { clearInterval(this._timer); this._timer = setInterval(() => this._next(), 10000); this._feed.open(); this._follow(); }
    disconnectedCallback() { this._untext(); clearInterval(this._timer); this._feed.close(); }
    set hass(h) {
      super.hass = h;
      const st = this._s(this._c?.entity);
      if (this._stream && st && this._stream.stateObj !== st) { this._stream.hass = h; this._stream.stateObj = st; }
      this._fill();
      this._follow();
    }
    _follow() { if (this._h && this._c && this.isConnected) { this._feed.follow(this._s(this._c.entity), `${this._c.entity} ${!!this._c.live}`, this._c.live); this._status(); } }
    // the next still while the last one shows (a failed one has its own retries), or a look at whether the live player gave up
    _next() {
      const f = this._feed; if (document.hidden || this._far || f.state !== "ok") return;
      if (!this._c.live) { if (!f.busy) f.load(); } else if (deepFind(this._stream, camAlert) && !deepFind(this._stream, camShows)) f.fail("stream");
    }
    _near(on) { if (on && !this._c?.live && Date.now() - this._feed.at > 10000) this._next(); }
    _still(n, url) {
      if (!url) { this._feed.fail("down", n); return; }
      camStill(camUrl(url)).then(({ im, why }) => {
        if (n !== this._feed.n) return; // a newer try, or the card is gone
        if (why) { this._feed.fail(why, n); return; }
        this._pic?.remove(); this._pic = im; this._place(); this._feed.ok(n);
      });
    }
    _play(n) {
      this._stream?.remove();
      // Home Assistant's own player (HLS, WebRTC or MJPEG, whichever the camera offers); it loads with HA's picture cards
      this._stream = document.createElement("ha-camera-stream");
      Object.assign(this._stream, { muted: true, controls: false, allowExoPlayer: false, fitMode: "cover" });
      if (!customElements.get("ha-camera-stream")) window.loadCardHelpers?.().then((x) => x.createCardElement({ type: "picture-entity", entity: this._c.entity, camera_view: "live" })).catch(() => {});
      this._stream.hass = this._h; this._stream.stateObj = this._s(this._c.entity);
      this._place();
      // the player builds its inside after a moment, and again when it switches format
      [300, 1500, 5000].forEach((t) => setTimeout(() => this._fill(), t));
      this._feed.watch(n, () => deepFind(this._stream, camShows), () => deepFind(this._stream, camAlert), "stream");
    }
    _drop() { this._pic?.remove(); this._stream?.remove(); this._pic = this._stream = null; }
    // the picture or the player is one element that moves into each new drawing, so a redraw doesn't flash
    _place() { const el = this._stream || this._pic, slot = this.shadowRoot.querySelector(".cam"); if (el && slot && el.parentNode !== slot) slot.prepend(el); }
    _status() {
      const slot = this._h && this._c && this.shadowRoot.querySelector(".cw"); if (!slot) return;
      const had = this._feed.box?.contains(this.shadowRoot.activeElement);
      this._feed.draw(slot, this._s(this._c.entity), { over: !!this._pic });
      if (had && !this._feed.box.contains(this.shadowRoot.activeElement)) slot.querySelector(".cam").focus({ preventScroll: true }); // Retry is gone: keep your place
    }
    _act(act) { if (act === "camretry") this._feed.again(); }
    // HA's player draws the picture at its own height; this makes the image or video fill the frame (two levels: the player and the HLS or WebRTC player inside it)
    _fill() {
      if (!this._stream || !ADOPT) return;
      if (!CameraCard.FILL) { CameraCard.FILL = new CSSStyleSheet(); CameraCard.FILL.replaceSync(":host { display:block; height:100%; } img, video, ha-hls-player, ha-web-rtc-player, ha-mjpeg-player { display:block; width:100% !important; height:100% !important; max-height:none !important; object-fit:cover; }"); }
      const add = (r) => { if (r && !r.adoptedStyleSheets.includes(CameraCard.FILL)) r.adoptedStyleSheets = [...r.adoptedStyleSheets, CameraCard.FILL]; };
      const r = this._stream.shadowRoot; add(r);
      r?.querySelectorAll("ha-hls-player, ha-web-rtc-player, ha-mjpeg-player").forEach((x) => add(x.shadowRoot));
    }
    get hass() { return this._h; }
    _paint() { super._paint(); if (this._h && this._c) { this._place(); this._status(); } }
    // the live view is Home Assistant's own
    _more(id) { this._fire("hass-more-info", { entityId: id, halcyon: true }); }
    _html() {
      // the picture and the message over it aren't drawn here: see _place and _status
      const key = camKey(this._s(this._c.entity), this._feed.state), name = esc(this._name(this._c.entity, this._c.name));
      if (!this._c.title) return `<div class="cw" data-s="${key}"><button class="cam" ${this._tapAttr()}>
        <span class="chip glass"><i class="live"></i>${name}</span></button></div>`;
      return `<div class="fr"><div class="hd"><b class="disp">${esc(this._c.title)}</b>${this._c.subtitle ? `<span class="muted">${esc(this._c.subtitle)}</span>` : ""}</div>
        <div class="cw fm" data-s="${key}"><button class="cam framed" ${this._tapAttr()}><span class="lv"><i></i>${say("live")}</span>
          <span class="cn">${name}<small>${say("tap_to_open")}</small></span><span class="go"><ha-icon icon="mdi:arrow-top-right"></ha-icon></span></button></div></div>`;
    }
  }
  CameraCard.css = `${CAM_CSS}
    /* without a frame the message covers the card itself, which can be lower than the picture's 160px */
    .cw { height:100%; } .cw.fm { position:relative; flex:1; min-height:0; overflow:hidden; border-radius:calc(20px * var(--halcyon-round, 1)); }
    .cw:not([data-s="ok"]) :is(.lv, .chip i.live, .cn small, .go), .cw:not([data-s="ok"]) .framed::after { display:none; } .cw:not([data-s="ok"]) ha-camera-stream { opacity:0; }
    /* the name would run into the message; it stays the button's name for a screen reader */
    .cw:is([data-s="error"], [data-s="offline"], [data-s="missing"]) :is(.cn, .chip) { opacity:0; }
    .cam:focus-visible ~ .cs { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:-2px; }
    .cam { position:relative; display:grid; place-items:center; width:100%; height:100%; min-height:160px; background:#000; color:#fff; --mdc-icon-size:40px; overflow:hidden; }
    .cam img, .cam ha-camera-stream { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
    .cam ha-camera-stream { display:block; pointer-events:none; }
    .chip { position:absolute; left:12px; bottom:12px; display:flex; align-items:center; gap:8px; padding:6px 12px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .chip i { width:8px; height:8px; border-radius:50%; background:#999; } .chip i.live { background:#4ade80; }
    .fr { height:100%; box-sizing:border-box; padding:calc(22px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:16px; }
    .hd { display:flex; justify-content:space-between; align-items:baseline; gap:12px; }
    .hd b { font-size:19px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; } .hd span { font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .framed { min-height:0; border-radius:inherit; }
    .framed::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg, transparent 55%, color-mix(in srgb, var(--halcyon-shade, rgb(0,0,0)) 55%, transparent)); }
    .lv { position:absolute; top:10px; right:10px; z-index:1; display:flex; align-items:center; gap:6px; padding:4px 10px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:13px; background:rgba(10,12,18,.72); }
    .lv i { width:7px; height:7px; border-radius:50%; background:#ff5c5c; }
    .cn { position:absolute; left:16px; bottom:14px; z-index:1; display:flex; flex-direction:column; align-items:flex-start; gap:2px; font-size:16px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); text-shadow:0 1px 8px rgba(0,0,0,.5); }
    .cn small { font-size:12px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); color:rgba(255,255,255,.9); }
    .go { position:absolute; right:12px; bottom:12px; z-index:1; width:36px; height:36px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:rgba(10,12,18,.6); --mdc-icon-size:18px; }
    .framed:hover .go { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  `;

  // ---------- Remote: a TV remote (D-pad, back, home, volume, power, apps) for the remote entity of almost any TV integration
  // Each integration names its keys differently; the card picks the right names from the remote's integration, and
  // commands: { up: ..., ok: ... } in the config covers any other remote (Harmony, Broadlink and so on).
  const REMOTE_KEYS = {
    androidtv_remote: { up: "DPAD_UP", down: "DPAD_DOWN", left: "DPAD_LEFT", right: "DPAD_RIGHT", ok: "DPAD_CENTER", back: "BACK", home: "HOME", vol_up: "VOLUME_UP", vol_down: "VOLUME_DOWN", mute: "VOLUME_MUTE", play_pause: "MEDIA_PLAY_PAUSE", rewind: "MEDIA_REWIND", fast_forward: "MEDIA_FAST_FORWARD" },
    // Android Debug Bridge has shorter names, and sends anything it doesn't know to the TV as a shell command
    androidtv: { up: "UP", down: "DOWN", left: "LEFT", right: "RIGHT", ok: "CENTER", back: "BACK", home: "HOME", vol_up: "VOLUME_UP", vol_down: "VOLUME_DOWN", mute: "MUTE", play_pause: "input keyevent 85", rewind: "REWIND", fast_forward: "FAST_FORWARD" },
    apple_tv: { up: "up", down: "down", left: "left", right: "right", ok: "select", back: "menu", home: "home", vol_up: "volume_up", vol_down: "volume_down", play_pause: "play_pause" },
    roku: { up: "up", down: "down", left: "left", right: "right", ok: "select", back: "back", home: "home", vol_up: "volume_up", vol_down: "volume_down", mute: "volume_mute", play_pause: "play" },
    samsungtv: { up: "KEY_UP", down: "KEY_DOWN", left: "KEY_LEFT", right: "KEY_RIGHT", ok: "KEY_ENTER", back: "KEY_RETURN", home: "KEY_HOME", vol_up: "KEY_VOLUP", vol_down: "KEY_VOLDOWN", mute: "KEY_MUTE", play_pause: "KEY_PLAY" },
    braviatv: { up: "Up", down: "Down", left: "Left", right: "Right", ok: "Confirm", back: "Return", home: "Home", vol_up: "VolumeUp", vol_down: "VolumeDown", mute: "Mute", play_pause: "Play" },
    // LG webOS has no remote entity: its media player takes the keys through the webostv.button service
    webostv: { up: "UP", down: "DOWN", left: "LEFT", right: "RIGHT", ok: "ENTER", back: "BACK", home: "HOME", vol_up: "VOLUMEUP", vol_down: "VOLUMEDOWN", mute: "MUTE", play_pause: "PLAY" },
  };
  const keyMap = (card, rId, mId, extra) => {
    const h = card._h, plat = h.entities?.[rId]?.platform || h.entities?.[mId]?.platform || "";
    if (!rId && plat !== "webostv") {
      const f = card._s(mId)?.attributes.supported_features || 0;
      return { ...(f & 1024 ? { vol_up: 1, vol_down: 1 } : {}), ...(f & 8 ? { mute: 1 } : {}), ...(f & 1 ? { play_pause: 1 } : {}), ...(extra || {}) };
    }
    return { ...(REMOTE_KEYS[plat] || REMOTE_KEYS.androidtv_remote), ...(extra || {}) };
  };
  const pressKey = (card, rId, mId, key, extra, device) => {
    const m = card._s(mId), f = m?.attributes.supported_features || 0;
    card._fire("haptic", "light");
    // the media player does volume and play/pause when it can: it knows the volume and works with any remote
    if (m && m.state !== "off") {
      if ((key === "vol_up" || key === "vol_down") && f & 1024) return card._call(`media_player.${key === "vol_up" ? "volume_up" : "volume_down"}`, { entity_id: mId });
      if (key === "mute" && f & 8) return card._call("media_player.volume_mute", { entity_id: mId, is_volume_muted: !m.attributes.is_volume_muted });
      if (key === "play_pause" && f & 1) return card._call("media_player.media_play_pause", { entity_id: mId });
    }
    const code = keyMap(card, rId, mId, extra)[key];
    if (!code || code === 1) return;
    // your own action for a key: { service: script.tv_home } or { service: ..., data: {...} }
    if (typeof code === "object") return code.service && card._call(code.service, code.data || {});
    if (!rId) return card._call("webostv.button", { entity_id: mId, button: code });
    return card._call("remote.send_command", { entity_id: rId, command: code, ...(device ? { device } : {}) });
  };
  // What a card needs from your home to do all it can, for the box at the top of its editor: [{ ok, name, text, add, link }].
  // ok: true (there), false (missing), null (can't be seen from here, so only said). add: an integration to set up; link: a docs page.
  const TV_VIA = { androidtv_remote: "Android TV Remote", androidtv: "ADB (Android Debug Bridge)", apple_tv: "Apple TV", roku: "Roku", samsungtv: "Samsung Smart TV", braviatv: "Sony Bravia TV", webostv: "LG webOS TV", cast: "Google Cast", philips_js: "Philips TV" };
  // The TV's ADB player, which is what tells if ADB answers (its remote always reads "unknown"): on the same device, else in
  // the same room, else the only one in the home
  const adbOf = (h, list) => {
    const E = h.entities || {}, D = h.devices || {}, dev = (id) => E[id]?.device_id, area = (id) => E[id]?.area_id || D[dev(id)]?.area_id;
    const all = Object.keys(E).filter((id) => id.startsWith("media_player.") && E[id].platform === "androidtv" && h.states[id]), mine = list.filter(Boolean);
    const one = (l) => (l.length === 1 ? l[0] : undefined);
    return all.find((id) => mine.some((x) => x === id || (dev(x) && dev(x) === dev(id)))) || one(all.filter((id) => mine.some((x) => area(x) && area(x) === area(id)))) || one(all);
  };
  const adbUp = (h, id) => !!h.states[id] && h.states[id].state !== "unavailable";
  const ADB_OFF = "ADB isn't answering: debugging is off on the TV, or the TV itself is off. Switch on USB or network debugging in its developer options, and choose Always allow when it asks about Home Assistant.";
  // your own reading of what an app plays (now): there, and fed? Such a sensor is often read over ADB
  const nowNeeds = (h, now, adb) => {
    const s = h.states[now], who = s?.attributes.friendly_name || now, gone = !s || s.state === "unavailable";
    return [{ ok: !gone, name: "What's playing", text: !s ? `${now} isn't in Home Assistant.` : gone ? `${who} is unavailable.` : `Read from ${who}.` },
      ...(adb ? [adbUp(h, adb) ? { ok: true, name: "ADB debugging on the TV", text: `On. Keep it on if ${who} is read over ADB.`, link: ADB_DOCS } : { ok: false, name: "ADB debugging on the TV", text: `${ADB_OFF} If ${who} is read over ADB, it stays empty until then.`, link: ADB_DOCS }] : [])];
  };
  // players that only tell which app is open, never a title
  const NO_TITLE = ["androidtv_remote", "androidtv", "samsungtv"];
  const tvNeeds = (h, { rId, mId, commands, typing, kb, apps, now }) => {
    const plat = (id) => h.entities?.[id]?.platform, st = (id) => (id ? h.states[id] : undefined), who = (id) => st(id)?.attributes.friendly_name || id;
    const out = [], rp = plat(rId), mp = plat(mId), android = [rp, mp].some((x) => ["androidtv", "androidtv_remote", "cast", "braviatv", "philips_js"].includes(x));
    const own = plain(commands) && Object.keys(commands).length > 0, knows = rId ? REMOTE_KEYS[rp] : mp === "webostv";
    for (const id of new Set([rId, mId].filter(Boolean))) if (!st(id)) out.push({ ok: false, name: "Device", text: `${id} isn't in Home Assistant. Pick another, or check its integration.` });
    const uses = [rId, mId].some((id) => plat(id) === "androidtv"), adb = uses || android ? adbOf(h, [rId, mId]) : undefined;
    out.push(rp === "androidtv" && adb && !adbUp(h, adb) ? { ok: false, name: "Arrows, OK, Back and Home", text: "Sent through ADB (Android Debug Bridge), which isn't answering now." } : knows || own ? { ok: true, name: "Arrows, OK, Back and Home", text: knows ? `Sent through ${TV_VIA[rId ? rp : mp]}.` : "Sent with your own commands." }
      : rId ? { ok: false, name: "Arrows, OK, Back and Home", text: `Halcyon doesn't know the key names of ${who(rId)}. Name them under commands, in the code editor.` }
      : { ok: false, name: "Arrows, OK, Back and Home", text: android ? "Need a remote. Add the TV with the Android TV Remote integration (it shows a code on the TV to pair), then pick its remote here." : "Need a remote entity, from the Android TV Remote, Sony Bravia, Apple TV, Roku or Samsung integration.", ...(android ? { add: "androidtv_remote" } : {}) });
    if (uses) out.push({ ok: adb ? adbUp(h, adb) : null, name: "ADB debugging on the TV", link: ADB_DOCS, text: !adb ? "This works over ADB, so debugging must be on in the TV's developer options. Halcyon can't see if it is."
      : adbUp(h, adb) ? "On, and the TV answers. Keep it switched on in the TV's developer options." : ADB_OFF });
    if (now) out.push(...nowNeeds(h, now, uses ? undefined : adb));
    else if (!mId) out.push({ ok: false, name: "What's playing", text: "Needs the TV's media player, such as its Google Cast one." });
    else if (st(mId) && NO_TITLE.includes(mp) && !st(mId).attributes.media_title) out.push({ ok: false, name: "What's playing", text: `${who(mId)} only tells which app is open. For the title and picture, pick the TV's Google Cast player.` });
    else out.push({ ok: !!st(mId), name: "What's playing", text: `Read from ${who(mId)}, when the app on the TV reports it.` });
    // an Android TV on another integration: say that ADB can stay off, since many guides ask for it
    if (android && !uses && !(now && adb) && (rId ? TV_VIA[rp] : false)) out.push({ ok: null, fyi: true, name: "ADB debugging on the TV", text: `Not needed. Your remote uses ${TV_VIA[rp]}, so ADB debugging can stay off.${adb ? (adbUp(h, adb) ? " It's on now." : " It isn't answering now.") : ""}` });
    if (apps && rId && rp === "androidtv") out.push({ ok: false, name: "App buttons", text: "An ADB remote can't open apps. The Android TV Remote integration's remote can.", add: "androidtv_remote" });
    if (typing && (kb || android)) out.push(kb ? { ok: null, name: "Typing on the TV", text: `Uses ${who(kb)}. Keep Enable IME switched on in the options of the Android TV Remote integration.` }
      : { ok: false, name: "Typing on the TV", text: "Needs the Android TV Remote integration, with Enable IME switched on in its options.", add: "androidtv_remote" });
    return out;
  };
  class RemoteCard extends HalcyonCard {
    static editorNeeds(c, h) {
      if (!c.entity) return [];
      const rId = c.entity.startsWith("remote.") ? c.entity : undefined;
      return tvNeeds(h, { rId, mId: c.media || (rId ? undefined : c.entity), commands: c.commands, apps: true });
    }
    static options = ["apps", "commands", "device", "artwork"]; // options it reads that its editor doesn't show
    static getStubConfig(hass) {
      const r = stub(hass, ["remote"])[0], reg = hass?.entities || {}, dev = reg[r]?.device_id;
      const media = dev ? Object.keys(reg).find((id) => id.startsWith("media_player.") && reg[id].device_id === dev) : undefined;
      return { type: "custom:halcyon-remote-card", entity: r || stub(hass, ["media_player"])[0], ...(media ? { media } : {}) };
    }
    static getConfigForm() {
      return { schema: [
        { name: "entity", required: true, selector: { entity: { domain: ["remote", "media_player"] } } },
        { name: "media", selector: { entity: { domain: "media_player" } } },
        { name: "name", selector: { text: {} } },
        { name: "apps", selector: { text: { multiple: true } } },
      ], computeLabel: (s) => ({ entity: "Remote", media: "The TV's player", name: "Name", apps: "App buttons" })[s.name],
      computeHelper: (s) => ({ entity: "Or an LG webOS TV.", media: "Optional: for what's playing and the volume.",
        apps: "Optional: names from the remote's activity list." })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a remote"); }
    getGridOptions() { return { columns: 6, rows: 7, min_columns: 6, min_rows: 5 }; }
    getCardSize() { return 7; }
    _deps() { return [this._c.entity, this._c.media, this._text(this._c.artwork)]; }
    _rid() { return this._c.entity.startsWith("remote.") ? this._c.entity : undefined; }
    _mid() { return this._c.media || (this._c.entity.startsWith("media_player.") ? this._c.entity : undefined); }
    _keys() { return keyMap(this, this._rid(), this._mid(), this._c.commands); }
    _press(key) { return pressKey(this, this._rid(), this._mid(), key, this._c.commands, this._c.device); }
    _act(act, el) {
      if (act === "key") this._press(el.dataset.k);
      else if (act === "power") { this._fire("haptic", "light"); this._toggle(this._c.entity); }
      else if (act === "app") {
        const id = this._c.entity, app = el.dataset.app;
        if (id.startsWith("media_player.")) this._call("media_player.select_source", { entity_id: id, source: app });
        else this._call("remote.turn_on", { entity_id: id, activity: app });
      }
    }
    _html() {
      const s = this._s(this._c.entity), m = this._s(this._c.media), a = m?.attributes || {}, keys = this._keys();
      if (!s) return `<div class="empty muted">${say("not_available", { name: esc(this._c.entity) })}</div>`;
      const on = s.state !== "off" && s.state !== "unavailable" && s.state !== "standby";
      const app = s.attributes.current_activity || a.app_name || a.source || "";
      const sub = [on ? app : this._state(s)].filter(Boolean).join(" · ") || this._state(s);
      const playing = m && ["playing", "paused", "buffering"].includes(m.state) && a.media_title;
      const ep = a.media_season && a.media_episode ? `S${a.media_season} · E${a.media_episode}` : a.media_artist || a.media_series_title || a.app_name || "";
      const list = this._c.apps?.length ? this._c.apps : (s.attributes.activity_list || a.source_list || []).slice(0, 6), pic = playing && this._playerPic(m, a.entity_picture);
      const k = (key, icon, label, cls = "") => keys[key] || (m && key !== "ok" && /vol|mute|play/.test(key))
        ? `<button class="k ${cls}" data-act="key" data-k="${key}" aria-label="${label}" title="${label}"><ha-icon icon="${icon}"></ha-icon></button>` : `<span class="${cls}"></span>`;
      return `<div class="rm">
        <div class="top"><span class="tx"><b class="disp name">${esc(this._name(this._c.entity, this._c.name))}</b><small class="muted">${esc(sub)}</small></span>
          <button class="pw ${on ? "on" : ""}" data-act="power" aria-label="${say("power")}" title="${say("power")}"><ha-icon icon="mdi:power"></ha-icon></button></div>
        ${playing ? `<div class="np">${pic ? `<img src="${esc(pic)}" alt="">` : `<span class="art"><ha-icon icon="mdi:play-box-outline"></ha-icon></span>`}
          <span class="tx"><b>${esc(a.media_title)}</b><small class="muted">${esc(ep)}</small></span>
          ${k("play_pause", m.state === "playing" ? "mdi:pause" : "mdi:play", m.state === "playing" ? say("pause") : say("play"), "pp")}</div>` : ""}
        <div class="padw"><div class="pad">${k("up", "mdi:chevron-up", say("up"), "u")}${k("left", "mdi:chevron-left", say("left"), "l")}
          <button class="ok" data-act="key" data-k="ok" aria-label="${say("ok")}">${say("ok")}</button>${k("right", "mdi:chevron-right", say("right"), "r")}${k("down", "mdi:chevron-down", say("down"), "d")}</div></div>
        <div class="row">${k("back", "mdi:arrow-left", say("back"))}${k("home", "mdi:home-outline", say("home_key"))}${k("mute", a.is_volume_muted ? "mdi:volume-off" : "mdi:volume-mute", say("mute"))}
          <span class="vol">${k("vol_down", "mdi:minus", say("volume_down"))}<ha-icon icon="mdi:volume-high"></ha-icon>${k("vol_up", "mdi:plus", say("volume_up"))}</span></div>
        ${list.length ? `<div class="apps">${list.map((x) => `<button data-act="app" data-app="${esc(x)}" class="${x === app ? "on" : ""}">${esc(x)}</button>`).join("")}</div>` : ""}
      </div>`;
    }
  }
  RemoteCard.css = `
    /* the card fits its height (fewer extras when short); in views that don't set a height (masonry, the pop-up) it takes 320px or more */
    :host { display:flex; flex-direction:column; height:100%; min-height:320px; container-type:size; }
    ha-card { flex:1; display:flex; flex-direction:column; min-height:0; }
    .rm { flex:1; min-height:0; box-sizing:border-box; padding:calc(20px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; }
    .top, .np { display:flex; align-items:center; gap:12px; min-width:0; }
    .tx { flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; }
    .tx b, .tx small { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .top b { font-size:19px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .tx small { font-size:13px; }
    button { font:inherit; color:inherit; border:0; background:none; cursor:pointer; padding:0; -webkit-tap-highlight-color:transparent; }
    .pw { width:44px; height:44px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:22px; }
    .pw.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .np { padding:8px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
    .np img, .np .art { width:40px; height:40px; flex:none; border-radius:calc(10px * var(--halcyon-round, 1)); object-fit:cover; display:grid; place-items:center; background:rgba(127,127,127,.18); }
    .np b { font-size:14px; } .np .k { width:40px; height:40px; }
    /* the pad stays round: it takes the room the rest leaves (its frame) and is as big as the frame's shorter side, up to 240px */
    .padw { flex:1; min-height:100px; container-type:size; display:grid; place-items:center; }
    .pad { width:min(100cqw, 100cqh, 240px); height:min(100cqw, 100cqh, 240px); display:grid; grid-template:repeat(3, 1fr) / repeat(3, 1fr);
      border-radius:50%; background:color-mix(in srgb, currentColor 7%, var(--halcyon-surface-2, transparent)); box-shadow:inset 0 0 0 1px color-mix(in srgb, currentColor 10%, transparent); --mdc-icon-size:30px; }
    .pad .u { grid-area:1/2; } .pad .l { grid-area:2/1; } .pad .r { grid-area:2/3; } .pad .d { grid-area:3/2; }
    .pad .k { border-radius:50%; display:grid; place-items:center; }
    .ok { grid-area:2/2; place-self:center; width:88%; height:88%; margin:0; padding:0; border-radius:50%; display:grid; place-items:center; text-align:center; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-size:15px; background:var(--halcyon-surface, var(--card-background-color)); box-shadow:var(--halcyon-tile-shadow, 0 2px 10px rgba(0,0,0,.12)); }
    .row { display:flex; align-items:center; gap:8px; } .row > .k, .vol { flex:none; }
    .row > .k { width:44px; height:44px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .vol { margin-left:auto; display:flex; align-items:center; gap:4px; height:44px; padding:0 4px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:18px; }
    .vol .k { width:40px; height:40px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; } .vol > ha-icon { opacity:.6; }
    /* a narrow card (a phone's half width): the keys and the volume each get a centred line */
    @container (max-width: 300px) { .row { flex-wrap:wrap; justify-content:center; row-gap:10px; } .vol { margin-left:0; } }
    /* a very narrow one (half a phone in the editor's preview): less space around, so the three keys stay on one line */
    @container (max-width: 200px) { .rm { padding:calc(14px * var(--halcyon-pad, 1)); gap:10px; } .row { gap:6px; row-gap:8px; } .row > .k { width:36px; height:36px; } }
    .k:hover, .ok:hover, .apps button:hover { filter:brightness(1.12); } .k:active, .ok:active { transform:scale(.94); }
    .apps { flex:none; display:flex; gap:6px; overflow-x:auto; overflow-y:hidden; scrollbar-width:none; } .apps::-webkit-scrollbar { display:none; }
    .apps button { flex:none; padding:7px 12px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:13px; border:var(--halcyon-line-width, 1px) solid color-mix(in srgb, currentColor 16%, transparent); }
    .apps button.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); border-color:transparent; }
    .empty { padding:24px; }
    @container (max-height: 380px) { .apps, .np { display:none; } }
  `;

  // ---------- Control: a full control panel for one device (AC, heater, fan, purifier, humidifier, water heater, TV, vacuum)
  // Built from blocks: head, hint, target, tiles, rows of option buttons, and for a TV: now playing, apps, remote and volume.
  // Every block fills itself in from what Home Assistant knows about the device and the other entities of the same device,
  // so it works with almost any brand. sections: picks and orders the blocks; tiles: and rows: add your own.
  // each name is a function, so it is read from the words table when a panel is drawn, in the language of the person looking
  const CTL_MODE = { heat: [() => say("mode.heat"), "mdi:fire"], cool: [() => say("mode.cool"), "mdi:snowflake"], heat_cool: [() => say("choice.heat_and_cool"), "mdi:sun-snowflake-variant"], auto: [() => say("mode.auto"), "mdi:thermostat-auto"], dry: [() => say("mode.dry"), "mdi:water-percent"], fan_only: [() => say("mode.fan_only"), "mdi:fan"], off: [() => say("mode.off"), "mdi:power"] };
  const CTL_FAN = { auto: [() => say("choice.auto"), "mdi:fan-auto"], silent: [() => say("choice.silent"), "mdi:volume-low"], quiet: [() => say("choice.quiet"), "mdi:volume-low"], low: [() => say("choice.low"), "mdi:fan-speed-1"], medium: [() => say("choice.medium"), "mdi:fan-speed-2"], middle: [() => say("choice.medium"), "mdi:fan-speed-2"], high: [() => say("choice.high"), "mdi:fan-speed-3"], turbo: [() => say("choice.turbo"), "mdi:weather-windy"], strong: [() => say("choice.strong"), "mdi:weather-windy"], max: [() => say("choice.max"), "mdi:weather-windy"], on: [() => say("on"), "mdi:fan"], off: [() => say("off"), "mdi:fan-off"], focus: [() => say("choice.focus"), "mdi:target"], diffuse: [() => say("choice.diffuse"), "mdi:weather-windy"] };
  const CTL_SWING = { off: [() => say("off"), "mdi:arrow-oscillating-off"], on: [() => say("on"), "mdi:arrow-oscillating"], vertical: [() => say("choice.up_down"), "mdi:arrow-up-down"], horizontal: [() => say("choice.left_right"), "mdi:arrow-left-right"], both: [() => say("choice.both"), "mdi:arrow-all"] };
  const CTL_PRESET = { none: [() => say("choice.none"), "mdi:circle-off-outline"], eco: [() => say("choice.eco"), "mdi:leaf"], away: [() => say("choice.away"), "mdi:home-export-outline"], boost: [() => say("choice.boost"), "mdi:rocket-launch-outline"], comfort: [() => say("choice.comfort"), "mdi:sofa-outline"], home: [() => say("choice.home"), "mdi:home-outline"], sleep: [() => say("choice.sleep"), "mdi:power-sleep"], activity: [() => say("choice.activity"), "mdi:run"], auto: [() => say("choice.auto"), "mdi:fan-auto"], favorite: [() => say("choice.favourite"), "mdi:heart-outline"], manual: [() => say("choice.manual"), "mdi:hand-back-right-outline"], normal: [() => say("choice.normal"), "mdi:circle-medium"], baby: [() => say("choice.baby"), "mdi:baby-carriage"], quiet: [() => say("choice.quiet"), "mdi:volume-low"], turbo: [() => say("choice.turbo"), "mdi:weather-windy"] };
  const word = (s) => String(s ?? "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
  const landKey = (c) => { try { return JSON.stringify(c); } catch (e) { return ""; } };
  const label = (map, k) => { const e = map[String(k).toLowerCase()]; return e ? e[0]() : word(k); };
  const icn = (map, k, d) => (map[String(k).toLowerCase()] || [])[1] || d;
  // little pictures for the tiles, drawn in white on the tile's colour
  const ART = {
    ring: (pct) => { const h = Number.isFinite(pct) ? Math.max(0, Math.min(100, pct)) : null; let r = "";
      for (let k = 0; k < 24; k++) { const g = (135 + (k * 270) / 23) * (Math.PI / 180), on = h != null && k < Math.round((h / 100) * 24);
        r += `<line x1="${(50 + 31 * Math.cos(g)).toFixed(1)}" y1="${(50 + 31 * Math.sin(g)).toFixed(1)}" x2="${(50 + 41 * Math.cos(g)).toFixed(1)}" y2="${(50 + 41 * Math.sin(g)).toFixed(1)}" stroke-opacity="${on ? 1 : 0.28}"/>`; }
      return `<svg viewBox="0 0 100 100" aria-hidden="true" stroke="#fff" stroke-width="5" stroke-linecap="round">${r}</svg>`; },
    thermo: (t, lo = 10, hi = 30) => { const h = 52 * (Number.isFinite(t) ? Math.max(0.06, Math.min(1, (t - lo) / (hi - lo))) : 0);
      return `<svg viewBox="0 0 40 80" aria-hidden="true"><rect x="13" y="6" width="14" height="58" rx="7" fill="#fff" fill-opacity=".28"/><rect x="13" y="${(64 - h).toFixed(1)}" width="14" height="${h.toFixed(1)}" rx="7" fill="#fff"/><circle cx="20" cy="66" r="10" fill="#fff"/></svg>`; },
    bars: (lv) => `<svg viewBox="0 0 60 44" aria-hidden="true">${[0, 1, 2, 3, 4].map((k) => `<rect x="${2 + k * 12}" y="${40 - (k + 1) * 7.6}" width="8" height="${(k + 1) * 7.6}" rx="2.5" fill="#fff" fill-opacity="${k < lv ? 1 : 0.28}"/>`).join("")}</svg>`,
    battery: (p) => { const f = Number.isFinite(p) ? Math.max(0, Math.min(100, p)) / 100 : 0;
      return `<svg viewBox="0 0 64 34" aria-hidden="true"><rect x="2" y="3" width="54" height="28" rx="7" fill="none" stroke="#fff" stroke-width="3"/><rect x="58" y="12" width="4" height="10" rx="2" fill="#fff"/><rect x="7" y="8" width="${(44 * f).toFixed(1)}" height="18" rx="3.5" fill="#fff"/></svg>`; },
    icon: (i) => `<ha-icon class="big" icon="${esc(i)}"></ha-icon>`,
  };

  // ---------- Adaptive: everything for one device, worked out from what it has (halcyon-card-adaptive.js)
  class AdaptiveCard extends cardFile("adaptive") {
    static getStubConfig(hass) { return { type: "custom:halcyon-adaptive-card", entity: stub(hass, ["climate"])[0] || stub(hass, ["fan", "humidifier", "media_player", "vacuum"])[0] }; }
    _check(c) { if (!c.entity && !c.device && !(Array.isArray(c.entities) && c.entities.length)) throw new Error("Pick a device"); }
    // a whole device panel: the full width of its section, since half a section squeezes its rows of buttons
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
    getCardSize() { return 8; }
  }

  // ---------- Back closes a pop-up, as it closes Home Assistant's own dialogs: the back button or gesture on a phone would
  // otherwise leave the dashboard. An open pop-up adds a step to the browser's history, and takes it away as it closes.
  const STEPS = new Map(); // step -> closes its pop-up
  let step = Date.now(), leaving = null;
  const stepBack = () => {
    leaving ??= new Promise((done) => { window.addEventListener("popstate", done, { once:true }); setTimeout(done, 500); }).then(() => { leaving = null; });
    history.back();
  };
  const backCloses = (d, close) => {
    const n = ++step;
    const add = () => {
      const { dialog, dialogData, opensDialog, ...rest } = history.state || {};
      if (!d.open || dialog || dialogData) return; // on top of a Home Assistant dialog, back belongs to that one
      STEPS.set(n, close); history.pushState({ ...rest, halcyonPopup: n }, "");
    };
    if (leaving) leaving.then(add); else add(); // the last pop-up's step goes first
    d.addEventListener("close", () => { STEPS.delete(n); if (history.state?.halcyonPopup === n) stepBack(); }, { once:true });
  };
  window.addEventListener("popstate", () => {
    const at = history.state?.halcyonPopup || 0;
    for (const [n, close] of [...STEPS]) if (n > at) close();
    if (at && !STEPS.has(at)) stepBack(); // a step whose pop-up went to another page or window: skip it
  });
  if (history.state?.halcyonPopup) { const { halcyonPopup, ...rest } = history.state; history.replaceState(rest, ""); } // reloaded with one open

  // ---------- The pop-up as a sheet on a phone: it slides down as it closes, and a finger can pull it down from its top, or
  // from anywhere in it that isn't scrolled. With "reduce motion" on it follows the finger but closes and settles at once.
  const isSheet = () => matchMedia("(max-width:640px)").matches;
  const sheetTo = (d, y, ms, done) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) ms = 0;
    const from = new DOMMatrixReadOnly(getComputedStyle(d).transform).m42;  // where it is now, also halfway up
    d.classList.add("mv"); d.style.transition = "none"; d.style.transform = `translateY(${from}px)`; d.getBoundingClientRect();
    d.style.transition = `transform ${ms}ms cubic-bezier(.32,.72,0,1)`; d.style.transform = `translateY(${y})`;
    d.style.setProperty("--hx-dim-t", `${ms}ms`); d.style.setProperty("--hx-dim", y === "0px" ? 1 : 0);
    clearTimeout(d.__t); d.__t = setTimeout(done, ms);
  };
  const sheetRest = (d) => { for (const p of ["transition", "transform", "--hx-dim", "--hx-dim-t"]) d.style.removeProperty(p); };
  const shut = (d, ms = 280) => {
    if (!d.open || d.__shut) return;
    if (!isSheet()) return d.close();
    d.__shut = true; d.style.pointerEvents = "none"; sheetTo(d, "100%", ms, () => d.close());
  };
  const sheetDrag = (d) => {
    let g = null;
    const end = (ev) => {
      const was = g; if (!was) return; g = null;
      for (const [n, f] of was.on) was.el.removeEventListener(n, f);
      if (!was.drag || d.__shut) return;
      // the speed over the last tenth of a second, so a finger that stopped before letting go isn't a flick
      const now = ev.timeStamp, pts = was.pts.filter((p) => now - p.t < 100), a = pts[0], b = pts[pts.length - 1];
      const v = a && b.t > a.t ? (b.y - a.y) / (b.t - a.t) : 0, h = d.offsetHeight, left = h - was.y;
      if (ev.type !== "touchcancel" && (v > 0.35 || (was.y > Math.min(180, h * 0.35) && v > -0.2))) shut(d, Math.max(130, Math.min(280, v > 0 ? (left / v) * 1.5 : 280)));
      else sheetTo(d, "0px", 240, () => sheetRest(d));
    };
    const move = (ev) => {
      if (!g) return;
      const t = ev.touches[0], dx = t.clientX - g.x0, dy = t.clientY - g.y0;
      if (!g.drag) {
        if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
        // up, sideways, or content that still has something above it: the gesture is the content's
        if (dy <= 0 || Math.abs(dx) > dy || !ev.cancelable || g.path.some((n) => n.scrollTop > 0)) return end(ev);
        const at = new DOMMatrixReadOnly(getComputedStyle(d).transform).m42;
        clearTimeout(d.__t); g.drag = true; g.y0 = t.clientY - at; d.classList.add("mv"); d.style.transition = "none"; d.style.setProperty("--hx-dim-t", "0s");
      }
      ev.preventDefault();
      g.y = Math.max(0, t.clientY - g.y0); g.pts.push({ y: t.clientY, t: ev.timeStamp }); if (g.pts.length > 40) g.pts.shift();
      d.style.transform = `translateY(${g.y}px)`; d.style.setProperty("--hx-dim", Math.max(0, 1 - g.y / d.offsetHeight).toFixed(3));
    };
    d.addEventListener("touchstart", (ev) => {
      if (g) return end(ev);  // a second finger ends the pull
      if (ev.touches.length > 1 || d.__shut || !isSheet()) return;
      const all = ev.composedPath(), path = all.slice(0, all.indexOf(d)).filter((n) => n instanceof Element);
      // sliders, the touchpad and fields keep their own gestures
      if (!path.some((n) => n.classList.contains("grab")) && path.some((n) => n.matches("input, textarea, select") || ["none", "pan-x"].includes(getComputedStyle(n).touchAction))) return;
      const t = ev.touches[0], el = all[0];
      // followed on the touched element itself: a card that redraws takes it off the page, and its touches then no longer reach the sheet
      g = { x0: t.clientX, y0: t.clientY, y: 0, pts: [{ y: t.clientY, t: ev.timeStamp }], path, el, on: [["touchmove", move], ["touchend", end], ["touchcancel", end]] };
      for (const [n, f] of g.on) el.addEventListener(n, f, { passive: false });
    }, { passive: true });
    d.addEventListener("touchmove", () => {}, { passive: false });  // Safari only lets a move be stopped if one like this was there before the touch
  };

  // Pop-ups that drew release notes as plain text wait here for Home Assistant's Markdown element, and redraw when it comes.
  // The list holds them weakly and the wait is asked for out here, where it can't hold on to a pop-up: where the element never
  // comes, a pop-up that was closed is let go, and not kept in memory with the home as it last saw it
  const MD_WAIT = cardList();
  const waitForMarkdown = (popup) => { MD_WAIT.add(popup); MD_WAIT.asked ||= customElements.whenDefined("ha-markdown").then(() => { for (const p of MD_WAIT) p._tick?.(); }); };

  const releaseNotesText = (res) => {
    if (res == null || typeof res === "string") return res;
    const msgs = (Array.isArray(res.messages) ? res.messages : []).filter((m) => m?.message).map((m) => `> ${m.message}`).join("\n>\n");
    const notes = typeof res.release_notes === "string" ? res.release_notes : "";
    return [msgs, notes].filter(Boolean).join("\n\n");
  };
  const popCard = (tag) => { inPop = true; try { return document.createElement(tag); } finally { inPop = false; } };
  class HalcyonPopup extends HTMLElement {
    open(entityId, opts, still) {
      this._id = entityId; opts = opts && typeof opts === "object" ? opts : {};
      // inside: the theme editor's preview draws a pop-up in its page, with a made-up home and no window of its own
      const inside = this.inside, ha = inside || document.querySelector("home-assistant"), hass = ha?.hass, s = hass?.states[entityId];
      if (!hass) return;
      this._h = hass; speak(this);
      const domain = entityId.split(".")[0], kind = (opts.card === "adaptive" ? "control" : opts.card) || (POPUP_CARD[domain] && !(domain === "sensor" && !Number.isFinite(parseFloat(s?.state))) ? POPUP_CARD[domain] : Object.keys(opts).length ? "control" : null);
      if (!this.shadowRoot) { this.attachShadow({ mode: "open" }); window.__halcyonStyle?.(this); noBroken(this.shadowRoot); }
      const title = typeof opts.title === "string" && opts.title ? opts.title : s?.attributes.friendly_name || entityId;
      this.shadowRoot.innerHTML = `<style>${POPUP_CSS}</style><dialog aria-label="${esc(title)}"><div class="in" tabindex="-1" autofocus><span class="grab"></span>
        <header>${opts.title_icon ? `<ha-icon class="hi" icon="${esc(opts.title_icon)}"></ha-icon>` : `<ha-state-icon class="hi"></ha-state-icon>`}<span class="tx"><b>${esc(title)}</b><small class="st"></small></span>
          <button class="x" data-act="close" aria-label="${say("close")}"><ha-icon icon="mdi:close"></ha-icon></button></header>
        <div class="body"></div>
        ${opts.footer === false ? "" : `<footer${typeof opts.footer === "string" ? "" : ' class="set"'}><button class="more" data-act="ha"><ha-icon icon="${esc(opts.footer_icon || "mdi:tune-variant")}"></ha-icon>${esc(typeof opts.footer === "string" ? opts.footer : say("popup.all_settings"))}</button></footer>`}</div></dialog>`;
      const body = this.shadowRoot.querySelector(".body");
      if (kind) {
        const card = popCard(`halcyon-${kind}-card`);
        const conf = { type: `custom:halcyon-${kind}-card`, more_info: "home-assistant", css: "ha-card { background:none !important; box-shadow:none !important; border:0 !important; backdrop-filter:none !important; } .name, .tx b.disp, .top .tx, .who, .h b { display:none; } .slider, .sv { min-height:170px; } .dial { min-height:260px; }" };
        if (kind === "security") conf.alarm = entityId; else if (kind === "agenda") conf.entities = [entityId]; else conf.entity = entityId;
        if (kind === "sensor") conf.hours = 24;
        // the brightness stands beside the bulb. The name is in the pop-up's own header, and stays here for screen readers
        if (kind === "light") conf.css += " .top .tx { display:flex; } .top .tx b.disp { display:block; position:absolute; opacity:0; } .tx small { font-size:17px; }";
        // a to-do list: the pop-up's own header has its name and what is left
        if (kind === "todo") conf.css += " .h { display:none; } .wrap { padding-top:4px; }";
        if (kind === "weather") { conf.detail = true; conf.close = true; conf.css += " .sw { padding:6px 10px 4px; }"; this.shadowRoot.querySelector("dialog").classList.add("own"); }
        // the pop-up's own options for this entity (any option of the card it shows); its css comes after the pop-up's
        const { type: _t, entity: _e, css: ownCss, footer: _f, footer_icon: _fi, card: _k, title: _ti, title_icon: _tic, subtitle: _su, also, ...more } = opts; Object.assign(conf, more);
        // the Adaptive card brings its own header (room, name, power and close), so the pop-up's own one steps aside: once the card's
        // file is here, as until then the pop-up needs a name and a way to close it
        if (kind === "control") { const dlg = this.shadowRoot.querySelector("dialog"); conf.close = true; conf.css = "ha-card { background:none !important; box-shadow:none !important; border:0 !important; backdrop-filter:none !important; } .ctl { padding:6px 10px 4px; }";
          CARD_FILES.get("adaptive").once(() => dlg.classList.add("own"));
          // its look's background and text colour go on the pop-up itself, since the card inside it is see-through
          const lk = plain(opts.look) ? opts.look : {};
          if (typeof lk.background === "string" && lk.background) dlg.style.setProperty("--halcyon-dialog", lk.background);
          if (typeof lk.text === "string" && lk.text) dlg.style.color = lk.text;
          // and its corners, so the pop-up is as round as the card it belongs to (a bottom sheet rounds only its top)
          if (lk.corners != null && Number.isFinite(+lk.corners)) { const r = `${Math.min(64, Math.max(0, +lk.corners))}px`; dlg.style.setProperty("--ha-dialog-border-radius", r); dlg.style.setProperty("--ha-bottom-sheet-border-radius", r); } }
        if (ownCss) conf.css += ownCss;
        card.setConfig(conf); card.style.setProperty("--h", { light: "260px", climate: "360px", sensor: "120px", media: "160px", remote: "420px" }[kind] || "0");
        body.append(card); this._card = card;
        // also: more entities shown the same way, each with its own options ({ entity, name, ... })
        this._more = (Array.isArray(also) ? also : []).filter((x) => x?.entity).map((x) => {
          const c2 = popCard(`halcyon-${kind}-card`); c2.setConfig({ ...conf, ...x, type: `custom:halcyon-${kind}-card` });
          c2.style.setProperty("--h", card.style.getPropertyValue("--h")); body.append(c2); return c2; });
        const foot = this.shadowRoot.querySelector("footer"); if (foot) body.append(foot);  // under the panel, not pinned over it
      } else { this._card = null; }
      const d = this.shadowRoot.querySelector("dialog");
      d.addEventListener("click", (ev) => {
        if (ev.target === d) return shut(d);
        const path = ev.composedPath(), el = path.find((n) => n.dataset?.act); if (!el) return;
        if (el.dataset.act === "close") return shut(d);
        if (this._card && (path.includes(this._card) || this._more?.some((c) => path.includes(c)))) return;  // the cards inside handle their own buttons
        else if (el.dataset.act === "ha") { d.close(); ha.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId, halcyon: true }, bubbles: true, composed: true })); }
        else if (el.dataset.act === "toggle") HalcyonCard.prototype._toggle.call({ _h: ha.hass, _s: (i) => ha.hass.states[i], _call: (sv, data) => { const [a, b] = sv.split("."); return ha.hass.callService(a, b, data); }, _more: () => {} }, entityId);
        else if (el.dataset.act === "svc") { const [a, b] = el.dataset.svc.split("."); ha.hass.callService(a, b, { entity_id: entityId }); }
        else if (["install", "backup", "notes"].includes(el.dataset.act)) this._updateAct(el.dataset.act, ha.hass, entityId);
      });
      d.addEventListener("cancel", (ev) => { if (ev.target === d && isSheet()) { ev.preventDefault(); shut(d); } });  // Escape, or back on Android
      d.addEventListener("close", () => { clearInterval(this._t); clearTimeout(d.__t); this.remove(); });
      d.classList.toggle("still", !!still); sheetDrag(d);
      const tick = () => {
        const h = ha.hass, st = h.states[entityId];
        const hi = this.shadowRoot.querySelector("ha-state-icon.hi"); if (hi) { hi.hass = h; hi.stateObj = st; }
        let txt = st ? st.state : ""; try { txt = h.formatEntityState(st); } catch {}
        if (domain === "todo" && st && st.state !== "unavailable") txt = todoLeft(st); // "3 left", not a bare 3
        const line = this.shadowRoot.querySelector(".st"), say = typeof opts.subtitle === "string" ? opts.subtitle : txt;
        if (!this._card) line.setAttribute("aria-live", "polite"); // a pop-up with a card in it: the card says what you changed
        if (line.textContent !== say) line.textContent = say;
        if (this._card) { this._card.hass = h; this._more?.forEach((c) => { c.hass = h; }); }
        else if (this._gen !== st?.last_updated) { this._gen = st?.last_updated; body.innerHTML = this._generic(h, st, domain, txt); body.querySelectorAll("ha-state-icon").forEach((e) => { e.hass = h; e.stateObj = st; }); this._markdown(body, st); }
      };
      this._tick = () => { this._gen = null; tick(); };
      if (inside) { tick(); d.setAttribute("open", ""); return; }
      tick(); this._t = setInterval(tick, 400);
      d.showModal(); backCloses(d, () => shut(d));
    }
    // a pop-up of your own pieces, from a Canvas card's piece: { title, icon, width, pieces, ... }; tag: another card to show in it
    openCanvas(conf, title, tag = "halcyon-canvas-card") {
      const ha = document.querySelector("home-assistant"); if (!ha?.hass) return;
      this._h = ha.hass; speak(this);
      if (!this.shadowRoot) { this.attachShadow({ mode: "open" }); window.__halcyonStyle?.(this); noBroken(this.shadowRoot); }
      this.shadowRoot.innerHTML = `<style>${POPUP_CSS}</style><dialog class="cv" aria-label="${esc(title || "Pop-up")}"><div class="in" tabindex="-1" autofocus><span class="grab"></span>
        <header>${conf.icon ? `<ha-icon class="hi" icon="${esc(conf.icon)}"></ha-icon>` : ""}<span class="tx"><b>${esc(title)}</b></span>
          <button class="x" data-act="close" aria-label="${say("close")}"><ha-icon icon="mdi:close"></ha-icon></button></header>
        <div class="body"></div></div></dialog>`;
      const d = this.shadowRoot.querySelector("dialog"), card = this._card = popCard(tag);
      if (conf.width === "wide") d.style.setProperty("--cvw", "800px");
      card.toggleAttribute("in-pop", true); card.setConfig({ ...conf, type: `custom:${tag}` });
      this.shadowRoot.querySelector(".body").append(card);
      d.addEventListener("click", (ev) => { if (ev.target === d || (!ev.composedPath().includes(card) && ev.composedPath().some((n) => n.dataset?.act === "close"))) shut(d); });
      d.addEventListener("cancel", (ev) => { if (ev.target === d && isSheet()) { ev.preventDefault(); shut(d); } });
      d.addEventListener("close", () => { clearInterval(this._t); clearTimeout(d.__t); this.remove(); });
      sheetDrag(d);
      this._tick = () => { card.hass = ha.hass; }; this._tick(); this._t = setInterval(this._tick, 400);
      d.showModal(); backCloses(d, () => shut(d));
    }
    _redraw() { this._tick?.(); } // the words of another language have arrived
    _generic(h, s, domain, txt) {
      if (!s) return `<div class="gen">${say("popup.not_found")}</div>`;
      if (domain === "update") return this._update(s, txt);
      const on = ["on", "open", "unlocked", "playing", "home"].includes(s.state);
      const btn = (svc, icon, label, cls = "") => `<button class="pill ${cls}" data-act="svc" data-svc="${svc}"><ha-icon icon="${icon}"></ha-icon>${label}</button>`;
      let row = "";
      if (domain === "cover") row = btn("cover.open_cover", "mdi:arrow-up", say("open")) + btn("cover.stop_cover", "mdi:stop", say("stop")) + btn("cover.close_cover", "mdi:arrow-down", say("close"));
      else if (domain === "lock") row = s.state === "locked" ? btn("lock.unlock", "mdi:lock-open-variant-outline", say("unlock"), "main") : btn("lock.lock", "mdi:lock-outline", say("lock"), "main");
      else if (["light", "switch", "fan", "input_boolean", "humidifier", "siren", "valve", "automation"].includes(domain)) row = `<button class="pill main" data-act="toggle"><ha-icon icon="mdi:power"></ha-icon>${on ? say("turn_off") : say("turn_on")}</button>`;
      else if (["scene", "script"].includes(domain)) row = btn(`${domain}.turn_on`, "mdi:play", say("run"), "main");
      else if (["button", "input_button"].includes(domain)) row = btn(`${domain}.press`, "mdi:gesture-tap", say("press"), "main");
      else if (domain === "lawn_mower") row = btn("lawn_mower.start_mowing", "mdi:play", say("mow"), "main") + btn("lawn_mower.dock", "mdi:home-import-outline", say("vacuum.dock"));
      return `<div class="gen"><span class="big ${on ? "on" : ""}"><ha-state-icon></ha-state-icon></span><span class="st">${esc(txt)}</span>${row ? `<div class="row">${row}</div>` : ""}</div>`;
    }
    // An update: the version you have and the new one, what changed, and Install (with a backup first, where it can) or Skip.
    // Supported features: 1 install, 4 progress, 8 backup, 16 release notes.
    _update(s, txt) {
      const a = s.attributes, f = +a.supported_features || 0, avail = !["unavailable", "unknown"].includes(s.state);
      const pct = a.update_percentage != null && Number.isFinite(+a.update_percentage) ? +a.update_percentage : typeof a.in_progress === "number" ? a.in_progress : null;
      const busy = a.in_progress === true || typeof a.in_progress === "number" || this._sent === s.last_updated;
      const on = s.state === "on", skipped = !on && !!a.skipped_version && a.skipped_version === a.latest_version;
      const status = !avail ? txt : busy ? `${say("update.installing")}${pct != null ? ` · ${Math.round(pct)}%` : ""}` : on ? say("update.available") : skipped ? say("update.skipped", { v: a.skipped_version }) : say("update.up_to_date");
      const pic = a.entity_picture;
      const btn = (act, icon, label, cls = "", svc = "") => `<button class="pill ${cls}" data-act="${act}"${svc ? ` data-svc="${svc}"` : ""}${busy ? " disabled" : ""}><ha-icon icon="${icon}"></ha-icon>${label}</button>`;
      // the notes are kept per version, so a newer one fetches them again
      const notes = this._notes?.v === a.latest_version ? this._notes : null;
      const link = webUrl(a.release_url) ? `<a class="pill" href="${esc(a.release_url)}" target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:open-in-new"></ha-icon>${f & 16 ? say("update.read_more") : say("update.notes")}</a>` : "";
      const row = [
        on && f & 1 ? btn("install", busy ? "mdi:progress-download" : "mdi:download", busy ? say("update.installing") : say("update.install"), "main") : "",
        on ? btn("svc", "mdi:debug-step-over", say("update.skip"), "", "update.skip") : "",
        skipped ? btn("svc", "mdi:undo-variant", say("update.show_again"), "", "update.clear_skipped") : ""].join("");
      return `<div class="upd">
        <div class="top"><span class="big ${on || busy ? "on" : ""}">${pic ? `<img src="${esc(pic)}" alt="">` : `<ha-state-icon></ha-state-icon>`}</span>
          <span class="tx"><b>${esc(a.title || a.friendly_name || s.entity_id)}</b><small aria-live="polite">${esc(status)}</small></span></div>
        ${a.installed_version || a.latest_version ? `<div class="ver"><span><small>${say("update.installed")}</small><b>${esc(a.installed_version || say("unknown"))}</b></span><ha-icon icon="mdi:arrow-right"></ha-icon>
          <span><small>${on ? say("update.new") : say("update.latest")}</small><b>${esc(a.latest_version || say("unknown"))}</b></span></div>` : ""}
        ${busy ? `<div class="bar${pct == null ? " wait" : ""}" role="progressbar" aria-label="${say("update.installing")}"${pct != null ? ` aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"` : ""}><i${pct != null ? ` style="width:${Math.max(2, Math.min(100, pct))}%"` : ""}></i></div>` : ""}
        ${a.release_summary ? `<div class="md" data-md="sum"></div>` : ""}
        ${f & 16 && avail ? `<div class="row"><button class="pill" data-act="notes" aria-expanded="${this._notesOpen ? "true" : "false"}"><ha-icon icon="mdi:text-box-outline"></ha-icon>${this._notesOpen ? say("update.hide_notes") : say("update.notes")}</button>${link}</div>
          ${this._notesOpen ? `<div class="md notes" data-md="notes">${notes ? "" : `<span class="muted">${say("loading")}…</span>`}</div>` : ""}` : link ? `<div class="row">${link}</div>` : ""}
        ${on && f & 1 && f & 8 && !busy ? `<button class="opt" role="switch" data-act="backup" aria-checked="${this._bk !== false}"><span class="tx"><b>${say("update.backup")}</b><small>${say("update.backup_help")}</small></span><span class="sw"></span></button>` : ""}
        ${this._err ? `<div class="err" role="alert">${esc(this._err)}</div>` : ""}
        ${row ? `<div class="row">${row}</div>` : ""}
      </div>`;
    }
    // release notes and summaries are Markdown: Home Assistant's own element draws them, or plain text where it isn't loaded
    _markdown(body, s) {
      body.querySelectorAll("[data-md]").forEach((el) => {
        const md = el.dataset.md === "sum" ? s?.attributes.release_summary : this._notes?.v === s?.attributes.latest_version ? this._notes.text : null;
        if (md == null) return;
        if (customElements.get("ha-markdown")) { const m = document.createElement("ha-markdown"); m.breaks = true; m.content = md; el.replaceChildren(m); }
        else { el.classList.add("txt"); el.textContent = md; }
      });
      // a page with no Markdown card hasn't loaded the element yet: a Markdown card brings it, and the notes redraw with it
      if (body.querySelector(".md.txt") && !this._mdWait) {
        this._mdWait = true;
        window.loadCardHelpers?.().then((x) => x.createCardElement({ type: "markdown", content: "" })).catch(() => {});
        waitForMarkdown(this);
      }
    }
    _updateAct(act, hass, entityId) {
      const s = hass.states[entityId]; if (!s) return;
      if (act === "backup") this._bk = this._bk === false;
      else if (act === "notes") {
        this._notesOpen = !this._notesOpen;
        const v = s.attributes.latest_version;
        if (this._notesOpen && this._notes?.v !== v) {
          this._notes = null;
          hass.callWS({ type: "update/release_notes", entity_id: entityId })
            .then((res) => { this._notes = { v, text: releaseNotesText(res) || say("update.no_notes") }; }, (e) => { this._notes = { v, text: say("update.notes_failed", { error: e?.message || e }) }; })
            .then(() => this._tick?.());
        }
      } else if (act === "install") {
        const data = { entity_id: entityId };
        if (s.attributes.supported_features & 8) data.backup = this._bk !== false;
        this._err = ""; this._sent = s.last_updated;
        hass.callService("update", "install", data).catch((e) => { this._sent = null; this._err = say("update.failed", { error: e?.message || e }); this._tick?.(); });
      }
      this._tick?.();
    }
  }
  if (!customElements.get("halcyon-popup")) customElements.define("halcyon-popup", HalcyonPopup);
  // people, places and trackers keep Home Assistant's own dialog, which has their map and history, unless you gave them options
  const HA_DIALOG = new Set(["person", "zone", "device_tracker"]);
  // Pop-ups go inside Home Assistant's own element, as its own dialogs do: its icons only follow a device's state in there
  const popupHost = () => document.querySelector("home-assistant")?.shadowRoot || document.body;
  const popup = (entityId, opts, still) => { if (!entityId) return; if (opts && typeof opts === "object") POPUP_OPTS.set(entityId, opts);
    if (HA_DIALOG.has(entityId.split(".")[0]) && !POPUP_OPTS.has(entityId)) { (document.querySelector("home-assistant") || window).dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId, halcyon: true }, bubbles: true, composed: true })); return; }
    const p = document.createElement("halcyon-popup"); popupHost().append(p); p.open(entityId, POPUP_OPTS.get(entityId), still); };

  // Any card can open it: tap_action: { action: fire-dom-event, halcyon_popup: light.kitchen }
  window.addEventListener("ll-custom", (ev) => { if (ev.detail?.halcyon_popup) popup(ev.detail.halcyon_popup, ev.detail.halcyon_popup_options); });
  // Integration option "Use Halcyon pop-ups everywhere": every card's pop-up becomes ours (Home Assistant's stays one tap away)
  let everywhere = false;
  try { everywhere = new URL(import.meta.url).searchParams.get("popups") === "all"; } catch {}
  if (everywhere) window.addEventListener("hass-more-info", (ev) => {
    const d = ev.detail; if (!d?.entityId || d.halcyon || d.view || d.tab) return;
    ev.stopImmediatePropagation(); ev.stopPropagation(); popup(d.entityId);
  }, true);
  // ---------- What the cards' options are made of: the forms here and halcyon-editor.js share it ----------
  const idOf = (x) => (typeof x === "string" ? x : x?.entity);
  const plain = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  // Options outside a card's own form, shown under "More settings": [label, selector, help, value when left out]
  const OBJ = { object: {} }, TXT = { text: {} }, BOOL = { boolean: {} };
  // Settings that hold a list or a group of values get real fields. A list is rows to add, edit, drag and delete (Home
  // Assistant's object selector with fields); a group is a fold-out of fields, saved as one object. Each field:
  // [name, label, selector, help or required]. Keys a field doesn't show stay as they are.
  const IC = { icon: {} }, NUM = { number: { mode: "box", step: "any" } }, ENT = (domain) => ({ entity: domain ? { domain } : {} });
  const SEL = (...o) => ({ select: { mode: "dropdown", options: o.map(([value, label]) => ({ value, label })) } });
  const LIST = (fields, label_field, description_field) => ({ object: { multiple: true, ...(label_field ? { label_field } : {}), ...(description_field ? { description_field } : {}),
    fields: Object.fromEntries(fields.map(([k, label, selector, req]) => [k, { label, selector, ...(req === true ? { required: true } : {}) }])) } });
  const GROUP = (icon, fields) => ({ group: fields, icon });
  const ROW = (name, label, selector, helper) => ({ name, selector, label, ...(helper ? { helper } : {}) });
  const groupOf = (name, title, g) => ({ type: "expandable", name, title, icon: g.icon, schema: g.group.map(([n, l, sel, help]) => ROW(n, l, sel, typeof help === "string" ? help : undefined)) });
  const hex6 = (v) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(v ?? "").trim()) || /^#?([0-9a-f]{3})$/i.exec(String(v ?? "").trim()); if (!m) return null;
    const h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1]; return "#" + h.toLowerCase(); };
  // the kinds of device that have a colour of their own on the Room and Devices cards: field, label, default, help, classes
  const KINDS = [
    ["kind_climate", "Heating and cooling", "#1d727a", "Thermostats and air conditioners", ["climate"]],
    ["kind_fan", "Fans and air", "#257450", "Fans, purifiers and humidifiers", ["fan", "humidifier"]],
    ["kind_vacuum", "Vacuums and mowers", "#3a6aa6", "Also valves", ["vacuum", "lawn_mower", "valve"]],
    ["kind_media", "TV and media", "#a84a63", "TVs, speakers and players", ["media_player"]],
    ["kind_lock", "Locks and doors", "#a5512f", "Locks and door sensors", ["lock", "binary_sensor"]],
  ];

  // ---------- Right now: what matters at this moment, found by itself: what needs a look, what finishes soon, what is on
  // Kinds come from an entity's domain, device class and unit, never from its name or brand.
  const NOW_KINDS = [["safety", "Leaks, smoke, gas and a triggered alarm"], ["climate", "Windows open while it heats or cools"], ["doors", "Doors, windows, garage doors and gates left open"], ["locks", "Locks left unlocked"],
    ["timers", "Timers"], ["appliances", "Appliances with a time they finish"], ["lights", "Lights that are on"], ["media", "Music and TV"], ["vacuum", "Vacuums and mowers at work"]];
  const NOW_SAFE = { moisture: [() => say("now.leak"), "mdi:water-alert"], smoke: [() => say("now.smoke"), "mdi:smoke-detector-variant-alert"], gas: [() => say("now.gas"), "mdi:gas-cylinder"], carbon_monoxide: [() => say("now.carbon_monoxide"), "mdi:molecule-co"] };
  const NOW_RUN = ["run", "running", "in_use"], SECS = { ms: .001, s: 1, min: 60, h: 3600, d: 86400 };
  // "3 h", or "at least 3 h" for what was already so when Home Assistant started (up), since nobody knows how long before that
  const lasted = (card, from, up) => {
    const time = card._value({ state: new Date(from).toISOString(), attributes: {} }, { format: "since" }).v.replace(/ /g, "\u00a0"); // "2 h" stays on one line
    return from <= up ? say("now.least", { time }) : time;
  };

  // ---------- Is everything working: devices that are offline and batteries that run low, for the Health and the Right now card.
  // It goes by device: one is offline when everything it is for (not its settings and diagnostics) is unavailable.
  // Entities worked out from others: they can keep a value while their device is gone, or be gone along with it
  const HELPERS = new Set(["group", "template", "utility_meter", "derivative", "integration", "statistics", "min_max", "threshold", "trend", "filter", "history_stats", "bayesian", "mold_indicator", "generic_thermostat", "generic_hygrostat", "powercalc"]);
  // a lamp or a player that is offline is often only switched off at the wall. With one of these on board it isn't just that
  const LOUD = ["lock", "alarm_control_panel", "camera", "climate", "cover", "valve", "vacuum", "lawn_mower", "water_heater", "siren"];
  const LAMPS = 5; // when all lamps of one hub are offline and there are this many, it is the hub and not the wall switches
  const SAFE_WAIT = 5; // minutes, for smoke, gas and leak sensors
  let HEALTH = null;
  // Every device with what can be wrong with it, for all cards on the page. Made again when Home Assistant's registry or the
  // number of entities changes, and every 10 minutes for a device class that came late, not when states change
  const healthIndex = (h) => {
    const n = countAll(h), t = Math.floor(Date.now() / 600000), reg = h.entities || {}, devs = h.devices || {}, was = HEALTH;
    if (was && was.n === n && was.t === t && was.reg === h.entities && was.devs === h.devices && was.areas === h.areas) return was;
    const S = h.states, F = finder(h), all = new Map(), dom = (id) => id.slice(0, id.indexOf(".")), dc = (id) => S[id].attributes.device_class;
    const safe = (id) => dom(id) === "binary_sensor" && !!NOW_SAFE[dc(id)], guard = (id) => ["lock", "alarm_control_panel"].includes(dom(id));
    for (const id of Object.keys(S)) {
      const e = reg[id], dev = devs[e?.device_id], d = dom(id), battery = dc(id) === "battery" && (d === "sensor" || d === "binary_sensor");
      // a service in the cloud isn't a device; a phone comes and goes, and its owner sees its battery
      if (dev?.entry_type === "service" || e?.platform === "mobile_app" || HELPERS.has(e?.platform)) continue;
      if (!dev && !battery && !safe(id) && !guard(id)) continue;
      const key = dev ? e.device_id : id; let x = all.get(key);
      if (!x) all.set(key, (x = { key, dev: dev || null, main: [], cells: [], charging: [] }));
      // it charges itself, or someone does so every day: vacuums, mowers, cars and what else is on the move
      if (d === "vacuum" || d === "lawn_mower" || (d === "device_tracker" && S[id].attributes.source_type === "gps")) x.charges = true;
      if (d === "binary_sensor" && dc(id) === "battery_charging") x.charging.push(id);
      if (e?.hidden || F.labelled(id)) continue;
      x.area ||= dev?.area_id || F.areaOf(id);
      if (battery) x.cells.push(id); // (often a diagnostic)
      else if (!e?.entity_category && d !== "device_tracker" && d !== "update") x.main.push(id); // (a router says "away", and an update stays known)
    }
    const list = [...all.values()].filter((x) => x.main.length || x.cells.length), entries = new Map(), hubs = new Map();
    const put = (map, key, x) => { if (!key) return; const l = map.get(key); if (l) l.push(x); else map.set(key, [x]); };
    for (const x of list) {
      const has = (...k) => x.main.some((id) => k.includes(dom(id)));
      x.safe = x.main.filter(safe); x.guard = x.main.some(guard); x.lamp = has("light");
      x.quiet = (x.lamp || has("media_player")) && !x.safe.length && !has(...LOUD);
      x.id = x.safe[0] || x.main.find(guard) || x.main.find((id) => !["sensor", "binary_sensor", "button", "event"].includes(dom(id))) || x.main[0] || x.cells[0]; // what stands for it: its icon and its pop-up
      if (x.dev && x.main.length) { put(entries, x.dev.config_entry_id || x.dev.primary_config_entry || x.dev.config_entries?.[0], x); put(hubs, x.dev.via_device_id, x); }
    }
    // When Home Assistant started: the earliest change, when at least ten things changed within three minutes of it. What was so
    // then has been for longer than Home Assistant can tell
    const when = Object.values(S).map((s) => s.last_changed).filter(Boolean).sort(), up = Date.parse(when[0]) + 180000;
    return (HEALTH = { n, t, reg: h.entities, devs: h.devices, areas: h.areas, list, by: all, entries, hubs, up: Date.parse(when[9]) <= up ? up : 0 });
  };
  // What is wrong now, the most important first: [{ key, kind: hub | offline | battery, rank, x or of, since, level, entities, known }].
  // o: { hide, devices: sets to leave out; rooms: a set, or null for all; below: %; wait: minutes; include: lights, media }
  const healthOf = (h, o) => {
    const ix = healthIndex(h), S = h.states, t = Date.now(), out = [], down = new Map(), done = new Set(), low = new Map();
    const mine = (list) => (o.hide.size ? list.filter((id) => !o.hide.has(id)) : list), gone = (x) => !!x.dev && o.devices.has(x.key);
    const still = (x) => x.quiet && !o.include.has(x.lamp ? "lights" : "media"), here = (x) => !o.rooms || o.rooms.has(x.area);
    const slow = Math.max(0, o.wait) * 60000, soon = Math.min(slow, SAFE_WAIT * 60000), rank = (l) => (l.some((x) => x.safe.length) ? 0 : l.some((x) => x.guard) ? 1 : 3);
    for (const x of ix.list) {
      if (gone(x)) continue;
      const main = mine(x.main);
      if (main.length && main.every((id) => S[id]?.state === "unavailable")) down.set(x, { main, since: Math.max(...main.map((id) => Date.parse(S[id].last_changed) || 0)) });
      if (!x.cells.length || x.charges || !(o.below > 0) || x.charging.some((id) => S[id]?.state === "on")) continue;
      const cells = mine(x.cells).map((id) => { const s = S[id]; return { id, level: id.startsWith("binary") ? (s?.state === "on" ? -1 : NaN) : num(s?.state) }; }).filter((c) => c.level <= o.below);
      if (cells.length) low.set(x, cells);
    }
    // all devices of one integration, or behind one hub, are one line. It waits until most of them have been gone long enough
    const group = (key, all, hub) => {
      const list = all.filter((x) => !gone(x) && mine(x.main).length);
      if (list.length < 2 || !list.every((x) => down.has(x) && !done.has(x)) || (list.every(still) && !(list.length >= LAMPS && list.every((x) => x.lamp)))) return;
      const since = list.map((x) => down.get(x).since).sort((a, b) => a - b)[list.length >> 1];
      if (t - since < (list.some((x) => x.safe.length) ? soon : slow)) return;
      for (const x of list) done.add(x); if (hub) done.add(ix.by.get(key));
      if (list.some(here)) out.push({ key: `hub:${key}`, kind: "hub", rank: Math.min(2, rank(list)), of: list, hub, since, entities: list.flatMap((x) => down.get(x).main) });
    };
    if (down.size > 1) { for (const [key, l] of ix.entries) group(key, l); for (const [key, l] of ix.hubs) group(key, l, h.devices[key]); }
    for (const [x, { main, since }] of down) if (!done.has(x) && !still(x) && here(x) && t - since >= (x.safe.length ? soon : slow)) out.push({ key: `offline:${x.key}`, kind: "offline", rank: rank([x]), x, since, entities: main });
    for (const [x, cells] of low) if (here(x) && !done.has(x) && (!down.has(x) || still(x))) { const level = Math.min(...cells.map((c) => c.level < 0 ? Infinity : c.level));
      out.push({ key: `battery:${x.key}`, kind: "battery", rank: x.safe.length || x.guard ? 4 : 5, x, level: level === Infinity ? null : level, entities: cells.map((c) => c.id) }); }
    // known: someone said so, and it hasn't come back and gone again since (what was gone when Home Assistant started may be the same)
    for (const p of out) { const k = KNOWN.map.get(p.key); p.known = !!k && !(p.since > Date.parse(k.at) && p.since > ix.up); }
    return out;
  };
  // "I know about this", for the whole home: kept by Halcyon's integration (health.py), which also forgets it once it is fixed.
  // One subscription for all cards. can: false with an older integration, and then the cards work without it
  const KNOWN = { map: new Map(), can: false, n: 0, conn: null, late: 0, cards: cardList() };
  const askKnown = (card) => {
    KNOWN.cards.add(card);
    const conn = card._h.connection; if (!conn?.subscribeMessage || (KNOWN.conn === conn && !(KNOWN.late && Date.now() > KNOWN.late))) return;
    Object.assign(KNOWN, { conn, late: 0, can: false, map: new Map() });
    const got = (m) => { if (KNOWN.conn !== conn || !plain(m?.known)) return; KNOWN.map = new Map(Object.entries(m.known)); KNOWN.can = true; KNOWN.n++;
      for (const x of KNOWN.cards) if (x.isConnected) x._paint(); };
    Promise.resolve(conn.subscribeMessage(got, { type: "halcyon/health/known" })).catch(() => { if (KNOWN.conn === conn) KNOWN.late = Date.now() + 600000; }); // asked again in 10 minutes
  };
  const roomSet = (h, areas) => { const l = [].concat(areas || []); return l.length ? new Set(Object.values(h.areas || {}).filter((a) => l.includes(a.area_id) || l.includes(a.name)).map((a) => a.area_id)) : null; };
  // the name of a device, or of the hub or integration that all of them belong to
  const HUB_ASKED = new Set();
  const healthName = (card, p) => {
    const h = card._h, own = (d) => d?.name_by_user || d?.name;
    if (p.kind !== "hub") return own(p.x.dev) || card._name(p.x.id);
    const parents = new Set(p.of.map((x) => x.dev.via_device_id)), hub = p.hub || (parents.size === 1 ? h.devices[[...parents][0]] : null); if (own(hub)) return own(hub);
    const key = h.entities[p.of[0].id]?.platform || "", title = h.localize?.(`component.${key}.title`);
    if (!title && key && !HUB_ASKED.has(key)) { HUB_ASKED.add(key); h.loadBackendTranslation?.("title", key)?.then?.(() => card._redraw(), () => {}); }
    return title || key.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
  };

  class RightNowCard extends HalcyonCard {
    static getStubConfig() { return { type: "custom:halcyon-right-now-card", grid_options: { columns: "full" } }; }
    static getConfigForm(c) {
      // timers have a switch of their own. A card that lists them under show has them there, to untick (no card: the docs, which name both)
      const listed = [].concat(c?.show || []).includes("timers");
      return { schema: [
        { name: "title", selector: { text: {} } },
        { name: "areas", selector: { area: { multiple: true } } },
        { name: "hide", selector: { entity: { multiple: true } } },
        { name: "show", selector: { select: { multiple: true, mode: "list", options: NOW_KINDS.filter(([k]) => k !== "timers" || !c || listed).map(([value, label]) => ({ value, label })) } } },
        ...(listed ? [] : [{ name: "timers", selector: { boolean: {} } }]),
        { type: "grid", name: "", schema: [{ name: "open_after", selector: { number: { min: 0, max: 720, mode: "box", unit_of_measurement: "min" } } }, { name: "max", selector: { number: { min: 1, max: 20, mode: "box" } } }] },
        { name: "entities", selector: LIST([["entity", "Device or reading", ENT(), true], ["name", "Name", TXT], ["icon", "Icon", IC], ["state", "Only while it is", TXT], ["above", "Only above", NUM], ["below", "Only below", NUM], ["attention", "Needs a look: put it first", BOOL]], "name", "entity") },
      ], computeLabel: (s) => ({ title: "Title", areas: "Rooms", hide: "Leave out", show: "What to show", timers: "Show timers that are running", open_after: "A door counts after", max: "Most items at once", entities: "Your own" })[s.name],
      computeHelper: (s) => ({ title: "Empty: no title.", areas: "Empty: the whole home.", hide: "Or give a device, an entity or a whole area the label halcyon-hide.", show: "Nothing ticked: all of it, but timers only when you turn them on.", timers: "Also the ones your automations use, such as for a light that goes off by itself. To show only some, add those under Your own.",
        open_after: "Minutes. Also for a lock left unlocked. Empty: 10.", max: "The rest is behind \"And 3 more\". Empty: 5.",
        entities: "Such as a washing machine's time left, or a plug. Shown while it is on, runs or has time left, unless you say when." })[s.name] };
    }
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6, min_rows: 1 }; }
    getCardSize() { return 2; }
    connectedCallback() { timed(this); if (this._h) this._paint(); } // the times: looked at every 20 s, drawn again only when a minute shown changes
    // Nothing here: a list of every door, lock and light would draw the card again on each change of brightness. _extra() is what
    // it shows, so it draws only when that changes; _items() keeps what it takes to work that out small.
    _deps() { return []; }
    _extra() { return JSON.stringify(this._items().rows); }
    _showing() { return this._items().rows.flatMap((r) => r.of || [r.id]); }
    // The devices it could show, sorted by kind. Made again only when Home Assistant's registry or the number of entities
    // changes, and every 10 minutes for a device class that came late, not when states change
    _index() {
      const h = this._h, c = this._c, n = countAll(h), t = Math.floor(Date.now() / 600000), was = this._ix;
      if (was && was.c === c && was.n === n && was.t === t && was.reg === h.entities && was.devs === h.devices && was.areas === h.areas) return was;
      const S = h.states, reg = h.entities || {}, by = byDomain(h), F = finder(h, (this._hide = new Set(ids(c.hide)))), want = new Set([].concat(c.show || [])), on = (k) => !want.size || want.has(k);
      const inRooms = roomSet(h, c.areas);
      const of = (d) => (by.get(d) || []).filter((id) => (!inRooms || inRooms.has(F.areaOf(id))) && F.visible(id)), dc = (id) => S[id].attributes.device_class;
      const bin = of("binary_sensor"), k = { safety: [], climate: [], doors: [], locks: [], timers: [], appliances: [], lights: [], media: [], vacuum: [] };
      if (on("safety")) k.safety = [...bin.filter((id) => NOW_SAFE[dc(id)]), ...of("alarm_control_panel")];
      if (on("doors")) k.doors = doorsOf(h, of("cover"), bin);
      if (on("locks")) k.locks = of("lock");
      // only when asked for: nothing tells a kitchen timer from one an automation uses
      if (c.timers === true || want.has("timers")) k.timers = of("timer");
      if (on("lights")) k.lights = of("light");
      if (on("media")) k.media = of("media_player");
      if (on("vacuum")) k.vacuum = [...of("vacuum"), ...of("lawn_mower")];
      // a window and the thermostats in its room
      if (on("climate")) { const heat = of("climate"); k.climate = bin.filter((id) => dc(id) === "window").map((id) => { const a = F.areaOf(id); return [id, a ? heat.filter((x) => F.areaOf(x) === a) : []]; }).filter(([, l]) => l.length); }
      // an appliance: a device that says it runs (a "running" sensor, or a status that can be run or running) and has a time
      if (on("appliances")) {
        const D = new Map(), add = (id, key) => { const d = reg[id]?.device_id; if (!d) return; let x = D.get(d); if (!x) D.set(d, (x = { runs: [], times: [] })); x[key].push(id); };
        for (const id of bin) if (dc(id) === "running") add(id, "runs");
        for (const id of of("sensor")) { const a = S[id].attributes; if (a.device_class === "timestamp") add(id, "times"); else if (a.device_class === "enum" && (a.options || []).some((o) => NOW_RUN.includes(o))) add(id, "runs"); }
        k.appliances = [...D.values()].filter((x) => x.runs.length && x.times.length);
      }
      const all = [...k.safety, ...k.climate.flatMap(([id, l]) => [id, ...l]), ...k.doors, ...k.locks, ...k.timers, ...k.lights, ...k.media, ...k.vacuum, ...k.appliances.flatMap((x) => [...x.runs, ...x.times])];
      return (this._ix = { c, n, t, reg: h.entities, devs: h.devices, areas: h.areas, k, ids: [...new Set(all)], rooms: inRooms, safe: on("safety") });
    }
    // What shows now: { rows, lights }. Worked out again only when one of those devices changed or a minute has passed
    _items() {
      const ix = this._index(), S = this._h.states, min = Math.floor(Date.now() / 60000), words = speak(this), own = (Array.isArray(this._c.entities) ? this._c.entities : []).map(item).filter((x) => x.entity);
      const list = [...ix.ids, ...own.map((x) => x.entity)], was = this._now;
      // smoke, gas and leak sensors that are offline, as the Health card finds them; not the ones someone knows about
      if (ix.safe) askKnown(this);
      const mute = ix.safe ? healthOf(this._h, { hide: this._hide, devices: new Set(), rooms: ix.rooms, below: 0, wait: SAFE_WAIT, include: new Set() }).filter((p) => p.rank === 0 && !p.known) : [];
      const quiet = JSON.stringify(mute.map((p) => [p.key, p.since, p.entities.length]));
      if (was && was.ix === ix && was.quiet === quiet && was.min === min && was.words === words && was.vis === this._visKey && was.list.length === list.length && list.every((id, i) => was.list[i] === id && was.seen[i] === S[id])) return was;
      return (this._now = { ix, min, words, vis: this._visKey, list, seen: list.map((id) => S[id]), quiet, ...this._work(ix.k, own, healthIndex(this._h).up, mute) });
    }
    _work(k, own, up, mute) {
      const S = this._h.states, t = Date.now(), wait = Math.max(0, num(this._c.open_after, 10)) * 60000, mine = new Set(own.map((x) => x.entity)), free = (id) => S[id] && !mine.has(id);
      const since = (s) => t - Date.parse(s.last_changed), ago = (s) => lasted(this, Date.parse(s.last_changed), up);
      const row = (id, value, tone = "", more = {}) => ({ id, label: this._name(id), value, tone, ...more });
      const left = (ms) => (ms < 60000 ? say("np.left_under") : say("np.left", { time: this._value({ state: ms / 1000, attributes: {} }, { format: "duration" }).v }));
      const first = [], look = [], soon = [], rest = [];
      for (const id of k.safety.filter(free)) { const s = S[id], x = NOW_SAFE[s.attributes.device_class];
        if (id.startsWith("alarm") ? s.state === "triggered" : s.state === "on") first.push(row(id, x ? x[0]() : say("alarm.triggered"), "alert", { icon: x ? x[1] : "mdi:bell-ring" })); }
      // one that is offline can't warn anyone. A hub with all its sensors is one item, with a list
      const dumb = mute.flatMap((p) => (p.of || [p.x]).filter((x) => x.safe.length)).map((x) => row(x.id, say("now.offline"), "warn", { label: healthName(this, { x }) }));
      for (const p of mute) { const l = (p.of || [p.x]).filter((x) => x.safe.length);
        if (l.length > 1) first.push({ list: "offline", icon: "mdi:lan-disconnect", label: healthName(this, p), value: say("now.offline_many", { n: l.length }), tone: "warn", of: l.map((x) => x.id) });
        else first.push(dumb.find((r) => r.id === l[0].id)); }
      // a window open in a room that is heated or cooled counts at once, and not again as an open window
      const seen = new Set();
      for (const [id, l] of k.climate) { if (!free(id) || S[id].state !== "on") continue;
        const does = l.map((c) => { const s = S[c], a = s?.attributes.hvac_action; return a ? { heating: "heat", preheating: "heat", cooling: "cool" }[a] : { heat: "heat", cool: "cool" }[s?.state]; }).find(Boolean);
        if (does) { seen.add(id); look.push(row(id, does === "heat" ? say("now.open_heating") : say("now.open_cooling"), "warn")); } }
      const open = [];
      for (const id of k.doors.filter(free)) { const s = S[id], ms = since(s); if (seen.has(id) || !["on", "open"].includes(s.state) || !(ms >= wait)) continue;
        open.push(row(id, ms < 60000 ? say("open") : say("now.open_for", { time: ago(s) }), "warn", { ms })); }
      for (const id of k.locks.filter(free)) { const s = S[id], ms = since(s);
        if (s.state === "jammed") first.push(row(id, this._state(s), "warn"));
        else if (["unlocked", "open"].includes(s.state) && ms >= wait) look.push(row(id, ms < 60000 ? this._state(s) : say("now.unlocked_for", { time: ago(s) }), "warn")); }
      open.sort((a, b) => b.ms - a.ms);
      const doors = open.map(({ ms, ...r }) => r);
      if (open.length > 3) look.push({ list: "doors", icon: "mdi:door-open", label: say("now.doors", { n: open.length }), value: open[0].ms < 60000 ? "" : say("now.longest", { time: ago(S[open[0].id]) }), tone: "warn", of: doors.map((r) => r.id) });
      else look.push(...doors);
      const ends = (id, ms, more) => soon.push({ ms, r: row(id, left(ms), "run", more) });
      for (const id of k.timers.filter(free)) if (S[id].state === "active") { const ms = Date.parse(S[id].attributes.finishes_at) - t; if (Number.isFinite(ms)) ends(id, Math.max(0, ms)); }
      // only while it runs, and only when exactly one of its times is ahead: with two, nobody can say which is the end
      for (const x of k.appliances) { const times = x.times.filter(free).map((id) => [id, Date.parse(S[id].state) - t]).filter(([, ms]) => ms > 0 && ms < 864e5);
        if (times.length === 1 && x.runs.some((id) => S[id]?.state === "on" || NOW_RUN.includes(S[id]?.state))) { const [id, ms] = times[0], dev = this._h.devices?.[this._h.entities?.[id]?.device_id]; ends(id, ms, { label: dev?.name_by_user || dev?.name || this._name(id), icon: "mdi:progress-clock" }); } }
      // your own: a time or a time left counts down; anything else shows while it is on, or while what you asked for holds
      for (const x of own) { const s = S[x.entity]; if (!s || ["unavailable", "unknown"].includes(s.state)) continue;
        const a = s.attributes, n = num(s.state), more = { label: this._name(x.entity, x.name), ...(x.icon ? { icon: x.icon } : {}) }, asked = x.state != null || x.above != null || x.below != null;
        if (!asked) {
          const unit = a.device_class === "duration" ? SECS[a.unit_of_measurement] : null;
          const ms = x.entity.startsWith("timer.") ? (s.state === "active" ? Math.max(1, Date.parse(a.finishes_at) - t) : 0) : a.device_class === "timestamp" ? Date.parse(s.state) - t : unit ? n * unit * 1000 : null;
          if (ms != null) { if (ms > 0) { if (x.attention) first.push(row(x.entity, left(ms), "warn", more)); else ends(x.entity, ms, more); } continue; }
        }
        if (asked ? (x.state != null && ![].concat(x.state).map(String).includes(s.state)) || (x.above != null && !(n > num(x.above))) || (x.below != null && !(n < num(x.below))) : !this._isOn(s)) continue;
        const v = this._value(s); (x.attention ? first : rest).push(row(x.entity, v.v + v.u, x.attention ? "warn" : "run", more)); }
      soon.sort((a, b) => a.ms - b.ms);
      // lights are one item. A group of lights isn't counted beside the lights in it
      const known = new Set(k.lights), lights = k.lights.filter((id) => free(id) && S[id].state === "on" && ![].concat(S[id].attributes.entity_id || []).some((x) => known.has(x)));
      const on = lights.length ? [{ list: "lights", icon: "mdi:lightbulb-group", label: say("now.lights", { n: lights.length }), value: lights.map((id) => this._name(id)).join(", "), tone: "run", of: lights }] : [];
      // speakers that play in step are one item, the one that leads them; more than three players are one item with a list
      const media = [];
      for (const id of k.media.filter(free)) { const s = S[id], a = s.attributes, lead = a.group_members?.[0]; if (!["playing", "buffering"].includes(s.state) || (lead && lead !== id && k.media.includes(lead) && S[lead]?.state === s.state)) continue;
        media.push(row(id, String(a.media_title || a.app_name || this._state(s)), "run")); }
      if (media.length > 3) rest.push({ list: "media", icon: "mdi:play-circle-outline", label: say("now.playing", { n: media.length }), value: media.map((r) => r.label).join(", "), tone: "run", of: media.map((r) => r.id) });
      else rest.push(...media);
      for (const id of k.vacuum.filter(free)) if (["cleaning", "mowing"].includes(S[id].state)) rest.push(row(id, this._state(S[id]), "run"));
      return { rows: [...first, ...look, ...soon.map((x) => x.r), ...on, ...rest], doors, media, lights, dumb };
    }
    _act(act, el) {
      if (act !== "list") return;
      const p = document.createElement("halcyon-popup"), list = el.dataset.list, { type, title, css, look, ...from } = this._c; popupHost().append(p);
      p.openCanvas({ ...from, list }, list === "lights" ? say("now.lights_title") : list === "doors" ? say("now.doors_title") : list === "media" ? say("now.playing_title") : list === "offline" ? say("now.offline_title") : say("now.title"), "halcyon-right-now-list");
    }
    // a button: opens its pop-up, or for a kind of thing its list. No tap here switches anything
    _row(r) {
      return `<li><button class="it ${r.tone}" ${r.list ? `data-act="list" data-list="${r.list}"` : `data-act="more" data-e="${esc(r.id)}"`} title="${esc(r.label)}">
        <span class="bubble">${r.icon ? `<ha-icon icon="${esc(r.icon)}"></ha-icon>` : this._icon(r.id)}</span><span class="tx"><b>${esc(r.label)}</b>${r.value ? `<small>${esc(r.value)}</small>` : ""}</span></button></li>`;
    }
    _calm(text) { return `<div class="calm"><ha-icon icon="mdi:check-circle-outline"></ha-icon><span>${text}</span></div>`; }
    _html() {
      // one more than the most takes the place that "And 1 more" would
      const { rows } = this._items(), most = Math.max(1, Math.round(num(this._c.max, 5))), max = rows.length === most + 1 ? most + 1 : most, more = rows.length - max, t = this._c.title;
      return `<div class="now" role="group" aria-label="${esc(t || say("now.title"))}">${t ? `<h2 class="disp">${esc(t)}</h2>` : ""}${rows.length ? `<ul>${rows.slice(0, max).map((r) => this._row(r)).join("")}
        ${more > 0 ? `<li><button class="it" data-act="list" data-list="all"><span class="bubble"><ha-icon icon="mdi:dots-horizontal"></ha-icon></span><span class="tx"><b>${say("now.and_more", { n: more })}</b></span></button></li>` : ""}</ul>` : this._calm(say("now.quiet"))}</div>`;
    }
  }
  // as many beside each other as fit, so on a wide card one item or six take the same height as the line that says nothing goes on
  RightNowCard.css = `
    .now { box-sizing:border-box; min-height:100%; padding:calc(10px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; justify-content:center; gap:8px; }
    h2 { margin:4px 6px 0; font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    ul { list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 150px), 1fr)); gap:8px; }
    li { display:grid; min-width:0; }
    .it { display:flex; align-items:center; gap:9px; min-width:0; min-height:60px; box-sizing:border-box; padding:7px 10px 7px 8px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .it .bubble { width:36px; height:36px; background:color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 9%, transparent); }
    .it.run .bubble { background:var(--hx-g, none), var(--halcyon-on, var(--state-active-color, var(--primary-color))); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .it.warn .bubble { background:var(--warning-color, #f5a524); color:#1f1700; }
    .it.alert .bubble { background:color-mix(in srgb, var(--error-color, #e5484d) 24%, transparent); color:color-mix(in srgb, var(--error-color, #e5484d) 30%, var(--halcyon-text, var(--primary-text-color))); }
    .it.alert { box-shadow:inset 0 0 0 2px var(--error-color, #e5484d); }
    .tx { display:flex; flex-direction:column; gap:1px; min-width:0; color:var(--halcyon-text, var(--primary-text-color)); }
    .tx b { font-size:14px; line-height:1.2; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; overflow-wrap:anywhere; }
    .tx small { font-size:12.5px; line-height:1.3; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:var(--halcyon-text-2, var(--secondary-text-color)); }
    .it.warn small, .it.alert small { white-space:normal; color:inherit; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .calm { display:flex; align-items:center; gap:10px; min-height:60px; padding:0 10px; box-sizing:border-box; font-size:15px; --mdc-icon-size:22px; color:var(--halcyon-text-2, var(--secondary-text-color)); }
    @media (hover:hover) { .it:hover { background:color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 8%, var(--halcyon-surface-2, rgba(127,127,127,.12))); } }
  `;
  // The list in its pop-up: the lights with "Turn all off", the open doors, the players, or everything the card had no room for
  class RightNowList extends RightNowCard {
    static options = ["list"];
    _extra() { const n = this._items(); return JSON.stringify([n.rows, n.doors, n.media, n.dumb, n.lights.map((id) => [id, this._level(id)])]); }
    _level(id) { const s = this._s(id), b = num(s?.attributes.brightness); return Number.isFinite(b) ? `${Math.max(1, Math.round(b / 2.55))}%` : this._state(s); }
    _act(act, el) {
      if (act !== "alloff") return super._act(act, el);
      const lights = this._items().lights; if (!lights.length) return;
      this._hear([]); // one sentence for all of them, not one for each
      this._h.callService("light", "turn_off", { entity_id: lights })?.then?.(() => setTimeout(() => { const n = this._items().lights.length; this._say(n ? say("now.lights", { n }) : say("now.lights_off")); }, 600), () => {});
    }
    _html() {
      const n = this._items(), l = this._c.list;
      if (l === "lights") return n.lights.length ? `<div class="now"><button class="off" data-act="alloff"><ha-icon icon="mdi:power"></ha-icon>${say("now.all_off")}</button>
        <ul>${n.lights.map((id) => this._row({ id, label: this._name(id), value: this._level(id), tone: "run" })).join("")}</ul></div>` : this._calm(say("now.lights_off"));
      const rows = l === "doors" ? n.doors : l === "media" ? n.media : l === "offline" ? n.dumb : n.rows;
      return rows.length ? `<div class="now"><ul>${rows.map((r) => this._row(r)).join("")}</ul></div>` : this._calm(say("now.quiet"));
    }
  }
  RightNowList.css = `${RightNowCard.css}
    ha-card { background:none !important; box-shadow:none !important; border:0 !important; backdrop-filter:none !important; }
    .now { padding:4px 2px; gap:12px; } ul { grid-template-columns:1fr; }
    .off { height:48px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); display:flex; align-items:center; justify-content:center; gap:8px; --mdc-icon-size:20px; font-size:15px;
      font-weight:calc(650 + var(--halcyon-weight-shift, 0)); background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
  `;
  if (!customElements.get("halcyon-right-now-list")) customElements.define("halcyon-right-now-list", RightNowList);

  // ---------- Backups and repairs, for the Health card: Home Assistant's own automatic backup, and its repair notices
  // The backup sensors, found by what they are and not by their name. null when this Home Assistant has none
  let BACKUP = null;
  const backupOf = (h) => {
    if (BACKUP?.reg !== h.entities) { const by = {};
      for (const [id, e] of Object.entries(h.entities || {})) if (e.platform === "backup" && !e.hidden) by[e.translation_key || id.replace(/^sensor\.backup_/, "")] = id;
      BACKUP = { reg: h.entities, ok: by.last_successful_automatic_backup, tried: by.last_attempted_automatic_backup, state: by.backup_manager_state }; }
    return BACKUP.ok && BACKUP.tried ? BACKUP : null;
  };
  // The automatic backup failed, or the last good one is older than o.days. Nothing when none was ever tried: someone who backs up
  // another way isn't told off. since: the last good one, so a second failed night is still the same problem
  const backupProblem = (h, o) => {
    const b = backupOf(h); if (!b || !(o.days > 0) || o.hide.has(b.ok)) return null;
    const S = h.states, ok = Date.parse(S[b.ok]?.state), tried = Date.parse(S[b.tried]?.state), busy = S[b.state]?.state === "create_backup";
    const failed = tried > 0 && !busy && !(ok >= tried), old = ok > 0 && Date.now() - ok > o.days * 864e5;
    return failed || old ? { key: "backup:auto", kind: "backup", rank: 3, failed, since: ok > 0 ? ok : 0, entities: [b.ok], known: KNOWN.map.has("backup:auto") } : null;
  };
  // Repairs: asked for once for all cards, again when Home Assistant says its list changed, and every 10 minutes in case it couldn't
  const REPAIRS = { list: [], conn: null, h: null, at: 0, n: 0, busy: false, timer: 0, asked: new Set(), cards: cardList() };
  const repairKey = (i) => `repair:${i.domain}:${i.issue_id}`;
  const loadFixes = () => {
    const h = REPAIRS.h, conn = REPAIRS.conn; if (!h?.callWS || REPAIRS.busy) return;
    REPAIRS.busy = true; REPAIRS.at = Date.now();
    const paint = () => { REPAIRS.n++; for (const x of REPAIRS.cards) if (x.isConnected) x._paint(); };
    Promise.resolve(h.callWS({ type: "repairs/list_issues" })).then((m) => {
      if (REPAIRS.conn !== conn) return;
      REPAIRS.list = Array.isArray(m?.issues) ? m.issues.filter((i) => plain(i) && typeof i.domain === "string" && typeof i.issue_id === "string") : [];
      // their titles are Home Assistant's own, in the person's language
      for (const d of new Set(REPAIRS.list.map((i) => i.domain))) if (!REPAIRS.asked.has(d)) { REPAIRS.asked.add(d); h.loadBackendTranslation?.("issues", d)?.then?.(paint, () => {}); }
      paint();
    }, () => {}).then(() => { REPAIRS.busy = false; });
  };
  const askFixes = (card) => {
    if (!card.isConnected) return; // a card that is off the page doesn't ask
    REPAIRS.cards.add(card);
    const h = card._h, conn = h.connection; if (!conn || !h.config?.components?.includes("repairs")) return;
    REPAIRS.h = h;
    if (REPAIRS.conn !== conn) { Object.assign(REPAIRS, { conn, list: [], at: 0, busy: false, asked: new Set() });
      const changed = () => { if (REPAIRS.conn !== conn) return; clearTimeout(REPAIRS.timer); REPAIRS.timer = setTimeout(loadFixes, 400); }; // (they often change several at a time)
      try { Promise.resolve(conn.subscribeEvents?.(changed, "repairs_issue_registry_updated")).catch(() => {}); } catch { /* an older connection */ } }
    if (Date.now() - REPAIRS.at > 600000) loadFixes();
  };
  // what Home Assistant asks to be looked at, without what was ignored there
  const repairsOf = (h) => REPAIRS.conn === h.connection ? REPAIRS.list.filter((i) => !i.ignored).map((i) => ({ key: repairKey(i), kind: "repair", rank: i.severity === "critical" ? 1 : i.severity === "warning" ? 5 : 3, issue: i, entities: [], known: false })) : [];
  const repairName = (h, i) => {
    const own = h.localize?.(`component.${i.domain}.issues.${i.translation_key || i.issue_id}.title`, i.translation_placeholders || {}); if (own) return own;
    const d = i.issue_domain || i.domain; return h.localize?.(`component.${d}.title`) || d.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
  };

  // ---------- Health: one line that says whether everything is working, and behind it what isn't and what to try
  class HealthCard extends HalcyonCard {
    static getStubConfig() { return { type: "custom:halcyon-health-card", grid_options: { columns: "full" } }; }
    static getConfigForm() {
      return { schema: [
        { name: "title", selector: { text: {} } },
        { name: "areas", selector: { area: { multiple: true } } },
        { name: "hide_devices", selector: { device: { multiple: true } } },
        { name: "hide", selector: { entity: { multiple: true } } },
        { type: "grid", name: "", schema: [{ name: "offline_after", selector: { number: { min: 0, max: 1440, mode: "box", unit_of_measurement: "min" } } }, { name: "battery_below", selector: { number: { min: 0, max: 50, mode: "box", unit_of_measurement: "%" } } }] },
        { name: "include", selector: { select: { multiple: true, mode: "list", options: [{ value: "lights", label: "Lights that are offline" }, { value: "media", label: "TVs and speakers that are offline" }] } } },
        { name: "safety", default: true, selector: { boolean: {} } },
        { type: "grid", name: "", schema: [{ name: "backup_after", selector: { number: { min: 0, max: 90, mode: "box", unit_of_measurement: "days" } } }, { name: "repairs", default: true, selector: { boolean: {} } }] },
      ], computeLabel: (s) => ({ title: "Title", areas: "Rooms", hide_devices: "Leave out devices", hide: "Leave out entities", offline_after: "Offline counts after", battery_below: "A battery is low at", include: "Also show", safety: "Count smoke, gas and leak sensors that are offline",
        backup_after: "A backup is old after", repairs: "Home Assistant's repairs" })[s.name],
      computeHelper: (s) => ({ title: "Empty: no title.", areas: "Empty: the whole home.", hide_devices: "Or give a device or a whole area the label halcyon-hide.", hide: "Only these parts of a device.",
        offline_after: "Minutes. Empty: 15. Smoke, gas and leak sensors never wait longer than 5.", backup_after: "Days. Empty: 8. 0: no backups. Not with Rooms.", repairs: "What Home Assistant asks you to fix. Not with Rooms.", battery_below: "Empty: 15. 0: no batteries.", include: "They are often just switched off at the wall, so they are left out unless you tick them.", safety: "Turn off beside a Right now card, which shows them already. The list still has them." })[s.name] };
    }
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6, min_rows: 1 }; }
    getCardSize() { return 1; }
    connectedCallback() { timed(this); if (this._h) this._paint(); }
    // as on the Right now card: _extra() is what it shows, so it draws only when that changes
    _extra() { const n = this._items(); return JSON.stringify([n.rows, n.known, KNOWN.can]); }
    // safety: false leaves what the Right now card beside it shows, a smoke, gas or leak sensor (or its hub) that is offline, out of the
    // line. Never without a word: it then says that everything else is working
    _counted(rows) { return this._c.safety === false ? rows.filter((r) => r.rank !== 0) : rows; }
    _items() {
      const h = this._h, c = this._c, min = Math.floor(Date.now() / 60000), words = speak(this), was = this._now, rooms = roomSet(h, c.areas), hide = new Set(ids(c.hide)); askKnown(this);
      // the backup and the repairs are the whole home's: a card for some rooms leaves them out
      const fix = !rooms && c.repairs !== false; if (fix) askFixes(this);
      if (was && was.S === h.states && was.c === c && was.reg === h.entities && was.devs === h.devices && was.areas === h.areas && was.min === min && was.words === words && was.n === KNOWN.n && was.fix === REPAIRS.n && was.loc === h.localize) return was; // (localize: a repair's title arrives with it)
      const all = healthOf(h, { hide, devices: new Set([].concat(c.hide_devices || [])), rooms, below: num(c.battery_below, 15), wait: num(c.offline_after, 15), include: new Set([].concat(c.include || [])) });
      if (!rooms) { const b = backupProblem(h, { days: num(c.backup_after, 8), hide }); if (b) all.push(b); }
      if (fix) all.push(...repairsOf(h));
      const up = healthIndex(h).up, rows = all.map((p) => this._line(p, up)).sort((a, b) => a.rank - b.rank || a.level - b.level || a.label.localeCompare(b.label));
      return (this._now = { S: h.states, c, reg: h.entities, devs: h.devices, areas: h.areas, min, words, n: KNOWN.n, fix: REPAIRS.n, loc: h.localize, rows: rows.filter((r) => !r.known), known: rows.filter((r) => r.known), entities: new Map(all.map((p) => [p.key, p.entities])) });
    }
    // a problem in words: what it is, where, what is wrong and what to try
    _line(p, up) {
      if (p.kind === "backup") { const time = p.since ? this._value({ state: new Date(p.since).toISOString(), attributes: {} }, { format: "since" }).v.replace(/ /g, "\u00a0") : "";
        return { key: p.key, id: "", icon: "mdi:backup-restore", label: say("health.backup"), room: "", what: !p.failed ? say("health.backup_old", { time }) : time ? say("health.backup_failed_since", { time }) : say("health.backup_failed"),
          help: say("health.try_backup"), rank: p.rank, level: 0, known: p.known, path: "/config/backup", to: say("health.backups"), names: "" }; }
      if (p.kind === "repair") return { key: p.key, id: "", icon: "mdi:wrench-outline", label: repairName(this._h, p.issue), room: "", what: p.issue.severity === "critical" ? say("health.repair_now") : say("health.repair"),
        help: say("health.try_repair"), rank: p.rank, level: 0, known: false, path: "/config/repairs", to: say("health.repairs"), names: "", own: true };
      const h = this._h, x = p.x, hub = p.kind === "hub", label = healthName(this, p), room = hub ? "" : h.areas?.[x.area]?.name || "";
      const what = hub ? say("health.hub_for", { n: p.of.length, time: lasted(this, p.since, up) }) : p.kind === "battery" ? (p.level == null ? say("health.battery_low") : say("health.battery", { n: Math.round(p.level) }))
        : Date.now() - p.since < 60000 ? say("health.offline") : say("health.offline_for", { time: lasted(this, p.since, up) });
      const help = hub ? say("health.try_hub") : p.kind === "battery" ? say("health.try_battery") : x.safe.length ? say("health.try_safety") : x.cells.length ? say("health.try_battery_offline") : x.quiet ? say("health.try_quiet") : say("health.try_power");
      const dev = hub ? p.hub?.id : x.dev?.id, kind = hub ? h.entities[p.of[0].id]?.platform : "";
      return { key: p.key, id: hub ? "" : p.kind === "battery" ? p.entities[0] : x.id, icon: hub ? "mdi:lan-disconnect" : "", label, room, what, help, rank: p.rank, level: p.level ?? 0, known: p.known,
        path: dev ? `/config/devices/device/${dev}` : kind ? `/config/integrations/integration/${kind}` : "", names: hub ? p.of.map((d) => healthName(this, { x: d })).join(", ") : "" };
    }
    _calm(text) { return RightNowCard.prototype._calm(text); }
    _html() {
      const { rows: all, known } = this._items(), rows = this._counted(all), t = this._c.title, n = rows.length, sub = n ? rows.map((r) => r.label).join(", ") : all.length ? say("health.see_rest") : say("health.known_count", { n: known.length });
      return `<div class="now" role="group" aria-label="${esc(t || say("health.title"))}">${t ? `<h2 class="disp">${esc(t)}</h2>` : ""}${all.length || known.length ? `<button class="it ${n ? "warn" : "ok"}" data-act="list" aria-haspopup="dialog">
        <span class="bubble"><ha-icon icon="${n ? "mdi:alert-circle-outline" : "mdi:check-circle-outline"}"></ha-icon></span><span class="tx"><b>${n ? say("health.look", { n }) : say("health.fine_else")}</b><small>${esc(sub)}</small></span><ha-icon class="go" icon="mdi:chevron-right"></ha-icon></button>` : this._calm(say("health.fine"))}</div>`;
    }
    _act(act) {
      if (act !== "list") return;
      const p = document.createElement("halcyon-popup"), { type, title, css, look, ...from } = this._c; popupHost().append(p);
      p.openCanvas(from, say("health.title"), "halcyon-health-list");
      // back to this line when it closes: the button that opened it may have been drawn again since, and then the browser can't
      p.shadowRoot?.querySelector("dialog")?.addEventListener("close", () => setTimeout(() => { if (document.activeElement === document.body) this.shadowRoot.querySelector("[data-act=list]")?.focus({ preventScroll: true }); }));
    }
  }
  HealthCard.css = `${RightNowCard.css}
    .it { width:100%; text-align:start; } .it .tx { flex:1; } .it.warn .tx small { white-space:nowrap; font-weight:inherit; color:var(--halcyon-text-2, var(--secondary-text-color)); }
    .go { flex:none; --mdc-icon-size:22px; color:var(--halcyon-text-2, var(--secondary-text-color)); }
    /* half a phone wide: all of its words, without the arrow */
    .now { container-type:inline-size; } @container (max-width:240px) { .it .go { display:none; } .it .tx b { -webkit-line-clamp:3; } .it.warn .tx small, .it.ok .tx small { white-space:normal; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; } }
  `;
  // The list in its pop-up. Nothing here switches a device
  class HealthList extends HealthCard {
    static options = ["in-pop"];
    _problem(r) {
      const admin = this._h.user?.is_admin, b = `<span class="bubble">${r.icon ? `<ha-icon icon="${r.icon}"></ha-icon>` : this._icon(r.id)}</span><span class="tx"><b>${esc(r.label)}</b>${r.room ? `<span class="room">${esc(r.room)}</span>` : ""}<small>${esc(r.what)}</small></span>`;
      const act = r.known ? "forget" : "know";
      return `<li class="pr ${r.known ? "known" : ""}">${r.id ? `<button class="it warn" data-act="more" data-e="${esc(r.id)}">${b}<ha-icon class="go" icon="mdi:chevron-right"></ha-icon></button>` : `<div class="it warn">${b}</div>`}
        ${r.names ? `<p class="names">${esc(r.names)}</p>` : ""}<p>${esc(r.help)}</p>
        ${admin && (r.path || KNOWN.can) ? `<div class="do">${KNOWN.can || r.own ? `<button data-act="${act}" data-key="${esc(r.key)}" aria-label="${esc(say(r.known ? "health.unknow_name" : "health.know_name", { name: r.label }))}"><ha-icon icon="${r.known ? "mdi:undo-variant" : "mdi:check"}"></ha-icon>${r.known ? say("health.unknow") : say("health.know")}</button>` : ""}
          ${r.path ? `<button data-act="go" data-path="${esc(r.path)}"><ha-icon icon="mdi:open-in-app"></ha-icon>${r.to || (r.path.startsWith("/config/devices") ? say("health.device") : say("health.integration"))}</button>` : ""}</div>` : ""}
        ${this._bad === r.key ? `<p class="bad" role="alert">${say("health.failed")}</p>` : ""}</li>`;
    }
    _html() {
      const { rows, known } = this._items(), h = this._h, admin = h.user?.is_admin, link = (path, icon, text) => `<button data-act="go" data-path="${path}"><ha-icon icon="${icon}"></ha-icon>${text}</button>`;
      const links = admin ? [h.config?.components?.includes("repairs") ? link("/config/repairs", "mdi:wrench-outline", say("health.repairs")) : "", h.panels?.maintenance ? link("/maintenance", "mdi:battery-heart-variant", say("health.batteries")) : ""].join("") : "";
      return `<div class="now">${rows.length ? `<ul>${rows.map((r) => this._problem(r)).join("")}</ul>` : this._calm(known.length ? say("health.fine_else") : say("health.fine"))}
        ${known.length ? `<h3>${say("health.known_title")}</h3><ul>${known.map((r) => this._problem(r)).join("")}</ul>` : ""}${links ? `<div class="do foot">${links}</div>` : ""}</div>`;
    }
    _act(act, el) {
      const { key, path } = el.dataset;
      // to the page first, then close: the other way round, closing would step back in the browser's history and away from it
      if (act === "go") { this._nav(path); this.getRootNode().querySelector("dialog")?.close(); return; }
      if (act !== "know" && act !== "forget") return;
      const now = this._items(), name = [...now.rows, ...now.known].find((r) => r.key === key)?.label || "", entities = now.entities.get(key); if (!entities) return;
      this._hear([]); this._bad = "";
      // a repair is Home Assistant's own: knowing about it is its Ignore, which is undone on its Repairs page
      const issue = REPAIRS.list.find((i) => repairKey(i) === key);
      if (issue) { this._h.callWS({ type: "repairs/ignore_issue", domain: issue.domain, issue_id: issue.issue_id, ignore: true }).then(() => { this._say(say("health.known_said", { name })); loadFixes(); }, () => { this._bad = key; this._redraw(); }); return; }
      const below = num(this._c.battery_below, 15);
      this._h.callWS({ type: `halcyon/health/${act}`, key, ...(act === "know" ? { entities, limit: Math.min(100, Math.max(1, below)) } : {}) }).then(() => {
        this._say(act === "know" ? say("health.known_said", { name }) : say("health.unknown_said", { name }));
        // it moved to the other part of the list, and its button with it
        setTimeout(() => [...this.shadowRoot.querySelectorAll("[data-key]")].find((b) => b.dataset.key === key)?.focus({ preventScroll: true }), 60);
      }, () => { this._bad = key; this._redraw(); });
    }
  }
  HealthList.css = `${HealthCard.css}
    ha-card { background:none !important; box-shadow:none !important; border:0 !important; backdrop-filter:none !important; }
    .now { padding:4px 2px; gap:12px; justify-content:flex-start; } ul { grid-template-columns:minmax(0, 1fr); gap:12px; }
    h3 { margin:8px 6px 0; font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-text, var(--primary-text-color)); }
    .pr { display:flex; flex-direction:column; gap:8px; padding:4px 4px 12px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .pr .it { background:none; } .pr .it .tx small { white-space:normal; color:inherit; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .known .bubble { background:color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 9%, transparent); color:inherit; }
    .room { font-size:12.5px; line-height:1.3; color:var(--halcyon-text-2, var(--secondary-text-color)); }
    .pr p { margin:0 10px; font-size:13.5px; line-height:1.4; color:var(--halcyon-text, var(--primary-text-color)); } .pr p.names { font-size:12.5px; color:var(--halcyon-text-2, var(--secondary-text-color)); } .pr p.bad { font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    .do { display:var(--halcyon-simple, flex); flex-wrap:wrap; gap:8px; margin:0 8px; } /* simple mode: no way into settings, and nothing to change for the whole home */
    .do button { min-height:44px; padding:0 14px; display:flex; align-items:center; gap:7px; font-size:13.5px; --mdc-icon-size:18px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-text, var(--primary-text-color));
      border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 9%, transparent); }
    .foot { margin:0 2px; }
    @media (hover:hover) { .do button:hover { background:color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 15%, transparent); } }
  `;
  if (!customElements.get("halcyon-health-list")) customElements.define("halcyon-health-list", HealthList);

  // ---------- Today at home: a short list of what happened, from Home Assistant's own history and then from what changes live.
  // Kinds come from an entity's domain and device class, never from its name. It only tells what a state change itself says: not
  // who did it, and nothing about a change that nobody saw (a device that was offline meanwhile, or Home Assistant that was off)
  const TODAY_KINDS = [["people", "People who come home and leave"], ["doors", "Doors, garage doors and gates that open"], ["windows", "Windows that open"], ["locks", "Locks that are unlocked"], ["alarm", "The alarm: armed, disarmed, triggered"],
    ["safety", "Leaks, smoke and gas"], ["appliances", "Appliances that finish"], ["vacuum", "Vacuums and mowers that come back"], ["offline", "Devices that go offline and come back"]];
  const LONG = 600000; // open for this long is worth a mention
  const OFF_WAIT = 15; // minutes a device is offline before it counts, as on the Health card
  // What the cards on this page know: per entity its changes as [time, state], asked for once, then added to from the states as
  // they change. A key that starts with ~ is a device's: it holds only whether that is there ("+") or not ("-")
  let DAY = null;
  const HOLE = 90000; // nobody looked for this long (another page was open, or the connection was gone): what happened meanwhile is asked for
  const dayFor = (h) => { const conn = h.connection || h.callWS; if (DAY?.conn !== conn) DAY = { conn, rows: new Map(), again: new Map(), boots: [], from: new Map(), seen: new Map(), cards: cardList(), n: 0, at: 0, busy: 0, late: 0, none: false, hole: new Set(), miss: new Set() }; return DAY; };
  const dayRow = (key, s) => (key[0] === "~" ? (s === "unavailable" ? "-" : "+") : s || "unavailable");
  const dayAdd = (D, key, more) => {
    const all = [...(D.rows.get(key) || []), ...more].sort((a, b) => a[0] - b[0]), out = [];
    for (const r of all) if (out[out.length - 1]?.[1] !== r[1]) out.push(r);
    D.rows.set(key, out); D.n++;
  };
  // what changed since the last look. While Home Assistant starts, everything that comes back counts as not there yet
  const dayFeed = (h) => {
    const D = DAY; if (!D || D.conn !== (h.connection || h.callWS)) return;
    if (h.connected === false) { D.lost = true; return; }
    const t = Date.now(), up = !h.config?.state || h.config.state === "RUNNING";
    if (D.at && (t - D.at > HOLE || D.lost)) { D.since = D.hole.size ? Math.min(D.since, D.at - 10000) : D.at - 10000; D.hole = new Set(D.from.keys()); }
    D.at = t; D.lost = false; if (D.states === h.states && D.up === up) return;
    if (up && D.up === false) D.boots.push(t);
    D.states = h.states; D.up = up;
    for (const key of D.from.keys()) {
      const id = key[0] === "~" ? key.slice(1) : key, s = up ? h.states[id] : undefined; if (D.seen.has(key) && D.seen.get(key) === s) continue;
      const v = key[0] === "~" && !up ? null : dayRow(key, s?.state); D.seen.set(key, s); if (v == null) continue;
      const list = D.rows.get(key), last = list?.[list.length - 1]; if (last?.[1] === v) continue;
      dayAdd(D, key, [[Math.max(s ? Date.parse(s.last_changed) || t : t, last ? last[0] + 1 : 0), v]]);
    }
  };
  const dayAsk = (h, keys, from) => {
    const D = dayFor(h), wait = D.none || D.late > Date.now(); if (wait) for (const k of keys) if (!D.from.has(k)) { D.from.set(k, from); if (!D.none) D.miss.add(k); D.states = null; }
    const want = wait ? [] : keys.filter((k) => D.hole.has(k) || D.miss.has(k) || !(D.from.get(k) <= from)); if (!want.length) return dayFeed(h);
    // after a hole only from there on; otherwise from the start
    const since = Math.min(...want.map((k) => (D.hole.has(k) && !D.miss.has(k) && D.from.get(k) <= from ? D.since : from)));
    for (const k of want) { D.hole.delete(k); D.miss.delete(k); D.from.set(k, Math.min(from, D.from.get(k) ?? from)); }
    D.states = null; dayFeed(h); D.busy++;
    const by = new Map(); for (const k of want) { const id = k.replace("~", ""); by.set(id, [...(by.get(id) || []), k]); }
    const done = () => { D.busy--; D.n++; for (const c of D.cards) if (c.isConnected) c._paint(); };
    // only states, no attributes. Not "minimal_response": that leaves out the states Home Assistant writes again when it restarts
    h.callWS({ type: "history/history_during_period", start_time: new Date(since).toISOString(), entity_ids: [...by.keys()], no_attributes: true }).then((r) => {
      for (const [id, list] of Object.entries(r || {})) for (const k of by.get(id) || []) {
        D.again.set(k, [...(D.again.get(k) || []), ...list.filter((x, i) => i && x.s === list[i - 1].s).map((x) => (x.lc ?? x.lu) * 1000)]);
        dayAdd(D, k, list.map((x) => [(x.lc ?? x.lu) * 1000, dayRow(k, x.s)]).filter(([t]) => t > 0));
      }
      done();
    }, (e) => { // no history at all in this Home Assistant, or no answer this time: then again in a minute
      if (e?.code === "unknown_command") D.none = true; else { D.late = Date.now() + 60000; for (const k of want) D.miss.add(k); }
      done(); });
  };
  // When Home Assistant restarted: the last time as the Health card sees it, what this page saw, and every time that many
  // devices were written again with the state they had, or came back together
  const bootsOf = (D, keys, up) => {
    const out = [...D.boots, ...(up ? [up - 180000] : [])], back = [], known = keys.filter((k) => D.rows.get(k)?.length).length;
    for (const k of keys) { for (const t of D.again.get(k) || []) back.push([t, k, 1]); const l = D.rows.get(k) || []; for (let i = 1; i < l.length; i++) if (["unavailable", "unknown", "-"].includes(l[i - 1][1])) back.push([l[i][0], k, 0]); }
    back.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < back.length; i++) { const t = back[i][0], near = new Set(), again = new Set(); let j = i; for (; j < back.length && back[j][0] < t + 60000; j++) { near.add(back[j][1]); if (back[j][2]) again.add(back[j][1]); }
      if (again.size >= Math.min(known, Math.max(3, known * .3)) || near.size >= Math.max(5, known * .3)) { out.push(t - 1000); i = j - 1; } }
    return out;
  };
  // An entity's changes as stretches: { c: what it was, was: before that, t: since when (NaN: nobody saw it begin), end, lost: nobody saw
  // it end }. as: a state in the words of its kind, or null for one in between, such as "arming". After a restart nothing counts
  // for the first minute (settle), nor what an entity says first in the first three
  const stretches = (rows, as, boots, settle = 60000, again = []) => {
    const out = []; let gone = true, prev = -Infinity;
    for (const [t, s] of rows || []) {
      if (s === "unavailable" || s === "unknown") { gone = true; continue; }
      const c = as(s), last = out[out.length - 1]; if (c == null) continue;
      const blind = gone || boots.some((a) => t >= a && (t <= a + settle || (t <= a + 180000 && prev < a && !again.some((x) => x >= a && x < t)))); prev = t; gone = false;
      if (last?.c === c) continue;
      if (last) { if (blind) last.lost = true; else last.end = t; }
      out.push({ c, was: last && !blind ? last.c : null, from: last && !blind ? last.t : NaN, t: last && !blind ? t : NaN });
    }
    if (gone && out.length) out[out.length - 1].lost = true; // it is offline now
    return out;
  };
  const APPLIANCE = (s) => (NOW_RUN.includes(s) ? "run" : /paus|hold|interrupt|delay|wait|action/.test(s) ? null : /abort|cancel|fail|error/.test(s) ? "stop" : "done");
  class TodayCard extends HalcyonCard {
    static getStubConfig() { return { type: "custom:halcyon-today-card" }; }
    static getConfigForm() {
      return { schema: [
        { name: "title", selector: { text: {} } },
        { name: "people", default: true, selector: { boolean: {} } },
        { name: "show", selector: { select: { multiple: true, mode: "list", options: TODAY_KINDS.map(([value, label]) => ({ value, label })) } } },
        { name: "areas", selector: { area: { multiple: true } } },
        { name: "hide", selector: { entity: { multiple: true } } },
        { type: "grid", name: "", schema: [{ name: "hours", selector: { number: { min: 1, max: 72, mode: "box", unit_of_measurement: "h" } } }, { name: "max", selector: { number: { min: 1, max: 20, mode: "box" } } }] },
      ], computeLabel: (s) => ({ title: "Title", people: "Show who comes home and leaves", show: "What to show", areas: "Rooms", hide: "Leave out", hours: "How far back", max: "Most rows at once" })[s.name],
      computeHelper: (s) => ({ title: "Empty: Today at home.", people: "Turn off for a screen that guests can see.", show: "Nothing ticked: all of it but windows.", areas: "Empty: the whole home. With rooms chosen, people are left out: they belong to no room.",
        hide: "Or give a device, an entity or a whole area the label halcyon-hide.", hours: "Empty: since midnight.", max: "The rest is behind \"And 3 more\". Empty: 5." })[s.name] };
    }
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6, min_rows: 2 }; }
    getCardSize() { return 5; }
    connectedCallback() { timed(this); if (this._h) { dayFeed(this._realH); this._paint(); } }
    // also while the card is off the screen and doesn't draw, so nothing is missed
    set hass(h) { if (DAY) dayFeed(h); super.hass = h; }
    get hass() { return this._h; }
    _extra() { const n = this._items(); return JSON.stringify([n.rows, n.wait, n.none]); }
    _start() { const n = num(this._c.hours); if (n > 0) return Date.now() - Math.min(72, n) * 3600000;
      return this._h.locale?.time_zone === "server" ? Math.round((Date.now() / 1000 - clockNow(this._h).secs) / 60) * 60000 : new Date().setHours(0, 0, 0, 0); }
    // The devices it follows, by kind. Made again only when Home Assistant's registry or the number of entities changes
    _index() {
      const h = this._h, c = this._c, H = healthIndex(h), was = this._ix; if (was && was.c === c && was.H === H) return was;
      const S = h.states, reg = h.entities || {}, by = byDomain(h), hide = new Set(ids(c.hide)), F = finder(h, hide), want = new Set([].concat(c.show || [])), rooms = roomSet(h, c.areas), dc = (id) => S[id].attributes.device_class;
      const on = (k) => (want.size ? want.has(k) : k !== "windows");
      // (a group says the same as the devices in it)
      const of = (d) => (by.get(d) || []).filter((id) => F.visible(id) && reg[id]?.platform !== "group" && (d === "person" || (!Array.isArray(S[id].attributes.entity_id) && (!rooms || rooms.has(F.areaOf(id))))));
      const bin = of("binary_sensor"), list = [], add = (kind, l, more) => { for (const id of l) list.push({ kind, id, ...more }); };
      if (on("people") && c.people !== false && (!rooms || c.people === true)) add("people", of("person"));
      const doors = doorsOf(h, of("cover"), bin), window = (id) => dc(id) === "window"; if (on("doors")) add("doors", doors.filter((id) => !window(id))); if (on("windows")) add("doors", doors.filter(window));
      if (on("locks")) add("locks", of("lock")); if (on("alarm")) add("alarm", of("alarm_control_panel")); if (on("safety")) add("safety", bin.filter((id) => NOW_SAFE[dc(id)]));
      if (on("vacuum")) add("vacuum", [...of("vacuum"), ...of("lawn_mower")]);
      // an appliance, as on the Right now card: it says that it runs, and has a time. Its status says more than a sensor that is on or off
      if (on("appliances")) {
        const D = new Map(), put = (id, k) => { const d = reg[id]?.device_id; if (!d) return; let x = D.get(d); if (!x) D.set(d, (x = {})); x[k] ||= id; };
        for (const id of bin) if (dc(id) === "running") put(id, "bin");
        for (const id of of("sensor")) { const a = S[id].attributes; if (a.device_class === "timestamp") put(id, "time"); else if (a.device_class === "enum" && (a.options || []).some((o) => NOW_RUN.includes(o))) put(id, "status"); }
        for (const [d, x] of D) if (x.time && (x.status || x.bin)) list.push({ kind: "appliances", id: x.status || x.bin, plain: !x.status, dev: h.devices?.[d] });
      }
      // Of each device one entity is enough to see it go, the one that changes least: a button, a switch or a battery, not a reading
      const devices = !on("offline") ? [] : H.list.filter((x) => !x.quiet).map((x) => ({ x, main: x.main.filter((id) => !hide.has(id)), here: !rooms || rooms.has(x.area) })).filter((d) => d.main.length);
      const loud = (id) => { const k = id.slice(0, id.indexOf(".")), cls = dc(id); return k === "button" || k === "event" ? 0 : k === "binary_sensor" ? (["motion", "occupancy", "moving", "vibration", "sound"].includes(cls) ? 3 : 1) : k !== "sensor" ? 1 : cls === "battery" ? 2 : cls === "enum" || cls === "timestamp" ? 3 : 4; };
      for (const d of devices) d.rep = "~" + [...d.main, ...d.x.cells].sort((a, b) => loud(a) - loud(b))[0];
      return (this._ix = { c, H, list, devices, keys: [...new Set([...list.map((x) => x.id), ...devices.map((d) => d.rep)])] });
    }
    _items() {
      const ix = this._index(), words = speak(this), min = Math.floor(Date.now() / 60000), start = this._start(), D = dayFor(this._realH); D.cards.add(this);
      dayAsk(this._realH, ix.keys, start); askKnown(this); const was = this._now;
      if (was && was.D === D && was.ix === ix && was.n === D.n && was.min === min && was.words === words && was.known === KNOWN.n) return was;
      const rows = this._rows(ix, D, start);
      return (this._now = { D, ix, n: D.n, min, words, known: KNOWN.n, rows, wait: D.busy > 0 && !rows.length, none: D.none });
    }
    _rows(ix, D, start) {
      const h = this._h, boots = bootsOf(D, ix.keys, ix.H.up), groups = new Map(), now = Date.now();
      // e: { t, ms: how long, open: still so }
      const put = (id, verb, icon, e, more) => { if (!(e.t >= start && e.t <= now + 60000)) return; const key = `${id}|${verb}`; let g = groups.get(key); if (!g) groups.set(key, (g = { id, verb, icon, e: [], ...more })); g.e.push(e); };
      const how = (x) => ({ t: x.t, ms: x.end ? x.end - x.t : 0, open: !x.end && !x.lost });
      for (const { kind, id, plain: bare, dev } of ix.list) {
        const cls = h.states[id]?.attributes.device_class, runs = (as) => stretches(D.rows.get(id), as, boots, kind === "people" ? 180000 : 60000, D.again.get(id)).filter((x) => x.was != null);
        if (kind === "people") for (const x of runs((s) => (s === "home" ? s : "away"))) put(id, x.c === "home" ? "came" : "left", x.c === "home" ? "mdi:home-import-outline" : "mdi:home-export-outline", { t: x.t });
        else if (kind === "doors") { const icon = { window: "mdi:window-open-variant", garage: "mdi:garage-open", garage_door: "mdi:garage-open", gate: "mdi:gate-open" }[cls] || "mdi:door-open";
          for (const x of runs((s) => ({ on: "open", open: "open", opening: "open", off: "shut", closed: "shut" })[s])) if (x.c === "open") put(id, "opened", icon, how(x)); }
        else if (kind === "locks") for (const x of runs((s) => ({ locked: "locked", unlocked: "free", open: "free" })[s])) { if (x.c === "free") put(id, "unlocked", "mdi:lock-open-variant-outline", how(x)); }
        else if (kind === "alarm") { for (const x of runs((s) => (s === "disarmed" || s === "triggered" || s.startsWith("armed") ? s : null))) if (x.was !== "triggered" || x.c === "disarmed") // (after an alarm it arms itself again)
          put(id, x.c, x.c === "triggered" ? "mdi:bell-ring" : x.c === "disarmed" ? "mdi:shield-off-outline" : "mdi:shield-lock-outline", x.c === "triggered" ? how(x) : { t: x.t }); }
        else if (kind === "safety") { for (const x of runs((s) => (s === "on" ? "on" : "off"))) if (x.c === "on") put(id, "safety", NOW_SAFE[cls]?.[1], how(x), { what: NOW_SAFE[cls]?.[0]() }); }
        else if (kind === "vacuum") { const mow = id.startsWith("lawn"); for (const x of runs((s) => ({ cleaning: "run", mowing: "run", docked: "dock" })[s])) if (x.c === "dock") put(id, mow ? "mowed" : "cleaned", mow ? "mdi:robot-mower-outline" : "mdi:robot-vacuum", { t: x.t }); }
        else { const label = dev?.name_by_user || dev?.name; // a sensor that is only on or off can't tell done from paused, so it says how long it ran
          for (const x of runs(bare ? (s) => (s === "on" ? "run" : "done") : APPLIANCE)) if (x.c === "done" && x.was === "run" && !(x.t - x.from < LONG / 2)) put(id, bare ? "ran" : "finished", "mdi:check-circle-outline", { t: x.t, ms: x.t - x.from || 0 }, { label }); }
      }
      const rows = [...groups.values()].map((g) => this._line(g)).concat(this._gone(ix, D, start));
      return rows.sort((a, b) => b.t - a.t || a.label.localeCompare(b.label));
    }
    _for(ms) { return this._value({ state: ms / 1000, attributes: {} }, { format: "duration" }).v.replace(/ /g, "\u00a0"); }
    _line({ id, verb, icon, e, what, label }) {
      e.sort((a, b) => a.t - b.t);
      const last = e[e.length - 1], n = e.length, open = !!last.open, most = Math.max(...e.map((x) => x.ms || 0)), armed = verb.startsWith("armed");
      const times = (text) => (n > 1 ? say("today.times", { what: text, n }) : text);
      let text = armed ? times(has(`alarm.${verb.slice(6)}`) ? say(`alarm.${verb.slice(6)}`) : say("today.armed")) : what ? times(what) : verb === "disarmed" || verb === "triggered" ? times(say(`alarm.${verb}`)) : say(`today.${verb}`, { n });
      if (verb === "ran" && n === 1 && most) text = say("today.ran_for", { time: this._for(most) });
      else if (open) text = say(verb === "opened" ? "today.still_open" : verb === "unlocked" ? "today.still_unlocked" : "today.still", { what: text });
      else if (most >= LONG && verb !== "finished" && verb !== "ran") text = n > 1 ? say("today.longest", { what: text, time: this._for(most) }) : verb === "opened" ? say("now.open_for", { time: this._for(most) }) : verb === "unlocked" ? say("now.unlocked_for", { time: this._for(most) }) : say("today.lasted", { what: text, time: this._for(most) });
      return { id, icon, t: last.t, n, label: label || this._name(id), text, tone: open && (what || verb === "triggered") ? "alert" : "" };
    }
    // Devices that were offline, by the Health card's rules: all they are for is unavailable, for 15 minutes or 5 for a smoke or
    // leak sensor, and a whole hub is one row. The one entity that is followed only says where to look; the device's others decide
    _gone(ix, D, start) {
      const h = this._h, now = Date.now(), out = [], more = new Set(), found = new Map(), least = (x) => (x.safe.length ? SAFE_WAIT : OFF_WAIT) * 60000;
      const gaps = (key) => stretches(D.rows.get(key), (s) => s, []).filter((x) => x.c === "-").map((x) => [Number.isNaN(x.t) ? -Infinity : x.t, x.end || Infinity]);
      const long = (x, [a, b]) => b >= start && Math.min(b, now) - Math.max(a, start) >= (x.safe.length ? SAFE_WAIT : OFF_WAIT) * 60000;
      for (const d of ix.devices) {
        const seen = gaps(d.rep).filter((g) => long(d.x, g)); if (!seen.length) continue;
        const others = d.main.map((id) => "~" + id).filter((x) => x !== d.rep); for (const x of others) if (!D.from.has(x)) more.add(x);
        // from when the last of them went to when the first came back
        const list = seen.map((g) => others.reduce(([a, b], x) => { const o = gaps(x).find(([c, e]) => c < b && e > a) || [b, a]; return [Math.max(a, o[0]), Math.min(b, o[1])]; }, g))
          .filter((g) => long(d.x, g) && !(g[1] === Infinity && KNOWN.map.has(`offline:${d.x.key}`))); // (someone knows about it: only that it is back)
        if (list.length) found.set(d.x, list);
      }
      if (more.size) dayAsk(this._realH, [...more], start);
      const row = (id, key, label, list, n) => {
        const seen = list.filter(([a, b]) => a >= start || (b < Infinity && b >= start)); if (!seen.length) return;
        const [a, b] = seen[seen.length - 1], back = b < Infinity, ms = b - a, many = seen.length > 1;
        const text = n ? (back ? say("today.hub_back", { n }) : say("today.hub_gone", { n })) : many ? say(back ? "today.offline_times_back" : "today.offline_times", { n: seen.length }) : !back ? say("today.gone") : ms < Infinity ? say("today.gone_for", { time: this._for(ms) }) : say("today.back");
        out.push({ id, key, icon: back ? "mdi:lan-check" : "mdi:lan-disconnect", t: back ? b : a, n: seen.length, label, text, tone: back ? "" : "warn" });
      };
      const mine = new Map(ix.devices.map((d) => [d.x, d])), done = new Set();
      const group = (key, all, hub) => {
        const list = all.filter((x) => mine.has(x)); if (list.length < 2 || !list.every((x) => found.has(x) && !done.has(x))) return;
        const last = list.map((x) => { const l = found.get(x); return l[l.length - 1]; }), a = Math.max(...last.map((g) => g[0])), b = Math.max(...last.map((g) => g[1])); if (a >= Math.min(...last.map((g) => g[1])) || (b === Infinity && last.some((g) => g[1] < b))) return;
        for (const x of list) done.add(x); if (hub) done.add(ix.H.by.get(key));
        if (KNOWN.map.has(`hub:${key}`) && b === Infinity) return;
        if (list.some((x) => mine.get(x).here)) row("", `hub:${key}`, healthName(this, { kind: "hub", of: list, hub }), [[a, b]], list.length);
      };
      if (found.size > 1) { for (const [key, l] of ix.H.entries) group(key, l); for (const [key, l] of ix.H.hubs) group(key, l, h.devices[key]); }
      for (const [x, list] of found) if (!done.has(x) && mine.get(x).here) row(x.id, x.key, healthName(this, { x }), list);
      return out;
    }
    _when(r) {
      const o = { ...hm(this._h), ...(this._h.locale?.time_zone === "server" && this._h.config?.time_zone ? { timeZone: this._h.config.time_zone } : {}) }, lang = this._h.locale?.language || undefined, d = new Date(r.t);
      const day = (x) => x.toLocaleDateString("en-CA", { timeZone: o.timeZone }), time = d.toLocaleTimeString(lang, o), t = day(d) === day(new Date()) ? time : `${d.toLocaleDateString(lang, { weekday: "short", timeZone: o.timeZone })} ${time}`;
      return `<time datetime="${d.toISOString()}">${esc(r.n > 1 ? say("today.last", { time: t }) : t)}</time>`;
    }
    // a button that opens the device's pop-up. No tap here switches anything
    _row(r) {
      const b = `<span class="bubble"><ha-icon icon="${r.icon}"></ha-icon></span><span class="tx"><b>${esc(r.label)}</b><small>${esc(r.text)}</small></span>${this._when(r)}`;
      return `<li>${r.id ? `<button class="it ${r.tone}" data-act="more" data-e="${esc(r.id)}" title="${esc(r.label)}">${b}</button>` : `<div class="it ${r.tone}">${b}</div>`}</li>`;
    }
    _heading() { const n = num(this._c.hours), t = this._c.title; return typeof t === "string" && t ? t : n > 0 ? say("today.hours_title", { n }) : say("today.title"); }
    _log() { return this._h.panels?.logbook ? `<button class="log" data-act="log" aria-label="${say("today.activity")}" title="${say("today.activity")}"><ha-icon icon="mdi:format-list-bulleted-type"></ha-icon></button>` : ""; }
    _none() { const n = num(this._c.hours); return `<div class="calm"><ha-icon icon="mdi:home-clock-outline"></ha-icon><span>${n > 0 ? say("today.quiet_hours", { n }) : say("today.quiet")}</span></div>`; }
    _html() {
      const { rows, wait, none } = this._items(), most = Math.max(1, Math.round(num(this._c.max, 5))), max = rows.length === most + 1 ? most + 1 : most, more = rows.length - max, t = this._heading();
      return `<div class="now" role="group" aria-label="${esc(t)}">${this._c.title === false ? "" : `<div class="hd"><h2 class="disp">${esc(t)}</h2>${this._log()}</div>`}
        ${rows.length ? `<ul>${rows.slice(0, max).map((r) => this._row(r)).join("")}${more > 0 ? `<li><button class="it" data-act="list" aria-haspopup="dialog"><span class="bubble"><ha-icon icon="mdi:dots-horizontal"></ha-icon></span><span class="tx"><b>${say("now.and_more", { n: more })}</b></span></button></li>` : ""}</ul>` : wait ? `<div class="calm"><span>${say("loading")}…</span></div>` : this._none()}
        ${none ? `<p class="note">${say("today.no_history")}</p>` : ""}</div>`;
    }
    _act(act) {
      // to the page first, then close: the other way round, closing would step back in the browser's history and away from it
      if (act === "log") { this._nav("/logbook"); this.getRootNode().querySelector?.("dialog")?.close(); return; }
      if (act !== "list") return;
      const p = document.createElement("halcyon-popup"), { type, title, css, look, ...from } = this._c; popupHost().append(p);
      p.openCanvas(from, this._heading(), "halcyon-today-list");
      p.shadowRoot?.querySelector("dialog")?.addEventListener("close", () => setTimeout(() => { if (document.activeElement === document.body) this.shadowRoot.querySelector("[data-act=list]")?.focus({ preventScroll: true }); }));
    }
  }
  TodayCard.css = `${RightNowCard.css}
    .now { justify-content:flex-start; } ul { grid-template-columns:repeat(auto-fit, minmax(min(100%, 280px), 1fr)); }
    .hd { display:flex; align-items:center; gap:8px; min-height:44px; } .hd h2 { flex:1; min-width:0; margin:0 6px; overflow-wrap:anywhere; color:var(--halcyon-text, var(--primary-text-color)); }
    .log { display:var(--halcyon-simple, flex); flex:none; width:44px; height:44px; align-items:center; justify-content:center; border-radius:50%; --mdc-icon-size:20px; color:var(--halcyon-text-2, var(--secondary-text-color)); }
    .it { width:100%; text-align:start; } .it .tx { flex:1; } .it .tx small { white-space:normal; }
    time { flex:none; font-size:13px; font-variant-numeric:tabular-nums; white-space:nowrap; color:var(--halcyon-text-2, var(--secondary-text-color)); }
    .note { margin:0 6px 4px; font-size:12.5px; line-height:1.4; color:var(--halcyon-text-2, var(--secondary-text-color)); }
    @media (hover:hover) { .log:hover { background:color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 9%, transparent); } div.it:hover { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); } }
  `;
  // Everything the card had no room for, in its pop-up
  class TodayList extends TodayCard {
    static options = ["in-pop"];
    _html() { const { rows, none } = this._items(); return `<div class="now">${rows.length ? `<ul>${rows.map((r) => this._row(r)).join("")}</ul>` : this._none()}${none ? `<p class="note">${say("today.no_history")}</p>` : ""}
      ${this._h.panels?.logbook ? `<div class="do"><button data-act="log"><ha-icon icon="mdi:format-list-bulleted-type"></ha-icon>${say("today.activity")}</button></div>` : ""}</div>`; }
  }
  TodayList.css = `${TodayCard.css}
    ha-card { background:none !important; box-shadow:none !important; border:0 !important; backdrop-filter:none !important; }
    .now { padding:4px 2px; gap:12px; } ul { grid-template-columns:minmax(0, 1fr); }
    .do { display:var(--halcyon-simple, flex); } .do button { min-height:44px; padding:0 14px; display:flex; align-items:center; gap:7px; font-size:13.5px; --mdc-icon-size:18px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-text, var(--primary-text-color));
      border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--halcyon-text, var(--primary-text-color)) 9%, transparent); }
  `;
  if (!customElements.get("halcyon-today-list")) customElements.define("halcyon-today-list", TodayList);

  // ---------- Halcyon dashboard: builds the whole Halcyon layout from your own areas and devices.
  // New dashboard, then "strategy: { type: custom:halcyon }" (or pick Halcyon where Home Assistant lists strategies).
  // Options (all optional):
  //   title, columns (2-4), areas (only these, in this order), hide (entities to leave out; a label named halcyon-hide does the same),
  //   rooms: what one room shows, by its name, e.g. {Kitchen: {first: [light.sink], cards: [{type: tile, entity: light.x}], color: "#7cc4ff"}}
  //   sections: which blocks go where, e.g. [{blocks: [welcome, weather], span: 2}, {heading: Rooms, blocks: [rooms]}, {blocks: [{type: tile, entity: light.x}]}]
  //     blocks: welcome, modes, rooms ({rooms: {from: 0, to: 2}}), weather, climate, media, people, security, vacuum, sensors, energy, agenda, or any card
  //   cards: options added to a block's cards, e.g. {welcome: {clock: true, name: Sam}, rooms: {color: "#7cc4ff"}}
  //   extra: more cards at the end, any kind.
  // "Take control" in the dashboard menu turns it into ordinary cards you can edit one by one.

  // ---------- Arrange my home: each person's own order, hidden blocks and pinned devices. Here for the two ready-made dashboards;
  // for a dashboard with cards of its own, see arrangePage. Kept on their Home Assistant account, a key per dashboard, and only what they changed: { order: [block ids], hidden: [block ids],
  // pins: [entity ids] }. The layout is made fresh each time and these are laid over it, so what is new still appears.
  // halcyon-arrange.js is the panel, opened from the theme menu.
  const ARRANGED = new Map(); // what this page read or saved last, by person and dashboard
  const arrangePath = (h) => h?.panelUrl || location.pathname.split("/")[1] || "";
  const arrangeKey = (path) => `halcyon_arrange_${path}`;
  const texts = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string"))] : []);
  const arrangement = (v) => { const a = plain(v) ? v : {}, out = { order: texts(a.order), hidden: texts(a.hidden), pins: texts(a.pins) }; return out.order.length || out.hidden.length || out.pins.length ? out : null; };
  const readArranged = async (h, path) => {
    const a = arrangement((await h.callWS({ type: "frontend/get_user_data", key: arrangeKey(path) }))?.value);
    ARRANGED.set(`${h.user?.id}|${path}`, a); return a;
  };
  const saveArranged = async (h, path, value) => {
    const a = arrangement(value); await h.callWS({ type: "frontend/set_user_data", key: arrangeKey(path), value: a });
    ARRANGED.set(`${h.user?.id}|${path}`, a);
  };
  const arrangeRoot = () => document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-panel-lovelace")?.shadowRoot?.querySelector("hui-root");
  // Home Assistant's own "refresh" of a dashboard: it makes the layout again and draws what changed
  const arrangeAgain = (path) => { if (location.pathname.split("/")[1] === path) arrangeRoot()?.dispatchEvent(new CustomEvent("config-refresh", { bubbles: true, composed: true })); };
  // Read before the page is drawn. An answer that takes longer than two seconds isn't waited for: the usual layout shows, and the
  // person's own follows when it comes. When it fails, what this page knew before counts.
  // (quick: what this page knew is used at once, and checked behind it)
  const myArrangement = async (h, path = arrangePath(h), again = () => arrangeAgain(path), quick = false) => {
    if (!path || !h.user?.id || !h.callWS) return null;
    const who = `${h.user.id}|${path}`, known = ARRANGED.get(who) ?? null; let late = quick && ARRANGED.has(who);
    const read = readArranged(h, path).catch(() => known);
    read.then((a) => { if (late && JSON.stringify(a) !== JSON.stringify(known)) again(); });
    if (late) return known;
    return Promise.race([read, new Promise((r) => setTimeout(() => { late = true; r(known); }, 2000))]);
  };
  // "Take control" writes out the page as it is on screen, for everyone. So while a ready-made dashboard's settings are open (el:
  // its form in there), the page is the usual layout, and the person's own is back when they close
  let USUAL = "";
  const usualWhile = (el) => {
    const h = document.querySelector("home-assistant")?.hass, path = location.pathname.split("/")[1]; let d = el;
    while (d && !/^dialog-/.test(d.localName || "")) d = d.parentNode || d.host;
    if (USUAL || !d || !ARRANGED.get(`${h?.user?.id}|${path}`) || !arrangeRoot()?.lovelace?.rawConfig?.strategy) return;
    const shut = (e) => { if (e.detail?.dialog !== d.localName) return; window.removeEventListener("dialog-closed", shut); USUAL = ""; arrangeAgain(path); };
    window.addEventListener("dialog-closed", shut); USUAL = path; arrangeAgain(path);
  };
  // the longest run of blocks that are still in the layout's own order: those stayed, the others were moved
  const stayed = (order, at) => {
    const best = order.map(() => 1), from = order.map(() => -1); let end = -1;
    order.forEach((id, i) => { for (let j = 0; j < i; j++) if (at.get(order[j]) < at.get(id) && best[j] + 1 > best[i]) { best[i] = best[j] + 1; from[i] = j; } if (end < 0 || best[i] > best[end]) end = i; });
    const out = new Set(); for (let i = end; i >= 0; i = from[i]) out.add(order[i]); return out;
  };
  // the layout's blocks (usual: their ids in its own order) in the person's order. A block they never saw goes after the one before
  // it in the layout, of those they left in place; one that is gone is left out
  const inOrder = (usual, mine) => {
    const at = new Map(usual.map((id, i) => [id, i])), out = mine.filter((id) => at.has(id)); if (!out.length) return [...usual];
    const fixed = stayed(out, at), had = new Set(out);
    usual.forEach((id, i) => { if (had.has(id)) return; let j = i - 1; while (j >= 0 && !fixed.has(usual[j])) j--; out.splice(j < 0 ? 0 : out.indexOf(usual[j]) + 1, 0, id); fixed.add(id); });
    return out;
  };
  // About how many rows of the sections grid a card takes when it sets its own height. Only used to line up an arranged page.
  const ROWS = { welcome: 3.9, modes: 2.2, weather: 5.7, climate: 5.8, media: 3.1, people: 2.8, security: 6.9, vacuum: 2.8, sensor: 2, energy: 5.2, agenda: 3, devices: 6, camera: 4, "right-now": 1.4, health: 1.4, today: 3 };
  const rowsOf = (c) => { const n = c.grid_options?.rows, k = /^custom:halcyon-([a-z-]+)-card$/.exec(c.type || "")?.[1]; if (Number.isFinite(n)) return n;
    return c.type === "heading" ? 1 : k === "room" ? 1.5 + Math.ceil(Math.min(6, (c.entities || []).length) / 2) : ROWS[k] || 3; };
  const wideOf = (c, span) => { const n = c.grid_options?.columns; return n === "full" || c.type === "heading" ? span * 12 : Math.min(span * 12, Number.isFinite(n) ? n : 12); };
  // Blocks in a person's order, as sections. Home Assistant puts sections beside each other in rows, each row as high as its
  // highest section. So the blocks, always in their order, are cut into rows of sections that fill the width and end about level:
  // of all the ways to cut them, the one with the least empty space, where cards keep about their usual width.
  const cutSections = (blocks, cols) => {
    const n = blocks.length, MOST = 9, seen = new Map(), best = Array(n + 1).fill(null); best[n] = { cost: 0, rows: [] };
    const group = (i, j, span) => { // blocks i to j - 1 as one section: its height, and what is wrong with it
      const key = `${i} ${j} ${span}`; if (seen.has(key)) return seen.get(key);
      let high = 0, x = 0, line = 0, full = 0, cost = 0;
      for (const b of blocks.slice(i, j)) for (const c of b.cards) {
        const w = wideOf(c, span), was = wideOf(c, b.span), r = rowsOf(c);
        if (x + w > span * 12) { high += line; x = 0; line = 0; } x += w; line = Math.max(line, r); full += w * r;
        cost += w < was ? (was - w) * 1.2 : (w - was) / 3;
      }
      high += line; if (blocks[j - 1].heading) cost += 99; // a heading stays above what it is for
      if (j < n && blocks[j - 1].section === blocks[j].section) cost += 1; // blocks that were in one section stay together when it's equal
      const out = { high, cost: cost + (span * 12 * high - full) / 12 }; seen.set(key, out); return out;
    };
    // Row by row from the end. A row's empty space is its height times all columns, less what its sections fill, so for each place a
    // row can have come to only the ways that are lower or better than the others are kept: quick with any number of columns
    for (let i = n - 1; i >= 0; i--) {
      const ways = Array.from({ length: cols + 1 }, () => new Map()); ways[cols].set(i, [{ top: 0, sum: 0 }]);
      for (let left = cols; left >= 0; left--) for (const [at, list] of ways[left]) {
        if (left < cols && (!left || at === n)) { // a row fills the width, except the last one
          for (const w of list) { const cost = best[at].cost + w.sum + w.top * cols; if (best[i] && cost > best[i].cost - 1e-6) continue;
            const row = []; for (let x = w; x.g; x = x.was) row.unshift(x.g); best[i] = { cost, rows: [...row, ...best[at].rows] }; }
          continue;
        }
        for (let span = 1; span <= left; span++) for (let to = at + 1; to <= Math.min(n, at + MOST); to++) {
          const g = group(at, to, span), next = ways[left - span], had = next.get(to) || [];
          for (const w of list) { const top = Math.max(w.top, g.high), sum = w.sum + g.cost - g.high * span; if (had.some((x) => x.top <= top && x.sum <= sum)) continue;
            for (let k = had.length; k--;) if (had[k].top >= top && had[k].sum >= sum) had.splice(k, 1);
            had.push({ top, sum, was: w, g: { from: at, to, span } }); }
          next.set(to, had);
        }
      }
    }
    return best[0].rows.map((g) => ({ type: "grid", ...(g.span > 1 ? { column_span: g.span } : {}), cards: blocks.slice(g.from, g.to).flatMap((b) => b.cards) }));
  };

  class HalcyonDashboardStrategy extends HTMLElement {
    static getConfigElement() { return editorEl("halcyon-strategy-editor"); }
    static async generate(config, hass) {
      const plan = this.plan(config, hass), mine = USUAL && USUAL === arrangePath(hass) ? null : await myArrangement(hass).catch(() => null);
      return { title: plan.title, views: [{ title: plan.title, path: "home", icon: "mdi:home-outline", type: "sections", max_columns: plan.columns, dense_section_placement: true, sections: mine ? this.arrange(plan, mine, hass) : plan.sections }] };
    }
    // the sections of one person's page
    static arrange(plan, mine, hass) {
      const pins = mine.pins.filter((id) => plan.visible(id)), usual = plan.blocks.map((b) => b.id), by = new Map(plan.blocks.map((b) => [b.id, b])), hidden = new Set(mine.hidden);
      // a heading goes when nothing of what follows it is left
      const titled = (all, i) => { for (let j = i + 1; j < all.length && !all[j].heading && all[j].section === all[i + 1].section; j++) if (all[j].keep || !hidden.has(all[j].id)) return true; return false; };
      const order = inOrder(usual, mine.order), show = order.map((id) => by.get(id)).filter((b, i, all) => (b.keep || !hidden.has(b.id)) && (!b.heading || titled(all, i)));
      const same = show.length === usual.length && show.every((b, i) => b.id === usual[i]), none = !show.some((b) => !b.heading);
      // with everything hidden the usual page shows, unless something is pinned
      const sections = same || (none && !pins.length) ? plan.sections : none ? [] : cutSections(show, plan.columns);
      if (!pins.length) return sections;
      return [{ type: "grid", column_span: plan.columns, cards: [{ type: "custom:halcyon-devices-card", title: say("arrange.pinned"), entities: pins, tabs: false, search: false, columns: Math.min(6, plan.columns * 2, Math.max(3, pins.length)), rows: 0, grid_options: { columns: "full", rows: "auto" } }] }, ...sections];
    }
    // the usual layout: its sections, and its blocks one by one, each with an id that stays the same when the home changes
    static plan(config, hass) {
      config = { ...config };
      const hide = new Set(config.hide || []);
      const off = hideLabel, { areaOf, labelled, visible } = finder(hass, hide);
      for (const id of Object.keys(hass.states)) if (labelled(id)) hide.add(id);
      const all = Object.keys(hass.states).filter(visible);
      const of = (...domains) => all.filter((id) => domains.includes(id.split(".")[0]));
      const dc = (id) => hass.states[id]?.attributes.device_class;
      const name = (id) => hass.states[id]?.attributes.friendly_name || id;
      const C = (t, o) => ({ type: `custom:halcyon-${t}-card`, ...o });
      const full = { grid_options: { columns: "full", rows: "auto" } }, half = { grid_options: { columns: 12, rows: "auto" } }, quarter = { grid_options: { columns: 6, rows: "auto" } };

      const temps = of("sensor").filter((id) => dc(id) === "temperature"), hums = of("sensor").filter((id) => dc(id) === "humidity");
      const weather = of("weather")[0], climate = of("climate"), alarm = of("alarm_control_panel")[0], locks = of("lock");
      const scenes = of("scene", "script").slice(0, 6), players = of("media_player"), people = of("person");
      const vacuums = of("vacuum"), cals = of("calendar"), energy = of("sensor").find((id) => dc(id) === "energy"), power = of("sensor").find((id) => dc(id) === "power");
      const doors = doorsOf(hass, of("cover"), of("binary_sensor"));
      // the Security card shows six: up to three places are kept for garage doors and gates, however many locks there are
      const garage = doors.filter((id) => ["garage", "gate", "garage_door"].includes(dc(id))).slice(0, 3);
      const watch = [...new Set([...locks.slice(0, 6 - garage.length), ...garage, ...locks, ...doors])].slice(0, 6);
      // the air: CO2 and radon, which many integrations send without a device class
      const co2 = of("sensor").find((id) => dc(id) === "carbon_dioxide");
      const radon = of("sensor").find((id) => dc(id) === "radon" || /^(Bq\/m|pCi\/L)/i.test(hass.states[id].attributes.unit_of_measurement || ""));
      const energies = of("sensor").filter((id) => dc(id) === "energy");
      // a dropdown helper named like "House mode" becomes the Modes card's buttons
      const modeSel = of("input_select", "select").find((id) => /mode/i.test(id + " " + name(id)) && (hass.states[id].attributes.options || []).length > 1);
      // six devices of different kinds for the Home layout's panel
      const mix = (() => { const out = []; for (const d of ["climate", "fan", "media_player", "vacuum", "switch", "light", "cover", "lock", "humidifier"]) { const e = of(d).find((id) => !out.includes(id)); if (e) out.push(e); }
        for (const e of of("light", "switch", "fan", "cover", "lock")) if (out.length < 6 && !out.includes(e)) out.push(e); return out.slice(0, 6); })();

      // Rooms: Home Assistant's areas, each with its lights, switches, fans, covers and locks
      const ROOM = ["light", "switch", "fan", "cover", "lock", "humidifier", "valve", "media_player"];
      const ICON = { living: "mdi:sofa-outline", lounge: "mdi:sofa-outline", kitchen: "mdi:silverware-fork-knife", bed: "mdi:bed-outline", bath: "mdi:shower",
        office: "mdi:desk", study: "mdi:desk", garden: "mdi:flower-outline", garage: "mdi:garage", hall: "mdi:door", kid: "mdi:teddy-bear", dining: "mdi:table-chair" };
      const areas = Object.values(hass.areas || {});
      const order = config.areas ? config.areas.map((a) => areas.find((x) => x.area_id === a || x.name === a)).filter(Boolean) : areas;
      const mine = new Map(Object.entries(plain(config.rooms) ? config.rooms : {})), own = new Set(); // own: cards you wrote, left as they are
      const rooms = order.filter((a) => !off(a)).map((a) => {
        const { first = [], cards = [], ...opts } = mine.get(a.name) || mine.get(a.area_id) || {};
        const ents = all.filter((id) => areaOf(id) === a.area_id);
        // "Kitchen Lights" in the Kitchen card is just "Lights"
        const short = (id) => { const n = name(id), r = n.replace(new RegExp("^" + a.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*", "i"), "").trim();
          return r && r !== n ? r.charAt(0).toUpperCase() + r.slice(1) : null; };
        const lead = [].concat(first || []).map(item).filter((x) => hass.states[x.entity]), led = new Set(ids(lead));
        const devices = [...lead, ...ents.filter((id) => ROOM.includes(id.split(".")[0]) && !led.has(id)).map((id) => ({ entity: id }))].slice(0, Math.max(6, lead.length))
          .map((x) => (x.name || !short(x.entity) ? (Object.keys(x).length > 1 ? x : x.entity) : { ...x, name: short(x.entity) }));
        const more = [].concat(cards || []).filter(plain); more.forEach((c) => own.add(c));
        if (!devices.length && !more.length) return null;
        const key = Object.keys(ICON).find((k) => a.name.toLowerCase().includes(k));
        const icon = a.icon || ICON[key] || "mdi:home-outline";
        return { id: `room:${a.area_id}`, name: a.name, icon, cards: [C("room", { name: a.name, icon,
          temperature: ents.find((id) => dc(id) === "temperature"), humidity: ents.find((id) => dc(id) === "humidity"), entities: devices, ...half }), ...more].map((c) => (own.has(c) ? c : Object.assign(c, { room: opts }))) };
      }).filter(Boolean);
      if (!rooms.length) { // no areas yet: one card per kind of device
        for (const [label, icon, d] of [["Lights", "mdi:lightbulb-group-outline", ["light"]], ["Switches", "mdi:toggle-switch-outline", ["switch", "fan", "humidifier"]], ["Blinds and doors", "mdi:window-shutter", ["cover", "lock", "valve"]]]) {
          const e = of(...d).slice(0, 6); if (e.length) rooms.push({ id: `room:${label}`, name: label, icon, cards: [C("room", { name: label, icon, entities: e, ...half })] });
        }
      }

      // Blocks the layout is made of. config.sections picks which ones, in what order and how wide; config.cards adds options to them.
      const roomsAll = rooms;
      const B = {
        right_now: () => [C("right-now", { ...(config.areas ? { areas: config.areas } : {}), ...(config.hide?.length ? { hide: config.hide } : {}), ...full })],
        health: () => [C("health", { ...(config.areas ? { areas: config.areas } : {}), ...(config.hide?.length ? { hide: config.hide } : {}), ...full })],
        // (with rooms chosen the card leaves people out, unless it is told to show them)
        today: () => [C("today", { ...(config.areas ? { areas: config.areas, people: true } : {}), ...(config.hide?.length ? { hide: config.hide } : {}), ...full })],
        welcome: () => [C("welcome", { weather, entities: [temps[0], alarm, locks[0]].filter(Boolean), ...full })],
        modes: () => modeSel ? [C("modes", { entity: modeSel, ...full })] : scenes.length ? [C("modes", { entities: scenes, ...full })] : [],
        rooms: (o) => roomsAll.slice(o.from || 0, o.to ?? roomsAll.length), // blocks of their own, not cards
        weather: () => weather ? [C("weather", { entity: weather, ...half })] : [],
        climate: (o) => climate.slice(0, o.count || 1).map((e) => C("climate", { entity: e, ...half })),
        media: () => players.length ? [C("media", { entity: players.find((p) => hass.states[p].state === "playing") || players[0], ...full })] : [],
        people: () => people.length ? [C("people", { entities: people, ...half })] : [],
        security: () => alarm || locks.length || doors.length ? [C("security", { alarm, entities: watch, ...half })] : [],
        vacuum: () => vacuums.slice(0, 2).map((e) => C("vacuum", { entity: e, ...half })),
        sensors: () => [temps[0], hums[0], co2, radon].filter(Boolean).map((e) => C("sensor", { entity: e, ...quarter })),
        energy: () => energy ? [C("energy", { entity: energy, power, ...(energies.length > 1 ? { devices: energies.filter((e) => e !== energy).slice(0, 4) } : {}), ...half })] : [],
        agenda: () => cals.length ? [C("agenda", { entities: cals.slice(0, 3), ...half })] : [],
        devices: () => [C("devices", { title: "Devices", tabs: true, search: true, columns: 3, rows: 3, ...(hide.size ? { hide: [...hide] } : {}), ...full })],
        camera: () => of("camera").slice(0, 1).map((e) => C("camera", { entity: e, grid_options: { columns: "full", rows: 4 } })),
      };
      const DEFAULT = [
        { blocks: ["welcome", "modes", { rooms: { to: 2 } }], span: 2 },
        { blocks: ["weather", "climate"] },
        { blocks: ["media", { rooms: { from: 2 } }], span: 2 },
        { blocks: ["people", "security", "vacuum", "sensors"] },
        { blocks: ["energy", "agenda"] },
      ];
      // The Home layout, row by row: the greeting (8 of 12 columns) beside weather and modes, every device beside climate, then energy, camera and security.
      // Fixed heights keep the rows level: 7 rows of the grid each, weather 3 and modes 4.
      const R = (rows) => ({ grid_options: { columns: "full", rows } });
      // Without a Modes card (no mode helper, scenes or scripts yet) the weather takes its place, with the forecast, so both columns still end level.
      const wRows = B.modes().length ? 3 : 7, mRows = B.weather().length ? 4 : 7;
      const HOME = [
        { blocks: [{ welcome: { card: { media: players.slice(0, 4), ...R(7) } } },
          { devices: { card: { title: "All devices", style: "large", tabs: false, search: false, columns: 3, rows: 2, entities: mix, ...R(7) } } }], span: 2 },
        { blocks: [{ weather: { card: { forecast: wRows > 3, ...R(wRows) } } }, { modes: { card: { title: "Modes", columns: 2, ...R(mRows) } } },
          { climate: { card: { dial: "ticks", name: "Climate", ...R(7) } } }] },
        { blocks: [{ energy: { card: R(7) } }] },
        { blocks: [{ camera: { card: { title: "Camera", ...R(7) } } }] },
        { blocks: [{ security: { card: R(7) } }] },
      ];
      const arranged = !!config.sections;
      if (config.layout === "home" && !config.sections) config = { ...config, sections: HOME };
      // right_now, health and today: true put those cards above the layout, over its whole width (your own sections name the blocks themselves)
      const top = ["right_now", "health", "today"].filter((k) => config[k]);
      if (top.length && !arranged) config = { ...config, sections: [{ blocks: top, span: num(config.columns, 3) }, ...(config.sections || DEFAULT)] };
      const extra = config.cards || {};
      const sections = [], blocks = [], used = new Map();
      const add = (section, span, b) => { const n = (used.get(b.id) || 0) + 1; used.set(b.id, n); if (n > 1) b.id += `#${n}`; blocks.push({ ...b, section, span, keep: b.cards.some((c) => c.phone_head) }); return b.cards; };
      const ownBlock = (c) => ({ id: `card:${c.type}:${c.entity || c.title || c.name || ""}`, card: c, cards: [c] });
      for (const sdef of config.sections || DEFAULT) {
        const list = Array.isArray(sdef) ? sdef : sdef.blocks || [], at = sections.length, span = sdef.span || 1;
        const made = list.flatMap((b) => {
          if (typeof b === "object" && b.type) return [ownBlock(b)]; // any card, as written
          const [key, opts] = typeof b === "string" ? [b, {}] : Object.entries(b)[0];
          // the layout's own settings first, then yours from config.cards
          const finish = (c) => { if (own.has(c)) return c; const { room, ...x } = c; return { ...x, ...(opts?.card || {}), ...(extra[key] || {}), ...room }; };
          const got = B[key]?.(opts || {}) || [];
          return (key === "rooms" ? got : got.length ? [{ id: key, key, cards: got }] : []).map((x) => ({ ...x, cards: x.cards.map(finish) }));
        });
        if (!made.length) continue;
        const head = sdef.heading ? [{ id: `heading:${sdef.heading}`, name: sdef.heading, heading: true, cards: [{ type: "heading", heading: sdef.heading, heading_style: "title" }] }] : [];
        sections.push({ type: "grid", ...(span > 1 ? { column_span: span } : {}), cards: [...head, ...made].flatMap((b) => add(at, span, b)) });
      }
      if (config.extra?.length) { const at = sections.length; sections.push({ type: "grid", column_span: 2, cards: config.extra }); config.extra.forEach((c) => add(at, 2, ownBlock(c))); }
      return { title: config.title || "Home", columns: Math.max(1, Math.round(num(config.columns, 3))), sections, blocks, visible };
    }
  }
  // The same strategy with the Home layout, so it can be picked in Add dashboard without writing any YAML
  const BLOCK_ICON = { welcome: "mdi:hand-wave-outline", modes: "mdi:gesture-tap-button", weather: "mdi:weather-partly-cloudy", climate: "mdi:thermostat", media: "mdi:play-circle-outline", people: "mdi:account-multiple-outline",
    security: "mdi:shield-home-outline", vacuum: "mdi:robot-vacuum", sensors: "mdi:gauge", energy: "mdi:lightning-bolt-outline", agenda: "mdi:calendar-outline", devices: "mdi:view-grid-outline", camera: "mdi:cctv", right_now: "mdi:clock-check-outline", health: "mdi:heart-pulse", today: "mdi:home-clock-outline" };
  class HalcyonHomeStrategy extends HTMLElement {
    static getConfigElement() { return editorEl("halcyon-strategy-editor"); }
    static async generate(config, hass) { return HalcyonDashboardStrategy.generate({ layout: "home", ...config }, hass); }
  }
  // What the panel (halcyon-arrange.js) needs. blocks: the layout's blocks in the usual order, with a name to show
  const blockName = (b, h) => { const c = b.card, k = b.key && `arrange.block.${b.key}`; if (b.name) return b.name; if (k && has(k)) return say(`arrange.block.${b.key}`); const t = c?.type || b.cards[0].type || "";
    return String(c?.title || c?.name || c?.heading || h.states[c?.entity]?.attributes.friendly_name || (window.customCards || []).find((x) => `custom:${x.type}` === t)?.name?.replace(/^Halcyon | card$/g, "") || t.replace(/^custom:/, "")); };
  // ---------- Arrange my home on a dashboard with cards of its own, a page (view) at a time. A block is a section, with its cards
  // inside, or a card on a page without sections. Nothing there has an id, so a block goes by what it is about: a section by its
  // heading, a card by its type and its entity or title. Only what is drawn changes. The dashboard's configuration is never touched,
  // and in edit mode the page is everyone's, since Home Assistant saves a card by its place in it.
  const PAGES = ["sections", "masonry", "sidebar"];
  const text1 = (...all) => all.find((x) => typeof x === "string" && x) || "";
  const firstOf = (c) => { const e = [].concat(c.entities || [])[0]; return text1(c.entity, e, e?.entity); };
  const inCard = (c) => [].concat(c.cards || [], c.card || []).find(plain);
  const cardAbout = (c) => text1(c.entity, c.title, c.name, c.heading, firstOf(c)) || (inCard(c) ? `${inCard(c).type}:${cardAbout(inCard(c))}` : text1(c.content, c.url).slice(0, 60));
  const pageBlocks = (v) => {
    const used = new Map(), once = (id) => { const n = (used.get(id) || 0) + 1; used.set(id, n); return n > 1 ? `${id}#${n}` : id; };
    const block = (c, more) => ({ card: c, keep: JSON.stringify(c).includes('"phone_head":true'), ...more });
    const cards = (list) => (Array.isArray(list) ? list : []).filter(plain).map((c) => block(c, { id: once(`card:${c.type}:${cardAbout(c)}`), heading: c.type === "heading" }));
    if (v.type !== "sections") return cards(v.cards);
    return (Array.isArray(v.sections) ? v.sections : []).filter(plain).map((s) => {
      const all = cards(s.cards), head = all[0]?.heading ? all.shift() : null; // the heading at its top names the section and stays there
      return block(s, { id: once(`section:${text1(head?.card.heading, s.title, all[0]?.id)}`), head, inner: all });
    });
  };
  // the page (v: its configuration) as one person has it; the same object when nothing is different
  const arrangePage = (v, mine, h) => {
    if (!mine || !PAGES.includes(v.type)) return v;
    const hidden = new Set(mine.hidden), pins = mine.pins.filter(finder(h).visible), usual = pageBlocks(v);
    const left = (list) => {
      const by = new Map(list.map((b) => [b.id, b])), out = inOrder([...by.keys()], mine.order).map((id) => by.get(id)).filter((b) => b.keep || !hidden.has(b.id));
      if (out.length === list.length) return out;
      const kept = out.filter((b, i) => !b.heading || (out[i + 1] && !out[i + 1].heading)); return kept.some((b) => !b.heading) ? kept : []; // no heading over nothing
    };
    const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
    const show = left(usual).flatMap((b) => { if (!b.inner?.length) return [b.card]; const l = left(b.inner);
      return same(l, b.inner) ? [b.card] : l.length || b.card.sections?.length ? [{ ...b.card, cards: [...(b.head ? [b.head.card] : []), ...l.map((x) => x.card)] }] : []; });
    if (!pins.length && (!show.length || same(show, usual.map((b) => b.card)))) return v; // an empty page would be of no use
    const pinned = (columns) => ({ type: "custom:halcyon-devices-card", title: say("arrange.pinned"), entities: pins, tabs: false, search: false, columns, rows: 0 });
    if (v.type !== "sections") return { ...v, cards: [...(pins.length ? [pinned(2)] : []), ...show] };
    // as wide as the sections under it are together, so the page doesn't get more columns than it had
    const span = Math.max(1, Math.min(num(v.max_columns, 4), show.reduce((n, s) => n + num(s.column_span, 1), 0)));
    return { ...v, sections: [...(pins.length ? [{ type: "grid", column_span: span, cards: [{ ...pinned(Math.min(6, span * 2, Math.max(3, pins.length))), grid_options: { columns: "full", rows: "auto" } }] }] : []), ...show] };
  };
  const ownStrategy = (lovelace) => { const st = lovelace?.rawConfig?.strategy; return ["custom:halcyon", "custom:halcyon-home"].includes(st?.type) ? st : null; };
  // where a page's arrangement is kept, or "" where there is none: other panels, dashboards that aren't Halcyon's, the ready-made ones
  const pageKey = (view) => {
    const root = view.getRootNode?.().host, L = view.lovelace, v = L?.config?.views?.[view.index];
    if (!v || root?.getRootNode?.().host?.localName !== "ha-panel-lovelace" || ownStrategy(L) || window.__halcyonOwn?.(root) === false) return "";
    return `${L.urlPath || "lovelace"}/${text1(v.path, v.title) || view.index}`;
  };
  const pageAgain = (view) => () => { if (!view.lovelace?.editMode) view._initializeConfig(); };
  // Home Assistant's page element makes its configuration in _generateConfig, then draws it
  customElements.whenDefined("hui-view").then((cls) => {
    const P = (cls || customElements.get("hui-view"))?.prototype, make = P?._generateConfig, will = P?.willUpdate;
    if (!make || !P._initializeConfig || P.__halcyonArrange) return; // a Home Assistant that does it another way: every page is the usual one
    P.__halcyonArrange = true;
    P._generateConfig = async function (raw) {
      const key = pageKey(this), [v, mine] = await Promise.all([make.call(this, raw), key && !this.lovelace.editMode ? myArrangement(this.hass, key, pageAgain(this), true).catch(() => null) : null]);
      const now = this.lovelace?.config?.views?.[this.index]; if (now && now !== raw) return this._generateConfig(now); // changed while the answer was on its way
      this.__halcyonUsual = v; let out = v;
      if (key && !this.lovelace.editMode) try { out = arrangePage(v, mine, this.hass); } catch (e) { console.warn("Halcyon: this page couldn't be arranged your way.", e); }
      this.__halcyonMine = out !== v; return out;
    };
    P.willUpdate = function (ch) {
      const was = ch.get("lovelace"), L = this.lovelace; will?.call(this, ch);
      if (!was || !L || was.editMode === L.editMode || ch.has("index") || was.config.views[this.index] !== L.config.views[this.index]) return;
      const key = pageKey(this); if (L.editMode ? this.__halcyonMine : key && ARRANGED.get(`${this.hass?.user?.id}|${key}`) !== null) this._initializeConfig();
    };
    // a page that was drawn before this file was there
    const view = arrangeRoot()?.shadowRoot?.querySelector("hui-view"), key = view && !view.__halcyonUsual && pageKey(view);
    if (key) myArrangement(view.hass, key, pageAgain(view)).then((mine) => { if (mine) pageAgain(view)(); }).catch(() => {});
  });
  const blockLabel = (c, h) => text1(c.title, c.name, c.heading, h.states[c.entity]?.attributes.friendly_name, (window.customCards || []).find((x) => `custom:${x.type}` === c.type)?.name?.replace(/^Halcyon | card$/g, ""), h.states[firstOf(c)]?.attributes.friendly_name)
    || (inCard(c) ? blockLabel(inCard(c), h) : text1(c.type, c.strategy?.type).replace(/^custom:/, "").replace(/[-_]/g, " ").replace(/^./, (x) => x.toUpperCase()));
  // the blocks of a page for the panel, without what is only for other people
  const pageList = (v, h) => {
    const mayShow = (b) => conds(b.card.visibility).every((c) => c.condition !== "user" || meet(c, { h })), icon = (c) => text1(c.icon) || BLOCK_ICON[/^custom:halcyon-([a-z-]+)-card$/.exec(c.type || "")?.[1]?.replace(/-/g, "_")] || (c.type === "heading" ? "mdi:format-title" : "mdi:card-outline");
    const row = (b) => ({ id: b.id, name: blockLabel(b.card, h), icon: icon(b.card), entity: text1(b.card.icon) || !h.states[b.card.entity] ? "" : b.card.entity, keep: b.keep });
    return pageBlocks(v).filter(mayShow).map((b) => { if (!b.inner) return row(b); const inner = b.inner.filter(mayShow).map(row);
      return { ...row(b), name: text1(b.head?.card.heading, b.card.title) || inner.slice(0, 2).map((x) => x.name).join(", ") || blockLabel(b.card, h), icon: "mdi:view-grid-outline", inner }; });
  };
  const pinnable = (h, visible) => { const room = (id) => h.areas?.[h.entities?.[id]?.area_id || h.devices?.[h.entities?.[id]?.device_id]?.area_id]?.name || "";
    return Object.keys(h.states).filter((id) => [...DEVICE_DOMAINS, "scene", "script"].includes(id.split(".")[0]) && visible(id)).map((id) => ({ id, name: h.states[id].attributes.friendly_name || id, room: room(id) })).sort((a, b) => a.name.localeCompare(b.name)); };
  window.__halcyonArrange = { say, speak, read: readArranged, save: saveArranged, again: arrangeAgain, usual: usualWhile, inOrder,
    // what the panel arranges on the dashboard on screen (root: its hui-root): the ready-made page, or the open page of any other.
    // null where it can't: a page that is one card, or whose layout comes from another add-on
    page: (root) => {
      const A = window.__halcyonArrange, st = ownStrategy(root?.lovelace), path = location.pathname.split("/")[1]; if (st) return { key: path, blocks: (h) => A.blocks(st, h), devices: (h) => A.devices(st, h), again: () => arrangeAgain(path) };
      const view = root?.shadowRoot?.querySelector("hui-view"), key = view?.__halcyonArrange && pageKey(view), v = view?.__halcyonUsual || view?._config;
      return key && PAGES.includes(v?.type) && pageBlocks(v).length ? { key, own: true, blocks: (h) => pageList(v, h), devices: (h) => pinnable(h, finder(h).visible), again: pageAgain(view) } : null;
    },
    blocks: (st, h) => HalcyonDashboardStrategy.plan(st.type === "custom:halcyon-home" ? { layout: "home", ...st } : st, h).blocks.map((b) => ({ id: b.id, name: blockName(b, h), icon: b.icon || BLOCK_ICON[b.key] || (b.heading ? "mdi:format-title" : "mdi:card-outline"), keep: b.keep })),
    // every device a person can pin, by name; what the dashboard leaves out isn't offered
    devices: (st, h) => pinnable(h, HalcyonDashboardStrategy.plan(st, h).visible) };
  // halcyon-strategies.js has usually registered stand-ins already (Home Assistant waits only 5 seconds for a strategy);
  // they wait for these. Without it (the cards added by hand as a resource), these are registered themselves.
  window.__halcyonStrategies = { halcyon: HalcyonDashboardStrategy, "halcyon-home": HalcyonHomeStrategy };
  window.dispatchEvent(new Event("halcyon-strategies"));
  if (!customElements.get("ll-strategy-dashboard-halcyon")) customElements.define("ll-strategy-dashboard-halcyon", HalcyonDashboardStrategy);
  if (!customElements.get("ll-strategy-dashboard-halcyon-home")) customElements.define("ll-strategy-dashboard-halcyon-home", HalcyonHomeStrategy);
  window.customStrategies = window.customStrategies || [];
  if (!window.customStrategies.some((s) => s.type === "halcyon-home")) window.customStrategies.push({ type: "halcyon-home", strategyType: "dashboard", name: "Halcyon Home", description: "A greeting and every device on the left, weather, modes and climate on the right, then energy, camera and security in three columns.", documentationURL: `${DOCS}dashboards/home-layout.md` });
  if (!window.customStrategies.some((s) => s.type === "halcyon")) window.customStrategies.push({ type: "halcyon", strategyType: "dashboard", name: "Halcyon", description: "Your home in the Halcyon layout: welcome, weather, modes, a card for each room, climate, media and more.", documentationURL: `${DOCS}dashboards/README.md` });

  // For bug reports: Halcyon.report() in the browser console lists the versions, the browser and every Halcyon card on the
  // page with its config and the state of its entities, and copies it. Picture links, tokens, keys, passwords,
  // addresses, locations, links and IP addresses are left out, so the text is safe to paste into a public issue.
  const report = () => {
    const ha = document.querySelector("home-assistant"), h = ha?.hass;
    // A name is split into words ("Postal Code", "postalCode" and "postal_code" all give postal_code), and a word
    // has to match whole, so "mac" removes mac_address but leaves machine_state and macro alone.
    const norm = (k) => String(k).replace(/([a-z\d])([A-Z])/g, "$1_$2").replace(/[\s-]+/g, "_").toLowerCase();
    const secret = /(^|[^a-z0-9])(tokens?|password|passwd|secret|api_?key|auth|authorization|cookie|credentials?|entity_picture|latitude|longitude|location|gps|ssid|bssid|mac|ip|host|hostname|serial|email|stream_source|address|thoroughfare|postal_?code|zip|street|media_content_id|urls?|uri|webhook)([^a-z0-9]|$)/;
    // Values are checked too: a link, a token in text, or an IP address is removed whatever the setting is called.
    const risky = (v) => typeof v === "string" && /:\/\/|token=|[?&](auth|key|sig|signature|api_?key)=|\b\d{1,3}(\.\d{1,3}){3}\b/i.test(v);
    const clean = (o) => JSON.parse(JSON.stringify(o ?? null, (k, v) => (k && secret.test(norm(k))) || risky(v) ? "(removed)" : v));
    // A phone's geocoded location sensor holds the street address in its state, so such a sensor keeps only its name.
    const place = (id, a) => /geocoded/.test(id) || Object.keys(a || {}).some((k) => /(^|_)(thoroughfare|postal_code|locality|iso_country_code)$/.test(norm(k)));
    const entity = (id) => {
      const st = h?.states[id];
      if (!st) return `${id}: (missing)`;
      const platform = h.entities?.[id]?.platform;
      const body = place(id, st.attributes) ? { state: "(removed, an address)", attributes: { friendly_name: st.attributes?.friendly_name }, platform }
        : { state: st.state, attributes: st.attributes, platform };
      return `${id}: ${JSON.stringify(clean(body))}`;
    };
    const cards = [];
    const walk = (root) => { for (const el of root.querySelectorAll("*")) { if (el.localName.startsWith("halcyon-") && el._c) cards.push(el); if (el.shadowRoot) walk(el.shadowRoot); } };
    walk(document);
    const theme = h?.selectedTheme?.theme || h?.themes?.default_theme;
    const lines = ["### Setup", "",
      `- Halcyon: ${new URL(import.meta.url).searchParams.get("v") || "?"}`, `- Home Assistant: ${h?.config?.version || "?"}`,
      `- Browser: ${navigator.userAgent}`, `- Screen: ${innerWidth}x${innerHeight} at ${devicePixelRatio}x, ${matchMedia("(pointer: coarse)").matches ? "touch" : "mouse"}`,
      `- Theme: ${theme || "default"}, ${h?.themes?.darkMode ? "dark" : "light"}`, `- Page: ${location.pathname}`, `- Halcyon UI off here: ${(() => { try { return localStorage.getItem("halcyon-ui-off") ? "yes" : "no"; } catch { return "can't tell, this browser blocks storage"; } })()}`, ""];
    for (const c of cards) {
      const ent = [...new Set((c._showing || c._deps)?.call(c) || [])].filter(Boolean).slice(0, 20);
      lines.push(`### ${c.localName}`, "", "```yaml", "# config", JSON.stringify(clean(c._c), null, 2), "# entities",
        ...ent.map(entity), "```", "");
    }
    if (!cards.length) lines.push("No Halcyon cards on this page.");
    const text = lines.join("\n");
    // The clipboard is missing on plain http pages, and Chrome refuses it while the console has focus. Say so, and
    // print the report so it can be copied by hand, instead of leaving whatever was on the clipboard to be pasted.
    const failed = () => {
      console.warn("Halcyon: the report could not be copied (the page is on plain http, or the console has focus). Run copy(Halcyon.report()) instead, or select the text below and copy it.");
      console.log(text);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => console.info("Halcyon: the report is copied. Paste it into the issue."), failed);
    else failed();
    return text;
  };

  // ---------- Network: download and upload now, ping, speed test and data used, small or as a whole page (halcyon-card-network.js)
  class NetworkCard extends cardFile("network") {
    static getStubConfig(hass) {
      const rates = stub(hass, ["sensor"], (s) => s.attributes.device_class === "data_rate");
      return { type: "custom:halcyon-network-card", download: rates.find((i) => /down|recv|receiv|in\b/i.test(i)) || rates[0], upload: rates.find((i) => /up|sent|send|out\b/i.test(i)) || rates[1] };
    }
    _check(c) { if (!c.download) throw new Error("Pick a download speed sensor"); }
    getGridOptions() { return this._c?.detail ? { columns: "full", rows: "auto" } : { columns: 6, rows: 4, min_columns: 6, min_rows: 3 }; }
    getCardSize() { return this._c?.detail ? 12 : 4; }
  }

  // ---------- Page: a whole page in two panels, any card large on the left and a device panel on the right (halcyon-card-page.js)
  class PageCard extends cardFile("page") {
    static getStubConfig(hass) { const cam = stub(hass, ["camera"])[0];
      return { type: "custom:halcyon-page-card", title: "Camera", icon: "mdi:cctv", entity: cam, card: { type: "picture-entity", entity: cam, show_name: false, show_state: false } }; }
    getGridOptions() { return { columns: "full", rows: "auto" }; }
    getCardSize() { return 12; }
  }

  // ---------- Glance screen: after some minutes without a touch, a wall tablet shows only the time, the date, the weather and
  // what needs a look. Off until you turn it on: in the theme menu for one device, or with halcyon_glance: { minutes } in a
  // dashboard's YAML, which counts in kiosk mode only, so phones that open the same dashboard never get it.
  const GLANCE = "halcyon-glance";
  const glanceRoot = () => ["home-assistant-main", "ha-panel-lovelace", "hui-root"].reduce((el, tag) => el?.shadowRoot?.querySelector(tag), document.querySelector("home-assistant"));
  // the dashboard's own halcyon_glance, on top of what its Welcome card already lists under phone_now
  const glanceConf = (root) => {
    const L = root?.lovelace, own = [L?.rawConfig?.halcyon_glance, L?.config?.halcyon_glance].find(plain) || {};
    const find = (x) => { if (!x || typeof x !== "object") return null; if (x.type === "custom:halcyon-welcome-card") return x;
      for (const v of Object.values(x)) { const hit = find(v); if (hit) return hit; } return null; };
    const w = find(L?.config?.views) || {}, pn = plain(w.phone_now) ? w.phone_now : {};
    const { alerts, offline, notes, comfort, inside } = pn;
    return { weather: w.weather, alerts, offline, notes, comfort, inside, ...own };
  };
  // minutes until it shows: this device's own choice, else the dashboard's while in kiosk mode; 0 is off
  const glanceMinutes = (c) => {
    let own = null; try { own = localStorage.getItem(GLANCE); } catch {}
    return Math.max(0, own != null ? num(own, 0) : "halcyonKiosk" in document.documentElement.dataset ? num(c.minutes, 0) : 0);
  };
  const clockMin = (v, d) => { if (typeof v === "number") return v; const m = /^(\d{1,2}):(\d{2})$/.exec(v || ""); return m ? +m[1] * 60 + +m[2] : d; }; // "22:30", or the minutes YAML may make of it
  class HalcyonGlance extends HalcyonCard {
    _deps() { const c = this._c; return [c.weather, c.inside, c.comfort?.climate, ...ids(c.alerts), ...(c.alerts || []).map((a) => a?.while?.entity), ...ids(c.offline)].filter(Boolean); }
    _extra() { const d = new Date(); return [d.getHours(), d.getMinutes(), this._fc?.[0]?.temperature, this._rp, this._updates(), this.hasAttribute("night")].join("|"); }
    _updates() { return statesOf(this._h, "update").filter((x) => x.state === "on").length; }
    // every minute the picture moves a few pixels along a slow curve, so no part of the screen shows the same thing for hours
    _tick(hass) {
      const now = new Date(), min = now.getHours() * 60 + now.getMinutes(), from = clockMin(this._c.night_from, 1320), to = clockMin(this._c.night_to, 420);
      this.toggleAttribute("night", this._c.dim !== false && (from <= to ? min >= from && min < to : min >= from || min < to));
      this.parentElement?.toggleAttribute("data-night", this.hasAttribute("night"));
      const n = Math.floor(now / 60000);
      this.style.transform = `translate(${Math.round(24 * Math.sin(n / 5))}px, ${Math.round(18 * Math.sin(n / 7))}px)`;
      this.hass = hass;
    }
    disconnectedCallback() { super.disconnectedCallback(); this._fcSub?.then((u) => u()).catch(() => {}); this._fcSub = null; }
    _html() {
      const c = this._c, h = this._h, w = this._s(c.weather), now = new Date(), lang = h.locale?.language || navigator.language;
      if (w && !this._fcSub && h.connection) {
        this._fcSub = h.connection.subscribeMessage((m) => { this._fc = m.forecast; this._paint(); }, { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: c.weather });
        this._fcSub.catch(() => {});
      }
      askRepairs(this);
      const time = new Intl.DateTimeFormat(lang, hm(h)).formatToParts(now).map((x) => (x.type === "dayPeriod" ? `<small>${esc(x.value)}</small>` : esc(x.value.trim()))).join(""); // its margin is the space before am or pm
      const f = this._fc?.[0], inside = num(this._s(c.inside)?.state, num(this._s(c.comfort?.climate)?.attributes.current_temperature));
      const rows = attention(this, c, inside), top = rows.slice(0, innerHeight < 520 ? 2 : 5);
      return `<div class="gl"><time class="disp">${time}</time><div class="gd">${esc(now.toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" }))}</div>
        ${w && !["unavailable", "unknown"].includes(w.state) ? `<div class="gw"><ha-icon icon="${WX_ICON[w.state] || "mdi:weather-cloudy"}"></ha-icon><b>${fmt(num(w.attributes.temperature), 0)}°</b><span>${esc(wx(w.state))}${f?.temperature != null ? ` · ${f.templow != null ? say("weather.hi_lo", { hi: fmt(num(f.temperature), 0), lo: fmt(num(f.templow), 0) }) : say("weather.hi", { hi: fmt(num(f.temperature), 0) })}` : ""}</span></div>` : ""}
        ${top.length ? `<ul>${top.map((x) => `<li class="${x.cls}"><ha-icon icon="${x.icon}"></ha-icon><span>${x.label}</span>${x.value ? `<b>${x.value}</b>` : ""}</li>`).join("")}${rows.length > top.length ? `<li class="rest">${say("glance.more", { n: rows.length - top.length })}</li>` : ""}</ul>` : ""}</div>`;
    }
  }
  HalcyonGlance.css = `
    :host { transition:transform 4s ease-in-out; color:var(--halcyon-text, var(--primary-text-color)); }
    ha-card { height:100%; background:none; border:0; box-shadow:none; border-radius:0; backdrop-filter:none; -webkit-backdrop-filter:none; color:inherit; }
    .gl { height:100%; box-sizing:border-box; padding:40px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; text-align:center; font-family:var(--halcyon-font, inherit); }
    time { font-size:clamp(88px, min(24vw, 38vh), 300px); line-height:1; font-family:var(--halcyon-number-font, var(--halcyon-font-display, inherit)); font-weight:calc(var(--halcyon-number-weight, 500) + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; white-space:nowrap; } time small { font-size:.28em; margin:0 .4em; }
    .gd { font-size:clamp(20px, 3vw, 34px); }
    .gw { display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:4px 12px; margin-top:8px; font-size:clamp(17px, 2.2vw, 24px); --mdc-icon-size:1.5em; } .gw b { font-size:1.3em; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    ul { list-style:none; margin:clamp(12px, 4vh, 40px) 0 0; padding:0; display:grid; grid-template-columns:minmax(0, 1fr); gap:10px; max-width:min(560px, 100%); font-size:clamp(16px, 1.8vw, 20px); --mdc-icon-size:1.3em; }
    li { display:flex; align-items:center; gap:12px; text-align:left; } li span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } li b { font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:60%; }
    li.warn ha-icon { color:var(--halcyon-warn-text, var(--warning-color)); } .rest { justify-content:center; }
    /* at night: white on black at half strength, 5 to 1, with no colour that lights up a dark room */
    :host([night]) { color:#fff; opacity:.5; } :host([night]) li.warn ha-icon { color:inherit; }
    @media (prefers-reduced-motion:reduce) { :host { transition:none; } }
  `;
  customElements.define("halcyon-glance", HalcyonGlance);
  let touched = Date.now(), glanceOpen = null;
  for (const type of ["pointerdown", "pointermove", "keydown", "wheel"]) window.addEventListener(type, () => { touched = Date.now(); }, { capture: true, passive: true });
  const glance = () => {
    const ha = document.querySelector("home-assistant"), root = glanceRoot();
    if (!ha?.hass || glanceOpen) return;
    const c = glanceConf(root);
    c.weather ??= Object.keys(ha.hass.states).find((id) => id.startsWith("weather."));
    // pop-ups left open would keep working, and streaming, behind it
    cvPops().forEach((p) => p.shadowRoot?.querySelector("dialog")?.close());
    // a dialog covers everything and takes the touch that wakes the screen, so that touch never presses what is under it
    const d = glanceOpen = document.createElement("dialog"), el = document.createElement("halcyon-glance");
    d.className = "halcyon-glance"; d.setAttribute("aria-label", say("glance.label"));
    d.innerHTML = `<style>dialog.halcyon-glance { width:100vw; height:100vh; height:100dvh; max-width:none; max-height:none; margin:0; padding:0; border:0; outline:0; overflow:hidden; cursor:none; touch-action:none; user-select:none; -webkit-user-select:none;
      background:var(--halcyon-bg, var(--primary-background-color)); } dialog.halcyon-glance[data-night] { background:#000; }</style>`;
    el.setConfig({ ...c, type: "custom:halcyon-glance" });
    d.append(el); document.body.append(d); d.showModal();
    const wake = ids([].concat(c.wake || [])), lit = (id) => ha.hass.states[id]?.state === "on", was = new Set(wake.filter(lit));
    const tick = () => { for (const id of wake) if (!lit(id)) was.delete(id); else if (!was.has(id)) return d.close(); el._tick(ha.hass); };
    const timer = setInterval(tick, 1000);
    d.addEventListener("click", () => d.close());
    d.addEventListener("keydown", (ev) => { ev.preventDefault(); d.close(); });
    for (const type of ["pointerup", "pointercancel"]) d.addEventListener(type, () => setTimeout(() => d.close(), 350)); // a swipe ends without a click
    d.addEventListener("close", () => { clearInterval(timer); d.remove(); glanceOpen = null; touched = Date.now(); });
    tick();
  };
  setInterval(() => {
    if (glanceOpen || document.hidden || document.fullscreenElement) return;
    const root = glanceRoot(), L = root?.lovelace;
    if (!L || L.editMode) { touched = Date.now(); return; } // only over a dashboard, and never while you edit it
    const c = glanceConf(root), min = glanceMinutes(c); if (!min) return;
    // a motion or presence sensor that is on keeps the dashboard awake, and counts from when it went off
    const states = document.querySelector("home-assistant").hass?.states || {};
    for (const id of ids([].concat(c.wake || []))) { const s = states[id]; if (s?.state === "on") touched = Date.now(); else if (s?.state === "off") touched = Math.max(touched, Math.min(Date.now(), Date.parse(s.last_changed) || 0)); }
    if (Date.now() - touched >= min * 60000) glance();
  }, 5000);

  // ---------- Canvas: a card you arrange yourself (halcyon-card-canvas.js). Here is where its pieces go on a wide card, which its
  // size follows from, and what fluid cards and halcyon-shapes.js use of it too. at: [column, row, width, height], in cells
  const CV = { cols: 12, row: 40, gap: 8, pad: 22, popPad: 12, narrow: 480 }; // pad: the same space inside as the Energy and other cards; popPad: in a pop-up, which has its own
  // sizes that grow with a card whose pieces are placed freely: --hu is what one pixel is on it (see CV_HU in halcyon-card-canvas.js)
  const cvU = (n) => `calc(${n} * var(--hu, 1px))`, cvPx = (css) => css.replace(/@(?:container|media)[^{]*|(-?[\d.]+)px/g, (m, n) => (n ? `calc(${n} * max(.8px, var(--hu, 1px)))` : m));
  const cvFree = (c) => c?.layout === "free", CV_FULL = 560, CV_SPAN = CV_FULL - 2 * CV.pad + CV.gap; // the width at which a cell is as big as on the grid
  const cvAt = (a, free) => { if (!Array.isArray(a) || a.length !== 4) return null;
    if (free) { const v = a.map((n) => Math.round((+n || 0) * 100) / 100); return [v[0], Math.max(-1, v[1]), Math.max(0.3, v[2]), Math.max(0.3, v[3])]; }
    const v = a.map((n) => Math.max(0, Math.round(+n || 0))); v[2] = Math.max(1, v[2]); v[3] = Math.max(1, v[3]); return v; };
  const cvInside = (a, cols, free) => { const e = free ? (cols * CV.pad) / CV_SPAN : 0; a[2] = Math.min(a[2], cols + 2 * e); a[0] = Math.max(-e, Math.min(a[0], cols + e - a[2])); return a; };
  const cvCols = (c) => Math.min(24, Math.max(4, Math.round(num(c?.columns, CV.cols))));
  const cvRow = (c) => ({ compact: 32, normal: 40, roomy: 52 })[c?.rows] || Math.min(120, Math.max(20, num(c?.row_height, CV.row)));
  // a picture used as the card's background lies under the whole card: it takes no cells, so pieces can go anywhere on it
  const cvBack = (p) => p?.type === "picture" && !!p.card_background, CV_NONE = [0, 0, 0, 0];
  const cvRowRoom = (p) => p?.type === "room" && p.layout === "row"; // a room as a row of a list, not a shape on a map
  // how many rows a card has: what its pieces need, or more when it is asked to be taller (min_rows). Only a picture: five
  const cvRows = (c, at) => { const n = at.reduce((m, a) => Math.max(m, a[1] + a[3]), 0), least = Math.max(1, Math.min(60, Math.round(num(c?.min_rows, (c?.pieces || []).length && c.pieces.every(cvBack) ? 5 : 1))));
    return cvFree(c) && c.min_rows != null && n <= least + CV.pad / (cvRow(c) + CV.gap) ? least : Math.max(n, least); }; // (placed freely, one may reach the bottom edge as well)
  // where each piece goes on a wide card, filling the first free spot for a piece with no place yet
  const cvWide = (pieces, cols, loose) => {
    const out = [], taken = [];
    const free = (x, y, w, h) => !taken.some(([a, b, c, d]) => x < a + c && a < x + w && y < b + d && b < y + h);
    for (const p of pieces) {
      if (cvBack(p)) { out.push([...CV_NONE]); continue; }
      let at = cvAt(p?.at, loose);
      if (!at) { const w = Math.min(cols, ({ name: cols, text: cols, slider: cols, graph: cols, part: cols, card: cols, choice: cols, bars: cols, switch: cols, switcher: cols, room: cvRowRoom(p) ? cols : cols / 2, picture: cols / 2 })[p?.type] || cols / 2), h = ({ player: 6, callout: 3, room: cvRowRoom(p) ? 2 : 1, shape: 4, table: 4, progress: 2, loader: 2, graph: 3, part: 4, card: 4, picture: 4, reading: 2, button: 2, clock: 2, weather: 3, bars: 3 })[p?.type] || 1;
        let y = 0, x = 0; for (;; y++) { for (x = 0; x + w <= cols && !free(x, y, w, h); x++); if (x + w <= cols) break; } at = [x, y, w, h]; }
      cvInside(at, cols, loose); out.push(at); taken.push(at);
    }
    return out;
  };
  // colours by name follow the theme; anything else is taken as a CSS colour
  const CV_COLORS = ["accent", "blue", "cyan", "teal", "green", "yellow", "orange", "red", "purple"];
  const cvColor = (v) => { const s = cssVal(v); if (!s) return ""; if (s === "accent") return "var(--halcyon-accent, var(--primary-color))"; return CV_COLORS.includes(s) ? `var(--halcyon-${s})` : s; };
  const CV_FONTS = { rounded: "ui-rounded, 'SF Pro Rounded', 'Nunito', system-ui, sans-serif", serif: "ui-serif, Georgia, 'Times New Roman', serif", mono: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
    narrow: "'Roboto Condensed', 'Arial Narrow', sans-serif-condensed, sans-serif", hand: "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive" };
  const CV_FOCUS = ["top left", "top", "top right", "left", "center", "right", "bottom left", "bottom", "bottom right"];
  // what a slider moves, by the kind of device: [value now, min, max, step, service, data for a value]
  const cvSlide = (s) => {
    if (!s) return null; const d = s.entity_id.split(".")[0], a = s.attributes, id = s.entity_id;
    if (d === "light") return [s.state === "on" ? Math.round(num(a.brightness, 255) / 2.55) : 0, 0, 100, 1, (v) => (v > 0 ? ["light.turn_on", { entity_id: id, brightness_pct: v }] : ["light.turn_off", { entity_id: id }]), "%"];
    if (d === "cover") return [num(a.current_position, s.state === "open" ? 100 : 0), 0, 100, 1, (v) => ["cover.set_cover_position", { entity_id: id, position: v }], "%"];
    if (d === "valve") return [num(a.current_position, s.state === "open" ? 100 : 0), 0, 100, 1, (v) => ["valve.set_valve_position", { entity_id: id, position: v }], "%"];
    if (d === "media_player") return [Math.round(num(a.volume_level, 0) * 100), 0, 100, 1, (v) => ["media_player.volume_set", { entity_id: id, volume_level: v / 100 }], "%"];
    if (d === "fan") return [s.state === "on" ? num(a.percentage, 0) : 0, 0, 100, num(a.percentage_step, 1), (v) => ["fan.set_percentage", { entity_id: id, percentage: v }], "%"];
    if (d === "number" || d === "input_number") return [num(s.state, 0), num(a.min, 0), num(a.max, 100), num(a.step, 1), (v) => [`${d}.set_value`, { entity_id: id, value: v }], a.unit_of_measurement || ""];
    if (d === "climate" || d === "water_heater") return [num(a.temperature, num(a.min_temp, 7)), num(a.min_temp, 7), num(a.max_temp, 35), num(a.target_temp_step, 0.5), (v) => [`${d}.set_temperature`, { entity_id: id, temperature: v }], "°"];
    if (d === "humidifier") return [num(a.humidity, 50), num(a.min_humidity, 0), num(a.max_humidity, 100), 1, (v) => ["humidifier.set_humidity", { entity_id: id, humidity: v }], "%"];
    return null;
  };
  // a picture's own outline, or a room's: corners in percent of its space
  const cvPoly = (v) => { const q = (Array.isArray(v) ? v : []).filter((x) => Array.isArray(x) && x.length === 2 && x.every((n) => Number.isFinite(+n))).map((x) => x.map((n) => Math.min(100, Math.max(0, +n)))); return q.length >= 3 ? q : null; };
  // every open pop-up: a designed one sits inside Home Assistant's own element, where its icons can follow each device's state
  const cvPops = () => [...document.querySelectorAll("halcyon-popup"), ...(document.querySelector("home-assistant")?.shadowRoot?.querySelectorAll("halcyon-popup") || [])];

  // the card itself is in halcyon-card-canvas.js
  class CanvasCard extends cardFile("canvas") {
    static getStubConfig(hass) {
      const light = stub(hass, ["light"])[0], temp = stub(hass, ["sensor"], isTemp)[0], pieces = [{ type: "name", text: "My card", at: [0, 0, 12, 1] }];
      if (temp) pieces.push({ type: "reading", entity: temp, at: [0, 1, light ? 6 : 12, 2], size: "l" });
      if (light) pieces.push({ type: "button", entity: light, at: [temp ? 6 : 0, 1, temp ? 6 : 12, 2] }, { type: "slider", entity: light, at: [0, 3, 12, 1] });
      return { type: "custom:halcyon-canvas-card", fluid: true, pieces };
    }
    _check(c) { if (c.pieces != null && !Array.isArray(c.pieces)) throw new Error("pieces: a list of pieces"); }
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 3 }; }
    getCardSize() { const p = this._c?.pieces || [], rows = cvRows(this._c, cvWide(p, cvCols(this._c), cvFree(this._c))); return Math.max(1, Math.ceil((rows * (cvRow(this._c) + CV.gap)) / 50)); }
  }

  // What the files read later use of this one: the editors, the cards with a file of their own and the rest. A page that was open while
  // Halcyon was updated has this file as it was, and gets the others as they are now. One that looks for something this one hasn't got
  // says so at once (cardFile shows it, and Home Assistant in Edit card), instead of failing in the middle of a card
  window.__halcyonShared = new Proxy({ get cvB() { return cvB; }, hourOf, fmt, hm, ids, item, say, wx, WX_ICON, cssVal, gradCss, gradInk, gradMuted, cvBasic, privacyNeeds, meets, timed, inPreview,
    editorEl, HalcyonCard, carbonScale, EnergyCard, CTL_MODE, CTL_FAN, CTL_SWING, CTL_PRESET, label, icn, popup, cvPx, cvU, cvInside,
    CV_NONE, cvPops, wattsOf,
    CLIPS, wxClip, partOfDay, esc, num, hexOf, inkFor, px, BUSY_DEF, isObj, PLAYERS, FAV_TYPES, word, landKey, popupHost, idOf, plain, OBJ, TXT, BOOL,
    IC, NUM, ENT, SEL, LIST, GROUP, groupOf, hex6, KINDS, CV, cvAt, cvCols, cvRow, cvBack, cvRows, cvWide, cvFree, CV_FULL,
    CV_COLORS, cvColor, CV_FOCUS, cvRowRoom, cvPoly, gradOf, cvSlide, CV_FONTS,
    cssUrl, has, word2, countAll, statesOf, meet, cardList, camUrl, camWhy, CamFeed, CAM_CSS, WelcomeCard, moveText, moveButtons,
    MOVE_BTN_CSS, JOIN_CSS, favIds, FAV_CSS, FavoritesCard, TIP_CSS, BENTO_CSS, carbonLimits, carbonLevel, grams, pctOf, carbonOf,
    SWITCHABLE, keyMap, pressKey, tvNeeds, ART, ROW, bring },
  { get(all, k) { if (typeof k === "string" && !(k in all)) throw Object.assign(new Error(`${say("oops.old")}. ${say("oops.old_help")} (${k})`), { old: true }); return all[k]; } });

  // Building blocks for your own cards: class MyCard extends Halcyon.Card { _deps() { ... } _html() { ... } }
  window.Halcyon = { ...(window.Halcyon || {}), Card: HalcyonCard, popup, glance, report, strings, BASE, SKY, esc, fmt, num, partOfDay, WX_TEXT, WX_ICON, _cardFiles: CARD_FILES, // (for the tests)
    _camera: { Feed: CamFeed, wait: camWait, reason: camReason, key: camKey, html: camHtml, why: camWhy } }; // (only for tests/camera_states.mjs)

  // ---------- Diagram: boxes in a tree joined by lines, such as a home map of your network (halcyon-card-diagram.js)
  class DiagramCard extends cardFile("diagram") {
    static getStubConfig(hass) {
      const net = stub(hass, ["binary_sensor"], (s) => s.attributes.device_class === "connectivity");
      return { type: "custom:halcyon-diagram-card", title: "Home map", icon: "mdi:sitemap-outline",
        nodes: [{ name: "Internet", icon: "mdi:web", ...(net[0] ? { entity: net[0] } : {}), children: [{ name: "Router", icon: "mdi:router-wireless", children: [{ name: "Server", icon: "mdi:server" }, { name: "Devices", icon: "mdi:devices" }] }] }] };
    }
    _check(c) { if (c.nodes != null && !Array.isArray(c.nodes)) throw new Error("nodes: a list of boxes"); if (c.view != null && !["list", "canvas"].includes(c.view)) throw new Error("view: list or canvas"); }
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
    getCardSize() { return 8; }
  }

  // ---------- Weather backdrop: the Weather card as words and icons only, with its film behind the top of the whole dashboard
  // How is in halcyon-weather-backdrop.js, read by the first one on a page. The card waits for it, so its box never flashes up
  let wbd = null, wbdL = null;
  class WeatherBackdropCard extends WeatherCard {
    static getStubConfig(hass) { return { ...super.getStubConfig(hass), type: "custom:halcyon-weather-backdrop-card" }; }
    connectedCallback() {
      super.connectedCallback(); if (wbd) return;
      this.style.visibility = "hidden";
      wbdL ||= import(besideThis("halcyon-weather-backdrop.js")).then((m) => { wbd = m; }, () => { wbdL = null; }); // without it the film stays in the card
      wbdL.then(() => { this._film(); this.style.visibility = ""; });
    }
    disconnectedCallback() { super.disconnectedCallback(); wbd?.leave(this); }
    _film() { if (wbd) wbd.film(this, () => super._film()); else super._film(); }
    _art() { return this._c.color_icons ? wxDrawn(this, !!wbd?.light(this)) : ""; }
  }

  const CARDS = [
    ["halcyon-welcome-card", WelcomeCard, "Halcyon Welcome", "A greeting with the date or a clock, a summary of your home and a few chips, on a sky that follows the time of day."],
    ["halcyon-welcome-glass-card", WelcomeGlassCard, "Halcyon Welcome glass", "The Welcome card with a glass edge, a sky as light as you like, and small readings that can stay away until something is going on."],
    ["halcyon-right-now-card", RightNowCard, "Halcyon Right now", "Only what matters at this moment: a door left open, the washing machine, the lights that are on, what plays. One calm line when nothing goes on."],
    ["halcyon-health-card", HealthCard, "Halcyon Health", "One line that says whether everything at home is working. When something isn't, a tap lists the devices that are offline, the batteries that run low, a backup that failed and Home Assistant's repairs, with what to try."],
    ["halcyon-today-card", TodayCard, "Halcyon Today", "A short list of what happened at home today: who came home, doors that opened, the alarm, a washing machine that finished."],
    ["halcyon-weather-card", WeatherCard, "Halcyon Weather", "Today's weather on a matching sky, and the next five days."],
    ["halcyon-weather-backdrop-card", WeatherBackdropCard, "Halcyon Weather backdrop", "The weather without a box: its film runs behind the top of the whole dashboard."],
    ["halcyon-room-card", RoomCard, "Halcyon Room", "A room's temperature and humidity, with a toggle for each device."],
    ["halcyon-climate-card", ClimateCard, "Halcyon Climate", "A dial for a thermostat or air conditioner, with its modes."],
    ["halcyon-shutters-card", ShuttersCard, "Halcyon Shutters", "A room's shutters, blinds or curtains on one dial: up, stop and down for all of them, presets, and a row for each."],
    ["halcyon-media-card", MediaCard, "Halcyon Media", "What's playing, with artwork, progress, controls and volume."],
    ["halcyon-favorites-card", FavoritesCard, "Halcyon Favourites", "Pictures of your favourite playlists, stations and albums; a tap asks which speaker plays it."],
    ["halcyon-modes-card", ModesCard, "Halcyon Modes", "Big one-tap buttons for scenes, scripts and switches."],
    ["halcyon-energy-card", EnergyCard, "Halcyon Energy", "Today's and this week's energy use, with a bar for each day."],
    ["halcyon-energy-tips-card", EnergyTipsCard, "Halcyon Energy tips", "Your energy use, and tips to use less or pay less, worked out from your own history by fixed rules."],
    ["halcyon-sensor-card", SensorCard, "Halcyon Sensor", "A value with a line of the last hours."],
    ["halcyon-page-card", PageCard, "Halcyon Page", "A whole page: any card large on the left under a header, and a panel of hints, tiles, buttons and bars on the right."],
    ["halcyon-people-card", PeopleCard, "Halcyon People", "Who is home and who is away."],
    ["halcyon-security-card", SecurityCard, "Halcyon Security", "The alarm with arm buttons, and your locks, doors and windows."],
    ["halcyon-light-card", LightCard, "Halcyon Light", "A big brightness slider and a few colours for one light."],
    ["halcyon-agenda-card", AgendaCard, "Halcyon Agenda", "The next events from your calendars."],
    ["halcyon-todo-card", TodoCard, "Halcyon To-do", "A to-do or shopping list: tap an item to tick it off, type to add one, and find the done ones behind a tap."],
    ["halcyon-devices-card", DevicesCard, "Halcyon Devices", "Every device in one panel, with a tab for each room and a search field."],
    ["halcyon-camera-card", CameraCard, "Halcyon Camera", "A camera still that refreshes while it is on screen; tap for the live view."],
    ["halcyon-adaptive-card", AdaptiveCard, "Halcyon Adaptive", "Everything for one device, worked out from what it has: its controls, readings as colour tiles, settings as buttons and alerts while they hold. Change any of it."],
    ["halcyon-remote-card", RemoteCard, "Halcyon Remote", "A TV remote: arrows, OK, back, home, volume, power and app buttons, for Android TV, Apple TV, Roku, Samsung, Sony and LG."],
    ["halcyon-network-card", NetworkCard, "Halcyon Network", "Download and upload now with a line of the last hours, ping, speed test and data used. Make it a whole network page with detail: true."],
    ["halcyon-diagram-card", DiagramCard, "Halcyon Diagram", "Boxes in a tree joined by lines that draw themselves, such as a home map of your network: each box can show if its device is up, readings, boxes inside it and a list of items."],
    ["halcyon-canvas-card", CanvasCard, "Halcyon Canvas", "Build your own card: drag names, readings, buttons, sliders, graphs and parts of a device's panel wherever you want them, with no code."],
    ["halcyon-vacuum-card", VacuumCard, "Halcyon Vacuum", "A robot vacuum's status, battery and buttons."],
  ];
  // Style options a card has nothing to show with: left out of its editor
  WelcomeCard.editParts = [["ha-card h1", "name"], [".top > p", "message"], [".date", "clock"]];
  // a part of the form that changes with what devices do: the preview outlines its area and can show it in each state (pretend only)
  WelcomeCard.previewParts = { "Now playing": { sel: ".panel, .pcw", states: (c) => [["", "As now"], ["off:media_player", "Nothing playing"], ["on:media_player", "Playing"],
    ...(c?.player ? [] : [["on:media_player+player", "As the player"]])] } };
  // (found by drawing each card with every colour picked, in its usual setups, as it is now and with everything on and off)
  // On the sky the welcome text is white and has no accent; only the phone header (and its "now" rows) take them
  WelcomeCard.noLook = (c) => (c.phone_head ? [] : c.phone_now ? ["accent_ink", "text"] : ["accent", "accent_ink", "text"]);
  // white on the sky; the whole forecast (detail) is on the card's own background and takes the text colour
  WeatherCard.noLook = (c) => (c.detail ? ["accent", "accent_ink"] : ["accent", "accent_ink", "text"]);
  SensorCard.noLook = ["accent_ink", "roundness"];
  AgendaCard.noLook = ["accent_ink", "roundness"];
  // the picture fills the card and its name sits on dark glass: only the card itself can change
  CameraCard.noLook = ["gradient", "accent", "accent_ink", "tiles", "tiles_ink", "text", "secondary"];
  // the player is drawn on its artwork in white; the media page is on the card's own colours
  MediaCard.noLook = (c) => (c.detail ? ["accent_ink"] : ["tiles_ink", "text", "secondary"]);
  PeopleCard.noLook = (c) => (c.detail ? ["tiles_ink"] : ["accent_ink", "tiles", "tiles_ink"]);
  // cards with parts that turn on and off: Style groups their colours by state, and the preview can show each state
  for (const C of [RoomCard, DevicesCard, LightCard, ClimateCard, ShuttersCard, MediaCard, ModesCard, AdaptiveCard, RemoteCard, VacuumCard, SecurityCard]) C.hasStates = true;
  RoomCard.kindColors = DevicesCard.kindColors = true;
  RoomCard.deviceColors = DevicesCard.deviceColors = true;
  // Ready-made setups: the cards the Home layout and the example pages use, under their own names in Add card. Each is only a
  // starting point for a card above (it saves as that card), filled in from your own devices where it can find them.
  const pick = (hass, domain, re, not) => Object.keys(hass?.states || {}).find((id) => id.startsWith(domain + ".") && re.test(id) && !(not && not.test(id)));
  const piHole = (hass) => {
    const sw = pick(hass, "switch", /pi_?hole/), sensor = (re, not) => pick(hass, "sensor", new RegExp(`pi_?hole.*${re.source}`), not);
    const pihole = { queries: sensor(/queries/, /cached|forward|unique/), ads: sensor(/ads_blocked|blocked/, /percent|domains/), percent: sensor(/percent/), cached: sensor(/cached/), domains: sensor(/domains/) };
    for (const k of Object.keys(pihole)) if (!pihole[k]) delete pihole[k];
    return { entity: sw, pihole };
  };
  // data used: download and upload sensors for today, this week and this month, paired by period
  const dataUsed = (hass) => {
    const all = Object.keys(hass?.states || {}).filter((id) => id.startsWith("sensor.") && hass.states[id].attributes.device_class === "data_size");
    return [["today", "Today"], ["week", "This week"], ["month", "This month"]].map(([k, name]) => {
      const of = all.filter((id) => id.includes(k)), up = of.find((id) => /upload|sent|tx\b|_out/.test(id)), down = of.find((id) => id !== up && /download|receiv|recv|rx\b|_in\b/.test(id)) || of.find((id) => id !== up);
      return down ? { entity: down, ...(up ? { upload: up } : {}), name } : null; }).filter(Boolean);
  };
  const netNow = (hass) => { const s = NetworkCard.getStubConfig(hass); delete s.type; return s; };
  const piPanel = (hass) => ({ type: "custom:halcyon-adaptive-card", ...piHole(hass), sections: ["pi_hint", "pi_tiles", "pi_chart", "pi_lists"] });
  const piSide = (hass) => { const p = piHole(hass); return { ...p, sections: ["buttons", "pi_devices", "pi_answers", "pi_types"], buttons_title: "Pause blocking for",
    buttons: [["5 min", "00:05:00"], ["30 min", "00:30:00"], ["1 hour", "01:00:00"]].map(([name, duration]) => ({ name, icon: "mdi:pause", action: "pi_hole.disable", ...(p.entity ? { entity: p.entity } : {}), data: { duration } })) }; };
  const server = (hass) => {
    const tile = (re, name, color) => { const e = pick(hass, "sensor", re); return e ? { entity: e, name, art: "ring", color, precision: 0 } : null; };
    const tiles = [tile(/processor_use|cpu_(usage|use|percent|load)/, "CPU", "blue"), tile(/memory_(use_percent|usage)/, "Memory", "teal"), tile(/disk_(use_percent|usage)/, "Disk", "pink")].filter(Boolean);
    tiles.push({ count: { domain: "update", state: "on" }, name: "Updates", icon: "mdi:arrow-up-circle-outline", zero: "All up to date", foot: "Ready to install" });
    return { type: "custom:halcyon-adaptive-card", entity: tiles[0]?.entity || pick(hass, "update", /./), name: "Home server", sections: ["tiles", "updates"], tiles, updates: true };
  };
  const netTotals = (hass) => ({ type: "custom:halcyon-network-card", name: "Network", style: "totals", ...netNow(hass), data: dataUsed(hass) });
  const READY = [
    ["halcyon-all-devices", DevicesCard, "Halcyon All devices", "Every device as large tiles with a switch and readings, three to a row, as in the Home layout.",
      () => ({ type: "custom:halcyon-devices-card", title: "All devices", style: "large", tabs: false, search: false, columns: 3, rows: 2 })],
    ["halcyon-home-greeting", WelcomeCard, "Halcyon Home greeting", "The Home layout's greeting: the date, a summary of your home, and what's playing or paused on your TVs.",
      (hass) => ({ type: "custom:halcyon-welcome-card", media: stub(hass, ["media_player"]).slice(0, 4), weather: stub(hass, ["weather"])[0] })],
    ["halcyon-wall-clock", WelcomeCard, "Halcyon Wall clock", "A big clock with the date and a greeting, for a tablet on the wall.",
      (hass) => ({ type: "custom:halcyon-welcome-card", clock: true, weather: stub(hass, ["weather"])[0] })],
    ["halcyon-compact-weather", WeatherCard, "Halcyon Compact weather", "Today's weather on its sky in one short card, without the next five days.",
      (hass) => ({ type: "custom:halcyon-weather-card", entity: stub(hass, ["weather"])[0], forecast: false })],
    ["halcyon-network-totals", NetworkCard, "Halcyon Network totals", "The speed now, and the data used today, this week and this month, split into download and upload.", netTotals],
    ["halcyon-network-page", NetworkCard, "Halcyon Network page", "A whole page about your network: speed, ping, speed tests, traffic over time and data used. Best in a panel view.",
      (hass) => { const sp = (re) => pick(hass, "sensor", re);
        const c = { type: "custom:halcyon-network-card", detail: true, style: "cards", ...netNow(hass), latency: sp(/ping|latency/), speedtest_download: sp(/speedtest.*down/), speedtest_upload: sp(/speedtest.*up/), speedtest_ping: sp(/speedtest.*ping/), data: dataUsed(hass), grid_options: { columns: "full" } };
        for (const k of Object.keys(c)) if (c[k] == null) delete c[k];
        return c; }],
    ["halcyon-ad-blocking", AdaptiveCard, "Halcyon Ad blocking", "Pi-hole at a glance: what was blocked today, requests by the hour, and the sites blocked most.", piPanel],
    ["halcyon-ad-blocking-page", PageCard, "Halcyon Ad blocking page", "A whole Pi-hole page: today's numbers, the chart and top lists, with pause buttons and the busiest devices beside them.",
      (hass) => { const p = piHole(hass); return { type: "custom:halcyon-page-card", title: "Ad blocking", subtitle: "Pi-hole", icon: "mdi:shield-check-outline", ...(p.entity ? { entity: p.entity, button: { entity: p.entity, style: "pill" } } : {}),
        card: piPanel(hass), flat: true, side: piSide(hass), joined: true, long: true, grid_options: { columns: "full" } }; }],
    ["halcyon-server", AdaptiveCard, "Halcyon Server", "A home server's load (CPU, memory, disk) and the updates waiting to install.", server],
    ["halcyon-server-page", PageCard, "Halcyon Server page", "A whole page for your server: its load and updates on the left, and your network's speed and data used on the right.",
      (hass) => ({ type: "custom:halcyon-page-card", title: "Home server", icon: "mdi:server", card: server(hass), flat: true, more: [netTotals(hass)], joined: true, grid_options: { columns: "full" } })],
  ];
  for (const [tag, base, name, description, make] of READY) {
    if (!customElements.get(tag)) customElements.define(tag, class extends base { static getStubConfig(hass) { return make(hass); } });
    CARDS.push([tag, customElements.get(tag), name, description]);
  }
  window.customCards = window.customCards || [];
  // each card's own page in docs/; the ready-made setups, whose tags don't end in -card, share one
  const docsFor = (tag) => `${DOCS}${tag === "halcyon-adaptive-card" ? "adaptive-card/README.md" : tag.endsWith("-card") ? `cards/${tag.slice(8, -5)}.md` : "cards/ready-made-setups.md"}`;
  for (const [tag, cls, name, description] of CARDS) {
    if (!customElements.get(tag)) customElements.define(tag, cls);
    if (!window.customCards.some((c) => c.type === tag)) window.customCards.push({ type: tag, name, description, preview: true, documentationURL: docsFor(tag) });
  }
  // the Adaptive card's old name, so cards saved as the Control card keep working (not listed in Add card)
  if (!customElements.get("halcyon-control-card")) customElements.define("halcyon-control-card", class extends AdaptiveCard {});
  // The files this page needed before are asked for now. Once the page is up, so are those that other pages needed: going there is
  // then as quick as it is here (cardFile). A browser that never showed such a card never gets its file
  const askFor = (pages) => { for (const files of pages) Object.keys(files || {}).forEach(bring); };
  askFor([filesKept()[OPENED]]);
  const later = (ms, fn) => setTimeout(() => (window.requestIdleCallback || setTimeout)(fn), ms);
  later(8000, () => askFor(Object.values(filesKept())));
  // Most pop-ups are an Adaptive card, on every page. Its file comes as soon as the page is up, or with the first touch if that is sooner
  const panels = () => { window.removeEventListener("pointerdown", panels, true); bring("adaptive"); };
  window.addEventListener("pointerdown", panels, true); later(2000, panels);
})();
