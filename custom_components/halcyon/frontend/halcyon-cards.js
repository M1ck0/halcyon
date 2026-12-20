// Halcyon cards: ready-made dashboard cards in the Halcyon style. They show up in "Add card" with a visual editor.
// Welcome, Weather, Room, Climate, Media, Modes, Energy, Energy tips, Sensor, People, Security, Light, Agenda, Devices, Camera, Control, Remote,
// Network and Vacuum, plus the Halcyon pop-up. They work with any theme and look their best with a Halcyon one.
// Plain custom elements: each card redraws only when one of its own entities changes, and has no load animations.
(() => {
  if (window.__halcyonCards) return;
  window.__halcyonCards = true;

  const DOCS = "https://github.com/M1ck0/halcyon/blob/main/docs/", ADB_DOCS = `${DOCS}devices/android-tv-adb.md`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const num = (v, d = NaN) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
  const fmt = (n, d = 0) => (Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d }) : "–");
  // hour and minute as the person set it in their Home Assistant profile (12 or 24 hours), else as their language does
  const hm = (h) => ({ hour: "2-digit", minute: "2-digit", ...(h?.locale?.time_format === "12" ? { hour12: true } : h?.locale?.time_format === "24" ? { hourCycle: "h23" } : {}) });
  const ids = (list) => (list || []).map((x) => (typeof x === "string" ? x : x?.entity)).filter(Boolean);
  const item = (x) => (typeof x === "string" ? { entity: x } : x || {});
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
    "button.done": "{name}, done",
    "modes.empty": "Add some scenes or scripts, or pick a dropdown helper",
    "modes.not_now": "No button fits its conditions right now",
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
    // Devices card
    "devices": "Devices",
    "devices.search": "Search devices",
    "devices.count": "{n} devices",
    "devices.on": "{n} of {all} on",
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
  };
  let WORDS = {}, TONGUE = "en", spoken = "", wordsAt = 0, loading = "";
  const books = {}, asked = new Set(), hearing = new Set(); // books: the languages read so far
  const plural = (table, lang, key, n) => { let f = "other"; try { f = new Intl.PluralRules(lang).select(Number(n)); } catch {} return table[`${key}.${f}`] ?? table[`${key}.other`]; };
  const look = (table, lang, key, v) => table[key] ?? (v?.n != null ? plural(table, lang, key, v.n) : undefined);
  const say = (key, v) => String(look(WORDS, TONGUE, key, v) ?? look(EN, "en", key, v) ?? key).replace(/\{(\w+)\}/g, (m, k) => v?.[k] ?? m);
  const has = (key) => key in EN;
  const word2 = (group, key) => (has(`${group}.${key}`) ? say(`${group}.${key}`) : key ?? "");
  const wx = (st) => word2("wx", st);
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
      if (!has(k) && !has(`${k}.other`) && !has(k.replace(/\.(zero|one|two|few|many)$/, ".other"))) stray.push(k);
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
  // dark or light text, whichever reads better on this colour
  const inkFor = (c) => {
    const h = hexOf(c); if (!h) return "#111";
    const L = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    const lum = 0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2];
    return (lum + 0.05) / 0.05 >= 1.05 / (lum + 0.05) ? "#111" : "#fff";
  };
  const px = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? Math.round(n * 2) / 2 : d; };
  // a tile's own colours: color (and color_ink) while on, off_color (and off_color_ink) while off
  // text left out: picked to read on a plain colour, white on a gradient
  const devInk = (c, ink) => ink || (hex6(c) ? inkFor(c) : "#fff");
  const devPaint = (x, on) => on && x.color ? ` style="background:${esc(x.color)}; color:${esc(devInk(x.color, x.color_ink))}"`
    : !on && x.off_color ? ` style="background:${esc(x.off_color)}; color:${esc(devInk(x.off_color, x.off_color_ink))}" data-own-off` : "";
  const OWN_OFF = `.tog[data-own-off] .muted { color:color-mix(in srgb, currentColor 75%, transparent); } .tog[data-own-off] .bubble { background:color-mix(in srgb, currentColor 12%, transparent); color:inherit; }`;
  const TPL = new Map(); // the last text each template gave, shared by all cards
  const BUSY_DEF = { climate: "linear-gradient(160deg,#238690 0%,#1b7f9e 100%)", fan: "linear-gradient(160deg,#2d8960 0%,#1f8f63 100%)",
    humidifier: "linear-gradient(160deg,#2d8960 0%,#1f8f63 100%)", vacuum: "linear-gradient(160deg,#447cc0 0%,#2f5fd0 100%)",
    lawn_mower: "linear-gradient(160deg,#447cc0 0%,#2f5fd0 100%)", media_player: "linear-gradient(160deg,#be5974 0%,#c0365e 100%)" };
  const KIND_KEYS = [["kind_climate"], ["kind_fan"], ["kind_vacuum"], ["kind_media"], ["kind_lock"]];
  // the shine on coloured buttons and tiles, the same as halcyon-ui.css sets for the whole page
  const SHEEN = "linear-gradient(160deg, rgb(255 255 255 / .2), rgb(255 255 255 / 0) 50%, rgb(0 0 0 / .16))";
  // Home Assistant's own icon for an entity with none set: by its kind of reading, then by its domain
  const DC_ICON = { temperature: "mdi:thermometer", humidity: "mdi:water-percent", power: "mdi:flash", energy: "mdi:lightning-bolt", carbon_dioxide: "mdi:molecule-co2",
    pm25: "mdi:blur", pm10: "mdi:blur", battery: "mdi:battery", illuminance: "mdi:brightness-5", pressure: "mdi:gauge", voltage: "mdi:sine-wave", current: "mdi:current-ac",
    gas: "mdi:meter-gas", water: "mdi:water", motion: "mdi:motion-sensor", occupancy: "mdi:home-account", door: "mdi:door", window: "mdi:window-closed-variant",
    moisture: "mdi:water-alert", smoke: "mdi:smoke-detector", connectivity: "mdi:lan-connect", timestamp: "mdi:clock-outline", monetary: "mdi:cash", speed: "mdi:speedometer" };
  const DOM_ICON = { light: ["mdi:lightbulb-outline", "mdi:lightbulb-on"], switch: ["mdi:toggle-switch-off-outline", "mdi:toggle-switch"], input_boolean: ["mdi:toggle-switch-off-outline", "mdi:toggle-switch"],
    sensor: "mdi:eye", binary_sensor: ["mdi:checkbox-blank-circle-outline", "mdi:checkbox-marked-circle"], camera: "mdi:cctv", number: "mdi:ray-vertex", input_number: "mdi:ray-vertex",
    select: "mdi:format-list-bulleted", input_select: "mdi:format-list-bulleted", update: "mdi:package-up", weather: "mdi:weather-partly-cloudy", alarm_control_panel: "mdi:shield-home",
    lawn_mower: "mdi:robot-mower", cover: "mdi:window-shutter", sun: "mdi:white-balance-sunny", button: "mdi:gesture-tap-button", input_button: "mdi:gesture-tap-button", scene: "mdi:palette",
    script: "mdi:script-text", automation: "mdi:robot", person: "mdi:account", device_tracker: "mdi:map-marker", event: "mdi:bell-ring", valve: "mdi:valve", siren: "mdi:alarm-light",
    remote: "mdi:remote", text: "mdi:form-textbox", input_text: "mdi:form-textbox", date: "mdi:calendar", datetime: "mdi:calendar-clock", time: "mdi:clock-outline", image: "mdi:image",
    calendar: "mdi:calendar", todo: "mdi:clipboard-list", counter: "mdi:counter", timer: "mdi:timer-outline", zone: "mdi:map-marker-radius", lock: "mdi:lock", fan: "mdi:fan",
    vacuum: "mdi:robot-vacuum", media_player: "mdi:cast", climate: "mdi:thermostat", water_heater: "mdi:water-boiler", humidifier: "mdi:air-humidifier", conversation: "mdi:forum" };
  const domIcon = (s, on) => { const dc = DC_ICON[s?.attributes?.device_class], d = DOM_ICON[String(s?.entity_id || "").split(".")[0]];
    return dc || (Array.isArray(d) ? d[on ? 1 : 0] : d) || "mdi:devices"; };
  const lookCss = (c, C) => {
    const k = c.look && typeof c.look === "object" ? c.look : {}, v = [], card = [];
    const set = (names, val) => { if (val != null && val !== "") for (const n of names) v.push(`${n}:${val}`); };
    const acc = cssVal(c.color);
    if (acc) { set(["--halcyon-on", "--halcyon-accent", "--halcyon-accent-text", "--halcyon-nav-on"], acc); set(["--halcyon-on-ink", "--halcyon-nav-on-ink"], cssVal(c.color_ink) || inkFor(acc)); }
    else if (cssVal(c.color_ink)) set(["--halcyon-on-ink"], cssVal(c.color_ink));
    set(["--ha-card-background", "--card-background-color", "--halcyon-surface"], cssVal(k.background));
    set(["--halcyon-surface-2"], cssVal(k.tiles));
    const tx = cssVal(k.text); set(["--halcyon-text", "--halcyon-ink", "--primary-text-color"], tx); if (tx) card.push(`color:${tx}`);
    set(["--halcyon-muted", "--halcyon-text-2", "--secondary-text-color"], cssVal(k.secondary));
    set(["--halcyon-line", "--ha-card-border-color"], cssVal(k.border));
    // gradients: this card's own pick over the theme's and the theme menu's
    if (k.gradients === "on") set(["--halcyon-gradients-pick"], "on"), set(["--hx-g"], SHEEN);
    else if (k.gradients === "off") set(["--halcyon-gradients-pick"], "off"), set(["--hx-g"], "none");
    for (const [name] of KIND_KEYS) { const kc = cssVal(k[name]); if (kc) { set([`--hx-${name}`], kc); set([`--hx-${name}-ink`], inkFor(kc)); } }
    // a kind's tiles while off (picked under When off > Each kind); a device's own off colour, set on the tile itself, still wins
    let offKinds = "";
    if (C?.kindColors) for (const [name, , , , doms] of KINDS) {
      const oc = cssVal(k[`${name}_off`]); if (!oc) continue;
      const sel = (x) => doms.map((d) => `.tog.k-${d}:not(.on):not(.busy)${x}`).join(", ");
      offKinds += ` ${sel("")} { background:${oc}; color:${inkFor(oc)}; } ${sel(" .muted")} { color:color-mix(in srgb, currentColor 75%, transparent); } ${sel(" .bubble")} { background:color-mix(in srgb, currentColor 12%, transparent); color:inherit; }`;
    }
    if (k.border_width != null && Number.isFinite(+k.border_width)) { const w = Math.min(8, Math.max(0, +k.border_width)); set(["--halcyon-line-width", "--ha-card-border-width"], `${w}px`); card.push(`border:${w}px solid var(--ha-card-border-color, var(--halcyon-line))`); }
    if (k.corners != null && Number.isFinite(+k.corners)) { const r = Math.min(64, Math.max(0, +k.corners)); set(["--ha-card-border-radius"], `${r}px`); card.push(`border-radius:${r}px`); }
    set(["--halcyon-round"], pct(k.roundness, 0, 300));
    set(["--halcyon-pad"], pct(k.padding, 25, 300));
    set(["--halcyon-gap"], pct(k.spacing, 0, 300));
    if (FONTS[k.font]) set(["--halcyon-font"], FONTS[k.font]);
    if (k.weight != null && Number.isFinite(+k.weight)) set(["--halcyon-weight-shift"], Math.min(300, Math.max(-300, +k.weight)));
    if (SHADOWS[k.shadow]) { set(["--ha-card-box-shadow", "--halcyon-tile-shadow"], SHADOWS[k.shadow]); card.push(`box-shadow:${SHADOWS[k.shadow]} !important`); }
    const z = pct(k.scale, 50, 200); if (z && z !== 1) card.push(`zoom:${z}`);
    // cards on a sky or photo keep their own white glass, unless a colour is picked here on purpose
    const ink = cssVal(k.tiles_ink), parts = ink && C ? tileParts(C) : "";
    const tileInk = parts ? ` ${parts} { color:${ink}; }` : "";
    const glass = C?.glassLook ? C.glassLook({ tiles: cssVal(k.tiles), tiles_ink: cssVal(k.tiles_ink), secondary: cssVal(k.secondary), accent: acc, ink: acc ? cssVal(c.color_ink) || inkFor(acc) : cssVal(c.color_ink) }) : "";
    return (v.length ? `:host { ${v.join("; ")}; }` : "") + (card.length ? ` ha-card { ${card.join("; ")}; }` : "") + tileInk + offKinds + glass;
  };
  // the glass parts of the sky cards, for tiles and secondary text picked under Style
  const glassRules = (tiles, text) => ({ tiles: t, tiles_ink: ti, secondary: m }) => (t ? `${tiles} { background:${t} !important; }` : "") + (ti ? `${tiles} { color:${ti} !important; }` : "") + (m ? `${text} { color:${m} !important; }` : "");
  // devices that are waiting to turn on or off (entity id: its state before, and when to give up), shared by every card
  const WAIT = new Map();
  const WAIT_DOMAINS = ["light", "switch", "fan", "input_boolean", "cover", "media_player", "humidifier", "siren", "automation", "valve", "lock", "climate", "water_heater", "vacuum", "remote"];
  const BASE = `
    :host { display:block; height:100%; }
    /* inside a page card's panel there is no grid row, so a card sizes to what it holds */
    :host([in-panel]) { height:auto; } :host([in-panel]) ha-card { height:auto; container-type:inline-size !important; }
    ha-card { height:100%; box-sizing:border-box; position:relative; overflow:hidden; isolation:isolate; font-family:var(--halcyon-font, inherit); }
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
    .m .hx-wait i, .pill .hx-wait i, .wide .hx-wait i { width:20px; height:20px; border-width:2.5px; }
    @keyframes hx-spin { to { transform:rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .hx-wait i { animation-duration:2.4s; } }
    .muted { color:var(--halcyon-muted, var(--secondary-text-color)); }
    .disp { font-family:var(--halcyon-font-display, inherit); letter-spacing:var(--halcyon-display-spacing, -.02em); }
    /* big numbers (readings, the clock) take the theme's number font, weight and spacing where it sets them */
    .dd b, h1.clock { font-family:var(--halcyon-num-font, inherit); letter-spacing:var(--halcyon-num-spacing, -.01em); }
    .dd b { font-weight:calc(var(--halcyon-num-weight, 650) + var(--halcyon-weight-shift, 0)) !important; }
    .bubble { width:40px; height:40px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; --mdc-icon-size:20px;
      background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:var(--halcyon-text-2, var(--primary-text-color)); }
    .on .bubble, .bubble.on { background:var(--hx-g, none), var(--halcyon-on, var(--state-active-color, var(--primary-color))); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .sky { color:#fff; }
    .sky .muted { color:rgba(255,255,255,.92); }
    .glass { background:rgba(12,14,20,.46); border:1px solid rgba(255,255,255,.2); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); }
    .empty { padding:20px; }
    .oops { padding:16px 20px; display:grid; gap:4px; }
    .oops b { color:color-mix(in srgb, var(--error-color, #db4437) 62%, var(--primary-text-color)); }
    .oops small { color:var(--halcyon-muted, var(--secondary-text-color)); }
  `;
  // Skies drawn in CSS: no photos to download or license
  const SKY = `
    .bg { position:absolute; inset:0; z-index:-1; background:var(--sky); }
    .bg::before { content:""; position:absolute; width:var(--orb-size, 110px); height:var(--orb-size, 110px); right:28px; top:22px; border-radius:50%; background:var(--orb); filter:blur(2px); box-shadow:var(--glow); }
    .bg::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg, rgba(0,0,0,.56), rgba(0,0,0,.42) 60%, rgba(0,0,0,.12)), linear-gradient(0deg, rgba(0,0,0,.3), transparent 50%); }
    .morning { --sky:linear-gradient(165deg, #ffd2a8 0%, #f39b86 38%, #7d74c4 100%); --orb:radial-gradient(circle, #fff7dd 0 34%, #ffd48a 62%, transparent 70%); --glow:0 0 90px 30px rgba(255,214,150,.45); }
    .day { --sky:linear-gradient(165deg, #8fd0ff 0%, #4f97e6 48%, #2c5cb8 100%); --orb:radial-gradient(circle, #fffbe8 0 32%, #ffe58a 60%, transparent 70%); --glow:0 0 110px 40px rgba(255,240,170,.45); }
    .evening { --sky:linear-gradient(165deg, #ffb070 0%, #d1607d 42%, #4b3c8f 100%); --orb:radial-gradient(circle, #ffe9c4 0 30%, #ff9f5a 60%, transparent 70%); --glow:0 0 100px 36px rgba(255,150,90,.45); }
    .night { --sky:radial-gradient(1.5px 1.5px at 12% 22%, #fff 60%, transparent), radial-gradient(1px 1px at 28% 64%, #fff 60%, transparent),
        radial-gradient(1.2px 1.2px at 44% 30%, #fff 60%, transparent), radial-gradient(1px 1px at 58% 74%, #dfe6ff 60%, transparent),
        radial-gradient(1.4px 1.4px at 70% 46%, #fff 60%, transparent), radial-gradient(1px 1px at 86% 82%, #fff 60%, transparent),
        radial-gradient(1px 1px at 6% 80%, #cfd8ff 60%, transparent), linear-gradient(165deg, #26306a 0%, #121638 55%, #0a0c22 100%);
      --orb:radial-gradient(circle at 38% 38%, #f4f2ea 0 40%, #cfcbbd 62%, transparent 70%); --glow:0 0 60px 10px rgba(210,215,255,.22); --orb-size:76px; }
    .cloud { --sky:linear-gradient(165deg, #a9b6c8 0%, #74839a 50%, #4a566b 100%); --orb:radial-gradient(ellipse at 50% 60%, rgba(255,255,255,.55), transparent 65%); --glow:none; }
    .rain { --sky:linear-gradient(165deg, #6d7f99 0%, #47566f 50%, #2b3447 100%); --orb:radial-gradient(ellipse at 50% 60%, rgba(220,230,255,.35), transparent 65%); --glow:none; }
    .snow { --sky:linear-gradient(165deg, #e4edf7 0%, #a9bcd4 50%, #6f829f 100%); --orb:radial-gradient(circle, rgba(255,255,255,.8), transparent 65%); --glow:none; }
    .storm { --sky:linear-gradient(165deg, #4c4f6e 0%, #2d2f47 50%, #17182a 100%); --orb:radial-gradient(ellipse at 50% 60%, rgba(190,170,255,.35), transparent 65%); --glow:none; }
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
    SIZED.set(C, c); } return c; };
  // Text on tiles in Style: the parts drawn on the tile colour, found once per kind of card; only used when that colour is set,
  // so the theme's look is untouched otherwise (a tile that is on keeps its own text, since its rule is more specific)
  const TILES = new Map();
  const tileParts = (C) => { let t = TILES.get(C); if (t == null) {
    t = [...new Set([...(BASE + (C.css || "")).matchAll(/([^{}]+)\{[^{}]*background:\s*var\(--halcyon-surface-2/g)].map((m) => m[1].trim()).filter((x) => x && !x.startsWith("@")))].join(", ");
    TILES.set(C, t); } return t; };
  const DOT = (el) => (el.localName === "input" ? 10 : el.classList.contains("slider") ? 13 : 11);
  // "Halcyon Weather card" from halcyon-weather-card, for messages
  const cardName = (tag) => "Halcyon " + tag.replace(/^halcyon-/, "").replace(/-card$/, "").replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()) + " card";
  // Options every card takes, besides the ones in its editor
  const SHARED = ["type", "look", "color", "color_ink", "colors", "css", "more_info", "popups", "grid_options", "view_layout", "layout_options", "visibility", "card_mod"];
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
  const partNames = (l) => (Array.isArray(l) ? l : []).map((x) => (isObj(x) ? x.part : x)).filter((x) => typeof x === "string" && x);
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
  // cards with a time condition look again every 20 s (only a card whose items change draws anything)
  const TIMED = new Set();
  const timed = (el) => {
    TIMED.add(el);
    TIMED.t ||= setInterval(() => { for (const x of TIMED) { if (!x.isConnected) TIMED.delete(x); else x._paint(); } }, 20000);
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
  class HalcyonCard extends HTMLElement {
    // The card's editor (Edit card): its form, through halcyon-card-editor, which copes with settings richer than the form
    static getConfigElement() { if (!this.getConfigForm) return undefined; const e = document.createElement("halcyon-card-editor"); e.card = this; return e; } // no form: YAML only
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      window.__halcyonStyle?.(this); // the theme's shared card rules (halcyon-ui.js), also for cards made later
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
      this.shadowRoot.addEventListener("input", (ev) => { if (ev.target.type === "range") ev.target.style.setProperty("--p", ev.target.value + "%"); });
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
        + "|" + this._extra() + "|" + (this._h.themes?.darkMode ? 1 : 0) + "|" + speak(this);
      if (sig === this._sig) return;
      this._sig = sig;
      this.toggleAttribute("one-color", this._c.colors === false);
      // `css:` in a card's config is added last, so users can restyle any card without card-mod
      // color: in any card's config is its own accent (tiles that are on, buttons, bars)
      const own = lookCss(this._c, this.constructor) + (this._c.css || ""), r = this.shadowRoot, html = this._safeHtml();
      const keep = [...r.children].filter((x) => x.hasAttribute("data-keep")), focus = this._focused() || this._refocus;
      if (!ADOPT) { r.innerHTML = `<style>${cardCss(this.constructor)}${own}</style><ha-card>${html}</ha-card>`; r.querySelector("style").after(...keep); }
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
      if (!this._ro) this._ro = new ResizeObserver((es) => { for (const e of es) e.target.style.setProperty("--n", Math.max(4, Math.round(e.target.clientWidth / DOT(e.target)))); });
      this._ro.disconnect();
      this.shadowRoot.querySelectorAll(".slider, .vol > .bar, input.vol").forEach((el) => this._ro.observe(el));
    }
    // A card that fails to draw shows what went wrong in its place, instead of staying blank (logged once per message)
    _safeHtml() {
      try { return this._html(); } catch (err) {
        const name = cardName(this.localName), msg = String(err?.message || err);
        if (this._oops !== msg) { this._oops = msg; console.error(`Halcyon: ${name} could not be drawn.`, err); }
        return `<div class="oops" role="alert"><b>${esc(name)} could not be drawn</b><span>${esc(msg)}</span>`
          + `<small>Check the card's settings. If they look right, run Halcyon.report() in the browser console and add it to an issue.</small></div>`;
      }
    }
    // The message for an entity the card was given that Home Assistant doesn't have
    _missing(id) { return `<div class="empty muted">${esc(say("missing", { id: id || say("no_entity") }))}</div>`; }
    _redraw() { this._sig = null; this._paint(); }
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
      return this._state(s) + (d === "climate" && s.state !== "off" && set != null ? `, ${set}°` : "") + (d === "media_player" && a.volume_level != null && this._isOn(s) ? `, ${Math.round(num(a.volume_level) * 100)}%` : "");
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
        this._ts[t] = this._h.connection.subscribeMessage((r) => { if (r?.result !== undefined) { this._tv[t] = String(r.result).trim(); TPL.set(t, this._tv[t]); this._redraw(); } }, { type: "render_template", template: t });
        this._ts[t].catch(() => {});
      }
      return this._tv[t] ?? TPL.get(t) ?? ""; // a new copy of a card (the editor's preview) shows the last answer while it waits for its own
    }
    // a card with its own disconnectedCallback calls _untext() there
    _untext() { for (const u of Object.values(this._ts || {})) u.then((f) => f()).catch(() => {}); this._ts = {}; }
    disconnectedCallback() { this._untext(); }
    _fire(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true })); }
    // Tapping opens the Halcyon pop-up; more_info: home-assistant in a card's config opens Home Assistant's own instead
    _more(id) { if (!id) return; if (this._c?.more_info === "home-assistant") this._fire("hass-more-info", { entityId: id, halcyon: true }); else popup(id); }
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
        const box = el.closest(".tog, .m, .pill, .wide") || r.querySelector("ha-card"); if (!box) continue;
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
    const up = card._h.user?.is_admin ? Object.values(card._h.states).filter((x) => x.entity_id.startsWith("update.") && x.state === "on").length : 0;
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
        media: "Players", media_title: "Panel title", recent: "Recently watched", player: "Turn into the player", remote: "Remote",
        lookup: "Look up posters online", now: "What a TV app plays", now_seek: "Jump in a video", image: "Background picture" })[s.name],
      computeHelper: (s) => ({ name: "Empty: your first name.", message: "Your own words under the greeting. Empty: a short summary of your home, such as the weather and the lights that are on.",
        entities: "Small readings along the bottom, such as the inside temperature or the alarm.",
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
    _message() { return /\{[{%]/.test(String(this._c.message || "")) ? this._tplOut || "" : this._c.message; }
    _image(h) { const i = this._c.image; return i && typeof i === "object" ? i[partOfDay(h)] || i.day || Object.values(i)[0] : i; }
    static editorNeeds(c, h) { return c.now ? nowNeeds(h, c.now, adbOf(h, [c.remote, ...ids(c.media)])) : []; }
    static options = ["commands", "now_apps", "locale", "play", "phone_head", "bell", "phone_now", "phone_media"]; // options it reads that its editor doesn't show
    _deps() { const pn = this._c.phone_now || {};
      return [this._c.weather, this._c.recent, this._c.remote, this._c.now, this._c.now_seek, ...ids(this._c.entities), ...ids(this._c.media), ...(this._c.message ? [] : this._pick(["light"])),
        pn.inside, pn.humidity, ...ids(pn.running), ...ids(pn.alerts), ...(pn.alerts || []).map((a) => a?.while?.entity), ...ids(pn.offline), pn.comfort?.climate].filter(Boolean); }
    _extra() { const d = new Date(), np = this._playing(); return (this._c.clock || np ? d.getHours() + ":" + d.getMinutes() : d.getHours() + "|" + d.getDate()) + "|" + (this._tplOut || "") + "|" + (np ? Math.floor(Date.now() / 5000) : "")
      + "|" + (this._fc?.[0]?.temperature ?? "") + "|" + (this._rp ?? "") + "|" + (this._c.phone_now && this._h.user?.is_admin ? Object.values(this._h.states).filter((x) => x.entity_id.startsWith("update.") && x.state === "on").length : ""); }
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
      const pic = N ? art.poster || "" : a.entity_picture_local || a.entity_picture, bgPic = N ? art.still || art.bg || art.poster || "" : pic;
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
      const keys = keyMap(this, this._c.remote, tv.entity_id, this._c.commands), vol = ta.volume_level != null ? Math.round(ta.volume_level * 100) : null;
      const k = (key, icon, lbl, cls = "") => keys[key] ? `<button class="tk ${cls}" data-act="key" data-k="${key}" aria-label="${lbl}" title="${lbl}"><ha-icon icon="${icon}"></ha-icon></button>` : "";
      const jump = (d, icon, lbl) => `<button class="tc" data-act="nvjump" data-sec="${d}" aria-label="${lbl}" title="${lbl}"><ha-icon icon="${icon}"></ha-icon></button>`;
      const seek = (d, icon, lbl) => N ? (this._nowSeek() && dur ? jump(d, icon, lbl) : keys[d < 0 ? "rewind" : "fast_forward"] ? jump(d, d < 0 ? "mdi:rewind" : "mdi:fast-forward", d < 0 ? say("rewind") : say("fast_forward")) : "")
        : f & 2 && dur > 0 ? ms("media_player.media_seek", icon, lbl, "", { seek_position: Math.max(0, Math.min(dur, Math.round(pos + d))) }) : "";
      const power = ms(tf & 256 ? "media_player.turn_off" : "media_player.toggle", "mdi:power", say("turn_off"), "tk pw", {}, tv.entity_id);
      const play = N ? `<button class="tc big" data-act="key" data-k="${ready ? "ok" : "play_pause"}" aria-label="${paused ? say("play") : say("pause")}" title="${paused ? say("play") : say("pause")}"><ha-icon icon="${paused ? "mdi:play" : "mdi:pause"}"></ha-icon></button>`
        : ms("media_player.media_play_pause", paused ? "mdi:play" : "mdi:pause", paused ? say("play") : say("pause"), "big");
      const remote = this._c.remote || keys.up ? `<div class="npr"><div class="npt">${power}
          <button class="tk" data-act="more" data-e="${esc(id)}" aria-label="${say("more")}" title="${say("more")}"><ha-icon icon="mdi:dots-grid"></ha-icon></button></div>
        <div class="dpad">${k("up", "mdi:chevron-up", say("up"), "u")}${k("left", "mdi:chevron-left", say("left"), "l")}<button class="ok" data-act="key" data-k="ok" aria-label="OK">OK</button>${k("right", "mdi:chevron-right", say("right"), "r")}${k("down", "mdi:chevron-down", say("down"), "d")}</div>
        <div class="npk">${k("back", "mdi:arrow-u-left-top", say("back"))}${k("home", "mdi:home-outline", say("home_key"))}${k("mute", ta.is_volume_muted ? "mdi:volume-off" : "mdi:volume-high", say("mute"), ta.is_volume_muted ? "muted" : "")}</div>
        <div class="npv">${k("vol_down", "mdi:minus", say("volume_down"))}<div class="vb"><i style="width:${vol ?? 0}%"></i><span><ha-icon icon="mdi:volume-high"></ha-icon>${vol == null ? "–" : vol + "%"}</span></div>${k("vol_up", "mdi:plus", say("volume_up"))}</div></div>` : "";
      const phone = `<div class="npq">${remote ? `<button class="tk" data-act="npr" aria-label="${say("remote")}" title="${say("remote")}"><ha-icon icon="mdi:remote-tv"></ha-icon></button>` : ""}${power}</div>`;
      const sharp = N && !!(art.still || art.bg);
      return `<div class="wrap np${wide ? " npw" : ""}${remote ? "" : " nor"}${this._npOpen ? " open" : ""}">${phone}<div class="npbg ${bgPic ? "" : "none"}${sharp ? " sharp" : ""}"${bgPic ? ` style="background-image:url('${esc(bgPic)}')"` : ""}></div>
        <button class="npp" data-act="more" data-e="${esc(id)}">${pic ? `<img alt="" src="${esc(pic)}">` : `<ha-icon icon="mdi:television-play"></ha-icon>`}</button>
        <div class="npi"><div class="npc"><span>${appIcon}</span>${esc(app)}<i class="${paused ? "pz" : "on"}"></i>${ready ? say("np.choose") : paused ? say("paused") : say("playing")}</div>
          <h2>${esc(N ? m.title : a.media_title)}</h2>${meta ? `<div class="npm">${esc(meta)}</div>` : ""}${sub ? `<div class="nps">${esc(sub)}</div>` : ""}${epBlock}</div>
        <div class="npl">${dur > 0 ? `<div class="bar"><i style="width:${Math.min(100, (pos / dur) * 100).toFixed(2)}%"></i></div><div class="tm"><b>${clock(pos)}</b><span>${esc(leftTxt)}</span></div>` : ""}
          <div class="ctl">${k("vol_down", "mdi:volume-minus", say("volume_down"), "phv")}${f & 16 ? ms("media_player.media_previous_track", "mdi:skip-previous", say("previous"), "sm") : ""}${seek(-10, "mdi:rewind-10", say("np.back10"))}
            ${play}${seek(10, "mdi:fast-forward-10", say("np.forward10"))}
            ${f & 32 ? ms("media_player.media_next_track", "mdi:skip-next", say("next"), "sm") : ""}${k("vol_up", "mdi:volume-plus", say("volume_up"), "phv")}</div></div>${remote}</div>`;
    }
    _summary() {
      const w = this._s(this._c.weather), parts = [];
      if (w) parts.push(say("welcome.outside", { t: fmt(num(w.attributes.temperature), 0), sky: wx(w.state), sky_low: wx(w.state).toLowerCase() }));
      // status LEDs and other config lights (an entity category) are not room lights
      const lights = this._pick(["light"], (s) => s.state === "on" && !this._h.entities?.[s.entity_id]?.entity_category).length;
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
        const a = s.attributes, pic = a.entity_picture_local || a.entity_picture;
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
          ${w ? `<button class="nt out" data-act="more" data-e="${esc(this._c.weather)}"><span><ha-icon icon="${WX_ICON[w.state] || "mdi:weather-cloudy"}"></ha-icon>${esc(wx(w.state))}</span><b>${fmt(num(w.attributes.temperature), 0)}°</b><small>${f?.temperature != null ? say("weather.hi_lo", { hi: fmt(num(f.temperature), 0), lo: fmt(num(f.templow), 0) }) : say("outside")}</small></button>` : ""}</div>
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
      const img = this._image(h), bg = img ? ` style="background-image:url('${esc(img)}'); background-size:cover; background-position:center"` : "";
      const panel = pm ? "" : this._panel();
      return `${pnow}<div class="wrap sky ${partOfDay(h)}${img ? " photo" : ""}${panel ? " has-panel" : ""}"><div class="bg"${bg}></div>
        <div class="row"><div class="top"><div class="date muted">${esc(date)}</div>
          ${this._c.clock ? `<h1 class="disp clock">${time}</h1><div class="greet disp">${title}</div>` : `<h1 class="disp">${title}</h1>`}
          <p>${esc(this._c.message ? this._message() : this._summary())}</p></div>${panel}</div>${pm ? `<div class="panel pm">${pm}</div>` : ""}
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
      background:linear-gradient(180deg, rgba(13,16,22,.35) 0%, rgba(13,16,22,.7) 100%), var(--pn-bg, none) center / cover, #121620; }
    .pin { padding:calc(18px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:16px; }
    .pts { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
    .nt { display:flex; flex-direction:column; align-items:flex-start; text-align:left; min-width:0; gap:2px; padding:0; color:inherit; }
    .nt.out { align-items:flex-end; text-align:right; }
    .nt span { display:flex; align-items:center; gap:5px; font-size:13px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); color:#d5dae6; --mdc-icon-size:16px; white-space:nowrap; }
    .nt b { font-size:40px; font-weight:calc(var(--halcyon-num-weight, 650) + var(--halcyon-weight-shift, 0)); font-family:var(--halcyon-num-font, inherit); letter-spacing:-.04em; line-height:1; font-variant-numeric:tabular-nums; margin-top:4px; }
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
    .photo .bg::after { background:linear-gradient(90deg, rgba(13,16,22,.9) 0%, rgba(13,16,22,.65) 40%, rgba(13,16,22,.12) 100%), linear-gradient(0deg, rgba(13,16,22,.72) 0%, transparent 45%); }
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
    .panel { flex:none; width:min(290px, 40%); box-sizing:border-box; padding:12px; border-radius:calc(20px * var(--halcyon-round, 1));
      background:rgba(10,13,20,.42); border:1px solid rgba(255,255,255,.14); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); }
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
    .np::after { content:""; position:absolute; inset:0; z-index:-1; background:linear-gradient(90deg, rgba(10,12,18,.94) 0%, rgba(10,12,18,.8) 42%, rgba(10,12,18,.45) 68%, rgba(10,12,18,.82) 88%), linear-gradient(0deg, rgba(10,12,18,.85) 0%, rgba(10,12,18,.2) 55%); }
    .npbg { position:absolute; inset:-30px; z-index:-2; background:linear-gradient(135deg, #8e9dff, #5b4fe0) center 30% / cover; filter:blur(28px) saturate(1.25); opacity:.85; }
    .npp { grid-area:poster; aspect-ratio:2/3; width:100%; max-height:100%; min-height:0; border-radius:calc(16px * var(--halcyon-round, 1)); overflow:hidden; display:grid; place-items:center; --mdc-icon-size:48px;
      background:linear-gradient(150deg, #8e9dff, #5b4fe0); box-shadow:0 18px 40px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.08); }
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
    .np .tc.big { width:60px; height:60px; background:#fff; color:#15182a; --mdc-icon-size:32px; box-shadow:0 8px 22px rgba(0,0,0,.35); }
    .npr { grid-area:remote; display:flex; flex-direction:column; align-items:center; gap:10px; align-self:center; }
    .np .tk { width:44px; height:44px; border-radius:50%; display:grid; place-items:center; color:#e6e9f0; background:rgba(255,255,255,.1); --mdc-icon-size:21px; }
    .np .tk:hover { background:rgba(255,255,255,.18); } .np .tk.muted { background:#ffb36b; color:#1a1206; } .np .tk.pw { color:#ff8a7a; }
    .npt { display:flex; justify-content:space-between; width:168px; } .npk { display:flex; gap:12px; justify-content:center; }
    .dpad { position:relative; width:168px; height:168px; border-radius:50%; flex:none; background:radial-gradient(circle at 50% 35%, rgba(60,68,92,.85), rgba(20,23,32,.92) 75%); box-shadow:inset 0 1px 0 rgba(255,255,255,.08), 0 10px 30px rgba(0,0,0,.35); }
    .dpad .tk { position:absolute; width:50px; height:50px; background:transparent; --mdc-icon-size:28px; }
    .dpad .u { top:4px; left:59px; } .dpad .d { bottom:4px; left:59px; } .dpad .l { left:4px; top:59px; } .dpad .r { right:4px; top:59px; }
    .dpad .ok { position:absolute; inset:48px; display:grid; place-items:center; padding:0; border-radius:50%; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); font-size:14px; letter-spacing:.04em; color:var(--halcyon-on-ink, #0f1222);
      background:var(--hx-g, none), var(--halcyon-on, #8e9dff); box-shadow:0 6px 20px rgba(0,0,0,.35); }
    .npv { display:flex; align-items:center; gap:8px; width:100%; } .npv .tk { width:38px; height:38px; flex:none; }
    .vb { position:relative; flex:1; height:38px; border-radius:calc(12px * var(--halcyon-round, 1)); background:rgba(255,255,255,.1); overflow:hidden; }
    .vb i { position:absolute; inset:0 auto 0 0; background:var(--hx-g, none), var(--halcyon-accent, #8e9dff); opacity:.85; }
    .vb span { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; gap:5px; font-size:12.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:15px; }
    @container (max-width:760px) {
      .np, .np.npw, .np.nor, .np.nor.npw { grid-template-columns:130px minmax(0, 1fr); grid-template-areas:"poster info" "play play" "remote remote"; grid-template-rows:auto; }
      .np::after { background:linear-gradient(180deg, rgba(10,12,18,.55) 0%, rgba(10,12,18,.85) 50%, rgba(10,12,18,.92) 100%); }
      .npr { display:grid; grid-template-columns:auto auto; grid-template-areas:"dpad top" "dpad keys" "dpad vol"; justify-content:center; column-gap:28px; }
      .npr .dpad { grid-area:dpad; } .npt { grid-area:top; } .npk { grid-area:keys; } .npv { grid-area:vol; width:190px; }
    }
    .npq, .np .phv { display:none; }
    /* a phone: a compact player. The picture behind the top, a small poster, one line per fact, a thin bar, one row of controls */
    @container (max-width:560px) {
      .np, .np.npw, .np.nor, .np.nor.npw { grid-template-columns:62px minmax(0, 1fr); grid-template-areas:"chip chip" "poster title" "poster epl" "poster meta" "play play" "remote remote";
        grid-template-rows:auto auto auto 1fr auto auto; gap:4px 14px; padding:14px 14px 12px; min-height:0; height:auto; align-items:center; }
      .np::after { background:linear-gradient(180deg, rgba(10,12,18,.3) 0%, rgba(10,12,18,.72) 38%, rgba(10,12,18,.94) 70%); }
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

  // ---------- Weather: the sky of the current condition, the temperature and the next five days, or a compact line
  class WeatherCard extends HalcyonCard {
    static options = ["videos", "detail", "close", "locale"]; // options it reads that its editor doesn't show
    static getStubConfig(hass) { return { type: "custom:halcyon-weather-card", entity: stub(hass, ["weather"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "weather" } } }, { name: "name", selector: { text: {} } },
        { type: "grid", name: "", schema: [{ name: "forecast", selector: { boolean: {} }, default: true }, { name: "video", selector: { boolean: {} }, default: true }] },
        { name: "image", selector: { text: {} } }],
        computeLabel: (s) => ({ entity: "Weather", name: "Name", forecast: "Next five days", video: "Weather video", image: "Background picture" })[s.name],
        computeHelper: (s) => ({ forecast: "Off: one compact line.", video: "Off: a drawn sky.", image: "A link to a picture, shown instead of the moving sky." })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a weather entity"); }
    getGridOptions() { return { columns: 12, rows: 4, min_columns: 6, min_rows: 2 }; }
    getCardSize() { return 5; }
    connectedCallback() { this._sub(); this._film(); }
    _near() { this._film(); }
    disconnectedCallback() { this._untext(); for (const k of ["_unsub", "_unsubH"]) { this[k]?.then((u) => u()).catch(() => {}); this[k] = null; } }
    set hass(h) { super.hass = h; if (!this._unsub && this.isConnected) this._sub(); }
    // The card is redrawn when the weather changes. The video element is kept and moved into the new card in the
    // same step, so it plays on without restarting; a new one is made only when the clip itself changes.
    _paint() { super._paint(); this._film(); }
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
      if (!this._h || !this._c?.entity || this._unsub) return;
      this._unsub = this._h.connection.subscribeMessage((m) => { this._fc = m.forecast; this._redraw(); },
        { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: this._c.entity });
      this._unsub.catch(() => { this._unsub = null; });
      // detail: the hours too, for the strip and the rain chart
      if (this._c.detail && !this._unsubH) {
        this._unsubH = this._h.connection.subscribeMessage((m) => { this._hr = m.forecast; this._redraw(); }, { type: "weather/subscribe_forecast", forecast_type: "hourly", entity_id: this._c.entity });
        this._unsubH.catch(() => { this._unsubH = null; });
      }
    }
    _act(act, el) { if (act === "wxday") { const i = +el.dataset.i; this._wxDay = this._wxDay === i ? -1 : i; this._redraw(); } else if (act === "close") this._fire("halcyon-close"); }
    _deps() { return [this._c.entity]; }
    _extra() { return new Date().getHours(); }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      if (this._c.detail) return this._detail(s);
      const a = s.attributes, h = new Date().getHours(), lang = this._h.locale?.language || navigator.language, compact = this._c.forecast === false;
      let sky = WX_SKY[s.state] || "cloud";
      if (sky === "day") sky = partOfDay(h) === "night" ? "night" : partOfDay(h);
      const today = this._fc?.[0];
      const facts = [today ? say("weather.hi_lo", { hi: fmt(num(today.temperature), 0), lo: fmt(num(today.templow), 0) }) : "",
        !compact && a.humidity != null ? `${say("humidity")} ${fmt(num(a.humidity), 0)}%` : "",
        a.wind_speed != null ? `${say("wind")} ${fmt(num(a.wind_speed), 0)} ${esc(a.wind_speed_unit || "")}` : ""].filter(Boolean).join(" · ");
      const clip = !this._c.image && this._c.video !== false ? wxClip(s.state, partOfDay(h) === "night") : "", own = this._c.videos?.[clip];
      const bg = this._c.image ? ` style="background-image:url('${esc(this._c.image)}'); background-size:cover; background-position:center"`
        : clip ? ` data-clip="${esc(own || CLIPS + "wx-" + clip + ".mp4")}"${own ? "" : ` style="background-image:url('${CLIPS}wx-${clip}.jpg')"`}` : "";
      const icon = `<ha-icon class="big ${["sunny", "partlycloudy", "clear-night"].includes(s.state) ? "sun" : ""}" icon="${WX_ICON[s.state] || "mdi:weather-cloudy"}"></ha-icon>`;
      const cls = `wrap sky ${sky}${this._c.image ? " photo" : clip ? " film" : ""}`, name = esc(this._c.name || a.friendly_name), cond = esc(wx(s.state));
      if (compact) return `<div class="${cls} compact" data-act="more" data-e="${esc(this._c.entity)}"><div class="bg"${bg}></div>
        <div><div class="muted">${name} · ${cond}</div><div class="t disp">${fmt(num(a.temperature), 0)}°</div><div class="muted small">${facts}</div></div>${icon}</div>`;
      const days = (this._fc || []).slice(0, 5).map((f) => `<div class="d"><small>${esc(new Date(f.datetime).toLocaleDateString(lang, { weekday: "short" }))}</small>
          <ha-icon icon="${WX_ICON[f.condition] || "mdi:weather-cloudy"}"></ha-icon><b>${fmt(num(f.temperature), 0)}°</b><small>${fmt(num(f.templow), 0)}°</small></div>`).join("");
      return `<div class="${cls}" data-act="more" data-e="${esc(this._c.entity)}"><div class="bg"${bg}></div>
        <div class="now"><div><div class="muted">${name}</div>
          <div class="t disp">${fmt(num(a.temperature), 0)}°</div><div class="c">${cond}</div>
          <div class="muted small">${facts}</div></div>${icon}</div>
        ${days ? `<div class="days glass">${days}</div>` : ""}</div>`;
    }
  }
  // detail: true is the whole forecast (the weather pop-up uses it): a day opens to its sky, a tip, the hours, and
  // humidity, daylight, wind and rain tiles; the other days are rows with their range. locale sets the language of days and hours.
  WeatherCard.prototype._detail = function (w) {
    const a = w.attributes, days = this._fc || [], hourly = this._hr || [], lang = this._c.locale || this._h.locale?.language || navigator.language;
    const hr = new Date().getHours(), darkNow = partOfDay(hr) === "night";
    const isNight = (t) => partOfDay(new Date(t).getHours()) === "night";
    const icon = (st, t) => (st === "sunny" && t && isNight(t) ? WX_ICON["clear-night"] : st === "partlycloudy" && t && isNight(t) ? "mdi:weather-night-partly-cloudy" : WX_ICON[st] || "mdi:weather-cloudy");
    const dir = (b) => (b == null ? "" : say("compass").split(" ")[Math.round((((b % 360) + 360) % 360) / 45) % 8]);
    const windWord = (v) => (v < 12 ? say("wind.light") : v < 29 ? say("wind.breezy") : v < 50 ? say("wind.windy") : say("wind.strong"));
    const hm = (t) => new Date(t).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" }), hh = (t) => new Date(t).toLocaleTimeString(lang, { hour: "2-digit" });
    const sun = this._s("sun.sun")?.attributes || {}, wu = a.wind_speed_unit || "km/h", pu = a.precipitation_unit || "mm";
    const lo = Math.min(...days.map((d) => num(d.templow, num(d.temperature, 0)))), hi = Math.max(...days.map((d) => num(d.temperature, 0))), span = Math.max(1, hi - lo);
    const sel = this._wxDay ?? 0;
    const CC = { sunny: "#f5d76e", "clear-night": "#b9c4ff", partlycloudy: "#f2c76b", cloudy: "#a9b6cc", fog: "#b7c0cf", rainy: "#6fb8ff", pouring: "#5a9dff",
      lightning: "#c79bff", "lightning-rainy": "#c79bff", snowy: "#e3ecff", "snowy-rainy": "#cfe0ff", hail: "#cfe0ff", windy: "#5ec4b6", "windy-variant": "#5ec4b6", exceptional: "#ff7a90" };
    const cc = (st, t) => (st === "sunny" && t && isNight(t) ? CC["clear-night"] : CC[st] || "#a9b6cc");
    const F = this._unit?.() === "°F" || /F/.test(a.temperature_unit || ""), tc = (t) => { if (F) t = (t - 32) / 1.8; return t <= 0 ? "#9cc2ff" : t <= 7 ? "#6fd3ff" : t <= 14 ? "#7ee2a8" : t <= 21 ? "#f5d76e" : t <= 27 ? "#ffb36b" : "#ff7a90"; };
    const ic = (st, t) => `<ha-icon icon="${icon(st, t)}" style="color:${cc(st, t)}"></ha-icon>`;
    const dayName = (d, i) => (i === 0 ? say("today") : i === 1 ? say("tomorrow") : new Date(d.datetime).toLocaleDateString(lang, { weekday: "short" }));
    const tile = (cls, label, value, unit, art, foot) => `<div class="wb ${cls}"><small>${esc(label)}</small><b>${value}${unit ? `<i>${esc(unit)}</i>` : ""}</b><div class="art">${art}</div><span>${foot}</span></div>`;
    const open = (d, i) => {
      const key = new Date(d.datetime).toDateString(), today = i === 0;
      const hrs = hourly.filter((x) => new Date(x.datetime).toDateString() === key && (today || new Date(x.datetime).getHours() >= 6)).slice(0, 24);
      const wet = hrs.filter((x) => num(x.precipitation, 0) >= 0.1), mm = hrs.length ? wet.reduce((t, x) => t + num(x.precipitation, 0), 0) : num(d.precipitation, 0);
      const rain = wet.length ? say("rain.from", { time: hm(wet[0].datetime), mm: `${fmt(mm, mm < 10 ? 1 : 0)} ${pu}` }) : mm >= 0.5 ? say("rain.about", { mm: `${Math.round(mm)} ${pu}` }) : today ? say("rain.none_today") : say("rain.dry_day");
      const st = today ? w.state : d.condition, wind = num(today ? a.wind_speed : d.wind_speed, NaN), uv = num(today ? a.uv_index : d.uv_index, NaN);
      const hum = num(today ? a.humidity : d.humidity, NaN), bear = today ? a.wind_bearing : d.wind_bearing, hiT = num(d.temperature, 0);
      const tip = wet.length || mm >= 0.5 ? [say("tip.umbrella"), "mdi:umbrella", "#6fb8ff"] : (F ? hiT < 37 : hiT < 3) ? [say("tip.cold"), "mdi:snowflake-thermometer", "#9cc2ff"]
        : Number.isFinite(wind) && wind >= 30 ? [say("tip.windy"), "mdi:weather-windy", "#5ec4b6"] : (F ? hiT >= 50 : hiT >= 10) ? [say("tip.laundry"), "mdi:tshirt-crew-outline", "#7ee2a8"]
        : [say("tip.walk"), "mdi:walk", "#7ee2a8"];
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
      const bg = this._c.image ? ` style="background-image:url('${esc(this._c.image)}')"` : clip ? ` data-clip="${esc(own || CLIPS + "wx-" + clip + ".mp4")}"${own ? "" : ` style="background-image:url('${CLIPS}wx-${clip}.jpg')"`}` : "";
      const big = Math.round(num(today ? a.temperature : d.temperature));
      return `<div class="sw-d open"><button class="sw-ban" data-act="wxday" data-i="${i}" aria-expanded="true"><div class="bg"${bg}></div>
          <div class="sw-dt"><small>${esc(today ? say("today") : new Date(d.datetime).toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "short" }))}</small><b>${esc(wx(st))}</b></div>
          <div class="sw-dtemp"><b>${big}°</b><span>${today ? `↑ ${Math.round(num(d.temperature))}°  ↓ ${Math.round(num(d.templow))}°` : `↓ ${Math.round(num(d.templow))}°`}</span></div></button>
        <div class="sw-body"><div class="sw-tip" style="--c:${tip[2]}"><span><ha-icon icon="${tip[1]}"></ha-icon></span><div><b>${esc(tip[0])}</b><small>${esc(rain)}</small></div></div>
          ${hrs.length ? `<div class="sw-hours">${hrs.map((x, k) => { const t = Math.round(num(x.temperature)); return `<div class="${today && k === 0 ? "cur" : ""}"><span>${today && k === 0 ? say("now") : hh(x.datetime)}</span>
            ${ic(x.condition, x.datetime)}<b style="color:${tc(t)}">${t}°</b>${num(x.precipitation, 0) >= 0.1 ? `<em>${fmt(num(x.precipitation), 1)}</em>` : ""}</div>`; }).join("")}</div>` : ""}
          <div class="bento">${tiles.join("")}</div></div></div>`;
    };
    const row = (d, i) => { const l = num(d.templow, num(d.temperature)), h = num(d.temperature);
      return `<button class="sw-d" data-act="wxday" data-i="${i}" aria-expanded="false"><span>${esc(dayName(d, i))}</span>${ic(d.condition)}<em>${num(d.precipitation, 0) >= 0.5 ? `${Math.round(num(d.precipitation))} ${pu}` : ""}</em>
        <i>${Math.round(l)}°</i><div class="rng"><b style="left:${((l - lo) / span) * 100}%;right:${100 - ((h - lo) / span) * 100}%;background:linear-gradient(90deg, ${tc(l)}, ${tc(h)})"></b></div><i style="color:${tc(h)}">${Math.round(h)}°</i></button>`; };
    const head = this._c.close ? `<header class="sw-head"><span class="ap" style="color:${cc(w.state, darkNow ? "2000-01-01T22:00:00" : null)}"><ha-icon icon="${icon(w.state, darkNow ? "2000-01-01T22:00:00" : null)}"></ha-icon></span>
        <div class="tt"><small>${esc(this._c.name || a.friendly_name || "")}</small><b>${say("weather")}</b></div><button class="x" data-act="close" aria-label="${say("close")}"><ha-icon icon="mdi:close"></ha-icon></button></header>` : "";
    return `<div class="sw">${head}<div class="sw-list">${days.map((d, i) => (i === sel ? open(d, i) : row(d, i))).join("") || `<div class="empty muted">${say("weather.waiting")}</div>`}</div>
      ${a.attribution ? `<div class="sw-attr">${esc(a.attribution)}</div>` : ""}</div>`;
  };
  WeatherCard.css = SKY + `
    .bg::before { display:none; }
    .photo .bg::after, .film .bg::after { background:linear-gradient(90deg, rgba(13,16,22,.78) 0%, rgba(13,16,22,.35) 60%, rgba(13,16,22,.15) 100%), linear-gradient(0deg, rgba(13,16,22,.5), transparent 60%); }
    .film.night .bg::after { background:linear-gradient(90deg, rgba(8,10,16,.7) 0%, rgba(8,10,16,.25) 70%); }
    .film .bg { background-color:#1a2130; background-size:cover; background-position:center; }
    .bg video { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; pointer-events:none; }
    .film.storm .bg::before { display:block; inset:0; width:auto; height:auto; border-radius:0; filter:none; box-shadow:none; z-index:1;
      background:radial-gradient(80% 90% at 65% 10%, rgba(215,225,255,.85), rgba(170,185,255,.2) 60%, transparent); opacity:0; animation:halcyon-bolt 9s linear infinite; }
    @keyframes halcyon-bolt { 0%, 84%, 100% { opacity:0; } 85% { opacity:.9; } 86% { opacity:.15; } 87.5% { opacity:.7; } 90% { opacity:0; } }
    @media (prefers-reduced-motion: reduce) { .bg video { display:none; } .film.storm .bg::before { animation:none; } }
    .wrap { position:relative; height:100%; min-height:140px; box-sizing:border-box; padding:calc(24px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; justify-content:space-between; gap:16px; cursor:pointer; }
    .wrap > div:not(.bg) { text-shadow:0 1px 12px rgba(0,0,0,.45); }
    .now { display:flex; justify-content:space-between; gap:12px; }
    .t { font-size:clamp(48px, 6vw, 68px); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); line-height:1; margin:6px 0 4px; }
    .c { font-size:18px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); margin-bottom:4px; }
    .small { font-size:13px; }
    .big { --mdc-icon-size:64px; flex:none; filter:drop-shadow(0 6px 18px rgba(0,0,0,.25)); }
    .big.sun { color:#ffc46b; }
    .compact { flex-direction:row; align-items:center; min-height:150px; }
    .compact .t { font-size:44px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); letter-spacing:-.02em; margin:4px 0; }
    .compact .big { width:76px; text-align:center; color:#e9edf5; } .compact .big.sun { color:#ffc46b; }
    .days { display:grid; grid-template-columns:repeat(5, 1fr); gap:4px; padding:10px 6px; border-radius:calc(18px * var(--halcyon-round, 1)); }
    .d { display:flex; flex-direction:column; align-items:center; gap:4px; --mdc-icon-size:24px; }
    .d small { font-size:12px; color:rgba(255,255,255,.78); } .d b { font-size:15px; }
  `;

  // ---------- Room: temperature and humidity, and a toggle for each device
  // On: the whole tile takes the theme's highlight; running devices get their own colour (Room and Devices cards;
  // colors: false keeps the highlight for every kind)
  const TILE_ON = `
    .tog { transition:background .25s, color .25s; }
    .tog.on { background:var(--hx-g, none), var(--halcyon-on, var(--state-active-color, var(--primary-color))); color:var(--halcyon-on-ink, var(--halcyon-ink, #111)); box-shadow:var(--halcyon-on-shadow, none); }
    .tog.on .bubble { background:color-mix(in srgb, currentColor 12%, transparent); color:inherit; }
    .tog.on ha-state-icon { color:inherit; }
    .tog.on .muted { color:inherit; }
    :host(:not([one-color])) .tog.on.k-climate { background:var(--hx-g, none), var(--hx-kind_climate, #1d727a); color:var(--hx-kind_climate-ink, #fff); }
    :host(:not([one-color])) .tog.on.k-fan, :host(:not([one-color])) .tog.on.k-humidifier { background:var(--hx-g, none), var(--hx-kind_fan, #257450); color:var(--hx-kind_fan-ink, #fff); }
    :host(:not([one-color])) .tog.on.k-vacuum, :host(:not([one-color])) .tog.on.k-lawn_mower, :host(:not([one-color])) .tog.on.k-valve { background:var(--hx-g, none), var(--hx-kind_vacuum, #3a6aa6); color:var(--hx-kind_vacuum-ink, #fff); }
    :host(:not([one-color])) .tog.on.k-media_player { background:var(--hx-g, none), var(--hx-kind_media, #a84a63); color:var(--hx-kind_media-ink, #fff); }
    :host(:not([one-color])) .tog.on.k-lock, :host(:not([one-color])) .tog.on.k-binary_sensor { background:var(--hx-g, none), var(--hx-kind_lock, #a5512f); color:var(--hx-kind_lock-ink, #fff); }
    :host(:not([one-color])) .tog.on.k-cover { background:color-mix(in srgb, var(--halcyon-on, var(--primary-color)) 26%, var(--halcyon-surface-2, rgba(127,127,127,.12))); color:inherit; }
  `;

  class RoomCard extends HalcyonCard {
    static getStubConfig(hass) {
      return { type: "custom:halcyon-room-card", name: "Living room", icon: "mdi:sofa-outline", temperature: stub(hass, ["sensor"], isTemp)[0],
        entities: stub(hass, ["light", "switch", "fan"]).slice(0, 4) };
    }
    static getConfigForm() {
      return { schema: [
        { type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] },
        { type: "grid", name: "", schema: [{ name: "temperature", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
          { name: "humidity", selector: { entity: { domain: "sensor", device_class: "humidity" } } }] },
        { name: "entities", selector: { entity: { multiple: true } } },
        { name: "navigation_path", selector: { text: {} } },
      ], computeLabel: (s) => ({ name: "Name", icon: "Icon", temperature: "Temperature", humidity: "Humidity", entities: "Devices",
        navigation_path: "Page to open" })[s.name],
      computeHelper: (s) => ({ entities: "Each gets an on and off switch.", navigation_path: "Opens when the name is tapped, such as /dashboard-home/kitchen." })[s.name] };
    }
    getGridOptions() { return { columns: 6, rows: "auto", min_columns: 6 }; }
    _deps() { return [this._c.temperature, this._c.humidity, ...ids(this._c.entities)]; }
    _html() {
      const list = (this._c.entities || []).map(item).filter((x) => x.entity);
      const on = list.filter((x) => this._isOn(this._s(x.entity))).length;
      const t = this._s(this._c.temperature), hu = this._s(this._c.humidity);
      const sub = [t ? `${fmt(num(t.state), 1)}°` : "", hu ? `${fmt(num(hu.state), 0)}%` : ""].filter(Boolean).join(" · ");
      const head = this._c.navigation_path ? `data-act="nav" data-path="${esc(this._c.navigation_path)}"` : this._c.temperature ? `data-act="more" data-e="${esc(this._c.temperature)}"` : "";
      const tiles = list.map((x) => { const s = this._s(x.entity); return `
        <div class="tog k-${esc(x.entity.split(".")[0])} ${this._isOn(s) ? "on" : ""}" title="${esc(this._name(x.entity, x.name))}"${devPaint(x, this._isOn(s))}>
          <button class="bubble" data-act="toggle" data-e="${esc(x.entity)}" aria-label="${esc(this._turn(this._name(x.entity, x.name), this._isOn(s)))}">${this._icon(x.entity)}</button>
          <button class="tx" data-act="more" data-e="${esc(x.entity)}"><b>${esc(this._short(x.entity, x.name, this._c.name))}</b><small class="muted">${esc(this._state(s))}</small></button></div>`; }).join("");
      return `<div class="wrap ${on ? "lit" : ""}">
        <button class="head" ${head}><span class="bubble ${on ? "on" : ""}"><ha-icon icon="${esc(this._c.icon || "mdi:sofa-outline")}"></ha-icon></span>
          <span class="tx"><b class="disp">${esc(this._c.name || say("room"))}</b><small class="muted">${sub || "&nbsp;"}</small></span>
          <span class="count muted">${list.length ? (on ? say("count_on", { n: on }) : say("all_off")) : ""}</span></button>
        <div class="grid">${tiles}</div></div>`;
    }
  }
  RoomCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:calc(16px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; }
    .wrap.lit { background:radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--halcyon-on, var(--state-active-color, #ffc107)) 16%, transparent), transparent 60%); }
    .head { display:flex; align-items:center; gap:12px; width:100%; }
    .head .bubble { width:44px; height:44px; --mdc-icon-size:22px; }
    .tx { display:flex; flex-direction:column; min-width:0; flex:1; }
    .tx b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .tx small { font-size:13px; }
    .count { font-size:13px; flex:none; }
    .grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(130px, 1fr)); gap:8px; }
    .tog { display:flex; align-items:center; gap:10px; padding:8px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); min-width:0; }
    .tog .bubble { width:40px; height:40px; --mdc-icon-size:18px; background:var(--halcyon-surface, rgba(127,127,127,.14)); } ${OWN_OFF}
    .tog .tx b { font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .tog .tx small { font-size:12px; }
    ${TILE_ON}
    .tog:active { transform:scale(.98); }
    .tog .tx { text-align:left; }
  `;

  // ---------- Climate: a dial with the target, the room temperature, +/- and the modes (an arc, or a ring of ticks)
  class ClimateCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-climate-card", entity: stub(hass, ["climate"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "climate" } } }, { name: "name", selector: { text: {} } },
        { name: "dial", selector: { select: { mode: "dropdown", options: [{ value: "arc", label: "Arc with a knob" }, { value: "ticks", label: "Ring of ticks, room temperature in the middle" }] } } }],
        computeLabel: (s) => ({ entity: "Thermostat or air conditioner", name: "Name", dial: "Dial" })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a climate entity"); }
    getGridOptions() { return { columns: 6, rows: 5, min_columns: 6, min_rows: 4 }; }
    getCardSize() { return 6; }
    _deps() { return [this._c.entity, this._c.humidity].filter(Boolean); }
    _act(act, el) {
      const s = this._s(this._c.entity); if (!s) return;
      const a = s.attributes, step = num(a.target_temp_step, this._h.config.unit_system.temperature === "°F" ? 1 : 0.5), d = act === "up" ? step : act === "down" ? -step : 0;
      if (act === "mode") return this._call("climate.set_hvac_mode", { entity_id: this._c.entity, hvac_mode: el.dataset.mode });
      if (!d) return;
      if (a.temperature != null) return this._call("climate.set_temperature", { entity_id: this._c.entity, temperature: num(a.temperature) + d });
      if (a.target_temp_low != null) return this._call("climate.set_temperature", { entity_id: this._c.entity, target_temp_low: num(a.target_temp_low) + d, target_temp_high: num(a.target_temp_high) + d });
    }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      if (this._c.dial === "ticks") return this._ticks(s);
      const a = s.attributes, lo = num(a.min_temp, 7), hi = num(a.max_temp, 35), dual = a.temperature == null && a.target_temp_low != null;
      const target = dual ? num(a.target_temp_low) : num(a.temperature), target2 = dual ? num(a.target_temp_high) : NaN;
      const act = a.hvac_action || s.state, mode = s.state;
      const tone = /heat/.test(act) ? "heat" : /cool/.test(act) ? "cool" : mode === "off" ? "off" : "idle";
      // 270° arc: 0 at the bottom left, 1 at the bottom right
      const R = 80, C = 2 * Math.PI * R, arc = C * 0.75;
      const f = (v) => Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
      const pos = (v) => { const ang = (135 + 270 * f(v)) * Math.PI / 180; return [100 + R * Math.cos(ang), 100 + R * Math.sin(ang)]; };
      const from = dual ? f(target) : 0, to = dual ? f(target2) : f(target);
      // an arc from t0 to t1 (0 to 1 along the 270°), drawn clockwise
      const at = (t) => { const g = (135 + 270 * t) * Math.PI / 180; return `${(100 + R * Math.cos(g)).toFixed(2)} ${(100 + R * Math.sin(g)).toFixed(2)}`; };
      const seg = (t0, t1) => `M ${at(t0)} A ${R} ${R} 0 ${(t1 - t0) * 270 > 180 ? 1 : 0} 1 ${at(t1)}`;
      const dot = (v) => Number.isFinite(v) ? (([x, y]) => `<circle class="knob" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9"/>`)(pos(v)) : "";
      const cur = num(a.current_temperature);
      const modes = (a.hvac_modes || []).slice(0, 5).map((m) => `<button class="mode ${m === mode ? "on" : ""}" data-act="mode" data-mode="${esc(m)}" title="${esc(word2("mode", m))}"><ha-icon icon="${MI[m] || "mdi:thermostat"}"></ha-icon></button>`).join("");
      return `<div class="wrap ${tone}">
        <button class="name" data-act="more" data-e="${esc(this._c.entity)}"><b class="disp">${esc(this._name(this._c.entity, this._c.name))}</b><small class="muted">${esc(a.hvac_action && has(`hvac.${a.hvac_action}`) ? say(`hvac.${a.hvac_action}`) : word2("mode", mode))}</small></button>
        <div class="dial"><svg viewBox="0 0 200 200" aria-hidden="true" style="--g:${(arc / 30).toFixed(3)};--o:${((from * arc) % (arc / 30)).toFixed(3)}">
            <path class="track" d="${seg(0, 1)}"/>
            ${mode === "off" ? "" : `${to > from ? `<path class="val" d="${seg(from, to)}"/>` : ""}${dot(target)}${dot(target2)}`}
          </svg>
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
      const at = (t, r) => { const g = (135 + 270 * t) * Math.PI / 180; return [120 + r * Math.cos(g), 120 + r * Math.sin(g)]; };
      const N = 54, a0 = dual ? f(target) : 0, a1 = dual ? f(target2) : f(target);
      let ticks = "";
      for (let i = 0; i < N; i++) { const t = i / (N - 1), [x1, y1] = at(t, 98), [x2, y2] = at(t, 112);
        ticks += `<line class="${!off && t >= a0 - 1e-6 && t <= a1 + 1e-6 ? "lit" : ""}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`; }
      const [cx, cy] = at(f(cur), 105);
      const area = (() => { const e = this._h.entities?.[this._c.entity], dv = this._h.devices?.[e?.device_id], id = e?.area_id || dv?.area_id; return this._h.areas?.[id]?.name || ""; })();
      // humidity: a sensor shown next to the room; area: your own words for the room
      const hs = this._s(this._c.humidity), hum = hs && Number.isFinite(num(hs.state)) ? `${Math.round(num(hs.state))}%` : "";
      const order = ["heat", "cool", "heat_cool", "auto", "dry", "fan_only"];
      const list = [...order.filter((m) => (a.hvac_modes || []).includes(m)).slice(0, 3), ...((a.hvac_modes || []).includes("off") ? ["off"] : [])];
      const f1 = (x) => fmt(x, Number.isInteger(x) ? 0 : 1);
      const set = !Number.isFinite(target) ? "" : dual ? say("climate.set_to", { t: `${f1(target)}–${f1(target2)}` }) : say("climate.set_to", { t: f1(target) });
      return `<div class="tk ${tone}${off ? " is-off" : ""}">
        <button class="hd" data-act="more" data-e="${esc(this._c.entity)}"><b class="disp">${esc(this._name(this._c.entity, this._c.name))}</b><span class="muted">${esc([this._c.area ?? area, hum].filter(Boolean).join(" · "))}</span></button>
        <div class="td"><svg viewBox="0 0 240 240" aria-hidden="true"><circle class="face" cx="120" cy="120" r="86"/>${ticks}${Number.isFinite(cur) ? `<circle class="cur" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6"/>` : ""}</svg>
          <div class="tt">${off || dual || !Number.isFinite(target)
            ? `<small>${esc(off ? say("off") : word2("mode", mode))} · ${say("inside")}</small><b class="disp">${fmt(cur, 1)}°</b><span>${esc(set)}</span>`
            : `<small>${esc(has(`hvac_to.${a.hvac_action}`) ? say(`hvac_to.${a.hvac_action}`) : say("climate.set"))}</small><b class="disp">${f1(target)}°</b><span><i class="dot"></i>${say("inside")} ${fmt(cur, 1)}°</span>`}</div></div>
        ${off ? "" : `<div class="pm2"><button data-act="down" aria-label="${say("lower")}"><ha-icon icon="mdi:minus"></ha-icon></button><button data-act="up" aria-label="${say("raise")}"><ha-icon icon="mdi:plus"></ha-icon></button></div>`}
        <div class="hv" style="--n:${list.length || 1}">${list.map((m) => `<button class="m-${esc(m)} ${m === mode ? "on" : ""}" data-act="mode" data-mode="${esc(m)}"><ha-icon icon="${MI[m] || "mdi:thermostat"}"></ha-icon>${esc(word2("mode", m))}</button>`).join("")}</div></div>`;
    }
  }
  // the words over the set point while it works
  const MI = { off: "mdi:power", heat: "mdi:fire", cool: "mdi:snowflake", heat_cool: "mdi:sun-snowflake-variant", auto: "mdi:thermostat-auto", dry: "mdi:water-percent", fan_only: "mdi:fan" };
  ClimateCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:16px; display:flex; flex-direction:column; gap:6px; --tone:var(--halcyon-accent, var(--primary-color)); }
    .heat { --tone:var(--state-climate-heat-color, #ff8a3d); } .cool { --tone:var(--state-climate-cool-color, #4aa3ff); } .off { --tone:var(--halcyon-muted, #888); }
    .name { display:flex; flex-direction:column; } .name b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .name small { font-size:13px; }
    .dial { position:relative; flex:1; min-height:170px; display:grid; place-items:center; }
    .dial svg { width:min(100%, 230px); height:auto; max-height:100%; }
    .track, .val { fill:none; stroke-width:14; stroke-linecap:round; }
    .track { stroke:color-mix(in srgb, currentColor 13%, transparent); }
    .val { stroke:var(--tone); }
    .knob { fill:#fff; stroke:var(--tone); stroke-width:5; }
    .mid { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; pointer-events:none; }
    .tgt { font-size:44px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); line-height:1; font-variant-numeric:tabular-nums; white-space:nowrap; } .tgt span { font-size:24px; vertical-align:top; }
    .tgt.dual { font-size:30px; letter-spacing:-.02em; } .tgt.dual span { font-size:18px; }
    .mid .muted { font-size:14px; display:flex; align-items:center; gap:4px; --mdc-icon-size:16px; }
    .pm { position:absolute; bottom:4px; width:42px; height:42px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .minus { left:calc(50% - 74px); } .plus { right:calc(50% - 74px); }
    .modes { display:flex; justify-content:center; gap:8px; }
    .mode { width:44px; height:40px; border-radius:calc(12px * var(--halcyon-round, 1)); display:grid; place-items:center; --mdc-icon-size:19px; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .mode.on { background:var(--tone); color:#fff; }
    .tk { height:100%; box-sizing:border-box; padding:calc(22px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:10px; --tone:var(--halcyon-accent, var(--primary-color)); }
    .tk.heat { --tone:#ff9a52; } .tk.cool { --tone:#6cb6ff; }
    .hd { display:flex; justify-content:space-between; align-items:baseline; gap:12px; width:100%; }
    .hd b { font-size:19px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .hd span { font-size:14px; }
    .td { position:relative; flex:1; min-height:0; display:grid; place-items:center; }
    .td svg { height:100%; width:100%; max-height:260px; }
    .td line { stroke:color-mix(in srgb, var(--halcyon-muted, #888) 45%, transparent); stroke-width:3.2; stroke-linecap:round; }
    .td line.lit { stroke:var(--tone); }
    .is-off .td line { stroke:color-mix(in srgb, var(--halcyon-muted, #888) 28%, transparent); }
    .td .face { fill:var(--halcyon-surface-2, rgba(127,127,127,.08)); stroke:color-mix(in srgb, currentColor 6%, transparent); }
    .td .cur { fill:var(--halcyon-text, var(--primary-text-color)); stroke:var(--ha-card-background, var(--card-background-color, #1c1c1c)); stroke-width:3; }
    .tt { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; pointer-events:none; }
    .tt small { text-transform:uppercase; letter-spacing:.12em; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .tt b { font-size:46px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; line-height:1.1; font-variant-numeric:tabular-nums; }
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
    .hv .m-heat.on { background:#ff9a52; color:#24140a; } .hv .m-cool.on { background:#6cb6ff; color:#0a1624; }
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
    static editorNeeds(c, h) { return c.now ? nowNeeds(h, c.now, adbOf(h, [c.entity])) : []; }
    static getStubConfig(hass) { return { type: "custom:halcyon-media-card", entity: stub(hass, ["media_player"], (s) => s.state === "playing")[0] || stub(hass, ["media_player"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "media_player" } } }, { name: "name", selector: { text: {} } },
        { name: "group", selector: { boolean: {} } }, { name: "speakers", selector: { entity: { multiple: true, filter: { domain: "media_player", supported_features: [524288] } } } }],
        computeLabel: (s) => ({ entity: "Player", name: "Name", group: "Group speakers", speakers: "Speakers to group with" })[s.name],
        computeHelper: (s) => ({ group: "A button under the player for each speaker that can play in step with it.", speakers: "Empty: every speaker of the same integration." })[s.name] };
    }
    static options = ["detail", "recent", "attribute", "play", "actions", "kinds", "now", "now_app", "lookup", "subtitle", "status_on", "status_off", "play_where", "icon", "locale"]; // options it reads that its editor doesn't show
    _check(c) { if (!c.entity && !c.recent) throw new Error("Pick a media player"); }
    _grouping() { return !this._c?.detail && this._c?.group !== false && (this._c?.group === true || favIds(this._c?.speakers).length > 0); }
    getGridOptions() { return this._c?.detail ? { columns: "full", rows: "auto" } : this._grouping() ? { columns: 12, rows: "auto", min_columns: 6 } : { columns: 12, rows: 3, min_columns: 6, min_rows: 3 }; }
    getCardSize() { return this._c?.detail ? 12 : 3; }
    _deps() { return [this._c.entity, this._c.recent, this._c.now, ...(this._grouping() ? this._mates(this._c.entity, this._c.speakers) : [])].filter(Boolean); }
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
        hero = `<div class="hero" style="--pic:url('${esc(x.bg2 || x.poster)}')"><div class="bg">${x.bg ? `<img alt="" src="${esc(x.bg)}" data-alt="${esc(x.bg2)}">` : x.poster ? `<img class="blur" alt="" src="${esc(x.poster)}">` : ""}</div>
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
      const pic = a.entity_picture_local || a.entity_picture;
      const title = a.media_title || (off ? say("off") : say("nothing_playing")), sub = a.media_artist || a.media_album_name || a.app_name || a.media_series_title || "";
      const dur = num(a.media_duration), pos = num(a.media_position);
      const pct = dur > 0 && Number.isFinite(pos) ? Math.min(100, pos / dur * 100) : 0;
      const b = (svc, icon, label, cls = "") => `<button class="ctl ${cls}" data-act="call" data-svc="media_player.${svc}" data-e="${esc(this._c.entity)}" aria-label="${label}"><ha-icon icon="${icon}"></ha-icon></button>`;
      return `<div class="wrap ${pic ? "art" : ""}">${pic ? `<div class="blur" style="background-image:url('${esc(pic)}')"></div>` : ""}
        <button class="cover" data-act="more" data-e="${esc(this._c.entity)}">${pic ? `<img src="${esc(pic)}" alt="">` : `<ha-icon icon="mdi:music-note-outline"></ha-icon>`}</button>
        <div class="info"><button class="who muted" data-act="more" data-e="${esc(this._c.entity)}">${this._icon(this._c.entity)} ${esc(this._name(this._c.entity, this._c.name))}</button>
          <div class="title disp">${esc(title)}</div><div class="sub muted">${esc(sub)}</div>
          ${pct ? `<div class="bar"><i style="width:${pct.toFixed(1)}%"></i></div>` : ""}
          <div class="row">${off ? b("turn_on", "mdi:power", say("turn_on"), "main") : `${b("media_previous_track", "mdi:skip-previous", say("previous"))}${b("media_play_pause", playing ? "mdi:pause" : "mdi:play", playing ? say("pause") : say("play"), "main")}${b("media_next_track", "mdi:skip-next", say("next"))}
            ${a.volume_level != null ? `<input class="vol" type="range" min="0" max="100" value="${Math.round(num(a.volume_level) * 100)}" style="--p:${Math.round(num(a.volume_level) * 100)}%" aria-label="${say("volume")}">` : ""}`}</div></div></div>${this._grouping() ? this._joinBlock(this._c.entity, this._c.speakers) : ""}`;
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
    .hero .bg::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg, rgba(9,11,16,.96) 0%, rgba(9,11,16,.85) 34%, rgba(9,11,16,.35) 64%, rgba(9,11,16,.1) 100%), linear-gradient(0deg, rgba(9,11,16,.9) 0%, rgba(9,11,16,0) 45%); }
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
    .btns .go { gap:8px; padding:0 22px 0 16px; background:#fff; color:#0d1016; font-size:15px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:24px; box-shadow:0 10px 30px rgba(0,0,0,.35); } .btns .go small { font-size:12px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:#5d6576; }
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
    .it:not(.ps) .im::after { content:""; position:absolute; inset:0; z-index:1; background:linear-gradient(0deg, rgba(0,0,0,.55), transparent 50%); }
    .it.cur .im { box-shadow:0 0 0 2px var(--halcyon-accent, var(--primary-color)); }
    .wp { position:absolute; z-index:3; right:10px; bottom:12px; display:grid; place-items:center; width:40px; height:40px; border-radius:50%; background:rgba(255,255,255,.95); color:#0d1016; --mdc-icon-size:22px; box-shadow:0 8px 20px rgba(0,0,0,.4); opacity:0; }
    .it:hover .wp, .it.cur .wp, .it:focus-visible .wp { opacity:1; }
    .im .live.sm { position:absolute; z-index:3; left:10px; top:10px; font-size:10.5px; padding:4px 9px; }
    .im .bar { position:absolute; z-index:2; left:12px; right:60px; bottom:16px; height:4px; border-radius:99px; background:rgba(255,255,255,.25); overflow:hidden; } .im .bar i { display:block; height:100%; border-radius:inherit; background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
    .ps .ok { position:absolute; z-index:2; top:8px; right:8px; width:24px; height:24px; border-radius:50%; display:grid; place-items:center; background:rgba(79,209,139,.9); color:#0d1016; --mdc-icon-size:16px; }
    .it .tx { display:flex; flex-direction:column; gap:2px; padding:10px 2px 0; min-width:0; }
    .it .tx b { font-size:14px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .it .tx span { font-size:12px; opacity:.75; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .it .tx em { font-style:normal; font-size:11.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .none { padding:24px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    @container (max-width: 760px) { .hero { min-height:0; padding:150px 18px 20px; border-radius:calc(20px * var(--halcyon-round, 1)); } .hero .bg img { object-position:center top; }
      .hero .bg::after { background:linear-gradient(0deg, rgba(9,11,16,.97) 0%, rgba(9,11,16,.85) 45%, rgba(9,11,16,.25) 80%, rgba(9,11,16,.1) 100%); }
      .hero .poster { display:none; } .logo img { max-height:80px; } .logo b { font-size:30px; } .sum { font-size:13px; } }
    ha-card:has(.mpg) { container-type:inline-size; }
    .wrap { position:relative; height:100%; box-sizing:border-box; padding:16px; display:flex; gap:18px; align-items:center; }
    .blur { position:absolute; inset:-30px; z-index:-1; background-size:cover; background-position:center; filter:blur(36px) saturate(1.4); opacity:.55; }
    .art { color:#fff; } .art::after { content:""; position:absolute; inset:0; z-index:-1; background:linear-gradient(90deg, rgba(0,0,0,.66), rgba(0,0,0,.42)); }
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
    if (!st) return { err: `${eid} isn't in Home Assistant any more.` };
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
        return { err: `${who} can't play links from Home Assistant.` };
      }
    }
    if (!app) return { err: `${who} can't play this.` };
    const only = yt ? { note: `${who} opens YouTube, but can't start a particular video or playlist from Home Assistant.` } : {};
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
    if (plat === "cast") return { err: `Google Cast can't open ${app.name}. Use this TV's Android TV Remote or ADB player instead.` };
    return { err: `${who} can't open ${app.name} from Home Assistant${feat & 2048 ? `: it isn't in the TV's app list` : ""}.` };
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
    _favs() { return (Array.isArray(this._c.favorites) ? this._c.favorites : []).filter(plain).map((f, i) => {
      const m = plain(f.media) ? f.media : {}, md = m.metadata || {};
      return { ...f, i, id: f.media_content_id || m.media_content_id || "", type: f.media_content_type || m.media_content_type || "music", name: f.name || md.title || "Favourite", thumb: md.thumbnail || "", brand: favBrand(`${f.app || ""} ${f.media_content_id || m.media_content_id || ""}`, f.media_content_type || m.media_content_type) };
    }).filter((f) => f.id || f.app).map((f) => f.id || !f.app ? f : { ...f, name: f.name === "Favourite" ? tvApp(f.app).name : f.name }); }
    // every speaker that can play media (feature 512), unless the card or the favourite lists its own
    _speakers(f) {
      const own = favIds(f?.speakers).length ? favIds(f.speakers) : favIds(this._c.speakers);
      const can = (st) => (f?.app || f?.type === "app") ? canApp(st) : (st.attributes.supported_features & 512);
      const l = own.length ? own : Object.keys(this._h.states).filter((id) => id.startsWith("media_player.") && can(this._h.states[id]) && this._h.states[id].state !== "unavailable");
      const last = (() => { try { return localStorage.getItem(FAV_LAST); } catch { return null; } })();
      return this._c.last_first === false || !last || !l.includes(last) ? l : [last, ...l.filter((x) => x !== last)];
    }
    _deps() { const f = this._favs(); return [...new Set([...f.flatMap((x) => this._speakers(x)), ...f.flatMap((x) => favIds(x.target))])]; }
    _extra() { return `${this._open ?? ""}|${this._imgs ? Object.values(this._imgs).map((x) => x.url).join(",") : ""}`; }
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
      return Object.values(this._h.states).filter((s) => s.entity_id.startsWith("media_player.") && !["off", "standby", "unavailable"].includes(s.state)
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
  // ---------- Modes: big buttons for scenes, scripts and switches, or for each option of a dropdown helper
  class ModesCard extends HalcyonCard {
    static getStubConfig(hass) {
      const sel = stub(hass, ["input_select", "select"], (s) => /mode/i.test(s.entity_id))[0];
      return sel ? { type: "custom:halcyon-modes-card", title: "Modes", entity: sel, columns: 2 } : { type: "custom:halcyon-modes-card", entities: stub(hass, ["scene", "script"]).slice(0, 4) };
    }
    static getConfigForm() {
      return { schema: [{ name: "title", selector: { text: {} } },
        { name: "entities", selector: { entity: { multiple: true, domain: ["scene", "script", "input_boolean", "switch", "automation", "button", "input_button"] } } },
        { name: "entity", selector: { entity: { domain: ["input_select", "select"] } } },
        { name: "style", selector: { select: { mode: "dropdown", options: [{ value: "panel", label: "Buttons in a panel" }, { value: "compact", label: "Slim buttons in a panel" }, { value: "chips", label: "One row of pills" }] } } },
        { name: "columns", selector: { number: { min: 1, max: 6, mode: "slider" } } },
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
    _deps() { return [this._c.entity, ...ids(this._c.entities), ...(this._c.entities || []).map((x) => x?.when_entity)].filter(Boolean); }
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
    _act(act, el) { if (act === "opt") this._call(`${this._c.entity.split(".")[0]}.select_option`, { entity_id: this._c.entity, option: el.dataset.o }); }
    _html() {
      const subs = String(this._c.subtitles || "").split("\n").map((x) => x.trim());
      const guess = (n) => MODE_ICONS.find(([k]) => k.test(n))?.[1];
      const btn = (on, attrs, icon, name, sub) => `<button class="m ${on ? "on" : ""}" ${attrs}><span class="bubble">${icon}</span><span class="mt"><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span></button>`;
      const sel = this._s(this._c.entity), own = this._c.options || {};
      // options: { "All Record": "24/7" } or { "All Record": { name: "24/7", icon: "mdi:record" } }
      const opt = (o) => (typeof own[o] === "string" ? { name: own[o] } : own[o] || {});
      // a dropdown and scripts together: the scripts run, and the one named like the dropdown's state is lit
      const buttons = sel && !this._c.entities?.length
        ? (sel.attributes.options || []).map((o, i) => btn(sel.state === o, `data-act="opt" data-o="${esc(o)}"`, `<ha-icon icon="${esc(opt(o).icon || guess(opt(o).name || o) || "mdi:circle-medium")}"></ha-icon>`, opt(o).name || o, subs[i]))
        : (this._c.entities || []).map(item).filter((x) => x.entity).map((x, i) => {
          if (!this._when(x) || !this._due(x)) return "";
          const s = this._s(x.entity), name = this._name(x.entity, x.name);
          const on = this._hxState === "off" ? false : sel ? sel.state === (x.option || name) : ["switch", "input_boolean", "automation"].includes(x.entity.split(".")[0]) && s?.state === "on";
          const ic = x.icon || s?.attributes.icon || guess(this._name(x.entity, x.name));
          return btn(on, `data-act="toggle" data-e="${esc(x.entity)}"`, ic ? `<ha-icon icon="${esc(ic)}"></ha-icon>` : this._icon(x.entity), name, x.secondary ?? subs[i]); }).filter(Boolean);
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
    .row { flex:1; display:grid; grid-auto-flow:column; grid-auto-columns:minmax(120px, 1fr); gap:10px; overflow-x:auto; scrollbar-width:none; }
    .m { display:flex; flex-direction:column; justify-content:space-between; gap:12px; padding:12px; border-radius:calc(18px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); min-height:84px; min-width:0; }
    .row.cols { grid-auto-flow:row; grid-template-columns:repeat(var(--cols), minmax(0, 1fr)); grid-auto-rows:minmax(48px, 1fr); overflow:visible; }
    .row.cols .m { flex-direction:row; align-items:center; justify-content:flex-start; gap:12px; min-height:48px; padding:10px 16px; }
    .row.cols .bubble { width:auto; height:auto; background:none; color:inherit; }
    .mt { display:flex; flex-direction:column; min-width:0; line-height:1.25; }
    .mt b { font-size:15px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .mt small { font-size:12.5px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted, var(--secondary-text-color)); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
    .m.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); box-shadow:var(--halcyon-on-shadow, none); } .m.on .bubble { background:rgba(255,255,255,.22); color:inherit; }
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
    .row.chips { display:flex; gap:10px; overflow-x:auto; scrollbar-width:none; padding:12px 8px 22px; margin:-12px -8px -22px; scroll-padding-inline:8px; }
    .row.chips::-webkit-scrollbar { display:none; }
    .chips .m { flex:none; flex-direction:row; align-items:center; justify-content:flex-start; min-height:0; height:38px; gap:7px; padding:0 calc(14px * var(--halcyon-pad, 1)) 0 calc(11px * var(--halcyon-pad, 1));
      border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface, var(--card-background-color)); border:var(--halcyon-line-width, 1px) solid var(--halcyon-line, rgba(127,127,127,.18)); font-size:14px; --mdc-icon-size:17px; }
    .chips .m.on { border-color:transparent; background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); } .chips .bubble { width:auto; height:auto; background:none !important; color:inherit; }
    .chips .mt small { display:none; } .chips .mt b { font-size:14px; }
  `;

  // ---------- Energy: today or this week, a bar for each day or hour, the cost, and which devices used it (Home Assistant's long-term statistics)
  const E_COLORS = ["var(--halcyon-accent, var(--primary-color))", "#6fd3a8", "#ffb36b", "#6fd3ff", "#ff7a90", "#c79bff", "#f5d76e", "#5ec4b6"];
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
    /* each kind has its colour; a theme with halcyon-art-bg gives every tile but a warning that one colour */
    .wb { background:var(--hx-g, none), var(--halcyon-art-bg, var(--wbg, var(--halcyon-surface-2, rgba(127,127,127,.14)))); } .wb.warn { background:var(--hx-g, none), var(--wbg); } .wb.idle { background-image:none; }
    .wb.temp { --wbg:#d52a3a; } .wb.power { --wbg:#aa5520; } .wb.air { --wbg:#127a5a; }
    .wb.sky { --wbg:#3462e6; } .wb.time { --wbg:#5a58da; } .wb.net { --wbg:#1c7689; }
    .wb.warn { --wbg:#c1452f; } .wb.hum { --wbg:#216ad4; } .wb.sun { --wbg:#be4723; }
    .wb.wind { --wbg:#8048e6; } .wb.rain { --wbg:#b2317e; } .wb.own { --wbg:var(--c); }
    .wb.idle { --wbg:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:inherit; box-shadow:none; } .wb.idle::before { display:none; } .wb.idle > b, .wb.idle .art { opacity:.7; }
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
    .sw-d > span { font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .sw-d em { font-style:normal; font-size:12px; color:#6fd3ff; }
    .sw-d i { font-style:normal; color:var(--halcyon-muted, var(--secondary-text-color)); text-align:right; font-variant-numeric:tabular-nums; } .sw-d i:last-child { color:inherit; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); text-align:left; }
    .sw-d.open { display:flex; flex-direction:column; align-items:stretch; gap:0; height:auto; padding:0; border-radius:calc(22px * var(--halcyon-round, 1)); overflow:hidden; cursor:default; margin:4px 0; }
    .sw-d.open:hover { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .sw-ban { position:relative; isolation:isolate; display:flex; justify-content:space-between; align-items:flex-end; gap:12px; height:118px; padding:14px 16px; background:#1a2130; border:0; font:inherit; color:#fff; text-align:left; cursor:pointer; overflow:hidden; }
    .sw-ban .bg { position:absolute; inset:0; background-color:#1a2130; background-size:cover; background-position:center; } .sw-ban .bg::before { display:none; }
    .sw-ban .bg::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg, rgba(10,13,20,.05) 0%, rgba(10,13,20,.55) 100%); }
    .sw-ban > :not(.bg) { position:relative; z-index:1; }
    .sw-dt { display:flex; flex-direction:column; gap:1px; min-width:0; text-shadow:0 1px 8px rgba(0,0,0,.45); } .sw-dt small { font-size:13px; color:#eef0f6; } .sw-dt b { font-size:22px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    .sw-dtemp { display:flex; flex-direction:column; align-items:flex-end; text-shadow:0 1px 10px rgba(0,0,0,.45); }
    .sw-dtemp b { font-size:50px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); letter-spacing:-.05em; line-height:.95; } .sw-dtemp span { font-size:13px; color:#eef0f6; white-space:pre; }
    .sw-body { display:flex; flex-direction:column; gap:16px; padding:14px 16px 16px; }
    .sw-tip { display:flex; align-items:center; gap:12px; padding:10px 12px; border-radius:calc(16px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--c) 10%, color-mix(in srgb, var(--halcyon-hi, #fff) 3%, transparent)); }
    .sw-tip > span { flex:none; width:38px; height:38px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--c); color:#10141c; --mdc-icon-size:21px; }
    .sw-tip > div { display:flex; flex-direction:column; min-width:0; } .sw-tip b { font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .sw-tip small { font-size:12.5px; color:var(--halcyon-text-2, var(--halcyon-muted, var(--secondary-text-color))); }
    .sw-hours { display:flex; gap:2px; overflow-x:auto; scrollbar-width:none; margin:0 -16px; padding:0 16px; scroll-padding-inline:16px; scroll-snap-type:x proximity; }
    .sw-hours::after { content:""; flex:none; width:16px; } .sw-hours::-webkit-scrollbar { display:none; }
    .sw-hours > div { flex:none; width:50px; display:flex; flex-direction:column; align-items:center; gap:6px; padding:8px 0; border-radius:calc(14px * var(--halcyon-round, 1)); scroll-snap-align:start; --mdc-icon-size:22px; }
    .sw-hours > div.cur { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 14%, transparent); }
    .sw-hours span { font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); } .sw-hours b { font-size:15.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .sw-hours em { font-size:10.5px; font-style:normal; color:#6fb8ff; margin-top:-3px; }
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
  const carbonLevel = (g, L) => (!Number.isFinite(g) ? { key: "none", col: "#9aa3b2", icon: "mdi:molecule-co2" } : g < L.clean ? { key: "clean", col: "#7ee2a8", icon: "mdi:leaf" }
    : g <= L.dirty ? { key: "mixed", col: "#ffb36b", icon: "mdi:transmission-tower" } : { key: "dirty", col: "#ff7a90", icon: "mdi:factory" });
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
        return popup(id, { name: say("carbon.title"), footer: "Full history", footer_icon: "mdi:chart-line", ...(POPUP_OPTS.get(id) || {}), card: "control",
          carbon: { fossil: g.fossil, clean_below: g.L.clean, dirty_above: g.L.dirty }, home: g.energy || this._main() || this._devs().map((x) => x.id) });
      const d = this._devs().find((x) => x.id === id || (x.power && x.power === id));
      if (!d || this._c.more_info === "home-assistant" || !this._s(d.id)) return super._more(id);
      popup(d.id, { card: "control", name: d.name, power: d.power || undefined, chart_color: d.col, tariff: this._c.tariff, price: this._c.price, home: this._main() || this._devs().map((x) => x.id),
        area: "Energy use · estimated", footer: "Full history", footer_icon: "mdi:chart-line", ...(POPUP_OPTS.get(d.id) || {}) });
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
        const label = main ? this._s(main)?.attributes.friendly_name || main : "these devices";
        bars = `<div class="nodata muted">${ids1.every(meter) ? "No use recorded yet. Home Assistant adds up the meter once an hour, so the first bar shows after the next full hour."
          : `Home Assistant keeps no history for ${esc(label)}. Pick a meter in kWh that only counts up, such as one from your energy settings.`}</div>`;
      }
      const p = this._s(this._c.power), w = num(p?.state);
      const delta = range !== "day" && prev > 0.05 ? Math.round(((total - prev) / prev) * 100) : null;
      const chip = range === "day" ? "Today" : delta != null ? `${delta > 0 ? "+" : ""}${delta}% vs last week`
        : Number.isFinite(first) && first > since ? `Since ${new Date(first).toLocaleDateString(lang, { weekday: "short" })}` : "Last 7 days";
      const chips = [chip, p && Number.isFinite(w) ? `<i></i>${w >= 1000 ? fmt(w / 1000, 2) + " kW" : fmt(w, 0) + " W"} now` : ""].filter(Boolean);
      // cost: your cost sensors (cost: { today, week, month }) when given, else the kWh times one price
      let cost = "";
      const C = this._c.cost || {}, money = this._money(lang), cv = (id) => num(this._s(id)?.state);
      if (C.today || C.week || C.month) {
        const a = range === "day" ? cv(C.today) : cv(C.week), b = cv(C.month);
        cost = `<div class="cost muted">${esc(money(a))} ${range === "day" ? "today" : "this week"} · ${esc(money(b))} this month</div>`;
      } else if (num(this._c.price) > 0) {
        const pr = num(this._c.price);
        cost = `<div class="cost muted">${esc(money(total * pr))} ${range === "day" ? "today" : "this week"} · ${esc(money(this._kwh("day", month.getTime()) * pr))} this month</div>`;
      }
      // the biggest users (top, 4 when not given); a device with list: false counts in the total but is not listed (standby)
      const all = this._devs().map((d) => ({ ...d, v: range === "day" ? this._kwh("hour", since, Infinity, d.id) : this._kwh("day", since, Infinity, d.id) }));
      const devs = all.filter((d) => d.list !== false && d.v > 0.005).sort((a, b) => b.v - a.v).slice(0, num(this._c.top) || 4);
      const uSum = Math.max(total, devs.reduce((a, d) => a + d.v, 0), 0.0001);
      const users = devs.length ? `<div class="eu">${devs.map((x, i) => `<button class="u" data-act="more" data-e="${esc(x.id)}"><i style="background:${E_COLORS[i % E_COLORS.length]}"></i><span>${esc(x.name)}</span><b>${fmt(x.v, x.v < 10 ? 2 : 1)} kWh</b><em>${fmt(Math.min(100, x.v / uSum * 100), 0)}%</em></button>`).join("")}</div>` : "";
      return `<div class="wrap"><div class="hd"><button class="t disp" data-act="more" data-e="${esc(main || "")}">${esc(this._c.name || "Energy")}</button>
          <div class="seg">${[["day", "Day"], ["week", "Week"]].map(([k, l]) => `<button class="${range === k ? "on" : ""}" data-act="range" data-r="${k}">${l}</button>`).join("")}</div></div>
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
        k = "hour"; from = d0; prevFrom = add(d0, -1); prevTo = new Date(now - DAY); label = "Today"; prevLabel = "yesterday by now";
        for (let h = 0; h < 24; h++) { const t = d0.getTime() + h * 36e5; bars.push({ t, e: t + 36e5, lab: h % 6 === 0 ? `${String(h).padStart(2, "0")}:00` : "", tip: `${String(h).padStart(2, "0")}:00`, now: h === now.getHours(), cheap: cheapAt(new Date(t)) }); }
      } else if (R === "week") {
        from = mon; prevFrom = add(mon, -7); prevTo = add(d0, -6); label = "This week"; prevLabel = "last week by now";
        for (let i = 0; i < 7; i++) { const d = add(mon, i); bars.push({ t: d.getTime(), e: add(d, 1).getTime(), lab: d.toLocaleDateString(lang, { weekday: "short" }), tip: d.toLocaleDateString(lang, { weekday: "long" }), now: d.getTime() === d0.getTime(), cheap: two && sunday && d.getDay() === 0 }); }
      } else {
        const n = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
        from = m1; prevFrom = new Date(d0.getFullYear(), d0.getMonth() - 1, 1); prevTo = new Date(d0.getFullYear(), d0.getMonth() - 1, d0.getDate() + 1); label = "This month"; prevLabel = "last month by now";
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
      const tiles = `<div class="bento">${tile("time", ART.ring(Math.min(100, (watts / 2000) * 100)), "Using now", Number.isFinite(watts) ? fmt(watts, 0) : "–", "W", live[0] ? `Most: ${live[0].name}` : "", this._c.power)}
        ${tile("time", ART.icon("mdi:calendar-today"), "Today", kwh(tToday), "kWh", money(costOf("today", tToday)), C.today)}
        ${tile("time", ART.icon("mdi:calendar-week"), "This week", kwh(tWeek), "kWh", money(costOf("week", tWeek)), C.week)}
        ${tile("time", ART.icon("mdi:calendar-month"), "This month", kwh(tMonth), "kWh", Number.isFinite(proj) ? `${money(mCost)} · about ${money(proj, 0)} by month end` : money(mCost), C.month)}</div>`;
      const rate = Number.isFinite(pDay) ? money(night ? pNight : pDay, 4) : "";
      const head = `<header class="eh"><span class="sq"><ha-icon icon="mdi:lightning-bolt"></ha-icon></span><div><small>${this._main() ? esc(this._name(this._main())) : `Estimated from ${devs.length || "your"} devices`}</small>
        <b class="disp">${esc(this._c.name || "Energy")}</b><span>${Number.isFinite(watts) ? `${fmt(watts, 0)} W right now` : "No live power"}${rate ? ` · ${night ? "cheap rate" : "day rate"} ${esc(rate)}/kWh` : ""}</span></div>
        <button class="pill" data-act="nav" data-path="/energy" aria-label="Detailed charts" title="Detailed charts"><ha-icon icon="mdi:chart-box-outline"></ha-icon><span>Detailed charts</span></button></header>`;
      const sunNow = sunday && now.getDay() === 0;
      const tip = !Number.isFinite(pDay) ? "" : `<div class="tip" style="--c:${night ? "#7ee2a8" : "#ffb36b"}"><span><ha-icon icon="${sunNow ? "mdi:calendar-star" : night ? "mdi:weather-night" : "mdi:white-balance-sunny"}"></ha-icon></span><div>
        <b>${!two ? "Price per kWh" : sunNow ? "Cheap all day today" : night ? "Cheap rate now" : "Day rate now"}</b>
        <small>${esc(!two ? `${money(pDay, 4)} per kWh` : sunNow ? `It is Sunday · ${money(pNight, 4)} per kWh until midnight` : night ? `${money(pNight, 4)} per kWh until ${nE}` : `${money(pDay, 4)} per kWh · the cheap rate starts at ${nS}${sunday ? ", and all of Sunday" : ""}`)}</small></div></div>`;
      const maxV = Math.max(0.001, ...bars.map((b) => b.v));
      const chart = `<div class="ec"><div class="et"><div><div class="tot"><b class="disp">${kwh(total)}</b><span>kWh</span></div>
          <div class="meta">${esc(label)}${Number.isFinite(cost) ? ` · <b>${esc(money(cost))}</b>` : ""}${delta != null ? ` <em class="${delta > 0 ? "up" : "down"}">${delta > 0 ? "+" : ""}${delta}% vs ${esc(prevLabel)}</em>` : ""}</div></div>
          <div class="seg">${[["day", "Today"], ["week", "Week"], ["month", "Month"]].map(([r, l]) => `<button class="${R === r ? "on" : ""}" data-act="range" data-r="${r}">${l}</button>`).join("")}</div></div>
        <div class="chart"><div class="grid"><span>${kwh(maxV)}</span><span>${kwh(maxV / 2)}</span><span>0</span></div>
          <div class="cb">${bars.map((b) => `<div class="cbar ${b.now ? "now" : ""} ${b.cheap ? "cheap" : ""}" title="${esc(b.tip)} · ${b.fut ? "not yet" : kwh(b.v) + " kWh"}"><i style="height:${b.fut ? 0 : Math.max(1.5, (b.v / maxV) * 100).toFixed(1)}%"></i></div>`).join("")}</div>
          <div class="cx">${bars.map((b) => `<span>${esc(b.lab)}</span>`).join("")}</div></div>
        ${two ? `<div class="lg"><span><i class="d"></i>Day rate</span><span><i class="c"></i>Cheap rate</span><span><i class="n"></i>${R === "day" ? "This hour" : "Today"}</span></div>` : ""}</div>`;
      const users = devs.map((d) => ({ ...d, v: st ? this._kwh(k, from.getTime(), Infinity, d.id) : 0 })).sort((a, b) => b.v - a.v);
      const uTot = Math.max(total || 0, users.reduce((a, d) => a + d.v, 0), 1e-4), perKwh = cost > 0.004 && total > 0 ? cost / total : NaN;
      const where = users.length ? users.map((d) => `<button class="dv ${d.v < 5e-4 ? "zero" : ""}" data-act="more" data-e="${esc(d.id)}"><i class="dot" style="background:${d.col}"></i>
          <span class="n"><b>${esc(d.name)}</b><small>${Math.round((d.v / uTot) * 100)}% of ${esc(label.toLowerCase())}${Number.isFinite(perKwh) ? ` · about ${esc(money(d.v * perKwh))}` : ""}</small></span>
          <span class="br"><em style="width:${d.v < 5e-4 ? 0 : Math.max(2, (d.v / Math.max(users[0].v, 1e-4)) * 100).toFixed(1)}%;background:${d.col}"></em></span><b class="k">${kwh(d.v)}<small> kWh</small></b></button>`).join("")
        : `<div class="none muted">${st ? "Nothing measured yet in this period" : "Loading…"}</div>`;
      const wMax = Math.max(1, ...live.map((d) => d.w));
      const lives = live.length ? live.map((d) => `<button class="lv" data-act="more" data-e="${esc(d.power)}"><i class="dot" style="background:${d.col}"></i><span>${esc(d.name)}</span>
          <span class="br"><em style="width:${Math.max(2, (d.w / wMax) * 100).toFixed(1)}%;background:${d.col}"></em></span><b>${W(d.w)}</b></button>`).join("") : `<div class="none muted">No live readings</div>`;
      const rateRow = (on, icon, name, price, when) => `<div class="rt ${on ? "on" : ""}"><span class="sq"><ha-icon icon="${icon}"></ha-icon></span><div><b>${esc(name)}</b><span>${esc(when)}</span></div><b class="p">${esc(money(price, 4))}<small>/kWh</small></b></div>`;
      const tariff = !Number.isFinite(pDay) ? "" : `<h3><span>Tariff</span>${T.cheap_sunday ? `<button class="pill ok ${sunday ? "on" : ""}" data-act="toggle" data-e="${esc(T.cheap_sunday)}">Cheap Sunday ${sunday ? "on" : "off"}</button>` : ""}</h3>
        ${two ? rateRow(!night, "mdi:white-balance-sunny", "Day rate", pDay, `${nE} to ${nS}`) + rateRow(night, "mdi:weather-night", "Cheap rate", pNight, `${nS} to ${nE}${sunday ? " and all Sunday" : ""}`) : rateRow(true, "mdi:flash", "Price", pDay, "All day")}`;
      // more: [{ entity, name, max, foot }], each under its own heading; with max, a bar of how much of max is used
      const more = (this._c.entities || []).map(item).filter((x) => this._s(x.entity)).map((x) => { const st = this._s(x.entity), n = num(st.state), pct = x.max > 0 && Number.isFinite(n) ? Math.min(100, (n / x.max) * 100) : null;
        return `<h3><span>${esc(this._name(x.entity, x.name))}</span></h3><button class="box" data-act="more" data-e="${esc(x.entity)}"><span class="row"><span>${esc(x.label || "Now")}</span>
          ${pct != null ? `<span class="br"><em style="width:${Math.max(2, pct).toFixed(1)}%;background:${pct >= 100 ? "#ffb36b" : "#7ee2a8"}"></em></span>` : ""}<b>${esc(((r) => r.v + r.u)(this._value(st, x)))}</b></span>${x.foot ? `<small>${esc(this._text(x.foot))}</small>` : ""}</button>`; }).join("");
      // two panels of their own, each an ha-card, so the theme draws them like any other card
      return `<div class="pg"><ha-card class="main">${head}${tip}${tiles}${chart}<h3><span>Where it went<small>${esc(label.toLowerCase())}</small></span></h3><div class="dvs">${where}</div></ha-card>
        <ha-card class="side">${this._co2Box()}<h3><span>Right now</span><b class="w">${Number.isFinite(watts) ? fmt(watts, 0) + " W" : "–"}</b></h3><div class="lvs">${lives}</div>${tariff}${more}</ha-card></div>`;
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
    .kwh b { font-size:clamp(32px, 10.5cqi, 42px); font-weight:calc(700 + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; line-height:1.1; font-variant-numeric:tabular-nums; }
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
    .bento .wb { min-height:112px; padding:14px 16px; background:var(--hx-g, none), var(--halcyon-art-bg, color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 42%, #171a40));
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
    .pill.ok.on { color:#7ee2a8; background:color-mix(in srgb, #7ee2a8 12%, transparent); border-color:color-mix(in srgb, #7ee2a8 30%, transparent); }
    .ec { display:flex; flex-direction:column; gap:14px; padding:18px 18px 14px; border-radius:calc(22px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, color-mix(in srgb, currentColor 5%, transparent)); }
    .et { display:flex; justify-content:space-between; align-items:flex-end; gap:12px; flex-wrap:wrap; }
    .tot b { font-size:clamp(38px, 8cqi, 44px); font-weight:calc(700 + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; line-height:1; font-variant-numeric:tabular-nums; } .tot span { font-size:15px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); margin-left:6px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .meta { display:flex; align-items:center; flex-wrap:wrap; gap:4px 10px; margin-top:8px; font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); } .meta b { color:var(--halcyon-text, var(--primary-text-color)); }
    .meta em { font-style:normal; font-size:12.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); padding:3px 9px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); }
    .meta em.down { color:#7ee2a8; background:color-mix(in srgb, #7ee2a8 14%, transparent); } .meta em.up { color:#ff7a90; background:color-mix(in srgb, #ff7a90 14%, transparent); }
    .ec .seg button { min-height:44px; padding:6px 20px; font-size:15px; }
    .chart { display:grid; grid-template-columns:36px 1fr; grid-template-rows:180px auto; column-gap:8px; row-gap:8px; }
    .grid { display:flex; flex-direction:column; justify-content:space-between; font-size:11px; color:var(--halcyon-muted, var(--secondary-text-color)); text-align:right; }
    .cb { display:flex; align-items:flex-end; gap:4px; border-bottom:1px solid color-mix(in srgb, currentColor 14%, transparent);
      background:linear-gradient(color-mix(in srgb, currentColor 8%, transparent) 1px, transparent 1px) 0 0 / 100% 50%; }
    .cbar { flex:1; height:100%; display:flex; align-items:flex-end; min-width:0; }
    .cbar i { width:100%; min-height:3px; border-radius:calc(6px * var(--halcyon-round, 1)) calc(6px * var(--halcyon-round, 1)) 0 0; background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 55%, transparent); }
    .cbar.cheap i { background:color-mix(in srgb, #7ee2a8 65%, transparent); } .cbar.now i { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
    .cx { grid-column:2; display:flex; gap:4px; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); } .cx span { flex:1; min-width:0; white-space:nowrap; overflow:visible; }
    .lg { display:flex; gap:18px; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); } .lg i { display:inline-block; width:9px; height:9px; border-radius:3px; margin-right:6px; }
    .lg .d { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 55%, transparent); } .lg .c { background:#7ee2a8; } .lg .n { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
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
    .cs { position:relative; display:block; height:8px; margin:3px 0; border-radius:999px; background:linear-gradient(90deg, #7ee2a8 0 calc(var(--a) - 1px), transparent 0 calc(var(--a) + 1px), #ffb36b 0 calc(var(--b) - 1px), transparent 0 calc(var(--b) + 1px), #ff7a90 0); }
    .cs i { position:absolute; top:50%; width:14px; height:14px; margin:-7px 0 0 -7px; box-sizing:border-box; border-radius:50%; background:#fff; border:3px solid #10141c; }
    .co2l { display:flex; align-items:center; gap:8px; width:100%; min-height:32px; font-size:14px; text-align:left; white-space:nowrap; } .co2l > span { flex:none; width:26px; height:26px; display:grid; place-items:center; border-radius:var(--halcyon-circle, 50%); --mdc-icon-size:16px; }
    .co2l b { font-weight:calc(600 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; } .co2l em { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; font-style:normal; color:var(--halcyon-muted, var(--secondary-text-color)); } .co2l small { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
  `;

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
    static getStubConfig(hass) { const s = EnergyCard.getStubConfig(hass); return { type: "custom:halcyon-energy-tips-card", entity: s.entity, power: s.power }; }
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
    _check() {} // with nothing set, it takes the Energy settings
    setConfig(c) { super.setConfig(c && c.carbon === undefined ? { ...c, carbon: true } : c); } // finds Electricity Maps by itself
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
    getCardSize() { return 6; }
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
      const line = ([k, v]) => say(`tips.${k}`, v), COL = { save: "#ffb36b", warn: "#ff7a90", info: "#6fd3ff", good: "#7ee2a8" };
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
    .st b { font-size:clamp(16px, 4.6cqi, 21px); font-weight:calc(700 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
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
    .v { font-size:30px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); line-height:1.1; position:relative; z-index:1; font-variant-numeric:tabular-nums; } .v small { font-size:15px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); margin-left:3px; opacity:.7; }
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
    _people() { const own = (this._c.entities || []).map(item).filter((x) => x.entity); return own.length ? own : Object.keys(this._h.states).filter((id) => id.startsWith("person.")).map((entity) => ({ entity })); }
    _zones() { const own = ids(this._c.zones); return (own.length ? own : Object.keys(this._h.states).filter((id) => id.startsWith("zone.") && !this._s(id).attributes.passive))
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
        : f.p.state === "home" ? this._tipHtml(say("people.is_home", { name: f.name }), say("people.since", { ago: ago(f.p.last_changed) }), "mdi:home-account", "#7ee2a8")
        : this._tipHtml(f.p.state === "not_home" ? say("people.is_away", { name: f.name }) : say("people.is_at", { name: f.name, place: where(f.p), place_low: where(f.p).toLowerCase() }), say("people.left", { km: km(f.d), ago: ago(f.p.last_changed) }), "mdi:walk", "#8e9dff");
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
    .row { display:flex; gap:14px; overflow-x:auto; scrollbar-width:none; }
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
    // bad: open, unlocked or a problem; ok: closed, locked or running; idle: off or missing
    _look(s) {
      if (!s) return "idle";
      const d = s.entity_id.split(".")[0];
      if (["unlocked", "open", "opening", "jammed", "triggered", "problem"].includes(s.state) || (d === "binary_sensor" && s.state === "on" && BAD_CLASS.includes(s.attributes.device_class))) return "bad";
      if (["binary_sensor", "lock", "cover"].includes(d)) return "ok";
      return ["off", "unavailable", "unknown", "idle", "standby"].includes(s.state) ? "idle" : "ok";
    }
    _html() {
      const a = this._s(this._c.alarm), st = a?.state || "";
      const list = (this._c.entities || []).map(item).filter((x) => x.entity);
      const issues = list.filter((x) => this._look(this._s(x.entity)) === "bad").length;
      const rows = list.map((x) => { const s = this._s(x.entity), k = this._look(s);
        return `<button class="r" data-act="more" data-e="${esc(x.entity)}"><span class="ic ${k}">${x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : this._icon(x.entity)}</span>
          <span class="n">${esc(this._name(x.entity, x.name))}</span><b class="${k}"><i></i>${esc(x.states ? this._value(s, x).v : this._state(s))}</b></button>`; }).join("");
      let head;
      if (a) {
        const AL = { disarmed: [say("alarm.disarmed"), "mdi:shield-off-outline", "off"], armed_home: [say("alarm.home"), "mdi:shield-home", "on"], armed_away: [say("alarm.away"), "mdi:shield-lock", "on"],
          armed_night: [say("alarm.night"), "mdi:shield-moon", "on"], armed_vacation: [say("alarm.vacation"), "mdi:shield-airplane", "on"], arming: [say("alarm.arming"), "mdi:shield-sync", "warn"],
          pending: [say("alarm.pending"), "mdi:shield-alert-outline", "warn"], triggered: [say("alarm.triggered"), "mdi:bell-ring", "alert"] }[st] || [this._state(a), "mdi:shield-outline", "off"];
        const btn = (svc, label, on) => `<button class="arm ${on ? "on" : ""}" data-act="arm" data-svc="${svc}">${label}</button>`;
        head = `<button class="al ${AL[2]}" data-act="more" data-e="${esc(this._c.alarm)}"><span class="shield"><ha-icon icon="${AL[1]}"></ha-icon></span>
          <span class="tx"><b class="disp">${esc(AL[0])}</b><small class="muted">${esc(this._c.message || (list.length ? (issues ? say("open_count", { n: issues }) : say("security.closed")) : this._name(this._c.alarm)))}</small></span></button>
          <div class="arms">${btn("alarm_disarm", say("off"), st === "disarmed")}${btn("alarm_arm_home", say("arm.home"), st === "armed_home")}${btn("alarm_arm_away", say("arm.away"), st === "armed_away")}${btn("alarm_arm_night", say("arm.night"), st === "armed_night")}</div>`;
      } else {
        head = `<div class="al"><span class="lk ${issues ? "warn" : ""}"><ha-icon icon="${issues ? "mdi:shield-alert-outline" : "mdi:shield-check-outline"}"></ha-icon></span>
          <span class="tx"><b class="disp">${issues ? say("security.need_look", { n: issues }) : say("security.secure")}</b><small class="muted">${esc(this._text(this._c.message) || (issues ? say("security.open") : say("security.closed")))}</small></span></div>`;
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

  // ---------- Light: a big brightness slider and a few colours
  class LightCard extends HalcyonCard {
    static getStubConfig(hass) { return { type: "custom:halcyon-light-card", entity: stub(hass, ["light"])[0] }; }
    static getConfigForm() {
      return { schema: [{ name: "entity", required: true, selector: { entity: { domain: "light" } } }, { name: "name", selector: { text: {} } }],
        computeLabel: (s) => ({ entity: "Light", name: "Name" })[s.name] };
    }
    _check(c) { if (!c.entity) throw new Error("Pick a light"); }
    getGridOptions() { return { columns: 6, rows: 3, min_columns: 6, min_rows: 2 }; }
    _deps() { return [this._c.entity]; }
    _act(act, el) {
      if (act !== "color") return;
      const name = this._name(this._c.entity, this._c.name), colour = el.getAttribute("aria-label");
      this._call("light.turn_on", { entity_id: this._c.entity, rgb_color: JSON.parse(el.dataset.rgb) })?.then?.(() => this._say(`${name}: ${colour}`), () => {});
    }
    _paint() {
      super._paint();
      const bar = this.shadowRoot.querySelector(".slider");
      if (!bar || bar.__wired) return;
      bar.__wired = true;
      const show = (p) => { bar.style.setProperty("--p", p + "%"); bar.querySelector("b").textContent = p + "%"; bar.setAttribute("aria-valuenow", p); bar.setAttribute("aria-valuetext", p ? p + "%" : say("off")); };
      const send = (p) => this._call(p ? "light.turn_on" : "light.turn_off", { entity_id: this._c.entity, ...(p ? { brightness_pct: p } : {}) });
      const set = (ev, done) => {
        const r = bar.getBoundingClientRect(), p = Math.round(Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)) * 100);
        show(p); if (done) send(p);
      };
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
      bar.addEventListener("pointerdown", (ev) => { bar.setPointerCapture(ev.pointerId); bar.__drag = true; set(ev); });
      bar.addEventListener("pointermove", (ev) => { if (bar.__drag) set(ev); });
      bar.addEventListener("pointerup", (ev) => { if (bar.__drag) { bar.__drag = false; set(ev, true); } });
      bar.addEventListener("pointercancel", () => { bar.__drag = false; this._redraw(); });
    }
    _html() {
      const s = this._s(this._c.entity);
      if (!s) return this._missing(this._c.entity);
      const on = s.state === "on", pct = this._key ?? (on ? Math.round(num(s.attributes.brightness, 255) / 2.55) : 0);
      const rgb = s.attributes.rgb_color, col = on && rgb ? `rgb(${rgb.join(",")})` : "var(--halcyon-on, var(--state-light-active-color, #ffc94d))";
      // the label on the fill: dark on a light colour, light on a dark one; on the bare track, the normal text colour
      // relative luminance as WCAG measures it, so the label takes whichever of black or white reads better
      const lum = rgb ? rgb.map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0) : null;
      const ink = pct < 18 ? "inherit" : lum == null ? "var(--halcyon-on-ink, var(--halcyon-ink, #111))" : 1.05 / (lum + 0.05) >= (lum + 0.05) / 0.0556 ? "#fff" : "#111";
      const modes = s.attributes.supported_color_modes || [];
      const colors = modes.some((m) => ["hs", "rgb", "rgbw", "rgbww", "xy"].includes(m))
        ? [["warm_white", 255, 180, 107], ["soft_white", 255, 228, 196], ["white", 255, 255, 255], ["blue", 120, 170, 255], ["purple", 190, 130, 255], ["pink", 255, 110, 160]].map(([n, ...c]) => `<button class="sw" data-act="color" data-rgb="[${c}]" style="background:rgb(${c})" aria-label="${say(`colour.${n}`)}"></button>`).join("") : "";
      return `<div class="wrap ${on ? "on" : ""}" style="--lc:${col}">
        <div class="top"><button class="bubble" data-act="toggle" data-e="${esc(this._c.entity)}" aria-label="${esc(this._turn(this._name(this._c.entity, this._c.name), this._isOn(this._s(this._c.entity))))}">${this._icon(this._c.entity)}</button>
          <button class="tx" data-act="more" data-e="${esc(this._c.entity)}"><b class="disp">${esc(this._name(this._c.entity, this._c.name))}</b><small class="muted">${on ? say("on") : say("off")}</small></button></div>
        <div class="slider" role="slider" tabindex="0" aria-label="${esc(say("light.brightness", { name: this._name(this._c.entity, this._c.name) }))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-valuetext="${pct ? pct + "%" : say("off")}" style="--p:${pct}%;--ink:${ink}"><i></i><b class="${pct < 18 ? "" : "lit"}">${pct}%</b></div>
        ${colors ? `<div class="sws" role="group" aria-label="${say("colour")}">${colors}</div>` : ""}</div>`;
    }
  }
  LightCard.css = `
    .wrap { height:100%; box-sizing:border-box; padding:calc(16px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; }
    .top { display:flex; align-items:center; gap:12px; } .bubble { width:44px; height:44px; --mdc-icon-size:22px; }
    .on .bubble { background:var(--lc); color:#1a1a1a; box-shadow:0 0 24px color-mix(in srgb, var(--lc) 55%, transparent); }
    .tx { display:flex; flex-direction:column; } .tx b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .tx small { font-size:13px; }
    .slider { position:relative; flex:1; min-height:52px; border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; cursor:pointer; touch-action:none;
      background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .slider:focus { outline:none; } .slider:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:3px; }
    .slider i { position:absolute; inset:0 auto 0 0; width:var(--p); background:var(--lc); }
    /* Monochrome turns colours grey, so the bulb's colour no longer predicts the label: use the theme's own pair */
    @container style(--halcyon-style: monochrome) { .slider i { background:var(--hx-g, none), var(--halcyon-on, var(--lc)); } .slider b.lit { color:var(--halcyon-on-ink, var(--ink)); } }
    .slider b { position:absolute; left:16px; top:50%; transform:translateY(-50%); font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); color:var(--ink, inherit); }
    .sws { display:flex; gap:10px; } .sw { width:36px; height:36px; flex:none; border-radius:50%; box-shadow:inset 0 0 0 1px rgba(0,0,0,.12); }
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
    .c0 { --cc:var(--halcyon-accent, var(--primary-color)); } .c1 { --cc:#f5a524; } .c2 { --cc:#3ec46d; } .c3 { --cc:#e5484d; }
    .tx { display:flex; flex-direction:column; min-width:0; } .tx b { font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .tx small { font-size:12px; }
  `;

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
  const POPUP_CARD = { remote: "control", light: "light", climate: "control", water_heater: "control", humidifier: "control", fan: "control", media_player: "control", vacuum: "control", sensor: "sensor", alarm_control_panel: "security", weather: "weather", calendar: "agenda" };
  const POPUP_CSS = `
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
        { name: "hide", selector: { entity: { multiple: true } } },
        { name: "style", selector: { select: { mode: "dropdown", options: [{ value: "compact", label: "Compact tiles" }, { value: "large", label: "Large tiles with a switch and readings" }] } } },
        { name: "tabs", selector: { select: { mode: "dropdown", options: [{ value: "always", label: "Always" }, { value: "phone", label: "Only on a phone" }, { value: "never", label: "Never" }] } }, values: { always: undefined, phone: "phone", never: false } },
        { name: "search", selector: { boolean: {} }, default: true },
        { type: "grid", name: "", schema: [{ name: "columns", selector: { number: { min: 2, max: 6, mode: "slider" } } },
          { name: "rows", selector: { number: { min: 0, max: 12, mode: "slider" } } }] },
        { name: "hold_action", selector: { ui_action: { actions: ["more-info", "toggle", "navigate", "url", "perform-action", "none"] } } },
      ], computeLabel: (s) => ({ title: "Title", entities: "Devices", hold_action: "When you hold a tile", hide: "Leave out", style: "Tiles", tabs: "A tab for each room",
        search: "Search field", columns: "Tiles per row", rows: "Rows before Show all" })[s.name],
      computeHelper: (s) => ({ entities: "Empty: every light, switch, fan, cover, lock and player.", hold_action: "Empty: nothing. An action without a target works on the tile's device.", hide: "Only while Devices is empty.", style: "Empty: compact tiles.", rows: "0: no limit." })[s.name] };
    }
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
    _extra() { return `${this._room || ""}|${this._q || ""}|${this._all ? 1 : 0}|${Math.floor(Date.now() / 60000)}`; }
    // hold_action: a Home Assistant action for a tile held down: its own, or the card's for every tile
    _holdOf(x) { const a = x?.hold_action ?? this._c.hold_action; return plain(a) && a.action && a.action !== "none" ? { entity: x.entity, ...a } : null; }
    _act(act, el) {
      if (act === "room") { this._room = el.dataset.room || ""; this._all = false; this._redraw(); }
      if (act === "all") { this._all = !this._all; this._redraw(); }
    }
    _paint() {
      if (!this._h || !this._c) return;
      // the search field stays in place while you type; only the tiles below it are redrawn
      const input = this.shadowRoot.querySelector("input.q"), focused = input && this.shadowRoot.activeElement === input;
      super._paint();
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
      if (d === "light" && on && a.brightness != null) return [show(Math.round(num(a.brightness) / 2.55), "%", say("brightness"))];
      if (d === "vacuum" && a.battery_level != null) return [show(fmt(num(a.battery_level), 0), "%", say("battery"))];
      if (d === "humidifier" && a.humidity != null) return [show(fmt(num(a.humidity), 0), "%", say("target"))];
      if (d === "cover" && a.current_position != null) return [show(fmt(num(a.current_position), 0), "%", say("open_state"))];
      if (d === "media_player" && on && a.volume_level != null) return [show(Math.round(num(a.volume_level) * 100), "%", say("volume"))];
      return [];
    }
    _html() {
      const h = this._h, areas = h.areas || {}, all = this._list(), large = this._c.style === "large";
      const rooms = [...new Set(all.map((x) => x.area).filter(Boolean))].map((a) => ({ id: a, name: areas[a]?.name || a }));
      const q = (this._q || "").toLowerCase();
      const shown = all.filter((x) => (!this._room || x.area === this._room)
        && (!q || `${this._name(x.entity, x.name)} ${areas[x.area]?.name || ""}`.toLowerCase().includes(q)));
      const on = all.filter((x) => this._isOn(this._s(x.entity))).length;
      const tabs = this._c.tabs !== false && rooms.length > 1 ? `<nav class="tabs${this._c.tabs === "phone" ? " ph" : ""}" role="tablist">${[{ id: "", name: say("all") }, ...rooms].map((r) =>
        `<button class="tab ${r.id === (this._room || "") ? "on" : ""}" role="tab" data-act="room" data-room="${esc(r.id)}">${esc(r.name)}</button>`).join("")}</nav>` : "";
      const search = this._c.search !== false ? `<label class="sb"><ha-icon icon="mdi:magnify"></ha-icon><input class="q" type="search" placeholder="${say("devices.search")}" value="${esc(this._q || "")}"></label>` : "";
      const cols = Math.max(2, Math.min(6, num(this._c.columns) || 3)), rows = this._c.rows === 0 ? 0 : num(this._c.rows) || 3;
      const cap = rows && !q && !this._all && shown.length > cols * rows ? cols * rows - 1 : shown.length;
      const more = cap < shown.length ? `<button class="more" data-act="all"><b>${say("show_all")}</b><small class="muted">${say("devices.count", { n: shown.length })}</small></button>`
        : this._all ? `<button class="more" data-act="all"><b>${say("show_fewer")}</b></button>` : "";
      const tiles = shown.slice(0, cap).map((x) => {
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
        if (!large) return `<div class="tog k-${esc(d)} ${isOn ? "on" : ""}${holds}">
          <button class="bubble" data-act="toggle" data-e="${esc(x.entity)}" aria-label="${esc(this._turn(this._name(x.entity, x.name), isOn))}">${icon}</button>
          <button class="tx" data-act="more" data-e="${esc(x.entity)}"><b>${esc(this._short(x.entity, x.name))}</b><small class="muted">${sub}</small></button></div>`;
        const data = this._data(x, s).slice(0, 3).map((r) => `<span${r.warn ? ' class="warn"' : ""}><b>${esc(r.v)}${r.u ? `<small>${esc(r.u.trim())}</small>` : ""}</b><span class="muted">${esc(r.l)}</span></span>`).join("");
        // color: the tile while on; busy_color: the tile while its status line says something (a colour or a gradient)
        const ink = x.color_ink ? `; --busy-ink:${esc(x.color_ink)}` : "";
        // a busy colour that is just the kind's own (as older setups wrote it) counts as unset, so Style > Each kind can change it
        const bc = x.busy_color && String(x.busy_color).replace(/\s+/g, "") !== BUSY_DEF[d] ? x.busy_color : null;
        const paint = busy && (look?.color || bc) ? ` style="--busy:${esc(look?.color || bc)}${look?.color ? "" : ink}"` : busy ? "" : devPaint(x, isOn);
        return `<div class="tog dev k-${esc(d)} ${isOn && !busy ? "on" : ""}${busy} ${gone ? "gone" : ""}${holds}" data-act="more" data-e="${esc(x.entity)}" role="button" tabindex="0"${paint}>
          <div class="dt"><span class="bubble">${icon}</span>${SWITCHABLE.includes(d) ? `<button class="sw ${isOn ? "on" : ""}" data-act="toggle" data-e="${esc(x.entity)}" role="switch" aria-checked="${isOn}" aria-label="${esc(this._turn(this._name(x.entity, x.name), isOn))}"${gone ? " disabled" : ""}><i></i></button>` : ""}</div>
          ${data ? `<div class="dd">${data}</div>` : ""}<b class="dn">${esc(this._short(x.entity, x.name))}</b><small class="ds muted">${sub}</small></div>`; }).join("");
      return `<div class="wrap${large ? " large" : ""}" style="--cols:${cols}">
        <div class="head"><b class="disp">${esc(this._c.title ?? say("devices"))}</b><span class="muted">${say("devices.on", { n: on, all: all.length })}</span>${search}</div>
        ${tabs}<div class="grid">${tiles || `<div class="empty muted">${say("nothing_here")}</div>`}${more}</div></div>`;
    }
    constructor() {
      super();
      this.shadowRoot.addEventListener("input", (e) => { if (e.target.matches("input.q")) { this._q = e.target.value; this._redraw(); } });
      this.shadowRoot.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".dev")) { e.preventDefault(); this._more(e.target.dataset.e); } });
      onHold(this, (ev) => {
        const tile = ev.composedPath().find((n) => n.classList?.contains("holds")), id = (tile?.dataset.e ? tile : tile?.querySelector("[data-e]"))?.dataset.e;
        const a = id && this._holdOf(this._list().find((x) => x.entity === id));
        return a && !(a.action === "toggle" && tile.classList.contains("hx-busy")) ? () => this._hassAction(a) : null; });
    }
  }
  DevicesCard.css = `
    ha-card { container:card / inline-size; }
    .wrap { height:100%; box-sizing:border-box; padding:calc(18px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:14px; }
    .head { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
    .head b { font-size:19px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .head > span { font-size:13px; }
    .large .head { justify-content:space-between; } .large .head > span { font-size:14px; }
    .sb { margin-left:auto; display:flex; align-items:center; gap:8px; height:40px; padding:0 14px; width:min(260px, 100%); box-sizing:border-box;
      border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:18px; }
    .q { flex:1; min-width:0; background:none; border:0; outline:none; color:var(--halcyon-text, var(--primary-text-color)); font:inherit; font-size:14px; }
    @media (min-width:641px) { .tabs.ph { display:none; } } /* tabs: phone */
    .tabs { display:flex; gap:4px; padding:4px; overflow-x:auto; scrollbar-width:none; align-self:flex-start; max-width:100%; box-sizing:border-box;
      border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1)); }
    .tab { min-height:40px; padding:8px 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); white-space:nowrap; font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .tab.on { background:var(--hx-g, none), var(--halcyon-nav-on, var(--halcyon-on, var(--primary-color))); color:var(--halcyon-nav-on-ink, var(--halcyon-on-ink, var(--halcyon-ink, #fff))); box-shadow:var(--halcyon-nav-on-shadow, none); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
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
    .tog.busy.k-climate { background:var(--hx-g, none), var(--hx-kind_climate, #238690); color:var(--hx-kind_climate-ink, #fff); }
    .tog.busy.k-fan, .tog.busy.k-humidifier { background:var(--hx-g, none), var(--hx-kind_fan, #2d8960); color:var(--hx-kind_fan-ink, #fff); }
    .tog.busy.k-vacuum, .tog.busy.k-lawn_mower { background:var(--hx-g, none), var(--hx-kind_vacuum, #447cc0); color:var(--hx-kind_vacuum-ink, #fff); }
    .tog.busy.k-media_player { background:var(--hx-g, none), var(--hx-kind_media, #be5974); color:var(--hx-kind_media-ink, #fff); }
    .tog.busy[style*="--busy"] { background:var(--busy); color:var(--busy-ink, #fff); } ${OWN_OFF}
    /* the styled looks paint a busy tile in their art colour instead */
    @container style(--halcyon-style: glass) or style(--halcyon-style: mono) or style(--halcyon-style: mission) or style(--halcyon-style: tactile) or style(--halcyon-style: dot) or style(--halcyon-style: monochrome) or style(--halcyon-style: minimal) or style(--halcyon-style: condensed) {
      .tog.busy:not(.alert) { background:var(--hx-g, none), var(--halcyon-art-bg, var(--halcyon-surface-2)) !important; }
    }
    .tog.busy.alert { background:var(--hx-g, none), #c0563a; }
    .tog.busy .bubble { background:color-mix(in srgb, currentColor 14%, transparent); color:inherit; } .tog.busy .muted { color:color-mix(in srgb, currentColor 82%, transparent); }
    .dd .warn b { color:#ffb36b; } .tog.busy .dd .warn b { color:#ffe08a; }
    .tog:active, .more:active { transform:scale(.98); }
    .more { display:flex; flex-direction:column; justify-content:flex-end; padding:14px; border-radius:calc(20px * var(--halcyon-round, 1));
      border:1px dashed color-mix(in srgb, var(--halcyon-hi, currentColor) 22%, transparent); }
    .more b { font-size:15px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .more small { font-size:12.5px; }
    .large { padding:calc(22px * var(--halcyon-pad, 1)); gap:18px; }
    .large .grid { flex:1; min-height:0; grid-auto-rows:minmax(0, 1fr); gap:calc(14px * var(--halcyon-gap, 1)); }
    .dev { gap:0; justify-content:flex-start; padding:16px; border-radius:calc(22px * var(--halcyon-round, 1)); cursor:pointer; overflow:hidden; min-height:0; container:tile / inline-size; }
    .dev:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
    .dev.gone > .dt { opacity:.45; } /* offline: the icon and switch fade; the name and "Offline" stay readable (fading the whole tile left them near 2:1) */
    .dev.gone .dn { color:var(--halcyon-text-2, var(--primary-text-color)); } .dev.gone { box-shadow:inset 0 0 0 var(--halcyon-line-width, 1px) var(--halcyon-line, rgba(127,127,127,.2)); background:transparent; }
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
      .large { padding:calc(18px * var(--halcyon-pad, 1)); overflow-y:auto; overscroll-behavior:contain; scrollbar-width:thin; }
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
    // Live: the video keeps running, so the card is not redrawn when the camera's picture token changes, only when it goes on or off
    _deps() { return this._c.live ? [] : [this._c.entity]; }
    _extra() { return this._c.live ? String(this._s(this._c.entity)?.state) : String(this._tick || 0); }
    connectedCallback() { this._timer = setInterval(() => { if (!this._c?.live && document.visibilityState === "visible") { this._tick = Date.now(); this._paint(); } }, 10000); }
    disconnectedCallback() { this._untext(); clearInterval(this._timer); this._stream?.remove(); this._stream = null; }
    set hass(h) {
      super.hass = h;
      const st = this._s(this._c?.entity);
      if (this._stream && st && this._stream.stateObj !== st) { this._stream.hass = h; this._stream.stateObj = st; }
      this._fill();
    }
    // HA's player draws the picture at its own height; this makes the image or video fill the frame (two levels: the player and the HLS or WebRTC player inside it)
    _fill() {
      if (!this._stream || !ADOPT) return;
      if (!CameraCard.FILL) { CameraCard.FILL = new CSSStyleSheet(); CameraCard.FILL.replaceSync(":host { display:block; height:100%; } img, video, ha-hls-player, ha-web-rtc-player, ha-mjpeg-player { display:block; width:100% !important; height:100% !important; max-height:none !important; object-fit:cover; }"); }
      const add = (r) => { if (r && !r.adoptedStyleSheets.includes(CameraCard.FILL)) r.adoptedStyleSheets = [...r.adoptedStyleSheets, CameraCard.FILL]; };
      const r = this._stream.shadowRoot; add(r);
      r?.querySelectorAll("ha-hls-player, ha-web-rtc-player, ha-mjpeg-player").forEach((x) => add(x.shadowRoot));
    }
    get hass() { return this._h; }
    _paint() {
      super._paint();
      const slot = this._c?.live && this.shadowRoot.querySelector(".cam");
      if (!slot || slot.querySelector("ha-camera-stream")) return;
      if (!this._stream) {
        // Home Assistant's own player (HLS, WebRTC or MJPEG, whichever the camera offers); it loads with HA's picture cards
        this._stream = document.createElement("ha-camera-stream");
        Object.assign(this._stream, { muted: true, controls: false, allowExoPlayer: false, fitMode: "cover" });
        if (!customElements.get("ha-camera-stream")) window.loadCardHelpers?.().then((x) => x.createCardElement({ type: "picture-entity", entity: this._c.entity, camera_view: "live" })).catch(() => {});
      }
      this._stream.hass = this._h; this._stream.stateObj = this._s(this._c.entity);
      slot.prepend(this._stream);
      // the player builds its inside after a moment, and again when it switches format
      [300, 1500, 5000].forEach((t) => setTimeout(() => this._fill(), t));
    }
    // the live view is Home Assistant's own
    _more(id) { this._fire("hass-more-info", { entityId: id, halcyon: true }); }
    _html() {
      const s = this._s(this._c.entity), live = s && s.state !== "unavailable";
      const pic = this._c.live && live ? "" : s?.attributes.entity_picture ? `${s.attributes.entity_picture}${s.attributes.entity_picture.includes("?") ? "&" : "?"}t=${this._tick || 0}` : "";
      const img = pic ? `<img src="${esc(pic)}" alt="">` : this._c.live && live ? "" : `<ha-icon icon="mdi:cctv"></ha-icon>`, name = esc(this._name(this._c.entity, this._c.name));
      if (!this._c.title) return `<button class="cam" ${this._tapAttr()}>${img}
        <span class="chip glass"><i class="${live ? "live" : ""}"></i>${name}</span></button>`;
      return `<div class="fr"><div class="hd"><b class="disp">${esc(this._c.title)}</b>${this._c.subtitle ? `<span class="muted">${esc(this._c.subtitle)}</span>` : ""}</div>
        <button class="cam framed" ${this._tapAttr()}>${img}${live ? `<span class="lv"><i></i>${say("live")}</span>` : ""}
          <span class="cn">${name}<small>${say("tap_to_open")}</small></span><span class="go"><ha-icon icon="mdi:arrow-top-right"></ha-icon></span></button></div>`;
    }
  }
  CameraCard.css = `
    .cam { position:relative; display:grid; place-items:center; width:100%; height:100%; min-height:160px; background:#000; color:#fff; --mdc-icon-size:40px; overflow:hidden; }
    .cam img, .cam ha-camera-stream { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
    .cam ha-camera-stream { display:block; pointer-events:none; }
    .chip { position:absolute; left:12px; bottom:12px; display:flex; align-items:center; gap:8px; padding:6px 12px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .chip i { width:8px; height:8px; border-radius:50%; background:#999; } .chip i.live { background:#4ade80; }
    .fr { height:100%; box-sizing:border-box; padding:calc(22px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:16px; }
    .hd { display:flex; justify-content:space-between; align-items:baseline; gap:12px; }
    .hd b { font-size:19px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; } .hd span { font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .framed { flex:1; height:auto; min-height:0; border-radius:calc(20px * var(--halcyon-round, 1)); }
    .framed::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg, transparent 55%, rgba(0,0,0,.55)); }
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
  // The key names for a remote (or LG's media player), with your own names on top; with only a media player, the
  // keys it can do itself (volume, mute, play and pause)
  // brand colours for app tiles, [light, dark], by the app's icon
  const TV_BRAND = { "mdi:cast-variant": ["#8ab4ff", "#3a55d8"], "mdi:youtube": ["#ff6b5f", "#c4162a"], "mdi:movie-open-play": ["#b892ff", "#6a4cf0"], "mdi:netflix": ["#ff4a52", "#8e0710"],
    "mdi:spotify": ["#4be08a", "#128c45"], "mdi:cast": ["#7cc8ff", "#4a6cf7"], "mdi:home-outline": ["#3fd1c5", "#1b7f9e"], "mdi:plex": ["#ffc94d", "#c7840f"], "mdi:apple": ["#9aa3b5", "#3b4252"] };
  const TV_YT = `<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5.6" fill="#ff0000"/><path d="M11.3 5.6v8.8l7.6-4.4z" fill="#fff"/></svg>`;
  const tvClock = (x) => { x = Math.max(0, Math.round(x)); const h = Math.floor(x / 3600), mm = Math.floor((x % 3600) / 60), ss = String(x % 60).padStart(2, "0"); return h ? `${h}:${String(mm).padStart(2, "0")}:${ss}` : `${mm}:${ss}`; };
  const keyMap = (card, rId, mId, extra) => {
    const h = card._h, plat = h.entities?.[rId]?.platform || h.entities?.[mId]?.platform || "";
    if (!rId && plat !== "webostv") {
      const f = card._s(mId)?.attributes.supported_features || 0;
      return { ...(f & 1024 ? { vol_up: 1, vol_down: 1 } : {}), ...(f & 8 ? { mute: 1 } : {}), ...(f & 1 ? { play_pause: 1 } : {}), ...(extra || {}) };
    }
    return { ...(REMOTE_KEYS[plat] || REMOTE_KEYS.androidtv_remote), ...(extra || {}) };
  };
  // arrows or touchpad on a TV remote: one choice per device (browser), shared by every TV pop-up
  const tvPad = (v) => { try { if (v) localStorage.setItem("halcyon-tv-pad", v); return localStorage.getItem("halcyon-tv-pad") || "keys"; } catch { return v || "keys"; } };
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
    static options = ["apps", "commands", "device"]; // options it reads that its editor doesn't show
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
    _deps() { return [this._c.entity, this._c.media]; }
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
      if (!s) return `<div class="empty muted">${esc(this._c.entity)} is not available</div>`;
      const on = s.state !== "off" && s.state !== "unavailable" && s.state !== "standby";
      const app = s.attributes.current_activity || a.app_name || a.source || "";
      const sub = [on ? app : this._state(s)].filter(Boolean).join(" · ") || this._state(s);
      const playing = m && ["playing", "paused", "buffering"].includes(m.state) && a.media_title;
      const ep = a.media_season && a.media_episode ? `S${a.media_season} · E${a.media_episode}` : a.media_artist || a.media_series_title || a.app_name || "";
      const list = this._c.apps?.length ? this._c.apps : (s.attributes.activity_list || a.source_list || []).slice(0, 6);
      const k = (key, icon, label, cls = "") => keys[key] || (m && key !== "ok" && /vol|mute|play/.test(key))
        ? `<button class="k ${cls}" data-act="key" data-k="${key}" aria-label="${label}" title="${label}"><ha-icon icon="${icon}"></ha-icon></button>` : `<span class="${cls}"></span>`;
      return `<div class="rm">
        <div class="top"><span class="tx"><b class="disp name">${esc(this._name(this._c.entity, this._c.name))}</b><small class="muted">${esc(sub)}</small></span>
          <button class="pw ${on ? "on" : ""}" data-act="power" aria-label="${say("power")}" title="${say("power")}"><ha-icon icon="mdi:power"></ha-icon></button></div>
        ${playing ? `<div class="np">${a.entity_picture ? `<img src="${esc(a.entity_picture)}" alt="">` : `<span class="art"><ha-icon icon="mdi:play-box-outline"></ha-icon></span>`}
          <span class="tx"><b>${esc(a.media_title)}</b><small class="muted">${esc(ep)}</small></span>
          ${k("play_pause", m.state === "playing" ? "mdi:pause" : "mdi:play", m.state === "playing" ? say("pause") : say("play"), "pp")}</div>` : ""}
        <div class="padw"><div class="pad">${k("up", "mdi:chevron-up", say("up"), "u")}${k("left", "mdi:chevron-left", say("left"), "l")}
          <button class="ok" data-act="key" data-k="ok" aria-label="OK">OK</button>${k("right", "mdi:chevron-right", say("right"), "r")}${k("down", "mdi:chevron-down", say("down"), "d")}</div></div>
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
    .apps { flex:none; display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; } .apps::-webkit-scrollbar { display:none; }
    .apps button { flex:none; padding:7px 12px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:13px; border:var(--halcyon-line-width, 1px) solid color-mix(in srgb, currentColor 16%, transparent); }
    .apps button.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); border-color:transparent; }
    .empty { padding:24px; }
    @container (max-height: 380px) { .apps, .np { display:none; } }
  `;

  // ---------- Control: a full control panel for one device (AC, heater, fan, purifier, humidifier, water heater, TV, vacuum)
  // Built from blocks: head, hint, target, tiles, rows of option buttons, and for a TV: now playing, apps, remote and volume.
  // Every block fills itself in from what Home Assistant knows about the device and the other entities of the same device,
  // so it works with almost any brand. sections: picks and orders the blocks; tiles: and rows: add your own.
  const CTL_MODE = { heat: ["Heat", "mdi:fire"], cool: ["Cool", "mdi:snowflake"], heat_cool: ["Heat and cool", "mdi:sun-snowflake-variant"], auto: ["Auto", "mdi:thermostat-auto"], dry: ["Dry", "mdi:water-percent"], fan_only: ["Fan", "mdi:fan"], off: ["Off", "mdi:power"] };
  const CTL_FAN = { auto: ["Auto", "mdi:fan-auto"], silent: ["Silent", "mdi:volume-low"], quiet: ["Quiet", "mdi:volume-low"], low: ["Low", "mdi:fan-speed-1"], medium: ["Medium", "mdi:fan-speed-2"], middle: ["Medium", "mdi:fan-speed-2"], high: ["High", "mdi:fan-speed-3"], turbo: ["Turbo", "mdi:weather-windy"], strong: ["Strong", "mdi:weather-windy"], max: ["Max", "mdi:weather-windy"], on: ["On", "mdi:fan"], off: ["Off", "mdi:fan-off"], focus: ["Focus", "mdi:target"], diffuse: ["Diffuse", "mdi:weather-windy"] };
  const CTL_SWING = { off: ["Off", "mdi:arrow-oscillating-off"], on: ["On", "mdi:arrow-oscillating"], vertical: ["Up/down", "mdi:arrow-up-down"], horizontal: ["Left/right", "mdi:arrow-left-right"], both: ["Both", "mdi:arrow-all"] };
  const CTL_PRESET = { none: ["None", "mdi:circle-off-outline"], eco: ["Eco", "mdi:leaf"], away: ["Away", "mdi:home-export-outline"], boost: ["Boost", "mdi:rocket-launch-outline"], comfort: ["Comfort", "mdi:sofa-outline"], home: ["Home", "mdi:home-outline"], sleep: ["Sleep", "mdi:power-sleep"], activity: ["Activity", "mdi:run"], auto: ["Auto", "mdi:fan-auto"], favorite: ["Favourite", "mdi:heart-outline"], manual: ["Manual", "mdi:hand-back-right-outline"], normal: ["Normal", "mdi:circle-medium"], baby: ["Baby", "mdi:baby-carriage"], quiet: ["Quiet", "mdi:volume-low"], turbo: ["Turbo", "mdi:weather-windy"] };
  const CTL_SUCTION = { quiet: ["Quiet", "mdi:fan-speed-1"], silent: ["Silent", "mdi:fan-speed-1"], standard: ["Standard", "mdi:fan-speed-2"], normal: ["Normal", "mdi:fan-speed-2"], balanced: ["Balanced", "mdi:fan-speed-2"], strong: ["Strong", "mdi:fan-speed-3"], max: ["Max", "mdi:fan-speed-3"], max_plus: ["Max+", "mdi:weather-windy"], turbo: ["Turbo", "mdi:weather-windy"] };
  const CTL_COLORS = { red: "temp", orange: "power", green: "air", blue: "sky", violet: "time", teal: "net", pink: "rain", purple: "wind", grey: "idle", gray: "idle" };
  const CTL_SECTIONS = { climate: ["head", "hint", "target", "tiles", "modes", "fan", "swing", "presets", "options"], water_heater: ["head", "hint", "target", "tiles", "modes", "options"],
    humidifier: ["head", "hint", "target", "tiles", "modes", "options"], fan: ["head", "hint", "tiles", "presets", "speed", "options"],
    vacuum: ["head", "hint", "actions", "tiles", "suction", "options"], media_player: ["head", "now", "apps", "remote", "speakers"], remote: ["head", "now", "apps", "remote", "speakers"],
    temperature: ["head", "scale", "hint", "tiles", "chart", "control"], energy: ["head", "use", "hint", "usage", "tiles", "control"], carbon: ["head", "use", "hint", "usage", "tiles"],
    cover: ["head", "hint", "actions", "tiles", "options"], valve: ["head", "hint", "actions", "tiles", "options"], lock: ["head", "hint", "actions", "tiles", "options"], device: ["head", "hint", "tiles", "options"] };
  const word = (s) => String(s ?? "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
  // ---- The Adaptive card: what each of a device's entities is for, worked out from what Home Assistant says about it.
  // Every entity gets a place (see ADAPT_PLACES); entities: [{ entity, place, name, icon, role, ... }] changes any of them.
  const ADAPT_PLACES = ["main", "tile", "row", "alert", "status", "more", "hidden"];
  const ADAPT_PLACE_NAMES = { main: "Main control", tile: "Tile", row: "Row", alert: "Alert", status: "Status", more: "More", hidden: "Hidden", profile: "Built-in picture", off: "Not shown",
    pin: "On your picture", kind: "In the device's controls", none: "Not shown" };
  // Where each card put each entity when it last drew, by its settings: the editor's "What it shows" reads it, so it says
  // where an entity really is (a tile with no room left is under More), not only where it was meant to go
  const LANDED = new Map();
  const landKey = (c) => { try { return JSON.stringify(c); } catch (e) { return ""; } };
  // the device's main entity, when none is given: the first kind of these it has
  const ADAPT_MAIN = ["climate", "water_heater", "humidifier", "fan", "vacuum", "media_player", "cover", "lock", "valve", "light", "switch"];
  const ADAPT_ALERT = ["problem", "safety", "smoke", "gas", "carbon_monoxide", "moisture", "tamper", "battery", "heat", "cold"];
  const ADAPT_ROW = ["switch", "select", "input_select", "number", "input_number", "button", "input_button", "input_boolean", "scene", "script", "light", "siren"];
  // a ventilation unit with heat recovery (MVHR): its four airs, by the words integrations use for them (English, Dutch, German, French, Swedish, Finnish).
  // Exhaust and outdoor come first, so "exhaust air" is never taken for the extract.
  const VENT_AIRS = [
    ["exhaust", /exhaust|fortluft|uitblaas|uitworp|rejet|avluft|jäteilma|jateilma/],
    ["outdoor", /outdoor|outside|au(ß|ss)enluft|buitenlucht|buiten|ext[ée]rieur|uteluft|ulkoilma|fresh.?air|intake/],
    ["supply", /supply|zuluft|toevoer|inblaas|soufflage|insufflation|tilluft|tuloilma/],
    ["extract", /extract|abluft|afvoer|afzuig|retour|return.?air|reprise|fr[åa]nluft|poistoilma|indoor/],
  ];
  const ADAPT_ROLES = ["supply", "extract", "exhaust", "outdoor", "filter", "bypass", "boost"];
  const PROFILES = { ventilation: { name: "Ventilation (MVHR)", icon: "mdi:hvac" } };
  const adaptPlan = (h, c) => {
    const reg = h?.entities || {}, st = h?.states || {}, own = new Map();
    (Array.isArray(c?.entities) ? c.entities : []).forEach((x, i) => { const o = typeof x === "string" ? { entity: x } : x; if (o?.entity && !own.has(o.entity)) own.set(o.entity, { o, i }); });
    const ownMain = [...own.values()].find((x) => x.o.place === "main")?.o.entity;
    const devId = c?.device || reg[ownMain || c?.entity]?.device_id, dev = h?.devices?.[devId];
    const onDev = devId ? Object.values(reg).filter((e) => e.device_id === devId).map((e) => e.entity_id) : [];
    const all = [...new Set([...onDev, ...own.keys()])].filter((id) => st[id]);
    const listed = (id) => own.has(id), auto = c?.auto !== false;
    // (without a device, a switch or a light you list is a setting, not the thing itself)
    let main = ownMain || c?.entity || ADAPT_MAIN.filter((d) => devId || !["switch", "light"].includes(d)).map((d) => all.find((id) => id.startsWith(d + ".") && (auto || listed(id)) && !reg[id]?.hidden && !reg[id]?.entity_category && !own.get(id)?.o.place)).find(Boolean) || null;
    if (main && !st[main] && !c?.entity) main = null;
    const devName = dev ? dev.name_by_user || dev.name || "" : "";
    // a name without the device's in front ("ComfoAir Q Supply air" on the ComfoAir Q is "Supply air")
    const nameOf = (id) => { const o = own.get(id)?.o; if (o?.name) return o.name; if (reg[id]?.name) return reg[id].name;
      const f = st[id]?.attributes.friendly_name || id;
      if (devName && f.toLowerCase().startsWith(devName.toLowerCase() + " ")) { const t = f.slice(devName.length + 1).trim(); if (t) return t[0].toUpperCase() + t.slice(1); }
      return f; };
    const placeOf = (id) => { const d = id.split(".")[0], r = reg[id] || {}, a = st[id]?.attributes || {};
      if (r.hidden) return "hidden";
      if (r.entity_category === "diagnostic") return "more";
      if (d === "binary_sensor") return ADAPT_ALERT.includes(a.device_class) ? "alert" : "status";
      if (d === "sensor") return r.entity_category === "config" || a.device_class === "timestamp" ? "more" : "tile";
      if (ADAPT_ROW.includes(d)) return "row";
      return "more"; };
    const list = all.filter((id) => id !== main).map((id) => {
      const o = own.get(id)?.o || { entity: id }, a = placeOf(id), mine = ADAPT_PLACES.includes(o.place) && o.place !== "main" ? o.place : null;
      // with auto: false only what you list shows (in the place it would get, unless you give one)
      return { id, o, auto: a, listed: listed(id), place: mine || (auto || listed(id) ? a : "hidden"), name: nameOf(id), rank: own.has(id) ? own.get(id).i : Infinity };
    });
    // a profile: the kind of device, from the shape of its entities, with a role for some of them
    const roles = {};
    for (const x of list) if (ADAPT_ROLES.includes(x.o.role) && !roles[x.o.role]) roles[x.o.role] = x.id;
    const want = c?.profile && c.profile !== "auto" ? String(c.profile) : null, found = {};
    let profile = null;
    if (want !== "none") {
      for (const x of list) {
        if (x.place === "hidden" || !x.id.startsWith("sensor.") || st[x.id].attributes.device_class !== "temperature" || Object.values(roles).includes(x.id)) continue;
        const t = `${x.name} ${x.id.split(".")[1]}`.toLowerCase(), r = VENT_AIRS.find(([, re]) => re.test(t));
        if (r && !found[r[0]]) found[r[0]] = x.id;
      }
      const n = Object.keys(found).length;
      if (want === "ventilation" || (!want && (["supply", "extract", "exhaust", "outdoor"].some((k) => roles[k]) || n >= 3 || (found.supply && found.extract)))) {
        profile = "ventilation";
        for (const [k, id] of Object.entries(found)) if (!roles[k]) roles[k] = id;
        for (const x of list) { const t = `${x.name} ${x.id.split(".")[1]}`.toLowerCase(), used = Object.values(roles).includes(x.id);
          if (!roles.filter && !used && /filter/.test(t) && /^(sensor|binary_sensor)\./.test(x.id)) roles.filter = x.id;
          if (!roles.bypass && !used && /bypass/.test(t)) roles.bypass = x.id;
          if (!roles.boost && !used && /boost/.test(t) && /^(switch|button|input_boolean|select)\./.test(x.id)) roles.boost = x.id; }
        // the four airs are drawn in the picture, unless you placed them yourself
        for (const k of ["supply", "extract", "exhaust", "outdoor"]) { const x = list.find((y) => y.id === roles[k]); if (x && !ADAPT_PLACES.includes(x.o.place) && x.place !== "hidden") x.place = "profile"; }
      }
    }
    return { main, device: devId, dev, devName, list, profile, roles };
  };
  const label = (map, k) => (map[String(k).toLowerCase()] || [word(k)])[0];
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

  // the day's numbers from Pi-hole (halcyon/pihole_stats), shared by every card on the page and asked for once a minute
  const PI = { data: null, at: 0, busy: false, tried: 0, err: null, cards: new Set() };
  const piStats = (card) => {
    PI.cards.add(card);
    if (!PI.busy && Date.now() - PI.at > 60e3 && Date.now() - PI.tried > 30e3) {
      PI.busy = true; PI.tried = Date.now();
      card._h.callWS({ type: "halcyon/pihole_stats" }).then((r) => { PI.data = r; PI.at = Date.now(); PI.err = null; }, (e) => { PI.err = e?.code === "unknown_command" ? "Restart Home Assistant once to load Pi-hole's detailed numbers" : e?.message || "Pi-hole did not answer"; })
        .finally(() => { PI.busy = false; for (const c of PI.cards) c.isConnected ? c._redraw() : PI.cards.delete(c); });
    }
    return PI.data;
  };
  const short = (x) => (!Number.isFinite(x) ? "–" : x >= 1e6 ? fmt(x / 1e6, 1) + "M" : x >= 1e4 ? Math.round(x / 1e3) + "k" : x >= 1e3 ? fmt(x / 1e3, 1) + "k" : String(Math.round(x)));
  const PI_COLS = ["#8e9dff", "#7ee2a8", "#ffb36b", "#6fd3ff", "#ff7a90", "#c79bff", "#f5d76e", "#5ec4b6"];
  const PI_TYPES = { A: "Web address (IPv4)", AAAA: "Web address (IPv6)", HTTPS: "Secure web lookup", DS: "Security check (DNSSEC)", DNSKEY: "Security key (DNSSEC)", PTR: "Name of a device", SVCB: "Service lookup", TXT: "Text record", SRV: "Service record", SOA: "Zone info" };

  // a smooth line through points (monotone, so it never goes past them), as an SVG path
  const curveOf = (Q) => { const k = Q.length, dx = [], m = [], t = [];
    for (let i = 0; i < k - 1; i++) { dx[i] = Q[i + 1][0] - Q[i][0]; m[i] = (Q[i + 1][1] - Q[i][1]) / dx[i]; }
    t[0] = m[0]; t[k - 1] = m[k - 2]; for (let i = 1; i < k - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (let i = 0; i < k - 1; i++) { if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; } const a = t[i] / m[i], c = t[i + 1] / m[i], q = a * a + c * c; if (q > 9) { const f = 3 / Math.sqrt(q); t[i] = f * a * m[i]; t[i + 1] = f * c * m[i]; } }
    const r = (x) => Math.round(x * 10) / 10; let d = `M${r(Q[0][0])},${r(Q[0][1])}`;
    for (let i = 0; i < k - 1; i++) { const h = dx[i] / 3; d += `C${r(Q[i][0] + h)},${r(Q[i][1] + t[i] * h)} ${r(Q[i + 1][0] - h)},${r(Q[i + 1][1] - t[i + 1] * h)} ${r(Q[i + 1][0])},${r(Q[i + 1][1])}`; }
    return d; };
  // A tariff from the energy card's settings: { day_price, night_price, night_from, night_to, cheap_sunday }, each a number, a time or an entity
  const tariffOf = (st, T = {}, price) => {
    T = T || {}; const v = (x) => (typeof x === "number" || /^\s*-?[\d.]+\s*$/.test(x ?? "") ? +x : num(st(x)?.state)), hhmm = (x, d) => String(st(x)?.state || x || d).slice(0, 5), mins = (t) => { const [a, b] = t.split(":").map(Number); return a * 60 + b; };
    const pDay = v(T.day_price ?? price), pNight = v(T.night_price), nS = hhmm(T.night_from, "23:00"), nE = hhmm(T.night_to, "07:00");
    const sunday = T.cheap_sunday ? st(T.cheap_sunday)?.state === "on" : false, two = Number.isFinite(pNight);
    const cheapAt = (d) => two && ((sunday && d.getDay() === 0) || (() => { const m = d.getHours() * 60 + d.getMinutes(), a = mins(nS), b = mins(nE); return a > b ? m >= a || m < b : m >= a && m < b; })());
    return { pDay, pNight, nS, nE, sunday, two, priced: Number.isFinite(pDay), cheapAt, price: (d) => (cheapAt(d) ? pNight : pDay) };
  };
  // An icon for a device from its name, for panels about a device that only has a meter
  const DEVICE_ICONS = [[/air.?condition|\bac\b|climate/, "mdi:air-conditioner"], [/purifier/, "mdi:air-purifier"], [/\btv\b|television/, "mdi:television"], [/vacuum|robot|deebot|roomba/, "mdi:robot-vacuum"],
    [/server|mini.?pc|\bnas\b|computer/, "mdi:server"], [/extender|repeater|access.?point/, "mdi:access-point-network"], [/router|modem/, "mdi:router-wireless"], [/fridge|freezer/, "mdi:fridge-outline"],
    [/wash/, "mdi:washing-machine"], [/dryer/, "mdi:tumble-dryer"], [/dishwash/, "mdi:dishwasher"], [/oven|stove|cooker/, "mdi:stove"], [/boiler|water.?heat/, "mdi:water-boiler"], [/heat.?pump|heater/, "mdi:heat-pump-outline"],
    [/charger|\bev\b|car/, "mdi:ev-station"], [/light|lamp/, "mdi:lightbulb-outline"]];
  const deviceIcon = (text) => (DEVICE_ICONS.find(([re]) => re.test(String(text).toLowerCase().replace(/_/g, " "))) || [, "mdi:lightning-bolt"])[1];
  // An icon that fits a switch's name, for the many devices whose switches come without one. The first match wins,
  // so the longer phrases come first (power limit before power, child lock before lock).
  const OPTION_ICONS = [
    [/power.?limit|power.?sav|energy.?sav/, "mdi:speedometer-slow"], [/child.?lock|physical.?control|key.?lock|button.?lock/, "mdi:lock-outline"],
    [/self.?clean|auto.?clean|clean/, "mdi:spray-bottle"], [/mildew|mould|mold|anti.?fung/, "mdi:water-off-outline"], [/aux|extra.?heat|electric.?heat|ptc/, "mdi:heating-coil"],
    [/comfort.*wind|wind|breeze|air.?flow/, "mdi:weather-windy-variant"], [/eco/, "mdi:leaf"], [/sleep|night.?mode/, "mdi:power-sleep"], [/health|steril|uv\b|plasma/, "mdi:shield-check-outline"],
    [/anion|ioni|negative.?ion|\bion\b/, "mdi:creation-outline"], [/beep|buzzer|alarm|sound|tone|chime/, "mdi:volume-high"], [/mute|quiet|silent/, "mdi:volume-off"],
    [/screen|display|panel.?light/, "mdi:monitor"], [/status.?light|indicator|\bled\b/, "mdi:led-outline"], [/flood.?light|spot.?light/, "mdi:light-flood-down"], [/time.?stamp|watermark|osd/, "mdi:clock-outline"],
    [/motion/, "mdi:motion-sensor"], [/record/, "mdi:record-rec"], [/night|infrared|\bir\b/, "mdi:weather-night"], [/turbo|boost|strong/, "mdi:rocket-launch-outline"],
    [/swing|oscillat/, "mdi:arrow-oscillating"], [/fresh.?air|filter/, "mdi:air-filter"], [/dry|dehumid/, "mdi:water-percent"], [/humidif/, "mdi:air-humidifier"],
    [/heat/, "mdi:fire"], [/cool|frost/, "mdi:snowflake"], [/light|lamp/, "mdi:lightbulb-outline"], [/lock/, "mdi:lock-outline"], [/wi.?fi|wireless/, "mdi:wifi"],
    [/notif|push|alert/, "mdi:bell-outline"], [/auto/, "mdi:autorenew"], [/power|\bon.?off\b/, "mdi:power"],
  ];
  // the words are tried in turn (the name you gave, Home Assistant's name, the entity id), so a name beats a word in the id
  const optionIcon = (...words) => { for (const w of words) { const t = String(w || "").toLowerCase().replace(/[_.]/g, " "); const hit = t && OPTION_ICONS.find(([re]) => re.test(t)); if (hit) return hit[1]; } };

  class AdaptiveCard extends HalcyonCard {
    // the Picture group: the image, its description, and a fold-out for each reading pinned on it, with sliders beside the preview
    static _pics(c, h) {
      const pins = (Array.isArray(c?.pins) ? c.pins : []).map(item);
      const SHOW = [["value", "The reading"], ["name", "The name"], ["both", "Name and reading"], ["icon", "Only the icon"]].map(([value, label]) => ({ value, label }));
      return { type: "expandable", name: "", title: "Picture", icon: "mdi:image-outline", count: (c?.picture ? 1 : 0) + pins.length, schema: [
        { name: "picture", selector: { media: { accept: ["image/*"], image_upload: true, hide_content_type: true } } },
        { name: "picture_alt", selector: { text: {} } },
        { type: "grid", name: "", schema: [
          { name: "picture_style", label: "Style", helper: "How the picture sits on the card.", selector: { select: { mode: "dropdown", options: [["inline", "Normal"], ["banner", "Banner across the top"], ["background", "Behind everything"], ["framed", "Framed, with a shadow"], ["arch", "Arch"], ["round", "Round"]].map(([value, label]) => ({ value, label })) } } },
          { name: "picture_focus", label: "Keep in view", helper: "What stays visible when the picture is cropped.", selector: { select: { mode: "dropdown", options: PIC_FOCUS.map((value) => ({ value, label: word(value.replace("-", " ")) })) } } },
        ] },
        { type: "grid", name: "", schema: [
          { name: "picture_dim", label: "Darken", helper: "Helps text on top read well.", selector: { number: { min: 0, max: 100, step: 5, mode: "slider", unit_of_measurement: "%" } } },
          { name: "picture_fade", label: "Fade into the card", selector: { select: { mode: "dropdown", options: [["auto", "The style's choice"], ["none", "No fade"], ["bottom", "The bottom edge"], ["top", "The top edge"]].map(([value, label]) => ({ value, label })) } } },
        ] },
        { name: "picture_height", label: "Height", helper: "In pixels. Empty: the picture's own shape (480 behind everything).", selector: { number: { min: 0, max: 1200, step: 10, mode: "box", unit_of_measurement: "px" } } },
        ...pins.map((x, i) => ({ type: "expandable", name: "", icon: "mdi:map-marker-outline",
          title: `${x.name || h?.entities?.[x.entity]?.name || h?.states?.[x.entity]?.attributes.friendly_name || x.entity || "Reading"} · ${Math.round(num(x.x, 50))}% across, ${Math.round(num(x.y, 50))}% down`, schema: [
          { name: `pn_${i}_x`, label: "Across", helper: "From the left edge", selector: PIN_PCT }, { name: `pn_${i}_y`, label: "Down", helper: "From the top", selector: PIN_PCT },
          { name: `pn_${i}_entity`, label: "Device or reading", helper: "Clear it to take this reading off the picture.", selector: { entity: {} } },
          { type: "grid", name: "", schema: [{ name: `pn_${i}_name`, label: "Name", selector: { text: {} } }, { name: `pn_${i}_show`, label: "Shows", selector: { select: { mode: "dropdown", options: SHOW } } }] },
          { name: `pn_${i}_icon`, label: "Icon", selector: { icon: {} } },
        ] })),
        { name: "pn_add", label: "Add a reading", helper: c?.picture ? "It starts in the middle; move it with Across and Down." : "Add a picture first.", selector: { entity: {} } },
      ] };
    }
    static options = ["speakers", "camera", "keyboard", "touchpad", "icon", "status", "card", "rooms", "rooms_title", "humidity", "humidity_off", "climate", "climate_name", "climate_short", "comfort", "scale", "power", "home", "tariff", "price", "chart_color", "control", "control_path", "control_name", "control_icon", "carbon", "locale", "apps", "apps_style", "app_icons", "now", "now_seek", "now_apps", "lookup", "close", "commands", "media", "rows_title", "groups", "groups_title", "ok", "buttons", "buttons_title", "bars", "bars_title", "alerts", "links", "links_title", "updates", "updates_title", "lists", "bars_sort", "entities", "status_title", "picture_alt", "pins", "head_action", "head_action_on", "head_icon", "head_icon_on", "head_name", "head_states", "head_actions", "auto", "parts", "picks", "picks_title", "picks_run", "water", "mop", "room", "duration", "suction_names"]; // options it reads that its editor doesn't show
    static getStubConfig(hass) { return { type: "custom:halcyon-adaptive-card", entity: stub(hass, ["climate"])[0] || stub(hass, ["fan", "humidifier", "media_player", "vacuum"])[0] }; }
    static getConfigForm(c, h) {
      return { schema: [
        { type: "grid", name: "", schema: [{ name: "device", selector: { device: {} } },
          { name: "entity", selector: { entity: { domain: ["climate", "water_heater", "humidifier", "fan", "media_player", "remote", "vacuum", "cover", "valve", "lock", "switch", "input_boolean", "light", "select", "number", "sensor", "binary_sensor", "update", "camera", "input_datetime"] } } }] },
        { type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "area", selector: { text: {} } }] },
        { name: "profile", default: "auto", selector: { select: { mode: "dropdown", options: [{ value: "auto", label: "Find it by itself" }, { value: "none", label: "None" },
          ...Object.entries(PROFILES).map(([value, p]) => ({ value, label: p.name }))] } } },
        ...AdaptiveCard._shows(c, h, OWN_TILES),
        AdaptiveCard._pics(c, h),
        { type: "expandable", name: "", title: "Top button", icon: "mdi:gesture-tap", schema: [
          { name: "head_action", label: "Tap", helper: "Empty: the device's own (power, or none for a vacuum).", selector: { ui_action: { actions: ["perform-action", "toggle", "more-info", "navigate", "url", "none"] } } },
          { name: "head_action_on", label: "Tap while it's on", helper: "Such as pause while it cleans. Empty: the same as Tap.", selector: { ui_action: { actions: ["perform-action", "toggle", "more-info", "navigate", "url", "none"] } } },
          { type: "grid", name: "", schema: [{ name: "head_icon", label: "Icon", selector: { icon: {} } }, { name: "head_icon_on", label: "Icon while on", selector: { icon: {} } }] },
          { name: "head_states", label: "Per state", helper: "Its own action, icon and name in a state, such as paused: resume. In YAML.", selector: { object: {} } },
          { name: "head_actions", label: "By condition", helper: "A list. The first one whose entity is in its state is used, ahead of the others here, such as power on while a switch is off. In YAML.", selector: { object: {} } },
          { name: "head_name", label: "Name", helper: "Read out by screen readers. Empty: Start, or Pause while on.", selector: { text: {} } },
        ] },
        { type: "expandable", name: "", title: "Blocks", icon: "mdi:view-agenda-outline", schema: [
          { name: "sections", selector: { select: { multiple: true, reorder: true, options: ["head", "hint", "alert", "status", "profile", "picture", "target", "tiles", "modes", "fan", "swing", "presets", "speed", "suction", "actions", "options", "now", "apps", "remote", "speakers", "buttons", "bars", "links", "updates", "lists", "favorites", "rooms", "picks", "water", "parts", "camera", "scale", "chart", "control", "use", "usage", "more"]
            .map((v) => ({ value: v, label: { status: "Status chips", profile: "Built-in picture", picture: "Your picture", speakers: "Speakers to group", options: "Rows", more: "More (the rest, folded)", alert: "Alerts" }[v] || word(v) })) } } },
        ] },
        { type: "expandable", name: "", title: "Your own blocks", icon: "mdi:view-grid-plus-outline", schema: [
          ROW("buttons", "Buttons", BLOCK.buttons, "Any action, with a name and an icon."), ROW("buttons_title", "Buttons heading", TXT, "Empty: Actions."),
          ROW("bars", "Bars", BLOCK.bars, "Readings drawn as bars, from lowest to highest (0 and 100 when left empty)."),
          { type: "grid", name: "", schema: [ROW("bars_title", "Bars heading", TXT), ROW("bars_sort", "Bars order", SEL(["asc", "Lowest first"], ["desc", "Highest first"])), ROW("bars_style", "Bars look", SEL(["slim", "Slim"]))] },
          ROW("alerts", "Alerts", BLOCK.alerts, "A line under the head while it holds. {name} and {value} are filled in."),
          groupOf("ok", "When no alert holds", BLOCK.ok),
          ROW("links", "Links", BLOCK.links, "A row each that opens a page, a web address or the device's details."), ROW("links_title", "Links heading", TXT, "Empty: Apps."),
          ROW("lists", "Ranked lists", BLOCK.lists), ROW("groups", "Boxes", BLOCK.groups, "A box each, such as a machine with its load."), ROW("groups_title", "Boxes heading", TXT),
          { type: "grid", name: "", schema: [ROW("updates", "Updates waiting", BOOL), ROW("updates_title", "Updates heading", TXT)] },
        ] },
        { type: "expandable", name: "", title: "Linked devices", icon: "mdi:link-variant", schema: [
          { type: "grid", name: "", schema: [{ name: "weather", selector: { entity: { domain: "weather" } } }, { name: "remote", selector: { entity: { domain: "remote" } } }] },
          { type: "grid", name: "", schema: [ROW("camera", "Camera", ENT("camera")), ROW("icon", "Icon", IC)] },
        ] },
      ], computeLabel: (s) => ({ device: "Device", entity: "Main control", picture: "Picture", name: "Name", area: "Line above the name", sections: "Blocks, in order", profile: "Kind of device",
        auto: "Show the rest too", ae_add: "Add more", place: "Show as", role: "What it is", icon: "Icon",
        tiles: "Tiles", rows: "Extra buttons", weather: "Weather", remote: "Remote", picture_alt: "Description", picture_style: "Style", picture_focus: "Keep in view", picture_dim: "Darken", picture_fade: "Fade into the card", picture_height: "Height" })[/^ae_\d+_/.test(s.name) ? s.name.replace(/^ae_\d+_/, "") : s.name],
      computeHelper: (s) => ({ device: "The device this card is about. You can also pick just one switch or reading below.", entity: "Empty: picked for you from the device.", area: "Empty: the room.", sections: "Empty: the usual ones for this kind of device.",
        profile: "A kind it knows gets a picture of its own, such as the air flow of a ventilation unit.", auto: "Off: only what you set to show.",
        ae_add: "Switches and readings from other devices, or for a card without a device.", picture: "Upload one, or pick it from your media.", tiles: "Empty: picked from the device. Set: only these, in this order.",
        picture_alt: "Read out by screen readers. Empty: the picture is only decoration.",
        rows: "Dropdowns get a row each; switches and scenes share one.", weather: "For the Outside tile.", remote: "For a TV. Empty: the one on the same device." })[s.name] };
    }
    // the editor's "What it shows": a group for the main entity and one for each other entity, with where it shows and its name, icon and role
    // the editor asks which field holds an entity clicked in the preview that the config doesn't name: its row under What it shows
    static editField(c, h, id) {
      if (!h?.states || !c || !(c.device || c.entity || c.entities?.length)) return null;
      const rows = AdaptiveCard._rows(adaptPlan(h, c), c, h), i = rows.findIndex((x) => x.id === id);
      return i < 0 ? null : rows[i].main ? `ae_main_${i}` : `ae_${i}_place`;
    }
    static _rows(P, c, h) {
      const own = new Map((Array.isArray(c?.entities) ? c.entities : []).map((x) => (typeof x === "string" ? { entity: x } : x)).filter((o) => o?.entity).map((o) => [o.entity, o]));
      const mo = own.get(P.main) || { entity: P.main }, ms = h?.states[P.main];
      return [...(P.main ? [{ id: P.main, main: true, o: mo, name: mo.name || h?.entities?.[P.main]?.name || ms?.attributes.friendly_name || P.main }] : []), ...P.list];
    }
    static _shows(c, h, ownTiles) {
      if (!h?.states || !c || !(c.device || c.entity || c.entities?.length)) return ownTiles;
      const P = adaptPlan(h, c), rows = AdaptiveCard._rows(P, c, h), auto = c.auto !== false, L = LANDED.get(landKey(c))?.map || {};
      const ICON = { main: "mdi:star-outline", pin: "mdi:map-marker-outline", tile: "mdi:view-grid-outline", row: "mdi:gesture-tap-button", alert: "mdi:alert-circle-outline",
        status: "mdi:information-outline", kind: "mdi:tune-vertical", more: "mdi:dots-horizontal", hidden: "mdi:eye-off-outline", none: "mdi:eye-off-outline", profile: "mdi:hvac" };
      const GROUP = { main: "Main control", pin: "On your picture", profile: "Built-in picture", tile: "Tiles", row: "Rows", alert: "Alerts", status: "Status chips",
        kind: "In the device's controls", more: "Under More", hidden: "Hidden", none: "Not shown" };
      const ROLE = { supply: "Supply air", extract: "Extract air", exhaust: "Exhaust air", outdoor: "Outdoor air", filter: "Filter", bypass: "Bypass", boost: "Boost" };
      const meant = (x) => (x.main ? "main" : x.place), at = (x) => (x.main ? "main" : L[x.id] || meant(x));
      // why an entity isn't where it was meant to go
      const why = (x) => { const m = meant(x), a = at(x); if (m === a || a === "hidden" || m === "hidden") return "";
        const want = (c.sections || []).length ? partNames(c.sections) : null, blk = { tile: "tiles", row: "options", alert: "alert", status: "status", profile: "profile" }[m];
        if (a === "pin") return "Pinned on your picture, so it isn't repeated.";
        if (want && blk && !want.includes(blk)) return `Blocks leaves out ${GROUP[m]}, so it's ${a === "more" ? "under More" : "not shown"}.`;
        if (m === "tile" && a === "more") return "No room for another tile, so it's under More.";
        if (m === "tile" && a === "kind") return "Shown by the device's own controls.";
        return a === "more" ? "This kind of device has no place for it, so it's under More." : ""; };
      const self = (x) => ADAPT_PLACE_NAMES[!ADAPT_PLACES.includes(x.o.place) && x.place === "profile" ? "profile" : x.auto] || ADAPT_PLACE_NAMES[x.place];
      const opts = (x) => [...(auto ? [{ value: "auto", label: `Automatic: ${self(x)}` }] : [{ value: "off", label: "Not shown" }, { value: "auto", label: `Shown: ${self(x)}` }]), ...ADAPT_PLACES.map((p) => ({ value: p, label: ADAPT_PLACE_NAMES[p] }))];
      const order = ["main", "pin", "profile", "tile", "row", "alert", "status", "kind", "more", "hidden", "none"];
      const groups = order.map((g) => [g, rows.map((x, i) => [x, i]).filter(([x]) => at(x) === g)]).filter(([, l]) => l.length);
      const own = (Array.isArray(c.entities) ? c.entities : []).length;
      return [{ type: "expandable", name: "", title: "What it shows", icon: "mdi:format-list-checks", count: own, schema: [
        { name: "auto", default: true, selector: { boolean: {} } },
        ...groups.map(([g, l]) => ({ type: "expandable", name: "", title: `${GROUP[g]} (${l.length})`, icon: ICON[g], expanded: !["more", "hidden", "none"].includes(g), schema: l.map(([x, i]) => x.main
          ? { type: "constant", name: `ae_main_${i}`, label: x.name, value: "Pick another under Main entity" }
          : { name: `ae_${i}_place`, label: x.name, ...(why(x) ? { helper: why(x) } : {}), selector: { select: { mode: "dropdown", options: opts(x) } } }) })),
        { type: "expandable", name: "", title: P.profile ? "Names, icons and what each one is" : "Names and icons", icon: "mdi:form-textbox", schema: rows.map((x, i) => ({ type: "grid", name: "", schema: [
          { name: `ae_${i}_name`, label: x.name, selector: { text: {} } }, { name: `ae_${i}_icon`, label: "Icon", selector: { icon: {} } },
          ...(P.profile && !x.main ? [{ name: `ae_${i}_role`, label: "What it is", selector: { select: { mode: "dropdown", options: [{ value: "", label: "Found by itself" }, ...ADAPT_ROLES.map((r) => ({ value: r, label: ROLE[r] }))] } } }] : [])] })) },
        { name: "ae_add", selector: { entity: { multiple: true } } },
        ...(ownTiles || []),
      ] }];
    }
    static editorNeeds(c, h) {
      const out = [], P = adaptPlan(h, c), main = P.main, dom = String(main || "").split(".")[0];
      if (c.pihole || (Array.isArray(c.sections) && partNames(c.sections).some((x) => /^pi_/.test(x)))) { const pi = Object.values(h.entities || {}).some((e) => e.platform === "pi_hole");
        out.push({ ok: pi, name: "Pi-hole", text: pi ? "Read from the Pi-hole integration." : "The numbers, chart and lists need the Pi-hole integration.", ...(pi ? {} : { add: "pi_hole" }) }); }
      if (dom !== "media_player" && dom !== "remote") return out;
      const card = Object.create(AdaptiveCard.prototype); card._h = h; card._c = { ...c, entity: main }; card._kin = () => P.list.filter((x) => x.place !== "hidden").map((x) => x.id);
      const rId = card._remote(), mId = card._media(), plat = h.entities?.[main]?.platform;
      // a speaker is no TV: it needs no remote
      if (!rId && h.states[mId]?.attributes.device_class !== "tv" && !["androidtv", "androidtv_remote", "webostv", "braviatv", "samsungtv", "roku", "apple_tv", "philips_js"].includes(plat)) return out;
      return [...out, ...tvNeeds(h, { rId, mId, commands: c.commands, now: c.now, typing: c.keyboard !== false, kb: card._kbRemote(rId, mId) })];
    }
    static editorKeys = ["entities", "pins"]; // kept by "What it shows" and "Picture", not as YAML under More settings
    // More settings: only what this kind of device reads (anything already set shows too)
    static optionsFor(c, h) {
      const P = h?.states && c ? adaptPlan(h, c) : null, st = P?.main ? h.states[P.main] : null, d = st ? st.entity_id.split(".")[0] : P ? "device" : "";
      const kind = d === "sensor" && c.carbon ? "carbon" : d === "sensor" && st.attributes.device_class === "temperature" ? "temperature" : d === "sensor" && st.attributes.device_class === "energy" ? "energy" : d === "remote" ? "media_player" : d;
      const BY = { vacuum: ["rooms", "rooms_title"], climate: ["humidity"],
        media_player: ["speakers", "card", "apps", "apps_style", "app_icons", "now", "now_seek", "now_apps", "lookup", "commands", "media"],
        temperature: ["humidity", "humidity_off", "climate", "climate_name", "climate_short", "comfort", "scale", "locale"],
        energy: ["card", "power", "home", "tariff", "price", "chart_color", "control", "control_path", "control_name", "control_icon", "locale", "scale"],
        carbon: ["card", "carbon", "home", "locale"] };
      const any = new Set(Object.values(BY).flat()), mine = new Set(BY[kind] || []);
      return AdaptiveCard.options.filter((k) => !any.has(k) || mine.has(k));
    }
    static editorData(c, h) {
      // a picture given as a link shows in the media field as one
      const pic = typeof c?.picture === "string" && c.picture ? { picture: { media_content_id: c.picture, media_content_type: "image/*" } } : {};
      (Array.isArray(c?.pins) ? c.pins : []).map(item).forEach((x, i) => Object.assign(pic, { [`pn_${i}_entity`]: x.entity || "", [`pn_${i}_x`]: num(x.x, 50), [`pn_${i}_y`]: num(x.y, 50),
        [`pn_${i}_name`]: x.name || "", [`pn_${i}_icon`]: x.icon || "", [`pn_${i}_show`]: x.show || (x.name ? "both" : "value") }));
      pic.pn_add = "";
      Object.assign(pic, { picture_style: PIC_STYLES.includes(c?.picture_style) ? c.picture_style : "inline", picture_focus: PIC_FOCUS.includes(c?.picture_focus) ? c.picture_focus : "center",
        picture_dim: num(c?.picture_dim, 0), picture_fade: PIC_FADE.includes(c?.picture_fade) ? c.picture_fade : "auto" });
      if (num(c?.picture_height, 0) > 0) pic.picture_height = num(c.picture_height, 0);
      if (!h?.states || !c || !(c.device || c.entity || c.entities?.length)) return pic;
      const P = adaptPlan(h, c), out = { ...pic }, reg = h.entities || {};
      AdaptiveCard._rows(P, c, h).forEach((x, i) => {
        if (!x.main) out[`ae_${i}_place`] = ADAPT_PLACES.includes(x.o.place) && x.o.place !== "main" ? x.o.place : c.auto === false && !x.listed ? "off" : "auto";
        out[`ae_${i}_name`] = x.o.name || ""; out[`ae_${i}_icon`] = x.o.icon || ""; if (P.profile && !x.main) out[`ae_${i}_role`] = x.o.role || "";
      });
      out.ae_add = (Array.isArray(c.entities) ? c.entities : []).map((x) => (typeof x === "string" ? x : x?.entity)).filter((id) => id && !(P.device && reg[id]?.device_id === P.device));
      return out;
    }
    // what "What it shows" set, back into entities: [...] (only what differs from the automatic choice)
    static editorSave(config, old, h) {
      // a link stays a link when the media field gives it back unchanged
      if (plain(config.picture) && typeof old.picture === "string" && config.picture.media_content_id === old.picture) config.picture = old.picture;
      // the picture's look: what is still the usual choice isn't saved
      for (const [k, v] of [["picture_style", "inline"], ["picture_focus", "center"], ["picture_fade", "auto"]]) if (config[k] === v || config[k] === "") delete config[k];
      for (const k of ["picture_dim", "picture_height"]) if (k in config && !(num(config[k], 0) > 0)) delete config[k];
      // the pins: each one's fields, keeping what they don't show (attribute, unit, precision); a cleared entity takes it off
      const pk = Object.keys(config).filter((k) => /^pn_/.test(k));
      if (pk.length) {
        const pins = (Array.isArray(old.pins) ? old.pins : []).map((x, i) => {
          const o = { ...item(x) }, g = (k) => config[`pn_${i}_${k}`];
          if (!(`pn_${i}_entity` in config)) return o;
          o.entity = g("entity"); o.x = Math.round(num(g("x"), 50)); o.y = Math.round(num(g("y"), 50));
          for (const k of ["name", "icon"]) { if (g(k)) o[k] = g(k); else delete o[k]; }
          const show = g("show"); if (show && show !== (o.name ? "both" : "value")) o.show = show; else delete o.show;
          return o; }).filter((o) => o.entity);
        if (config.pn_add) pins.push({ entity: config.pn_add, x: 50, y: 50 });
        for (const k of pk) delete config[k];
        if (pins.length) config.pins = pins; else delete config.pins;
      }
      const keys = Object.keys(config).filter((k) => /^ae_/.test(k)); if (!keys.length) return;
      const P = adaptPlan(h, old), reg = h?.entities || {}, own = new Map();
      for (const x of Array.isArray(old.entities) ? old.entities : []) { const o = typeof x === "string" ? { entity: x } : { ...x }; if (o?.entity && !own.has(o.entity)) own.set(o.entity, o); }
      const onDev = (id) => !!P.device && reg[id]?.device_id === P.device, add = Array.isArray(config.ae_add) ? config.ae_add : [];
      AdaptiveCard._rows(P, old, h).forEach((x, i) => {
        const g = (k) => config[`ae_${i}_${k}`], p = g("place"), o = { ...(own.get(x.id) || { entity: x.id }) };
        if (!x.main) { if (p === "off") { own.delete(x.id); return; } if (p && p !== "auto") o.place = p; else delete o.place; }
        for (const k of ["name", "icon", "role"]) { const v = g(k); if (v) o[k] = v; else delete o[k]; }
        if (Object.keys(o).length > 1 || (old.auto === false && !x.main && p === "auto") || (!onDev(x.id) && add.includes(x.id))) own.set(x.id, o); else own.delete(x.id);
      });
      for (const id of [...own.keys()]) if (!onDev(id) && !add.includes(id) && own.get(id).place !== "main") own.delete(id);
      for (const id of add) if (!own.has(id)) own.set(id, { entity: id });
      for (const k of keys) delete config[k];
      const out = [...own.values()].map((o) => (Object.keys(o).length === 1 ? o.entity : o));
      if (out.length) config.entities = out; else delete config.entities;
    }
    _check(c) { if (!c.entity && !c.device && !(Array.isArray(c.entities) && c.entities.length)) throw new Error("Pick a device"); }
    setConfig(config) { this._cfg = config; this._plan = null; super.setConfig(config); }
    // Drag and drop in the editor's preview: each block that shows, by its place in the order (_html puts a comment before each)
    _dragParts() {
      const out = new Map(), ctl = this._order && this.shadowRoot.querySelector("ha-card > .ctl"); if (!ctl) return out;
      let at = null;
      for (const n of ctl.childNodes) {
        if (n.nodeType === 8) { const m = /^hx:(\d+)$/.exec(n.data); if (m) at = +m[1]; }
        else if (n.nodeType === 1 && at != null && !(ctl.classList.contains("pbg") && n.matches(".pic")) && n.getClientRects().length) out.set(at, [...(out.get(at) || []), n]);
      }
      return out;
    }
    // a block dropped on another takes its place; the editor saves the whole order, also when the card had the usual one
    _dragPart(from, to) {
      const order = [...this._order]; order.splice(to, 0, ...order.splice(from, 1));
      window.dispatchEvent(new CustomEvent("halcyon-edit-move", { detail: { type: this._cfg.type, key: "sections", order, card: landKey(this._cfg) } }));
    }
    // what each entity is for (see adaptPlan), worked out again when the entity list or the settings change; the main entity becomes this._c.entity
    _adapt() {
      const h = this._h, cfg = this._cfg || this._c; if (!h?.states || !cfg) return this._plan || null;
      const reg = h.entities, n = Object.keys(h.states).length, P = this._plan;
      if (P && P.reg === reg && P.cfg === cfg && P.n === n) return P;
      this._plan = { ...adaptPlan(h, cfg), reg, cfg, n };
      if ((this._plan.main || undefined) !== this._c.entity) this._c = { ...this._c, entity: this._plan.main || undefined };
      return this._plan;
    }
    _pinned() { return new Set(this._c.picture ? (this._c.pins || []).map((x) => item(x).entity) : []); }
    _placed(p) { const pin = this._pinned(); return (this._plan?.list || []).filter((x) => x.place === p && this._s(x.id) && (p === "alert" || !pin.has(x.id) || x.o.place)).sort((a, b) => (a.rank === b.rank ? 0 : a.rank < b.rank ? -1 : 1)); }
    // the name at the top: yours, the device's when you picked a device, else the entity's
    _title() { return this._c.name || (this._cfg?.device && this._plan?.devName) || (this._c.entity ? this._name(this._c.entity) : this._plan?.devName) || ""; }
    // a whole device panel: the full width of its section, since half a section squeezes its rows of buttons
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
    getCardSize() { return 8; }
    _dom() { return String(this._c.entity || "").split(".")[0]; }
    // the other entities of the same device (and the ones you listed), all but the hidden ones
    _kin() { const P = this._adapt(); return P ? P.list.filter((x) => x.place !== "hidden").map((x) => x.id) : []; }
    _kinBy(test) { return this._kin().filter((id) => { const s = this._s(id); return s && s.state !== "unavailable" && test(s, id); }); }
    // the TV's other half: on the same device, or else with the same name (remote.living_room_tv and media_player.living_room_tv)
    _twin(dom) { const obj = this._c.entity.split(".")[1]; return this._kin().find((id) => id.startsWith(dom + ".")) || (this._s(`${dom}.${obj}`) ? `${dom}.${obj}` : undefined); }
    _remote() { return this._c.remote || (this._dom() === "remote" ? this._c.entity : this._dom() === "media_player" ? this._twin("remote") : undefined); }
    _media() { return this._dom() === "media_player" ? this._c.entity : this._c.media || (this._dom() === "remote" ? this._twin("media_player") : undefined); }
    _weather() { return this._c.weather || this._pick(["weather"])[0]; }
    _players() { return [this._s(this._media())].filter(Boolean); }
    // camera: the live picture (Home Assistant's motion JPEG feed, which works anywhere, the pop-up too), kept from one redraw to the next
    // the keyboard's text and focus stay through a redraw (the card redraws every 5 s)
    _kbKeep() {
      const r = this.shadowRoot, i = r?.querySelector("input.tvk-in"); if (!i) return null;
      return { focus: this._kbFocus || r.activeElement === i, a: i.selectionStart, b: i.selectionEnd };
    }
    _kbBack(k) {
      const i = this.shadowRoot?.querySelector("input.tvk-in"); this._kbFocus = false; if (!i) return;
      i.value = this._kbText || "";
      if (k?.focus) { i.focus({ preventScroll: true }); const n = i.value.length; try { i.setSelectionRange(k.a ?? n, k.b ?? n); } catch {} }
    }
    _kbRemote(rId, mId) {
      const c = this._c.keyboard; if (c === false) return null;
      if (typeof c === "string") return this._s(c) ? c : null;
      const E = this._h?.entities || {}, D = this._h?.devices || {}, plat = (id) => E[id]?.platform;
      if (rId && plat(rId) === "androidtv_remote") return rId;
      const area = (id) => E[id]?.area_id || D[E[id]?.device_id]?.area_id, ar = area(mId) || area(rId); if (!ar) return null;
      const l = Object.keys(E).filter((id) => id.startsWith("remote.") && plat(id) === "androidtv_remote" && area(id) === ar && this._s(id) && this._s(id).state !== "unavailable");
      return l.length === 1 ? l[0] : null;
    }
    _kbSend() {
      const kb = this._kbRemote(this._remote(), this._media()), i = this.shadowRoot.querySelector("input.tvk-in"), t = (i?.value ?? this._kbText ?? "").trim();
      if (!kb || !t) return;
      this._fire("haptic", "light"); this._call("remote.send_command", { entity_id: kb, command: `text:${t}` });
      this._kbText = ""; if (i) { i.value = ""; i.focus({ preventScroll: true }); }
    }
    // the touchpad. A swipe moves one step per stretch of about a seventh of the pad, along the axis it started on (so a
    // slightly slanted swipe doesn't turn), and turns only when the finger clearly goes the other way. Holding still near an
    // edge after a swipe keeps moving that way. A short tap is OK. Keys go out one at a time, in order, so none is lost or
    // overtakes another on a slow TV. The moves are followed on the window, so a redraw in the middle of a swipe doesn't drop it
    _tpKey(k) {
      const q = this._tpQ || (this._tpQ = []);
      if (q.length >= 8) return; // a TV that stopped answering doesn't build up a backlog
      q.push(k); this._tpFlash(k);
      if (this._tpBusy) return;
      const next = () => {
        const x = q.shift(); if (!x) { this._tpBusy = false; return; }
        this._tpBusy = true;
        const t = Date.now(), done = () => setTimeout(next, Math.max(0, 70 - (Date.now() - t)));
        Promise.resolve(pressKey(this, this._remote(), this._media(), x, this._c.commands)).then(done, done);
      };
      next();
    }
    _tpFlash(k) {
      const pad = this.shadowRoot?.querySelector(".tpad"); if (!pad) return;
      const el = k === "ok" ? pad : pad.querySelector(`.tpa[data-d="${k}"]`); if (!el) return;
      el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit");
      clearTimeout(el._hitT); el._hitT = setTimeout(() => el.classList.remove("hit"), 220);
    }
    _tpDown(ev) {
      const pad = ev.composedPath().find((n) => n.classList?.contains("tpad"));
      if (!pad || pad.classList.contains("off") || ev.button > 0 || this._tp) return;
      ev.preventDefault();
      const box = pad.getBoundingClientRect(), STEP = Math.max(34, Math.min(56, box.width / 7));
      const tp = this._tp = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, ox: ev.clientX, oy: ev.clientY, cx: ev.clientX, cy: ev.clientY, t: Date.now(), moved: false, axis: null, last: null, still: Date.now(), rep: null };
      const dirOf = (axis, v) => (axis === "x" ? (v > 0 ? "right" : "left") : v > 0 ? "down" : "up");
      const stopRep = () => { clearInterval(tp.rep); tp.rep = null; clearTimeout(tp.holdT); };
      // after a swipe, a finger held still in the outer part of the pad in that direction repeats it
      const armHold = () => {
        clearTimeout(tp.holdT); if (!tp.last || tp.rep) return;
        tp.holdT = setTimeout(() => {
          const b = pad.isConnected ? pad.getBoundingClientRect() : this.shadowRoot.querySelector(".tpad")?.getBoundingClientRect(); if (!b) return;
          const fx = (tp.cx - b.left) / b.width, fy = (tp.cy - b.top) / b.height, edge = 0.24;
          const near = { left: fx < edge, right: fx > 1 - edge, up: fy < edge, down: fy > 1 - edge }[tp.last];
          if (near) { this._tpKey(tp.last); tp.rep = setInterval(() => this._tpKey(tp.last), 180); }
        }, 420);
      };
      const move = (e) => {
        if (e.pointerId !== tp.id) return;
        const mx = e.clientX - tp.cx, my = e.clientY - tp.cy; tp.cx = e.clientX; tp.cy = e.clientY;
        if (Math.abs(mx) + Math.abs(my) > 3) { stopRep(); armHold(); }
        if (Math.hypot(e.clientX - tp.x0, e.clientY - tp.y0) > 10) tp.moved = true;
        let dx = e.clientX - tp.ox, dy = e.clientY - tp.oy;
        // the axis: picked once the swipe clearly leans one way, kept until the other way wins by a wide margin
        if (!tp.axis) {
          const ax = Math.abs(dx), ay = Math.abs(dy);
          if (Math.max(ax, ay) >= STEP * 0.6 && (Math.max(ax, ay) >= Math.min(ax, ay) * 1.35 || Math.max(ax, ay) >= STEP * 1.6)) tp.axis = ax >= ay ? "x" : "y";
        } else {
          const along = tp.axis === "x" ? dx : dy, across = tp.axis === "x" ? dy : dx;
          if (Math.abs(across) >= STEP * 1.1 && Math.abs(across) >= Math.abs(along) * 1.8) { tp.axis = tp.axis === "x" ? "y" : "x"; if (tp.axis === "x") tp.oy = e.clientY; else tp.ox = e.clientX; }
        }
        if (!tp.axis) return;
        dx = e.clientX - tp.ox; dy = e.clientY - tp.oy;
        const v = tp.axis === "x" ? dx : dy;
        if (Math.abs(v) >= STEP) {
          const n = Math.min(3, Math.floor(Math.abs(v) / STEP)), d = dirOf(tp.axis, v);
          for (let k = 0; k < n; k++) this._tpKey(d);
          tp.last = d;
          // keep the rest of the stretch, so a long swipe gives the same count however fast it is; the other axis starts over
          if (tp.axis === "x") { tp.ox += Math.sign(v) * n * STEP; tp.oy = e.clientY; } else { tp.oy += Math.sign(v) * n * STEP; tp.ox = e.clientX; }
          armHold();
        }
        this._tpDot(e);
      };
      const up = (e) => {
        if (e.pointerId !== tp.id) return;
        for (const [n, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]]) window.removeEventListener(n, f);
        stopRep();
        if (e.type === "pointerup" && !tp.moved && !tp.last && Date.now() - tp.t < 450) this._tpKey("ok");
        this._tp = null; this._tpDot(null);
      };
      for (const [n, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]]) window.addEventListener(n, f);
      this._tpDot(ev);
    }
    _tpDot(e) {
      const pad = this.shadowRoot?.querySelector(".tpad"); if (!pad) return;
      pad.classList.toggle("down", !!e); if (!e) return;
      const b = pad.getBoundingClientRect(), dot = pad.querySelector(".tpd");
      if (dot) dot.style.transform = `translate(${Math.max(0, Math.min(b.width, e.clientX - b.left))}px, ${Math.max(0, Math.min(b.height, e.clientY - b.top))}px)`;
    }
    _paint() {
      if (!this._tvOn && this.shadowRoot) {
        this._tvOn = true;
        this.shadowRoot.addEventListener("pointerdown", (ev) => this._tpDown(ev));
        this.shadowRoot.addEventListener("input", (ev) => { if (ev.target.classList?.contains("tvk-in")) this._kbText = ev.target.value; });
        this.shadowRoot.addEventListener("keydown", (ev) => {
          if (ev.target.classList?.contains("tvk-in") && ev.key === "Enter" && !ev.isComposing) { ev.preventDefault(); this._kbSend(); return; }
          // the touchpad, focused: the arrow keys, Enter or space for OK, Backspace for back
          if (ev.target.classList?.contains("tpad") && !ev.target.classList.contains("off")) {
            const k = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "ok", " ": "ok", Backspace: "back" }[ev.key];
            if (k) { ev.preventDefault(); this._tpKey(k); }
          }
        });
      }
      const kk = this._kbKeep();
      this._adapt();
      super._paint();
      this._kbBack(kk);
      if (this._tp) this.shadowRoot.querySelector(".tpad")?.classList.add("down");
      const slot = this._c?.camera && this.shadowRoot?.querySelector(".pcam"), st = slot && this._s(this._c.camera), pic = st?.attributes.entity_picture;
      if (!pic) return;
      const src = pic.replace("/api/camera_proxy/", "/api/camera_proxy_stream/");
      if (!this._live) { this._live = document.createElement("img"); this._live.alt = ""; }
      if (this._live.dataset.src !== src) { this._live.dataset.src = this._live.src = src; }
      if (this._live.parentNode !== slot) slot.prepend(this._live);
    }

    _deps() { return [this._c.entity, this._weather(), this._remote(), this._media(), ...(this._c.speakers === false ? [] : this._mates(this._media(), this._c.speakers)), this._c.now, this._c.now_seek, ...this._kin(), ...ids(this._c.tiles), ...ids(this._c.rows), ...ids(Array.isArray(this._c.head_actions) ? this._c.head_actions : []),
      this._c.water, this._c.mop, this._c.area, this._c.duration, this._c.room, this._c.picks_run, ...ids(this._c.parts), ...ids(this._c.picks), this._c.humidity, this._c.camera, this._c.climate, this._c.power, this._c.control, ...Object.values(this._c.tariff || {}).filter((x) => typeof x === "string" && x.includes(".")),
        ...(this._c.rooms || []).map((x) => (typeof x === "string" ? x : x?.script || x?.entity)),
        ...[this._c.buttons, this._c.rooms, this._c.picks].flatMap((l) => (l || []).map((x) => x?.done?.entity || x?.done)),
      ...ids(this._c.bars), ...ids(this._c.alerts), ...ids(this._c.links), this._c.watch, ...Object.values(this._c.pihole || {}), ...(this._c.updates ? this._updates().map((x) => x.entity_id) : [])]; }
    _extra() { return `${this._want?.v ?? ""}|${Math.floor(Date.now() / 5000)}|${this._c.updates ? this._updates().length : ""}|${this._lists ? this._lists.at : ""}|${PI.at}|${PI.err ? 1 : 0}`; }
    // a playing title's bar and times move each second in place; the card itself redraws every 5 s
    connectedCallback() { clearInterval(this._t); this._t = setInterval(() => {
      const pg = this.shadowRoot?.querySelector(".tvh-prog[data-run]"); if (!pg) return;
      const d = pg.dataset, p = Math.min(+d.dur, +d.p0 + (Date.now() - +d.t0) / 1000), clk = (x) => tvClock(x);
      pg.firstElementChild.style.width = `${((p / +d.dur) * 100).toFixed(2)}%`;
      const t = pg.nextElementSibling; if (t) { t.firstElementChild.textContent = clk(p); t.lastElementChild.textContent = `-${clk(+d.dur - p)}`; }
    }, 1000); }
    disconnectedCallback() { this._untext(); clearInterval(this._t); if (this._live) { this._live.src = ""; this._live = null; } } // closes the camera feed
    _unit() { return this._h.config?.unit_system?.temperature || "°"; }
    _target() {
      const s = this._s(this._c.entity), a = s?.attributes || {}, d = this._dom();
      const v = d === "humidifier" ? num(a.humidity) : num(a.temperature);
      return this._want && Date.now() < this._want.until ? this._want.v : v;
    }
    _act(act, el) {
      const id = this._c.entity, d = this._dom(), s = this._s(id), a = s?.attributes || {};
      const go = (svc, data) => { this._fire("haptic", "light"); return this._call(svc, { entity_id: el.dataset.e || id, ...data }); };
      if (act === "nvjump") {
        const n = this._nowItem(), sec = +el.dataset.sec || 0; if (!n) return;
        if (this._nowSeek() && n.dur) { const to = Math.max(0, Math.min(n.dur - 1, this._nowPos(n) + sec)); this._nvTo = { title: n.title, pos: to, t: Date.now() };
          this._fire("haptic", "light"); clearTimeout(this._nvT); this._nvT = setTimeout(() => this._nowCall("seek", n.pkg, to * 1000), 450); this._redraw(); return; }
        return pressKey(this, this._remote(), this._media(), sec < 0 ? "rewind" : "fast_forward", this._c.commands);
      }
      if (act === "seek") {
        const m = this._s(this._media()), ma = m?.attributes || {}, sec = +el.dataset.sec || 0;
        const p = num(ma.media_position, 0) + (m?.state === "playing" && ma.media_position_updated_at ? (Date.now() - new Date(ma.media_position_updated_at)) / 1000 : 0);
        return go("media_player.media_seek", { entity_id: this._media(), seek_position: Math.max(0, Math.round(p + sec)) });
      }
      if (act === "step") {
        const step = d === "humidifier" ? 1 : num(a.target_temp_step, this._unit() === "°F" ? 1 : 0.5), cur = this._target();
        if (!Number.isFinite(cur)) return;
        const lo = num(d === "humidifier" ? a.min_humidity : a.min_temp, -Infinity), hi = num(d === "humidifier" ? a.max_humidity : a.max_temp, Infinity);
        const v = Math.min(hi, Math.max(lo, Math.round((cur + step * +el.dataset.d) / step) * step));
        this._want = { v, until: Date.now() + 4000 }; this._redraw();
        clearTimeout(this._stepT);
        this._stepT = setTimeout(() => go(d === "humidifier" ? "humidifier.set_humidity" : `${d}.set_temperature`, d === "humidifier" ? { humidity: v } : { temperature: v }), 500);
      }
      else if (act === "power") { this._fire("haptic", "light"); this._toggle(el.dataset.e || id); }
      else if (act === "svc") go(el.dataset.svc, JSON.parse(el.dataset.data || "{}"));
      else if (act === "key") pressKey(this, this._remote(), this._media(), el.dataset.k, this._c.commands);
      else if (act === "tvpad") { tvPad(el.dataset.m); this._fire("haptic", "light"); this._redraw(); }
      else if (act === "tvkb") { this._kbOpen = !this._kbOpen; this._kbFocus = this._kbOpen; this._redraw(); }
      else if (act === "tvksend") this._kbSend();
      else if (act === "tvkset") { this._nav("/_my_redirect/config_flow_start?domain=androidtv_remote"); this._fire("halcyon-close"); }
      else if (act === "tvkdel" || act === "tvkenter") { const kb = this._kbRemote(this._remote(), this._media()); if (!kb) return;
        this._fire("haptic", "light"); this._call("remote.send_command", { entity_id: kb, command: act === "tvkdel" ? "DEL" : "ENTER" }); }
      else if (act === "app") {
        const r = this._remote(), m = this._media(), app = el.dataset.app;
        if (r) this._call("remote.turn_on", { entity_id: r, activity: app }); else if (m) this._call("media_player.select_source", { entity_id: m, source: app });
      }
      else if (act === "close") this._fire("halcyon-close");
      // another device's pop-up in place of this one (a room's heating from its temperature)
      // a part's counter back to 100%, after asking
      else if (act === "partreset") { if (window.confirm(`Did you replace or clean the ${String(el.dataset.name).toLowerCase()}? This resets its counter to 100%.`)) this._call("button.press", { entity_id: el.dataset.e }); }
      else if (act === "edrange") { this._edRange = el.dataset.r; this._redraw(); }
      else if (act === "fold") { this._fold = !this._fold; this._redraw(); }
      // the head's own action (head_action_on while the device is on), or a button's tap_action
      else if (act === "hact") { const k = el.dataset.k;
        if (k === "head" && el.dataset.i) this._hassAction(this._c.head_actions?.[+el.dataset.i]); // the one it was drawn with
        else if (k === "head") { const st = el.dataset.st, own = st && st !== "on" && plain(this._c.head_states) ? this._c.head_states[st] : null;
          this._hassAction(own || (st === "on" && plain(this._c.head_action_on) ? this._c.head_action_on : this._c.head_action)); }
        else this._hassAction(this._c.buttons?.[+k.slice(1)]?.tap_action); }
      else if (act === "fav") { const f = this._favs().find((x) => x.i === +el.dataset.i); if (f) this._play(f, this._favOn(f)); }
      // a page, from a pop-up: the pop-up closes first
      else if (act === "go") { const host = this.getRootNode()?.host; if (host?.localName === "halcyon-popup") host.shadowRoot.querySelector("dialog")?.close(); this._nav(el.dataset.path); }
      else if (act === "swap") { const host = this.getRootNode()?.host; if (host?.localName === "halcyon-popup") host.shadowRoot.querySelector("dialog")?.close(); popup(el.dataset.e, undefined, true); }
    }
    _svc(svc, data = {}, e) { return `data-act="svc" data-svc="${esc(svc)}" data-data="${esc(JSON.stringify(data))}"${e ? ` data-e="${esc(e)}"` : ""}`; }
    _areaName() {
      const h = this._h, reg = h.entities?.[this._c.entity], dev = h.devices?.[reg?.device_id || this._plan?.device];
      const ar = reg?.area_id || dev?.area_id; return this._c.area ?? (ar ? h.areas?.[ar]?.name : "") ?? "";
    }
    _isOnState(s) { return !!s && !["off", "unavailable", "unknown", "standby", "docked", "idle"].includes(s.state); }

    // head_actions: the place in the list of the first one that holds, or -1. One without state or not_state always holds
    _headPick() {
      const l = this._c.head_actions, holds = (x, c) => meet({ entity: x.entity, ...c }, { h: this._h, own: this._c.entity });
      return Array.isArray(l) ? l.findIndex((x) => plain(x) && x.action && (x.state == null || holds(x, { state: x.state })) && (x.not_state == null || holds(x, { state_not: x.not_state }))) : -1;
    }

    // ---- blocks
    _head(icon, on, sub, power, pill) {
      // icon and status: your own, for any kind of device (status can be a template)
      if (this._c.icon) icon = this._c.icon; if (this._c.status != null) sub = this._text(this._c.status);
      // head_action: what the round button does (a Home Assistant tap action); head_action_on: what it does while the device is on,
      // such as start a favourite area, then pause. head_icon and head_icon_on: its icons
      // head_states: { paused: { action, perform_action, icon, name }, ... }: its own action, icon and name in that state, ahead of the other two
      // head_actions: [{ entity, state, not_state, action, perform_action, icon, name }, ...]: the first one that holds, ahead of all of these
      const at = this._headPick(), hst = plain(this._c.head_states) ? this._c.head_states[String(this._s(this._c.entity)?.state)] : null, own = at >= 0 ? this._c.head_actions[at] : plain(hst) && hst.action ? hst : null;
      const ha = own || (on && plain(this._c.head_action_on) ? this._c.head_action_on : this._c.head_action);
      if (plain(ha) && ha.action && ha.action !== "none") { const lit = on;
        const ic = own?.icon || (on && this._c.head_icon_on) || this._c.head_icon || (on && plain(this._c.head_action_on) ? "mdi:pause" : "mdi:power");
        const nm = own?.name || this._c.head_name || (on && plain(this._c.head_action_on) ? "Pause" : "Start");
        power = ""; pill = "";
        return `<header class="hd"><span class="ap ${lit ? "on" : ""}"><ha-icon icon="${esc(icon)}"></ha-icon></span>
        <div class="tt">${this._areaName() ? `<small>${esc(this._areaName())}</small>` : ""}<b class="disp">${esc(this._title())}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>
        <button class="pw ${on ? "on" : ""}" data-act="hact" data-k="head"${at >= 0 ? ` data-i="${at}"` : ""} data-st="${esc(own ? String(this._s(this._c.entity)?.state) : on ? "on" : "")}" aria-label="${esc(nm)}" title="${esc(nm)}"><ha-icon icon="${esc(ic)}"></ha-icon></button>
        ${this._c.close ? `<button class="x" data-act="close" aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button>` : ""}</header>`;
      }
      return `<header class="hd"><span class="ap ${on ? "on" : ""}"><ha-icon icon="${esc(icon)}"></ha-icon></span>
        <div class="tt">${this._areaName() ? `<small>${esc(this._areaName())}</small>` : ""}<b class="disp">${esc(this._title())}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>
        ${power ? `<button class="pw ${on ? "on" : ""}" ${power} aria-label="Power" title="Power"><ha-icon icon="mdi:power"></ha-icon></button>` : ""}
        ${pill ? `<button class="pill ${on ? "on" : ""}" ${pill}>${on ? "On" : "Off"}</button>` : ""}
        ${this._c.close ? `<button class="x" data-act="close" aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button>` : ""}</header>`;
    }
    _hint(t) { return t ? `<div class="tip" style="--c:${t[3]}"><span><ha-icon icon="${esc(t[2])}"></ha-icon></span><div><b>${esc(t[0])}</b>${t[1] ? `<small>${esc(t[1])}</small>` : ""}</div></div>` : ""; }
    _tiles(list) {
      const items = list.filter(Boolean).slice(0, 6);
      for (const t of items) if (t.e) { this._seen?.add(t.e); this._tileIds?.add(t.e); }
      return items.length ? `<div class="bento">${items.map((t) => `<button class="wb ${t.cls}" ${t.e ? `data-act="more" data-e="${esc(t.e)}"` : "tabindex=\"-1\""} ${t.style ? `style="${esc(t.style)}"` : ""}><small>${esc(t.label)}</small>
        <b${((v, n) => /\s/.test(v) && v.length > 8 && !Number.isFinite(parseFloat(v)) ? ' class="lng wrap"' : n > 7 || v.length > 5 ? ' class="lng"' : "")(String(t.value ?? ""), String(t.value ?? "").length + (t.unit ? String(t.unit).length : 0))}>${t.value == null || t.value === "" ? "–" : esc(String(t.value))}${t.unit && t.value != null && t.value !== "" ? `<i>${esc(t.unit)}</i>` : ""}</b>
        <div class="art">${t.art || ""}</div><span>${t.foot ? esc(t.foot) : "&nbsp;"}</span></button>`).join("")}</div>` : "";
    }
    // even: equal columns instead of pills as wide as their words
    _chips(title, items, even) {
      return items.length ? `<div class="sec">${title === "" ? "" : `<small>${esc(title)}</small>`}<div class="chips${even ? " even" : ""}">${items.map((x) =>
        `<button class="${x.on ? "cur" : ""}" ${x.attrs} ${x.disabled ? "disabled" : ""}${x.done ? ` aria-label="${esc(say("button.done", { name: x.label }))}"` : ""}>${x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : ""}${esc(x.label)}${x.done ? '<ha-icon class="did" icon="mdi:check-circle"></ha-icon>' : ""}</button>`).join("")}</div></div>` : "";
    }
    // done: { entity, state } on a button, a room or a pick puts a check on it while that entity is in that state (on, unless you say)
    _isDone(x) { const d = plain(x?.done) ? x.done : { entity: x?.done }, s = this._s(d.entity); return !!s && [].concat(d.state ?? "on").map(String).includes(s.state); }
    // a tile for any sensor, styled by what it measures
    _sensorTile(x) {
      const it = item(x), s = this._s(it.entity); if (!s) return null;
      const a = s.attributes, dc = a.device_class, v = num(s.state), u = a.unit_of_measurement || "", id = it.entity;
      const isNum = Number.isFinite(v), val = isNum ? (Math.abs(v) < 10 && !Number.isInteger(v) ? fmt(v, 1) : fmt(v, 0)) : this._state(s);
      let cls = "time", art = ART.icon(a.icon || "mdi:information-outline"), foot = "";
      if (dc === "temperature") { cls = "temp"; art = ART.thermo(v, this._unit() === "°F" ? 50 : 10, this._unit() === "°F" ? 86 : 30); }
      else if (dc === "humidity" || dc === "moisture") { cls = "hum"; art = ART.ring(v); foot = !isNum ? "" : v < 35 ? "Dry air" : v <= 60 ? "Comfortable" : "Humid"; }
      else if (["pm25", "pm10", "pm1", "aqi", "volatile_organic_compounds", "carbon_dioxide"].includes(dc)) { const lim = { pm25: 75, pm10: 100, pm1: 50, aqi: 200, carbon_dioxide: 2000, volatile_organic_compounds: 1000 }[dc] || 100;
        cls = isNum && v > lim / 2 ? "warn" : "air"; art = ART.ring(isNum ? 100 - Math.min(100, (v / lim) * 100) : NaN); foot = !isNum ? "" : v <= lim / 4 ? "Good" : v <= lim / 2 ? "Fair" : "Poor"; }
      else if (dc === "battery" || /filter|brush|life|remaining/.test(id) && u === "%") { cls = isNum && v < 15 ? "warn" : "air"; art = ART.battery(v); }
      else if (dc === "power" || dc === "energy" || dc === "current") { cls = isNum && v > 0 ? "power" : "idle"; art = ART.icon("mdi:lightning-bolt"); foot = isNum && v > 0 ? "Using now" : "Not using power"; }
      else if (dc === "illuminance") { cls = "sun"; art = ART.icon("mdi:white-balance-sunny"); }
      else if (dc === "duration" || dc === "area") { cls = "time"; art = ART.icon(dc === "area" ? "mdi:floor-plan" : "mdi:timer-outline"); }
      const name = it.name || (this._h.entities?.[id]?.name) || word(dc || "") || this._name(id);
      // states, format, scale, precision, unit or attribute: the value as the other cards show it (see _value)
      // percent_with: another sensor of the same kind; the tile shows this one's share of both (used next to free space)
      // percent_of: the whole it is part of (cached lookups of all lookups)
      const other = it.percent_with ? num(this._s(it.percent_with)?.state) : NaN, whole = it.percent_of ? num(this._s(it.percent_of)?.state) : NaN;
      const share = Number.isFinite(whole) && isNum && whole > 0 ? (v / whole) * 100 : Number.isFinite(other) && isNum && v + other > 0 ? (v / (v + other)) * 100 : NaN;
      // value: words or a template for the big text; level: a number or template for the art (bars 1 to 5, a ring 0 to 100)
      const own = it.value != null ? { v: this._text(it.value), u: it.unit || "" } : Number.isFinite(share) ? { v: fmt(share, 0), u: "%" } : ["states", "format", "scale", "precision", "unit", "attribute"].some((k) => it[k] != null) ? this._value(s, it) : null;
      // foot: text, where {value} is the reading of foot_entity, or the sum of a list of them (formatted with foot_format)
      const fl = [].concat(it.foot_entity || []).map((e) => this._s(e)).filter(Boolean);
      const fs = fl.length > 1 ? { ...fl[0], state: String(fl.reduce((t, x) => t + num(x.state, 0), 0)) } : fl[0], fv = fs ? this._value(fs, it.foot_format || {}) : null;
      const ft = it.foot != null ? String(this._text(it.foot)).replace(/\{value\}/g, fv ? fv.v + fv.u : "–") : foot;
      // warn: a template (or true) that makes the tile the warning colour while it holds
      const warn = it.warn != null && /^(true|1|on|yes)$/i.test(String(typeof it.warn === "string" ? this._text(it.warn) : it.warn).trim());
      return { e: id, cls: warn ? "warn" : CTL_COLORS[it.color] || (it.color ? "own" : cls), style: it.color && !CTL_COLORS[it.color] ? `--c:${it.color}` : "", label: name,
        value: own ? own.v : val, unit: own ? own.u : isNum ? (u === "%" ? "%" : u ? " " + u : "") : "",
        art: it.art ? (ART[it.art]?.(it.level != null ? num(this._text(it.level)) : Number.isFinite(share) ? share : v) ?? ART.icon(it.icon || "mdi:information-outline")) : it.icon ? ART.icon(it.icon) : art, foot: ft };
    }
    // a tile can also count: { count: { domain: update, state: on }, name, icon, zero: "All up to date", foot: "Ready to install" }
    _countTile(x) {
      const c = x.count, n = Object.values(this._h.states).filter((s) => s.entity_id.startsWith((c.domain || "update") + ".") && (c.state == null || s.state === String(c.state))).length;
      return { cls: CTL_COLORS[n ? x.color || "orange" : x.zero_color || "teal"] || "time", label: x.name || word(c.domain || "update"), value: n, unit: "",
        art: ART.icon(n ? x.icon || "mdi:arrow-up-circle-outline" : x.zero_icon || "mdi:check-decagram-outline"), foot: n ? x.foot || "" : x.zero || "" };
    }
    _userTiles() { return this._c.tiles?.length ? this._c.tiles.map((x) => (x?.count ? this._countTile(x) : this._sensorTile(x))) : null; }
    // buttons_title: "" for no heading, as links_title
    // buttons: [{ name, icon, tap_action, when, when_entity }] or the older [{ name, icon, action: "pi_hole.disable", data: { duration: "00:05:00" }, entity, lit: { entity, state } }]
    // tap_action: Home Assistant's own (perform-action, toggle, more-info, navigate, url), as in its cards; an action with no target works on the card's entity
    // when: a state or a list of them (of when_entity, else the button's entity, else the card's): the button shows only then, such as Pause only while cleaning
    _buttonsBlock() {
      const l = (this._c.buttons || []).map((b, i) => ({ b, i })).filter(({ b }) => (plain(b?.tap_action) || /^[a-z_]+\.[a-z0-9_]+$/.test(b?.action || "")) && this._when(b));
      return this._chips(this._c.buttons_title ?? "Actions", l.map(({ b, i }) => { const lit = b.lit ? this._s(b.lit.entity || b.entity || this._c.entity)?.state === String(b.lit.state ?? "on") : false;
        const what = b.tap_action?.perform_action || b.tap_action?.service || b.action || "";
        return { label: b.name || word(what.split(".")[1] || b.tap_action?.action || ""), icon: b.icon, on: lit, done: this._isDone(b),
          attrs: plain(b.tap_action) ? `data-act="hact" data-k="b${i}"` : this._svc(b.action, b.data || {}, b.entity || this._c.entity) }; }));
    }
    // a Home Assistant tap action, run here so it works in a pop-up too. An action with no target works on the card's entity;
    // confirmation: true (or { text }) asks first, as Home Assistant's own cards do
    _hassAction(a) {
      if (!plain(a) || !a.action || a.action === "none") return;
      if (a.confirmation && !window.confirm(a.confirmation.text || "Are you sure?")) return;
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
      if (a.action === "url" && a.url_path) return window.open(a.url_path, "_blank", "noopener");
      // what Home Assistant's cards send for fire-dom-event, such as halcyon_popup for a pop-up of your own
      if (a.action === "fire-dom-event") return this._fire("ll-custom", a);
    }
    // bars: [{ entity, name, min, max, warn_below, warn_above, format, unit }]: each reading as a bar from min to max (0 to 100 when not given)
    _barsBlock() {
      const l = (this._c.bars || []).map(item).filter((x) => this._s(x.entity)); if (!l.length) return "";
      for (const x of l) this._seen?.add(x.entity);
      // bars_sort: asc (lowest first, such as the weakest Wi-Fi) or desc
      if (/^(asc|desc)$/.test(this._c.bars_sort || "")) l.sort((p, q) => (num(this._s(p.entity).state, 0) - num(this._s(q.entity).state, 0)) * (this._c.bars_sort === "asc" ? 1 : -1));
      // bars_style: slim for short rows without a background; steps: [[from, colour], ...] colours a bar by its reading (highest from first)
      return `<div class="sec"><small>${esc(this._text(this._c.bars_title) || "Readings")}</small><div class="rbars ${this._c.bars_style === "slim" ? "slim" : ""}">${l.map((x) => {
        const st = this._s(x.entity), n = num(st.state), lo = num(x.min, 0), hi = num(x.max, 100), r = this._value(st, x);
        const pct = Number.isFinite(n) && hi !== lo ? Math.max(0, Math.min(100, ((n - lo) / (hi - lo)) * 100)) : 0;
        const warn = (x.warn_below != null && n < num(x.warn_below)) || (x.warn_above != null && n > num(x.warn_above));
        return `<button class="rb ${warn ? "warn" : ""}" data-act="more" data-e="${esc(x.entity)}"><span>${esc(this._name(x.entity, x.name))}</span>
          <span class="br"><em style="width:${Number.isFinite(n) ? Math.max(2, pct).toFixed(1) : 0}%${((c) => c ? `;background:${esc(c)}` : "")((Array.isArray(x.steps) && Number.isFinite(n) ? ([...x.steps].sort((p, q) => q[0] - p[0]).find((st2) => n >= st2[0]) || x.steps.reduce((p, q) => (q[0] < p[0] ? q : p)))[1] : null) || (!warn && x.color))}"></em></span><b>${esc(r.v + r.u)}</b></button>`; }).join("")}</div></div>`;
    }
    // alerts: [{ entity, state | above | below, title, text, icon, color }]: a line for each that holds now; {name} and {value} are filled in
    // ok: { title, text, icon, color } shows when none of the alerts holds; {alerts} in it is how many alerts there are
    _alertBlock() {
      const out = this._alerts();
      if (out || !this._c.ok) return out;
      const o = this._c.ok;
      return this._hint([this._text(o.title) || "All good", this._text(o.text || ""), o.icon || "mdi:check-circle-outline", o.color || "#7ee2a8"]);
    }
    // an alert with entities: [...] instead of entity checks each and shows one line for all that hold: {names} is their
    // names joined with "and", {value} the reading of the first, {count} how many
    _alerts() {
      return (this._c.alerts || []).map((a) => {
        if (Array.isArray(a?.entities)) {
          const hit = a.entities.map(item).map((x) => ({ x, st: this._s(x.entity) })).filter(({ st }) => st && (a.state == null || [].concat(a.state).map(String).includes(st.state))
            && (a.above == null || num(st.state) > num(a.above)) && (a.below == null || num(st.state) < num(a.below)));
          if (a.sort === "asc" || a.sort === "desc") hit.sort((p, q) => (num(p.st.state, 0) - num(q.st.state, 0)) * (a.sort === "asc" ? 1 : -1));
          if (!hit.length) return "";
          const names = hit.map(({ x }) => this._name(x.entity, x.name)), lower = a.lower ? names.map((n) => n.toLowerCase()) : names;
          const joined = lower.length > 1 ? `${lower.slice(0, -1).join(", ")} and ${lower.at(-1)}` : lower[0], r = this._value(hit[0].st, a);
          const fill = (t) => String(t || "").replace(/\{names\}/g, joined).replace(/\{value\}/g, r.v + r.u).replace(/\{count\}/g, hit.length);
          return this._hint([fill(a.title || "{names}"), fill(a.text), a.icon || "mdi:alert-circle-outline", a.color || "#ffb36b"]);
        }
        const st = this._s(a?.entity); if (!st || (a.state == null && a.above == null && a.below == null)) return "";
        const n = num(st.state), hit = (a.state == null || [].concat(a.state).map(String).includes(st.state)) && (a.above == null || n > num(a.above)) && (a.below == null || n < num(a.below));
        if (!hit) return "";
        const r = this._value(st, a), fill = (t) => String(t || "").replace(/\{name\}/g, this._name(a.entity, a.name)).replace(/\{value\}/g, r.v + r.u);
        return this._hint([fill(a.title || "{name} is {value}"), fill(a.text), a.icon || "mdi:alert-circle-outline", a.color || "#ffb36b"]);
      }).join("");
    }
    // links: [{ name, icon, entity, url, path, ok: { entity, state } }]: a row each that opens the page (url or path) or the entity,
    // with the entity's value (formatted like bars) under the name and a dot that is green while ok holds
    _linksBlock() {
      const l = (this._c.links || []).filter((x) => x && (x.name || x.entity)); if (!l.length) return "";
      // status: words or a template in place of the value; a device that is off gets a quiet icon; links_title: "" for no heading
      const lt = this._c.links_title ?? "Apps";
      return `<div class="sec">${lt ? `<small>${esc(lt)}</small>` : ""}<div class="lks">${l.map((x) => {
        const st = this._s(x.entity), d = (x.entity || "").split(".")[0], dev = ["climate", "fan", "media_player", "vacuum", "light", "switch", "humidifier", "cover"].includes(d);
        const sp = d === "climate" && st && !["off", "unavailable"].includes(st.state) && Number.isFinite(num(st.attributes.temperature)) ? ((t) => ` · ${fmt(t, Number.isInteger(t) ? 0 : 1)}°`)(num(st.attributes.temperature)) : "";
        const r = x.status != null ? { v: this._text(x.status), u: "" } : st ? ((q) => ({ v: q.v + q.u + sp, u: "" }))(this._value(st, x)) : null, ok = x.ok ? this._s(x.ok.entity)?.state === String(x.ok.state ?? "on") : null;
        const url = /^https?:\/\//.test(x.url || "") ? x.url : "", tap = url ? `data-act="url" data-url="${esc(url)}"` : x.path ? `data-act="nav" data-path="${esc(x.path)}"` : st ? `data-act="more" data-e="${esc(x.entity)}"` : "";
        return `<button class="lk" ${tap}><span class="ic${dev && st && !this._isOn(st) ? " off" : ""}"><ha-icon icon="${esc(x.icon || (st ? st.attributes.icon : "") || "mdi:application-outline")}"></ha-icon></span>
          <span class="tx"><b>${esc(x.name || this._name(x.entity))}</b><small class="muted">${esc([r ? r.v + r.u : "", x.foot, ok == null ? "" : ok ? "healthy" : "check it"].filter(Boolean).join(" · "))}</small></span>
          ${ok == null ? "" : `<i class="dot ${ok ? "ok" : "bad"}"></i>`}<ha-icon class="chev" icon="${url ? "mdi:open-in-new" : "mdi:chevron-right"}"></ha-icon></button>`; }).join("")}</div></div>`;
    }
    // updates: true lists every update waiting (or a list of update entities to watch), each opening its details
    _updates() {
      const pool = Array.isArray(this._c.updates) ? ids(this._c.updates).map((id) => this._s(id)).filter(Boolean) : Object.values(this._h.states).filter((x) => x.entity_id.startsWith("update."));
      return pool.filter((x) => x.state === "on" && !x.attributes.skipped_version);
    }
    _updatesBlock() {
      if (!this._c.updates) return "";
      const l = this._updates();
      return `<div class="sec"><small>${esc(this._c.updates_title || "Updates")}</small><div class="lks">${l.length ? l.map((x) => `<button class="lk" data-act="more" data-e="${esc(x.entity_id)}">
          <span class="ic up"><ha-icon icon="mdi:arrow-up-circle-outline"></ha-icon></span><span class="tx"><b>${esc(x.attributes.title || x.attributes.friendly_name || x.entity_id)}</b>
          <small class="muted">${esc([x.attributes.installed_version, x.attributes.latest_version].filter(Boolean).join(" → "))}</small></span><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></button>`).join("")
        : `<div class="lk none"><span class="ic ok"><ha-icon icon="mdi:check-circle-outline"></ha-icon></span><span class="tx"><b>Everything is up to date</b></span></div>`}</div></div>`;
    }
    // lists: [{ title, source: pihole, list: blocked | domains | clients, count }] or [{ title, entity, attribute, count }]:
    // ranked rows with a bar. An attribute can be a list of { name, count } or an object of name: count.
    _listsBlock() {
      const L = (this._c.lists || []).filter(Boolean); if (!L.length) return "";
      if (L.some((x) => x.source === "pihole") && !this._listBusy && (!this._lists || Date.now() - this._lists.at > 60e3) && (!this._listTry || Date.now() - this._listTry > 60e3)) {
        this._listBusy = true; this._listTry = Date.now();
        this._h.callWS({ type: "halcyon/pihole_top", count: Math.max(...L.map((x) => num(x.count, 10))) })
          .then((r) => { this._lists = { ...r, at: Date.now() }; this._listErr = null; }, (e) => { this._listErr = e?.message || "Pi-hole did not answer"; })
          .finally(() => { this._listBusy = false; this._redraw(); });
      }
      return L.map((x) => {
        let rows = [];
        if (x.source === "pihole") rows = this._lists?.[x.list || "blocked"] || [];
        else { const a = this._s(x.entity)?.attributes?.[x.attribute];
          rows = Array.isArray(a) ? a.map((r) => (typeof r === "object" ? { name: r.name ?? r.domain ?? r.title ?? "", count: num(r.count ?? r.value, NaN) } : { name: String(r), count: NaN }))
            : a && typeof a === "object" ? Object.entries(a).map(([name, count]) => ({ name, count: num(count, NaN) })) : []; }
        rows = rows.filter((r) => r.name).slice(0, num(x.count, 10));
        const top = Math.max(1, ...rows.map((r) => (Number.isFinite(r.count) ? r.count : 0)));
        const lang = this._h.locale?.language || navigator.language;
        const body = rows.length ? `<ol class="rk">${rows.map((r) => `<li><span>${esc(r.name)}</span>${Number.isFinite(r.count) ? `<span class="br"><em style="width:${Math.max(2, (r.count / top) * 100).toFixed(1)}%"></em></span><b>${esc(r.count.toLocaleString(lang))}</b>` : ""}</li>`).join("")}</ol>`
          : `<div class="muted rk-none">${esc(x.source === "pihole" ? (this._listErr || (this._lists ? "Nothing yet" : "Loading…")) : "Nothing to show")}</div>`;
        return `<div class="sec"><small>${esc(x.title || (x.source === "pihole" ? { blocked: "Blocked most", domains: "Asked for most", clients: "Busiest devices" }[x.list || "blocked"] : this._name(x.entity)))}</small>${body}</div>`;
      }).join("");
    }
    // pi_*: the ad blocking page, from Pi-hole's own numbers (the entity is the Pi-hole switch). Until they arrive, or when
    // Pi-hole doesn't answer, the head, hint and tiles use the Pi-hole sensors named in pihole: { queries, ads, percent, cached, domains }
    _piBlock(k, s) {
      const A = piStats(this), P = this._c.pihole || {}, on = s.state === "on", sv = (e) => num(this._s(P[e])?.state, NaN);
      const Q = A?.summary?.queries || {}, G = A?.summary?.gravity || {}, CL = A?.summary?.clients || {};
      const total = Q.total ?? sv("queries"), blocked = Q.blocked ?? sv("ads"), pct = Number.isFinite(Q.percent_blocked) ? Q.percent_blocked : sv("percent");
      const cached = Q.cached ?? sv("cached"), cachePct = total > 0 ? (cached / total) * 100 : NaN;
      const wait = (t) => `<div class="pi-none">${esc(A ? t : PI.err || "Loading…")}</div>`;
      const pc = (f) => (f > 0 && f < 0.005 ? "<1%" : Math.round(f * 100) + "%");
      if (k === "head") return this._head(this._c.icon || "mdi:shield-check-outline", on, on ? "Blocking ads and trackers for the whole house" : "Paused: ads are not being blocked", "", this._svc(on ? "switch.turn_off" : "switch.turn_on"));
      if (k === "hint") { const one = pct > 0 ? Math.round(100 / pct) : null;
        return this._hint(!on ? ["Ad blocking is paused", "Every device in the house sees ads until it is turned back on", "mdi:shield-off-outline", "#ffb36b"]
          : PI.err && !A ? ["Detailed numbers unavailable", "Pi-hole did not answer; showing the basic numbers", "mdi:alert-outline", "#ffb36b"]
          : [`${short(blocked)} ads and trackers stopped today`, one ? `About 1 in ${one} requests from your devices went to an ad or tracker` : "Watching every request on the network", "mdi:shield-check", "#7ee2a8"]); }
      if (k === "tiles") { const ago = (t) => { const h = (Date.now() / 1000 - t) / 3600; return h < 1 ? "under an hour ago" : h < 48 ? `${Math.round(h)} h ago` : `${Math.round(h / 24)} days ago`; };
        return this._tiles([
          { cls: "sky", e: P.queries, label: "Requests", value: short(total), art: ART.bars(Math.min(5, Math.ceil((Q.frequency || 0) * 2))), foot: Number.isFinite(Q.frequency) ? `${fmt(Q.frequency * 60, 0)} a minute now` : "Last 24 hours" },
          { cls: "rain", e: P.percent, label: "Blocked", value: Number.isFinite(pct) ? Math.round(pct) : null, unit: "%", art: ART.ring(pct), foot: `${short(blocked)} requests` },
          { cls: "net", e: P.cached, label: "From cache", value: Number.isFinite(cachePct) ? Math.round(cachePct) : null, unit: "%", art: ART.ring(cachePct), foot: "Answered instantly" },
          { cls: "wind", e: P.domains, label: "Blocklist", value: short(G.domains_being_blocked ?? sv("domains")), art: ART.icon("mdi:format-list-bulleted"), foot: G.last_update ? `Updated ${ago(G.last_update)}` : "Domains" }]); }
      if (k === "chart") {
        const hours = new Map(), now = new Date(); now.setMinutes(0, 0, 0);
        for (const b of A?.history?.history || []) { const d = new Date(b.timestamp * 1000); d.setMinutes(0, 0, 0); const x = hours.get(d.getTime()) || { t: d.getTime(), total: 0, blocked: 0 }; x.total += b.total || 0; x.blocked += b.blocked || 0; hours.set(x.t, x); }
        const bars = []; for (let i = 23; i >= 0; i--) { const t = now.getTime() - i * 36e5; bars.push(hours.get(t) || { t, total: 0, blocked: 0 }); }
        const top = Math.max(...bars.map((b) => b.total), 1), hh = (t) => String(new Date(t).getHours()).padStart(2, "0") + ":00", peak = bars.reduce((a, b) => (b.total > a.total ? b : a), bars[0]);
        return `<div class="pc"><div class="pc-sum"><div class="pc-big"><b class="disp">${short(total)}</b><span>requests</span></div>
          <div class="pc-meta"><span>Last 24 hours · <b>${short(blocked)}</b> blocked</span>${peak.total ? `<em>Busiest ${hh(peak.t)}</em>` : ""}</div></div>
          <div class="pc-chart"><div class="pc-grid"><span>${short(top)}</span><span>${short(top / 2)}</span><span>0</span></div>
          <div class="pc-bars">${bars.map((b, i) => `<div class="pcb ${i === 23 ? "now" : ""}" title="${hh(b.t)} · ${short(b.total)} requests, ${short(b.blocked)} blocked"><i style="height:${Math.max(1.5, (b.total / top) * 100).toFixed(1)}%;--bl:${b.total ? ((b.blocked / b.total) * 100).toFixed(1) : 0}%"></i></div>`).join("")}</div>
          <div class="pc-x">${bars.map((b) => `<span>${new Date(b.t).getHours() % 6 === 0 ? hh(b.t) : ""}</span>`).join("")}</div></div>
          <div class="pc-legend"><span><i class="d"></i>Allowed</span><span><i class="b"></i>Blocked</span></div></div>`; }
      if (k === "lists") { const list = (L, col, empty) => { L = L || []; const m = Math.max(...L.map((d) => d.count), 1);
          return L.length ? L.map((d, i) => `<div class="pr"><i>${i + 1}</i><span title="${esc(d.domain)}">${esc(d.domain)}</span><span class="br"><em style="width:${Math.max(2, (d.count / m) * 100).toFixed(1)}%;background:${col}"></em></span><b>${short(d.count)}</b></div>`).join("") : wait(empty); };
        return `<div class="ptwo"><section><h3 class="sh">Most blocked</h3><div class="pl">${list(A?.blocked?.domains, "#ff7a90", "Nothing blocked yet")}</div></section>
          <section><h3 class="sh">Most visited</h3><div class="pl">${list(A?.allowed?.domains, "var(--halcyon-accent, var(--primary-color))", "No requests yet")}</div></section></div>`; }
      if (k === "devices") { const bl = new Map((A?.clients_blocked?.clients || []).map((c) => [c.ip, c.count])), self = (ip) => ["::", "::1", "127.0.0.1"].includes(ip);
        const nice = (c) => { if (self(c.ip)) return "Pi-hole itself"; const n = (c.name || "").replace(/\.(tailscale|lan|local|home)$/i, "").replace(/-/g, " "); return n && n !== c.ip ? n.charAt(0).toUpperCase() + n.slice(1) : c.ip; };
        const L = A?.clients?.clients || [], m = Math.max(...L.map((c) => c.count), 1);
        return `<h3 class="sh pi-t"><span>Devices</span><span class="pi-w">${CL.active ?? "–"} active</span></h3><div class="pl">${L.length ? L.slice(0, num(this._c.devices_count, 10)).map((c, i) => { const b = bl.get(c.ip) || 0, col = PI_COLS[i % PI_COLS.length];
          return `<div class="pd"><i class="dot" style="background:${col}"></i><span class="n"><b title="${esc(c.name || c.ip)}">${esc(nice(c))}</b><small>${Math.round((b / Math.max(c.count, 1)) * 100)}% blocked${self(c.ip) ? " · its own lookups" : ""}</small></span>
            <span class="br"><em style="width:${Math.max(2, (c.count / m) * 100).toFixed(1)}%;background:${col}"></em></span><b>${short(c.count)}</b></div>`; }).join("") : wait("No devices yet")}</div>`; }
      if (k === "answers") { const U = (A?.upstreams?.upstreams || []).filter((u) => u.count > 0), tot = U.reduce((a, u) => a + u.count, 0) || 1; if (!U.length) return "";
        const col = (u, i) => ({ blocklist: "#ff7a90", cache: "#7ee2a8" })[u.ip] || ["#8e9dff", "#6fd3ff", "#c79bff", "#f5d76e"][i % 4];
        const nm = (u) => (u.ip === "blocklist" ? "Blocked" : u.ip === "cache" ? "From cache" : `Asked ${u.name && u.name !== u.ip ? u.name : u.ip}`);
        return `<h3 class="sh">How requests were answered</h3><div class="pstack">${U.map((u, i) => `<i style="flex:${u.count};background:${col(u, i)}"></i>`).join("")}</div>
          <div class="pl">${U.map((u, i) => `<div class="pk"><i style="background:${col(u, i)}"></i><span>${esc(nm(u))}</span><b>${pc(u.count / tot)}</b></div>`).join("")}</div>`; }
      if (k === "types") { const T = Object.entries(A?.types?.types || Q.types || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 6), tot = T.reduce((a, [, n]) => a + n, 0) || 1; if (!T.length) return "";
        return `<h3 class="sh">What was asked</h3><div class="pl">${T.map(([t, n]) => `<div class="pk"><span>${esc(PI_TYPES[t] || t)}</span><b>${pc(n / tot)}</b></div>`).join("")}</div>`; }
      return "";
    }
    // watch: a sensor whose attributes list devices ({ name, ip, learned, last_lookup, known: [sites] }) and alerts
    // ({ device, base, ack }), such as one that warns when a device reaches a site it never did before
    _watchBlock() {
      const st = this._s(this._c.watch), W = st?.attributes || {}, D = W.devices || []; if (!D.length) return "";
      const al = (W.alerts || []).filter((a) => !a.ack), ago = (t) => { const m = Math.max(0, (Date.now() - t) / 60000); return m < 1 ? "just now" : m < 90 ? `${Math.round(m)} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
      return `<h3 class="sh pi-t"><span>${esc(this._c.watch_title || "Device watch")}</span><span class="pi-w ${al.length ? "bad" : ""}">${al.length ? `${al.length} new` : "All normal"}</span></h3>
        <div class="pl">${D.map((d) => `<div class="pw-d"><div class="pw-h"><b>${esc(d.name)}</b><small>${esc(d.ip || "no address yet")} · ${!d.learned ? "learning" : d.last_lookup ? "last lookup " + ago(d.last_lookup * 1000) : "no lookups yet"}</small></div>
          <div class="pw-k">${(d.known || []).length ? d.known.map((x) => `<i class="${al.some((a) => a.device === d.name && a.base === x) ? "new" : ""}">${esc(x)}</i>`).join("") : "<span>Nothing seen yet</span>"}</div></div>`).join("")}
        ${this._c.watch_note ? `<span class="pi-note">${esc(this._text(this._c.watch_note))}${W.last_check ? ` Last check ${ago(Date.parse(W.last_check))}.` : ""}</span>` : ""}</div>`;
    }
    // groups: [{ name, icon, entity (on/off: the dot), text, text_entity, text_format, off_text, bars: [...] }]: a box each, like a machine
    // with its load; text is a line under the name with {value} from text_entity (formatted with text_format).
    // The dot: green while on, grey while simply off (a closed valve, a switched-off washer), red only while it's down:
    // unavailable, unknown, or a connectivity sensor that's off. off_text is the line while off or down.
    _groupsBlock() {
      const G = (this._c.groups || []).filter(Boolean); if (!G.length) return "";
      return `${this._c.groups_title ? `<h3 class="sh">${esc(this._c.groups_title)}</h3>` : ""}<div class="grps">${G.map((g) => {
        const st = this._s(g.entity), ts = g.text_entity && this._s(g.text_entity), tv = ts ? this._value(ts, g.text_format || {}) : null;
        const down = !!st && (["unavailable", "unknown"].includes(st.state) || (st.entity_id.startsWith("binary_sensor.") && st.attributes.device_class === "connectivity" && st.state === "off"));
        const on = !st || (!down && this._isOnState(st) && !["closed", "paused", "not_home"].includes(st.state));
        const text = g.text != null ? String(this._text(g.text)).replace(/\{value\}/g, tv ? tv.v + tv.u : "–") : st ? this._state(st) : "";
        const bars = (g.bars || []).map(item).filter((x) => this._s(x.entity)).map((x) => {
          const s = this._s(x.entity), n = num(s.state), lo = num(x.min, 0), hi = num(x.max, 100), r = this._value(s, x);
          const pct = Number.isFinite(n) && hi !== lo ? Math.max(0, Math.min(100, ((n - lo) / (hi - lo)) * 100)) : 0;
          const warn = (x.warn_below != null && n < num(x.warn_below)) || (x.warn_above != null && n > num(x.warn_above));
          return `<button class="rb ${warn ? "warn" : ""}" data-act="more" data-e="${esc(x.entity)}"><span>${esc(this._name(x.entity, x.name))}</span>
            <span class="br"><em style="width:${Number.isFinite(n) ? Math.max(2, pct).toFixed(1) : 0}%${x.color && !warn ? `;background:${esc(x.color)}` : ""}"></em></span><b>${esc(r.v + r.u)}</b></button>`; }).join("");
        const line = on ? text : down ? (g.off_text || "Not responding") : g.off_text != null ? String(this._text(g.off_text)) : this._state(st);
        return `<div class="grp ${down ? "down" : on ? "" : "off"}"><button class="gh" ${st ? `data-act="more" data-e="${esc(g.entity)}"` : ""}><span class="ic"><ha-icon icon="${esc(g.icon || "mdi:server")}"></ha-icon></span>
          <span class="tx"><b>${esc(g.name || (st ? this._name(g.entity) : ""))}</b><small class="muted">${esc(line)}</small></span>${st ? `<i class="dot ${down ? "bad" : on ? "ok" : "idle"}"></i>` : ""}</button>
          ${bars ? `<div class="rbars slim">${bars}</div>` : ""}</div>`; }).join("")}</div>`;
    }
    // rows from your own list, or from the device: each dropdown its own row, switches together under Options
    // rows: [entity or { entity, name, icon, options: { option: { name, icon } }, unit }]: dropdowns get a row each, a number gets
    // a row with - and +, switches, lights, buttons and scenes next to each other share one row (rows_title, Options when not given);
    // the rows keep the order they are listed in
    _optionRows() {
      // the icon: yours, then the one set in Home Assistant, then one that fits the name, and only then a plain switch
      const fit = (x, s) => x.icon || this._h.entities?.[x.entity]?.icon || s.attributes.icon || optionIcon(x.name, this._h.entities?.[x.entity]?.name, s.attributes.friendly_name, x.entity.split(".")[1]);
      const list = this._c.rows?.length ? this._c.rows.map(item).filter((x) => x.entity)
        : this._placed("row").map((x) => ({ ...x.o, entity: x.id, name: x.o.name || x.name }));
      const isSel = (x) => /^(select|input_select)\./.test(x.entity), isNum = (x) => /^(number|input_number)\./.test(x.entity);
      const nm = (x) => x.name || this._h.entities?.[x.entity]?.name || this._name(x.entity);
      const out = []; let sw = [];
      // a lock is lit while locked and has no toggle, so a tap locks or unlocks it; a valve is lit while open; a light keeps its bulb
      const flush = () => { if (sw.length) out.push(this._chips(this._c.rows_title ?? "Options", sw.map((x) => { const id = x.entity, s = this._s(id), d = id.split(".")[0];
          const on = d === "lock" ? s?.state === "locked" : d === "valve" ? s?.state === "open" : s?.state === "on";
          if (s) this._seen?.add(id);
          const own = /button$/.test(d) ? "mdi:gesture-tap-button" : d === "lock" ? (on ? "mdi:lock" : "mdi:lock-open-variant-outline") : Array.isArray(DOM_ICON[d]) || d === "fan" || d === "valve" || d === "siren" ? domIcon(s, on) : on ? "mdi:toggle-switch" : "mdi:toggle-switch-off-outline";
          return s && { label: nm(x), icon: fit(x, s) || own, on,
            attrs: /button$/.test(d) ? this._svc(`${d}.press`, {}, id) : /^(scene|script)$/.test(d) ? this._svc(`${d}.turn_on`, {}, id) : d === "lock" ? this._svc(on ? "lock.unlock" : "lock.lock", {}, id) : this._svc(`${d}.toggle`, {}, id) }; }).filter(Boolean))); sw = []; };
      for (const x of list) {
        const id = x.entity, s = this._s(id); if (!s) continue;
        if (!isSel(x) && !isNum(x)) { sw.push(x); continue; }
        flush();
        if (isSel(x)) { const o = s.attributes.options || [];
          if (o.length && o.length <= 10) this._seen?.add(id);
          if (o.length && o.length <= 10) out.push(this._chips(nm(x), o.map((v) => { const m = x.options?.[v] || {}; return { label: m.name || word(v), icon: m.icon, on: s.state === v, attrs: this._svc(`${id.split(".")[0]}.select_option`, { option: v }, id) }; }))); }
        else if (isNum(x)) {
          const a = s.attributes, v = num(s.state), st = num(a.step, 1), lo = num(a.min, -Infinity), hi = num(a.max, Infinity), d = id.split(".")[0];
          this._seen?.add(id);
          const to = (n) => this._svc(`${d}.set_value`, { value: Math.min(hi, Math.max(lo, Math.round(n / st) * st)) }, id);
          out.push(`<div class="sec"><small>${esc(nm(x))}</small><div class="stp"><button class="tk" ${to(v - st)} aria-label="Less" ${v <= lo ? "disabled" : ""}><ha-icon icon="mdi:minus"></ha-icon></button>
            <b>${Number.isFinite(v) ? esc(fmt(v, st < 1 ? 1 : 0)) : "–"}<small>${esc(x.unit ?? a.unit_of_measurement ?? "")}</small></b><button class="tk" ${to(v + st)} aria-label="More" ${v >= hi ? "disabled" : ""}><ha-icon icon="mdi:plus"></ha-icon></button></div></div>`);
        }
      }
      flush();
      return out.join("");
    }
    _sensorOf(dc) { return this._kinBy((s, id) => id.startsWith("sensor.") && s.attributes.device_class === dc)[0]; }

    // in the "Add card" list: what this card is, not one device's card (it showed the first thermostat, and read as an air conditioner card)
    _intro() {
      const kinds = [["mdi:thermostat", "Heating"], ["mdi:lightbulb-on-outline", "Lights"], ["mdi:television", "TV"], ["mdi:robot-vacuum", "Vacuum"], ["mdi:fan", "Fan"], ["mdi:lock-outline", "Lock"]];
      return `<div class="intro"><div class="intro-h"><span class="intro-ic"><ha-icon icon="mdi:auto-fix"></ha-icon></span><span><small>One card, any device</small><b>Adaptive</b></span></div>
        <p>Pick a device and the card builds itself from what it can do: its controls, readings and settings. Change any part after.</p>
        <div class="intro-k">${kinds.map(([i, l]) => `<span><ha-icon icon="${i}"></ha-icon>${l}</span>`).join("")}</div></div>`;
    }
    _html() {
      if (this._picker) return this._intro();
      const P = this._adapt(), s = this._s(this._c.entity), d = this._dom();
      this._seen = new Set(this._c.entity ? [this._c.entity] : []); this._land = new Map(); this._tileIds = new Set(); this._order = null;
      // a device with nothing to control (a weather station, a meter): its readings and settings, under the device's name
      const bare = !s && !!P && !P.main && P.list.some((x) => x.place !== "hidden");
      if (!s && !bare) return `<div class="ctl"><div class="muted">${this._c.entity ? `${esc(this._c.entity)} is not available` : "This device has nothing to show yet"}</div></div>`;
      // sections given (a block can be { part, visibility }, and is left out while its conditions fail), or the usual ones
      const given = !!(this._given?.sections ?? this._c.sections)?.length;
      let want = given ? partNames(this._c.sections) : CTL_SECTIONS[bare ? "device" : d === "sensor" && this._c.carbon ? "carbon" : d === "sensor" && this._isTemp(s) ? "temperature" : d === "sensor" && s.attributes.device_class === "energy" ? "energy" : d] || ["head", "tiles", "options"];
      // when the order isn't given: alerts, states and the device's picture under the head, your own buttons and bars, then More at the end
      if (!given) want = [...want.slice(0, 1), "alert", "status", "profile", ...(this._c.picture ? ["picture"] : []), ...want.slice(1),
        ...(this._c.buttons?.length ? ["buttons"] : []), ...(this._c.bars?.length ? ["bars"] : []), ...(this._c.lists?.length ? ["lists"] : []),
        ...(this._c.links?.length ? ["links"] : []), ...(this._c.updates ? ["updates"] : []), "more"];
      // favourites go under what plays, or first among your own blocks on a device without a player
      if (!given && this._c.favorites?.length) { const i = want.indexOf("now"); want.splice(i < 0 ? want.length - 1 : i + 1, 0, "favorites"); }
      // title: the name as a heading, with an On / Off pill that switches it
      const title = () => { const sw = !!s && (SWITCHABLE.includes(d) || d === "switch"), on = this._isOnState(s);
        return `<div class="ttl"><b class="disp">${esc(this._title())}</b>${sw ? `<button class="pill ${on ? "on" : ""}" ${this._svc(`homeassistant.${on ? "turn_off" : "turn_on"}`)}>${on ? "On" : "Off"}</button>` : ""}</div>`; };
      const pi = (k) => () => this._piBlock(k, s);
      const own = { pi_head: pi("head"), pi_hint: pi("hint"), pi_tiles: pi("tiles"), pi_chart: pi("chart"), pi_lists: pi("lists"), pi_devices: pi("devices"), pi_answers: pi("answers"), pi_types: pi("types"),
        watch: () => this._watchBlock(), title, camera: () => (this._s(this._c.camera) ? `<button class="pcam" data-act="more" data-e="${esc(this._c.camera)}" aria-label="Camera"></button>` : ""), groups: () => this._groupsBlock(), alert: () => this._autoAlerts() + this._alertBlock(), status: () => this._statusBlock(), profile: () => this._profileBlock(), picture: () => this._pictureBlock(), buttons: () => this._buttonsBlock(), bars: () => this._barsBlock(), links: () => this._linksBlock(), updates: () => this._updatesBlock(), lists: () => this._listsBlock(), favorites: () => this._favBlock() };
      const seen0 = new Set(this._seen);
      const parts = bare ? this._deviceBlocks() : this[`_${d === "remote" ? "media_player" : d}Blocks`]?.(s) || this._genericBlocks(s);
      // the kind's own blocks are all drawn up front: a tile only counts as shown when Tiles is one of the blocks
      for (const id of [...this._seen]) if (!seen0.has(id)) {
        if (!this._tileIds.has(id)) this._land.set(id, "kind"); else if (want.includes("tiles")) this._land.set(id, "tile"); else this._seen.delete(id); }
      const PLACE_OF = { options: "row", alert: "alert", status: "status", profile: "profile", picture: "pin" };
      const block = (k, f) => { const b = new Set(this._seen), out = f(); for (const id of this._seen) if (!b.has(id) && !this._land.has(id)) this._land.set(id, PLACE_OF[k] || "kind"); return out; };
      // More lists what no other block showed, so it is drawn last wherever it stands
      // the order as the config has it, for a drag in the editor: with each block's own conditions, and only while none is left out
      const all = this._given?.sections ?? this._c.sections;
      this._order = !given ? want : Array.isArray(all) && all.length === want.length ? all : null;
      const html = want.map((k, i) => `<!--hx:${i}-->` + (/^#\s*/.test(k) ? `<h3 class="sh">${esc(k.replace(/^#\s*/, ""))}</h3>` : k === "more" ? "\u0000more\u0000" : k === "options" ? block(k, () => this._optionRows()) : own[k] ? block(k, own[k]) : parts[k] ?? "")).join("");
      const bg = this._picLook().style === "background" && this._c.picture && want.includes("picture");
      const out = `<div class="ctl${bg ? " pbg" : ""}"${bg ? ` style="--ph:${this._picLook().height || 480}px"` : ""}>${html.replace("\u0000more\u0000", () => this._moreBlock()).replace(/\u0000more\u0000/g, "")}</div>`;
      this._landed(P);
      return out;
    }
    // favorites: as on the Favourites card, each on this player unless it names its own (target)
    _favOn(f) { return favIds(f.target).length ? favIds(f.target) : favIds(this._media()); }
    _favBlock() {
      const F = this._favs().filter((f) => this._favOn(f).length); if (!F.length) return "";
      return `<div class="sec" style="--fs:88px"><small>${esc(this._text(this._c.favorites_title) || say("fav.title"))}</small>${this._favTiles(F, (f) => this._favOn(f))}</div>`;
    }
    // what the editor's "What it shows" lists as where each entity is
    _landed(P) {
      if (!P || !this._cfg) return;
      const m = {}; for (const x of P.list) m[x.id] = x.place === "hidden" ? "hidden" : this._land.get(x.id) || "none";
      if (P.main) m[P.main] = "main";
      const key = landKey(this._cfg), sig = JSON.stringify(m); if (LANDED.get(key)?.sig === sig) return;
      LANDED.delete(key); LANDED.set(key, { sig, map: m }); if (LANDED.size > 40) LANDED.delete(LANDED.keys().next().value);
      window.dispatchEvent(new CustomEvent("halcyon-landed", { detail: key }));
    }
    _isTemp(s) { return s?.attributes.device_class === "temperature"; }
    // a device's energy from the recorder: each hour for 30 days, each day for 61, the running hour in 5-minute steps, the highest draw in 24 hours
    // and (home:) the whole home's use today; asked again after a minute
    _energyData() {
      const id = this._c.entity, D = this._ed;
      if (this._edBusy || !this._h?.callWS || (D && D.id === id && Date.now() - D.at < 60e3)) return D?.id === id ? D : null;
      this._edBusy = true;
      const now = new Date(), hour = new Date(now); hour.setMinutes(0, 0, 0);
      const today = new Date(now); today.setHours(0, 0, 0, 0);
      const fromH = new Date(today); fromH.setDate(fromH.getDate() - 30);
      const fromD = new Date(today); fromD.setDate(fromD.getDate() - 61);
      const ask = (ids, start, period, types, units) => this._h.callWS({ type: "recorder/statistics_during_period", start_time: start.toISOString(), end_time: now.toISOString(), statistic_ids: ids, period, types, ...(units ? { units } : {}) });
      const pw = this._s(this._c.power) ? this._c.power : null, home = [].concat(this._c.home || []).filter(Boolean);
      Promise.all([ask([id], fromH, "hour", ["change"], { energy: "kWh" }), ask([id], fromD, "day", ["change"], { energy: "kWh" }), ask([id], hour, "5minute", ["change"], { energy: "kWh" }),
        pw ? ask([pw], new Date(now.getTime() - 24 * 36e5), "hour", ["max"]) : {}, home.length ? Promise.all([ask(home, today, "hour", ["change"], { energy: "kWh" }), ask(home, hour, "5minute", ["change"], { energy: "kWh" })]) : null])
        .then(([h, d, m5, p, hm5]) => {
          const map = (rows) => new Map((rows || []).map((r) => [new Date(r.start).getTime(), Math.max(0, r.change || 0)]));
          const hours = map(h?.[id]); for (const k of [...hours.keys()]) if (k >= hour.getTime()) hours.delete(k);
          const sum = (rows) => (rows || []).reduce((a, r) => a + Math.max(0, r.change || 0), 0);
          const homeToday = hm5 ? home.reduce((a, x) => a + sum((hm5[0]?.[x] || []).filter((r) => new Date(r.start) < hour)) + sum(hm5[1]?.[x]), 0) : NaN;
          this._ed = { id, at: Date.now(), hours, days: map(d?.[id]), cur: sum(m5?.[id]), hour: hour.getTime(), peak: Math.max(0, ...((p?.[pw] || []).map((r) => r.max).filter(Number.isFinite))), homeToday };
        }).catch(() => { this._ed = { id, at: Date.now(), err: true }; })
        .finally(() => { this._edBusy = false; this._redraw(); });
      return D?.id === id ? D : null;
    }
    // a device's energy: today and its share of the home, what it costs right now, a curve for 24 hours, 7 days or 30 days, and the week, month, typical day and peak.
    // power: its power sensor; home: the home's energy (for the share); tariff and price: as the energy card; chart_color: its colour;
    // control (an entity whose pop-up opens) or control_path (a page), with control_name and control_icon
    _energyBlocks(s) {
      const C = this._c, id = C.entity, lang = this._h.locale?.language, money = EnergyCard.prototype._money.call(this, lang);
      const raw = this._energyData(), D = raw && !raw.err && raw.hours ? raw : null;
      const T = tariffOf((x) => this._s(x), C.tariff, C.price), now = new Date(), R = this._edRange || "day", H = 36e5, col = C.chart_color || "var(--halcyon-accent, #8e9dff)";
      const kwh = (x) => (Number.isFinite(x) ? fmt(x, x < 10 ? 2 : 1) : "–"), eur = (x, p) => money(x, p ?? (x > 0 && x < 0.1 ? 3 : 2));
      const wh = (x) => (x < 1 ? `${fmt(x * 1000, x < 0.01 ? 1 : 0)} Wh` : `${fmt(x, 2)} kWh`), watt = (w) => (w >= 1000 ? `${fmt(w / 1000, 2)} kW` : `${fmt(w, w < 10 ? 1 : 0)} W`);
      const hh = (d) => d.toLocaleTimeString(C.locale || lang, C.locale ? { hour: "2-digit", minute: "2-digit" } : hm(this._h));
      const w = num(this._s(C.power)?.state, NaN), on = w > 3, name = C.name || this._name(id).replace(/ energy$/i, "");
      const today = new Date(now); today.setHours(0, 0, 0, 0);
      const hourT = D?.hour ?? new Date(now).setMinutes(0, 0, 0), hv = (t) => (t === hourT ? D?.cur || 0 : D?.hours.get(t) || 0);
      const priceAt = (t) => T.price(new Date(t + 18e5)), dayOf = (t) => { const x = new Date(t); x.setHours(0, 0, 0, 0); return x.getTime(); };
      // each day from its hours, so every hour gets its own rate
      const dK = new Map(), dC = new Map(), dN = new Map();
      if (D) for (const [t, v] of [...D.hours, [hourT, D.cur || 0]]) { const k = dayOf(t); dK.set(k, (dK.get(k) || 0) + v); dC.set(k, (dC.get(k) || 0) + v * priceAt(t)); dN.set(k, (dN.get(k) || 0) + 1); }
      const sumDays = (from, to, m) => { let a = 0; for (const [k, v] of m) if (k >= from && k <= to) a += v; return a; };
      const back = (n) => { const x = new Date(today); x.setDate(x.getDate() - n); return x.getTime(); };
      const tK = dK.get(today.getTime()) || 0, tC = dC.get(today.getTime()) || 0;
      const homeK = Number.isFinite(D?.homeToday) ? D.homeToday : (typeof C.home === "string" ? num(this._s(C.home)?.state, NaN) : NaN), share = D && homeK > 0 ? Math.min(100, (tK / homeK) * 100) : NaN;
      let bars = [], prev = NaN, prevLabel = "", n = 1;
      if (R === "day") {
        for (let i = 23; i >= 0; i--) { const t = hourT - i * H, d = new Date(t);
          bars.push({ v: hv(t), c: hv(t) * priceAt(t), lab: d.getHours() % 6 === 0 ? d.toLocaleTimeString(C.locale || lang, { ...hm(this._h), hour: "numeric", minute: undefined }) : "", tip: i === 0 ? `${hh(d)}, so far` : hh(d), cheap: T.cheapAt(new Date(t + 18e5)), now: i === 0 }); }
        if (D) { prev = 0; for (let i = 24; i < 48; i++) prev += hv(hourT - i * H); } prevLabel = "the day before";
      } else {
        n = R === "week" ? 7 : 30;
        for (let i = n - 1; i >= 0; i--) { const t = back(i), d = new Date(t);
          bars.push({ v: dK.get(t) || 0, c: dC.get(t) || 0, lab: R === "week" ? d.toLocaleDateString(C.locale || lang, { weekday: "short" }) : i % 7 === 0 ? d.toLocaleDateString(C.locale || lang, { day: "numeric", month: "short" }) : "",
            tip: i === 0 ? "Today, so far" : d.toLocaleDateString(C.locale || lang, { weekday: "short", day: "numeric", month: "short" }), cheap: T.sunday && d.getDay() === 0, now: i === 0 }); }
        if (D) prev = R === "week" ? sumDays(back(13), back(7), dK) : sumDays(back(59), back(30), D.days);
        prevLabel = R === "week" ? "the week before" : "the month before";
      }
      const tot = bars.reduce((a, b) => a + b.v, 0), cost = bars.reduce((a, b) => a + b.c, 0);
      const delta = D && prev > 0.01 ? Math.round(((tot - prev) / prev) * 100) : null, max = Math.max(...bars.map((b) => b.v), 0.0005), unitWh = max < 1;
      const ax = (x) => (unitWh ? fmt(x * 1000, max * 1000 < 10 ? 1 : 0) : fmt(x, max < 10 ? 1 : 0));
      const mon = new Date(today); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
      const first = new Date(today.getFullYear(), today.getMonth(), 1).getTime();
      const wkK = sumDays(mon.getTime(), today.getTime(), dK), wkC = sumDays(mon.getTime(), today.getTime(), dC), moK = sumDays(first, today.getTime(), dK), moC = sumDays(first, today.getTime(), dC);
      const full = [...dK.keys()].filter((k) => k < today.getTime() && (dN.get(k) || 0) >= 20);
      const avgK = full.length ? full.reduce((a, k) => a + dK.get(k), 0) / full.length : NaN, avgC = full.length ? full.reduce((a, k) => a + dC.get(k), 0) / full.length : NaN;
      const peak = Math.max(D?.peak || 0, Number.isFinite(w) ? w : 0);
      const tiles = this._userTiles() || [
        { cls: "time", label: "This week", value: D ? kwh(wkK) : null, unit: "kWh", art: ART.icon("mdi:calendar-week"), foot: D && T.priced ? eur(wkC) : "" },
        { cls: "sky", label: "This month", value: D ? kwh(moK) : null, unit: "kWh", art: ART.icon("mdi:calendar-month"), foot: D && T.priced ? eur(moC) : "" },
        { cls: "air", label: "Typical day", value: Number.isFinite(avgK) ? kwh(avgK) : null, unit: "kWh", art: ART.icon("mdi:chart-bell-curve-cumulative"),
          foot: Number.isFinite(avgC) && T.priced ? `${eur(avgC)} · ${eur(avgC * 30, avgC * 30 < 10 ? 2 : 0)} a month` : D && !Number.isFinite(avgK) ? "Needs a full day" : "" },
        C.power ? { e: C.power, cls: "power", label: "Peak, 24 h", value: peak > 0 ? (peak >= 1000 ? fmt(peak / 1000, 2) : Math.round(peak)) : null, unit: peak >= 1000 ? "kW" : "W", art: ART.ring(Math.min(100, (peak / 2000) * 100)), foot: "Highest draw" } : null,
      ];
      // what matters now: the cost of running it, what it uses waiting, or when it last ran
      const pNow = T.price(now), cheap = T.cheapAt(now);
      let lastUsed = "";
      if (D && !on) { const t = [hourT, ...[...D.hours.keys()].sort((a, b) => b - a)].find((k) => hv(k) > 0.002);
        if (t) { const d = new Date(t + H); lastUsed = t >= today.getTime() ? `today around ${hh(d)}` : t >= today.getTime() - 864e5 ? `yesterday around ${hh(d)}` : d.toLocaleDateString(C.locale || lang, { day: "numeric", month: "short" }); } }
      const year = Number.isFinite(avgC) && T.priced ? ` · about ${eur(avgC * 365, avgC * 365 < 10 ? 2 : 0)} a year at its usual use` : "";
      const tip = on && T.priced ? [`About ${eur((w / 1000) * pNow)} an hour right now`, `${T.two ? (cheap ? "Cheap" : "Day") + " rate" : "Price"} ${money(pNow, 4)}/kWh${T.two && !cheap ? `, cheap from ${T.nS}` : ""}${year}`, "mdi:cash-clock", cheap ? "#7ee2a8" : "#ffb36b"]
        : on ? [`Using ${watt(w)} now`, "", "mdi:flash", "#ffb36b"]
        : Number.isFinite(w) && w > 0.2 ? [`On standby, ${watt(w)}`, T.priced ? `About ${eur((w / 1000) * 24 * 365 * T.pDay, (w / 1000) * 24 * 365 * T.pDay < 10 ? 2 : 0)} a year just waiting` : "", "mdi:power-sleep", "#8e9dff"]
        : ["Off right now", lastUsed ? `Last used ${lastUsed}` : "Not used recently", "mdi:power-off", "#8e9dff"];
      const use = `<div class="edh" style="--c:${esc(col)}"><div class="edh-top"><div class="edh-t"><small>Today</small><b>${D ? kwh(tK) : "–"}<i>kWh</i></b><span>${D ? (T.priced ? `${eur(tC)} so far` : "so far") : "Loading…"}</span></div>
          ${C.power ? `<div class="edh-l ${on ? "on" : ""}"><b><i></i>${Number.isFinite(w) ? watt(w) : "–"}</b><small>${on ? "using now" : Number.isFinite(w) && w > 0.2 ? "standby" : "off"}</small></div>` : ""}</div>
          ${Number.isFinite(share) ? `<div class="edh-s"><div><i style="width:${Math.max(1.5, share)}%"></i></div><span><b>${Math.round(share)}%</b> of everything the home used today</span></div>` : ""}</div>`;
      // a curve through the middle of each hour or day (monotone, so it never dips below zero), with a column under each for its numbers
      const N = bars.length, X = (i) => ((i + 0.5) / N) * 1000, Y = (v) => 100 - (v / max) * 100;
      const P = [[0, Y(bars[0].v)], ...bars.map((b, i) => [X(i), Y(b.v)]), [1000, Y(bars[N - 1].v)]];
      const line = curveOf(P);
      const gid = `edg${(this._gid ||= Math.random().toString(36).slice(2, 8))}`;
      const plot = D ? `<div class="edc-p"><div class="edc-y"><span>${ax(max)}<small>${unitWh ? " Wh" : " kWh"}</small></span><span>${ax(max / 2)}</span><span>0</span></div>
          <div class="edc-g"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--c);stop-opacity:0"/></linearGradient></defs>
            <path class="a" fill="url(#${gid})" d="${line}L1000,100L0,100Z"/><path class="l" d="${line}"/></svg>
          <div class="edc-c" style="--n:${N}">${bars.map((b) => `<div class="b ${b.now ? "now" : ""}" data-tip="${esc(b.tip)} · ${wh(b.v)}${T.priced ? ` · ${eur(b.c)}` : ""}"><i style="bottom:calc(8px + (100% - 8px) * ${((b.v / max) || 0).toFixed(3)})"></i><u class="${b.cheap ? "cheap" : ""}"></u></div>`).join("")}</div></div></div>
          <div class="edc-x" style="--n:${N}">${bars.map((b) => `<span>${esc(b.lab)}</span>`).join("")}</div>`
        : `<div class="edc-w">${raw?.err ? "History is not available right now" : "Loading history…"}</div>`;
      const usage = `<div class="edc" style="--c:${esc(col)}"><div class="edc-top"><div class="edc-s"><b>${D ? kwh(tot) : "–"}<i>kWh</i>${delta != null ? `<em class="${delta > 0 ? "up" : "down"}">${delta > 0 ? "+" : ""}${delta}%</em>` : ""}</b>
          <span>${D ? [T.priced ? eur(cost) : "", R !== "day" ? `${kwh(tot / n)} kWh a day` : "", delta != null ? `vs ${prevLabel}` : ""].filter(Boolean).join(" · ") || "&nbsp;" : "&nbsp;"}</span></div>
          <div class="edc-seg">${[["day", "24 h"], ["week", "7 days"], ["month", "30 days"]].map(([k, l]) => `<button class="${R === k ? "on" : ""}" data-act="edrange" data-r="${k}">${l}</button>`).join("")}</div></div>${plot}
          <div class="edc-lg"><span><i style="background:var(--c)"></i>${R === "day" ? "Each hour" : "Each day"}</span>${T.two && (R === "day" || T.sunday) ? `<span><i class="ch"></i>Cheap rate</span>` : ""}</div></div>`;
      const ctl = C.control && this._s(C.control) ? `data-act="swap" data-e="${esc(C.control)}"` : C.control_path ? `data-act="go" data-path="${esc(C.control_path)}"` : "";
      const ctlIcon = C.control_icon || this._s(C.control)?.attributes.icon || "mdi:tune-variant";
      return { head: this._head(C.icon || deviceIcon(`${name} ${id}`), on, on ? `Using ${watt(w)} now` : Number.isFinite(w) && w > 0.2 ? "On standby" : C.power ? "Off" : "", ""),
        use, hint: this._hint(tip), usage, tiles: this._tiles(tiles),
        control: ctl ? `<div class="acts one"><button class="pri" ${ctl}><ha-icon icon="${esc(ctlIcon)}"></ha-icon>${esc(C.control_name || (C.control ? `${this._name(C.control)} controls` : "Open"))}</button></div>` : "" };
    }
    // the grid's carbon and the home's use, each hour for 30 days; asked again after a minute
    _carbonData() {
      const id = this._c.entity, D = this._cd;
      if (this._cdBusy || !this._h?.callWS || (D && D.id === id && Date.now() - D.at < 60e3)) return D?.id === id ? D : null;
      this._cdBusy = true;
      const now = new Date(), hour = new Date(now).setMinutes(0, 0, 0), from = new Date(now); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - 29);
      const home = [].concat(this._c.home || []).filter(Boolean), ask = (list, start, period, types, units) => this._h.callWS({ type: "recorder/statistics_during_period", start_time: new Date(start).toISOString(), end_time: now.toISOString(), statistic_ids: list, period, types, ...(units ? { units } : {}) });
      Promise.all([ask([id], from, "hour", ["mean"]), home.length ? ask(home, from, "hour", ["change"], { energy: "kWh" }) : {}, home.length ? ask(home, hour, "5minute", ["change"], { energy: "kWh" }) : {}])
        .then(([air, use, run]) => {
          const k = carbonScale(this._s(id)), means = new Map((air?.[id] || []).filter((r) => Number.isFinite(r.mean)).map((r) => [new Date(r.start).getTime(), r.mean * k])), kwh = new Map();
          const add = (t, v) => kwh.set(t, (kwh.get(t) || 0) + Math.max(0, v || 0));
          for (const x of home) { for (const r of use?.[x] || []) { const t = new Date(r.start).getTime(); if (t < hour) add(t, r.change); } for (const r of run?.[x] || []) add(hour, r.change); }
          this._cd = { id, at: Date.now(), hour, means, kwh };
        }).catch(() => { this._cd = { id, at: Date.now(), err: true }; })
        .finally(() => { this._cdBusy = false; this._redraw(); });
      return D?.id === id ? D : null;
    }
    // the grid's carbon: now and its low-carbon share, whether that is better than usual, a curve in the colours of the levels, and what the home's use stands for.
    // carbon: { fossil, clean_below, dirty_above }; home: the energy taken from the grid, one meter or a list
    _carbonBlocks(s) {
      const C = this._c, o = plain(C.carbon) ? C.carbon : {}, L = carbonLimits(o), lang = C.locale || this._h.locale?.language, g = num(s.state) * carbonScale(s), V = carbonLevel(g, L), ok = Number.isFinite(g);
      const raw = this._carbonData(), D = raw && !raw.err ? raw : null, R = this._edRange || "day", H = 36e5, now = new Date(), today = new Date(now).setHours(0, 0, 0, 0);
      const hh = (d) => d.toLocaleTimeString(lang, C.locale ? { hour: "2-digit", minute: "2-digit" } : hm(this._h)), fossil = pctOf(this._s(o.fossil)), low = 100 - fossil;
      const hourT = D?.hour ?? new Date(now).setMinutes(0, 0, 0), means = new Map(D?.means || []); if (ok && D) means.set(hourT, g);
      const back = (n) => { const x = new Date(today); x.setDate(x.getDate() - n); return x.getTime(); };
      const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN), between = (a, b) => [...means].filter(([t]) => t >= a && t < b).map(([, v]) => v);
      const first = means.size ? Math.min(...means.keys()) : NaN, used = (a, b) => [...(D?.kwh || [])].filter(([t]) => t >= a && t < b), kg = (a, b) => { const u = used(a, b); return u.length && means.size ? carbonOf(u, means, g) : NaN; };
      // each hour, or each day's average; an hour or day without a reading is left out of the line
      const bars = R === "day" ? Array.from({ length: 24 }, (_, i) => { const t = hourT - (23 - i) * H, d = new Date(t), cur = t === hourT;
          return { v: means.get(t), c: kg(t, t + H), lab: d.getHours() % 6 === 0 ? d.toLocaleTimeString(lang, { ...hm(this._h), hour: "numeric", minute: undefined }) : "", tip: cur ? say("carbon.so_far", { time: hh(d) }) : hh(d), now: cur }; })
        : Array.from({ length: R === "week" ? 7 : 30 }, (_, i, n = R === "week" ? 7 : 30) => { const k = n - 1 - i, t = back(k), e = back(k - 1), d = new Date(t), v = avg(between(t, e));
          return { v: Number.isFinite(v) ? v : undefined, c: t >= new Date(first).setHours(0, 0, 0, 0) ? kg(t, e) : NaN, lab: R === "week" ? d.toLocaleDateString(lang, { weekday: "short" }) : k % 7 === 0 ? d.toLocaleDateString(lang, { day: "numeric", month: "short" }) : "",
            tip: d.toLocaleDateString(lang, { weekday: "short", day: "numeric", month: "short" }), now: k === 0 }; });
      const seen = bars.filter((b) => b.v != null), N = bars.length, max = Math.max(10, ...seen.map((b) => b.v)) * 1.1, mean = avg(seen.map((b) => b.v)), total = bars.reduce((a, b) => a + (Number.isFinite(b.c) ? b.c : 0), 0);
      const Y = (v) => 100 - (v / max) * 100, cut = (v) => Math.min(100, Math.max(0, Y(v))).toFixed(1), P = bars.map((b, i) => [((i + 0.5) / N) * 1000, b.v]).filter((p) => p[1] != null).map(([x, v]) => [x, Y(v)]);
      const line = P.length > 1 ? curveOf(P) : "", gid = `cog${(this._gid ||= Math.random().toString(36).slice(2, 8))}`, stop = (at, key) => `<stop offset="${at}%" style="stop-color:${{ clean: "#7ee2a8", mixed: "#ffb36b", dirty: "#ff7a90" }[key]}"/>`;
      const plot = seen.length ? `<div class="edc-p"><div class="edc-y"><span>${fmt(max, 0)}</span><span>${fmt(max / 2, 0)}</span><span>0</span></div>
          <div class="edc-g"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">${stop(0, "dirty")}${stop(cut(L.dirty), "dirty")}${stop(cut(L.dirty), "mixed")}${stop(cut(L.clean), "mixed")}${stop(cut(L.clean), "clean")}${stop(100, "clean")}</linearGradient></defs>
            ${line ? `<path fill="url(#${gid})" fill-opacity=".2" d="${line}L${P[P.length - 1][0].toFixed(1)},100L${P[0][0].toFixed(1)},100Z"/><path class="l" style="stroke:url(#${gid})" d="${line}"/>` : ""}</svg>
          <div class="edc-c" style="--n:${N}">${bars.map((b) => `<div class="b ${b.now && b.v != null ? "now" : ""}" style="--c:${carbonLevel(b.v, L).col}" data-tip="${esc(b.tip)} · ${b.v == null ? "–" : `${fmt(b.v, 0)} g/kWh${Number.isFinite(b.c) ? ` · ${esc(say("carbon.home_range", { v: grams(b.c) }))}` : ""}`}">${b.v == null ? "" : `<i style="bottom:calc(8px + (100% - 8px) * ${(b.v / max).toFixed(3)})"></i>`}</div>`).join("")}</div></div></div>
          <div class="edc-x" style="--n:${N}">${bars.map((b) => `<span>${esc(b.lab)}</span>`).join("")}</div>` : `<div class="edc-w">${esc(raw?.err ? say("carbon.history_error") : D ? say("carbon.no_history") : say("loading"))}</div>`;
      const usage = `<div class="edc" style="--c:${V.col}"><div class="edc-top"><div class="edc-s"><b>${Number.isFinite(mean) ? fmt(mean, 0) : "–"}<i>g/kWh</i></b><span>${total > 0 ? esc(say("carbon.home_range", { v: grams(total) })) : "&nbsp;"}</span></div>
          <div class="edc-seg">${[["day", "24h"], ["week", "7d"], ["month", "30d"]].map(([k, l]) => `<button class="${R === k ? "on" : ""}" aria-pressed="${R === k}" data-act="edrange" data-r="${k}">${esc(say(`carbon.${l}`))}</button>`).join("")}</div></div>${plot}
          <div class="edc-lg"><span>${esc(say(R === "day" ? "carbon.each_hour" : "carbon.each_day"))}</span></div></div>`;
      // usual: the average of what is known, up to 30 days, once there is a day of it; the cleanest time once there are three
      const all = [...(D?.means || [])], usual = all.length >= 24 ? avg(all.map(([, v]) => v)) : NaN, r = g / usual, u = { v: fmt(usual, 0) };
      const tip = !ok ? null : !Number.isFinite(usual) ? (D ? [say("carbon.learning"), say("carbon.learning_text"), "mdi:chart-timeline-variant", "#8e9dff"] : null)
        : r < 0.9 ? [say("carbon.cleaner"), say("carbon.cleaner_text", u), "mdi:leaf", "#7ee2a8"] : r > 1.1 ? [say("carbon.dirtier"), say("carbon.dirtier_text", u), "mdi:timer-sand", "#ffb36b"] : [say("carbon.usual"), say("carbon.usual_text", u), "mdi:approximately-equal", "#8e9dff"];
      const by = new Map(); if (all.length >= 72) for (const [t, v] of all) { const h = new Date(t).getHours(); by.set(h, [...(by.get(h) || []), v]); }
      const best = [...by].map(([h, v]) => [h, avg(v)]).sort((a, b) => a[1] - b[1])[0], kwhT = used(today, Infinity).reduce((a, [, v]) => a + v, 0);
      const part = (x) => { const [value, unit] = grams(x).split(" "); return Number.isFinite(x) ? { value, unit: ` ${unit}` } : { value: null }; }, since = Number.isFinite(first) && first >= back(28);
      const home = [].concat(C.home || []).filter(Boolean).length;
      const tiles = this._userTiles() || [
        home ? { cls: "air", label: say("carbon.home_today"), ...part(kg(today, Infinity)), art: ART.icon("mdi:home-lightning-bolt-outline"), foot: D ? say("carbon.kwh", { v: fmt(kwhT, kwhT < 10 ? 2 : 1) }) : "" } : null,
        home ? { cls: "sky", label: say("carbon.home_month"), ...part(kg(Number.isFinite(first) ? new Date(first).setHours(0, 0, 0, 0) : today, Infinity)), art: ART.icon("mdi:calendar-month"), foot: since ? say("carbon.since", { date: new Date(first).toLocaleDateString(lang, { day: "numeric", month: "short" }) }) : "CO₂" } : null,
        { cls: "time", label: say("carbon.average"), value: all.length ? fmt(avg(all.map(([, v]) => v)), 0) : null, unit: " g/kWh", art: ART.icon("mdi:chart-bell-curve-cumulative"), foot: since ? say("carbon.since", { date: new Date(first).toLocaleDateString(lang, { day: "numeric", month: "short" }) }) : say("carbon.30d") },
        { cls: "net", label: say("carbon.best"), value: best ? hh(new Date(new Date(now).setHours(best[0], 0, 0, 0))) : null, art: ART.icon("mdi:clock-check-outline"), foot: best ? say("carbon.best_foot", { v: fmt(best[1], 0) }) : say("carbon.best_wait") },
      ];
      const use = `<div class="edh co2h" style="--c:${V.col}"><div class="edh-top"><div class="edh-t"><small>${esc(say("carbon.now"))}</small><b>${ok ? fmt(g, 0) : "–"}<i>g/kWh</i></b><span>${esc(say(`carbon.${V.key}`))}</span></div>
          ${Number.isFinite(low) ? `<div class="edh-l"><b>${low}%</b><small>${esc(say("carbon.low_word"))}</small></div>` : ""}</div>
          ${Number.isFinite(low) ? `<div class="edh-s"><div><i style="width:${low}%"></i></div><span>${esc(say("carbon.split", { low, fossil }))}</span></div>` : ""}</div>`;
      return { head: this._head(C.icon || V.icon, ok, say("carbon.about"), ""), use, hint: this._hint(tip), usage, tiles: this._tiles(tiles) };
    }
    // the last 24 hours of a temperature (hourly mean, low and high from the recorder) and when the climate device ran; asked again after 5 minutes
    _inside() {
      const id = this._c.entity, ac = this._c.climate, I = this._in;
      if (this._inBusy || !this._h?.callWS || (I && I.id === id && Date.now() - I.at < 5 * 60e3)) return I?.id === id ? I : null;
      this._inBusy = true;
      const now = new Date(), from = new Date(now.getTime() - 24 * 36e5); from.setMinutes(0, 0, 0);
      const mid = new Date(now); mid.setHours(0, 0, 0, 0);
      Promise.all([
        this._h.callWS({ type: "recorder/statistics_during_period", start_time: new Date(Math.min(from, mid)).toISOString(), end_time: now.toISOString(), statistic_ids: [id], period: "hour", types: ["mean", "min", "max"] }),
        ac ? this._h.callWS({ type: "history/history_during_period", start_time: from.toISOString(), end_time: now.toISOString(), entity_ids: [ac], minimal_response: true, no_attributes: true, significant_changes_only: false }) : {},
      ]).then(([st, hist]) => {
        const rows = (st?.[id] || []).map((r) => ({ t: new Date(r.start).getTime(), mean: r.mean, min: r.min, max: r.max }));
        const acs = (hist?.[ac] || []).map((x) => { const t = x.lu ?? x.last_updated ?? x.last_changed; return { t: typeof t === "number" ? t * 1000 : new Date(t).getTime(), s: x.s ?? x.state }; });
        this._in = { id, at: Date.now(), rows, acs, mid: mid.getTime() };
      }).catch(() => { this._in = { id, at: Date.now(), rows: [], acs: [], mid: mid.getTime() }; })
        .finally(() => { this._inBusy = false; this._redraw(); });
      return I?.id === id ? I : null;
    }
    // a temperature sensor, as a room: how warm it is against a comfortable band, what to do about it, the day's range and the last 24 hours.
    // climate: the room's heater or air conditioner (its target, its hours and a button to its pop-up); climate_name, climate_short: words for it;
    // comfort: [low, high]; scale: [lowest, highest] of the bar; humidity: a sensor, with humidity_off (words while it is away)
    _sensorBlocks(s) {
      if (this._c.carbon) return this._carbonBlocks(s);
      if (s.attributes.device_class === "energy") return this._energyBlocks(s);
      if (!this._isTemp(s)) return this._genericBlocks(s);
      const C = this._c, F = /F/.test(this._unit()), k = F ? 1.8 : 1, temp = num(s.state, NaN), now = Date.now();
      const [c0, c1] = Array.isArray(C.comfort) ? C.comfort.map(Number) : F ? [68, 75] : [20, 24];
      const [S0, S1] = Array.isArray(C.scale) ? C.scale.map(Number) : F ? [57, 90] : [14, 32];
      const band = (t) => (t < c0 - 2 * k ? 0 : t < c0 ? 1 : t <= c1 ? 2 : t <= c1 + 2 * k ? 3 : t <= c1 + 4 * k ? 4 : 5);
      const tc = (t) => ["#6fd3ff", "#8ec9ff", "#7ee2a8", "#f5d76e", "#ffb36b", "#ff7a90"][band(t)];
      const feel = (t) => (Number.isFinite(t) ? ["Cold", "A bit cool", "Comfortable", "A bit warm", "Warm", "Hot"][band(t)] : "");
      const ac = this._s(C.climate), acOn = !!ac && !["off", "unavailable", "unknown"].includes(ac.state), want = num(ac?.attributes?.temperature, NaN);
      const acName = C.climate_name || (ac ? this._name(C.climate) : ""), acShort = C.climate_short || acName;
      const doing = ac?.state === "heat" ? "heating" : ac?.state === "cool" ? "cooling" : "on";
      const hum = num(this._s(C.humidity)?.state, NaN), out = num(this._s(this._weather())?.attributes?.temperature, NaN);
      const I = this._inside(), f1 = (x) => fmt(x, Math.abs(x - Math.round(x)) < 0.05 ? 0 : 1), U = F ? "°F" : "°C";
      // today's low and high: the hours since midnight and the reading now
      const today = (I?.rows || []).filter((r) => r.t >= (I?.mid || 0));
      const lows = today.map((r) => r.min).filter(Number.isFinite), highs = today.map((r) => r.max).filter(Number.isFinite);
      if (Number.isFinite(temp)) { lows.push(temp); highs.push(temp); }
      const lo = lows.length ? Math.min(...lows) : NaN, hi = highs.length ? Math.max(...highs) : NaN;
      const pos = (t) => Math.max(0, Math.min(100, ((t - S0) / (S1 - S0)) * 100));
      const scale = `<div class="ins" style="--c:${tc(temp)}"><div class="ins-now"><b>${Number.isFinite(temp) ? fmt(temp, 1) : "–"}<i>${U}</i></b><span>${esc(feel(temp))}</span></div>
        <div class="ins-bar">${Number.isFinite(lo) && Number.isFinite(hi) ? `<i class="rng" style="left:${pos(lo)}%;width:${Math.max(1.5, pos(hi) - pos(lo))}%"></i>` : ""}${Number.isFinite(want) ? `<i class="want" style="left:${pos(want)}%"></i>` : ""}${Number.isFinite(temp) ? `<i class="now" style="left:clamp(9px, ${pos(temp)}%, calc(100% - 9px))"></i>` : ""}</div>
        <div class="ins-ticks"><span>${f1(S0)}°</span><span class="ok">Comfortable ${f1(c0)}–${f1(c1)}°</span><span>${f1(S1)}°</span></div></div>`;
      const gap = Number.isFinite(want) && Number.isFinite(temp) ? temp - want : NaN, outTxt = Number.isFinite(out) ? `, ${fmt(out, 0)}° outside` : "";
      const tip = !Number.isFinite(temp) ? null : acOn && Number.isFinite(gap)
        ? (Math.abs(gap) <= k ? [`Right at your ${fmt(want, 0)}°`, `The ${acShort} is ${doing} and holding it`, "mdi:check-circle-outline", "#7ee2a8"]
          : [`${fmt(Math.abs(gap), 1)}° ${gap < 0 ? "below" : "above"} your ${fmt(want, 0)}°`, `The ${acShort} is ${doing}${outTxt}`, gap < 0 ? "mdi:thermometer-chevron-up" : "mdi:thermometer-chevron-down", "#8e9dff"])
        : temp < c0 - k ? ["Cold inside", ac ? `Turn the ${acShort} on to heat up${outTxt}` : `It is ${fmt(temp, 1)}° in here${outTxt}`, "mdi:snowflake-thermometer", "#6fd3ff"]
        : temp > c1 + 2 * k ? ["Warm inside", Number.isFinite(out) && out < temp - 3 * k ? `It is ${fmt(out, 0)}° outside: opening a window cools it for free` : ac ? `Turn the ${acShort} on to cool down${outTxt}` : `It is ${fmt(temp, 1)}° in here${outTxt}`, "mdi:sun-thermometer-outline", "#ffb36b"]
        : ["Comfortable", `No heating or cooling needed${outTxt}`, "mdi:sofa-outline", "#7ee2a8"];
      const tiles = this._userTiles() || [
        C.humidity ? { e: C.humidity, cls: "hum", label: "Humidity", value: Number.isFinite(hum) ? Math.round(hum) : null, unit: "%", art: ART.ring(hum), foot: !Number.isFinite(hum) ? this._text(C.humidity_off) || "" : hum < 35 ? "Dry air" : hum > 60 ? "Humid" : "Comfortable" } : null,
        Number.isFinite(out) || this._weather() ? { e: this._weather(), cls: "sky", label: "Outside", value: Number.isFinite(out) ? Math.round(out) : null, unit: "°", art: ART.icon("mdi:weather-partly-cloudy"), foot: Number.isFinite(out) && Number.isFinite(temp) ? `${fmt(Math.abs(temp - out), 0)}° ${temp >= out ? "warmer" : "cooler"} inside` : "" } : null,
        { cls: "temp", label: "Today", value: Number.isFinite(lo) ? `${Math.round(lo)}–${Math.round(hi)}` : null, unit: "°", art: ART.icon("mdi:arrow-up-down"), foot: "Low and high" },
        ac ? { e: C.climate, cls: acOn ? "time" : "idle", label: acName, value: acOn ? word(doing === "on" ? "On" : doing) : "Off", unit: "", art: ART.icon(ac.attributes.icon || "mdi:air-conditioner"), foot: Number.isFinite(want) ? `Set to ${fmt(want, 0)}°` : "" } : null,
      ];
      // the last 24 hours: a bar for each hour (its mean), coloured like the scale, with the hours the climate device ran underneath
      let chart = "";
      if (I && I.rows.length) {
        const start = new Date(now); start.setMinutes(0, 0, 0);
        const by = new Map(I.rows.map((r) => [r.t, r])), off = (x) => !x || ["off", "unavailable", "unknown"].includes(x);
        const ran = (t0, t1) => { let st = null; for (const a of I.acs) { if (a.t <= t0) st = a.s; else break; } return !off(st) || I.acs.some((a) => a.t > t0 && a.t < t1 && !off(a.s)); };
        const hrs = []; for (let i = 23; i >= 0; i--) { const t = start.getTime() - i * 36e5, r = by.get(t); hrs.push({ t, v: i === 0 && !r && Number.isFinite(temp) ? temp : r?.mean, ac: !!C.climate && ran(t, t + 36e5) }); }
        const vals = hrs.map((x) => x.v).filter(Number.isFinite), y0 = Math.floor(Math.min(...vals) - 1), y1 = Math.ceil(Math.max(...vals) + 0.5);
        const hh = (t) => new Date(t).toLocaleTimeString(this._c.locale || this._h.locale?.language, this._c.locale ? { hour: "2-digit", minute: "2-digit" } : hm(this._h));
        chart = `<div class="inc"><div class="inc-h"><b>Last 24 hours</b>${C.climate ? `<span><i></i>${esc(acShort)} on</span>` : ""}</div>
          <div class="inc-p"><div class="inc-y"><span>${y1}°</span><span>${y0}°</span></div><div class="inc-b">${hrs.map((x, i) => `<div class="b ${i === 23 ? "now" : ""}" data-tip="${esc(hh(x.t))} · ${Number.isFinite(x.v) ? fmt(x.v, 1) + "°" : "no reading"}${x.ac ? ` · ${esc(acShort)} on` : ""}">
            <i style="height:${Number.isFinite(x.v) ? Math.max(3, ((x.v - y0) / Math.max(1, y1 - y0)) * 100) : 0}%;background:${Number.isFinite(x.v) ? tc(x.v) : "transparent"}"></i><u class="${x.ac ? "on" : ""}"></u></div>`).join("")}</div></div>
          <div class="inc-x">${hrs.map((x) => `<span>${new Date(x.t).getHours() % 6 === 0 ? esc(new Date(x.t).toLocaleTimeString(this._c.locale || this._h.locale?.language, { ...hm(this._h), hour: "numeric", minute: undefined })) : ""}</span>`).join("")}</div></div>`;
      } else chart = `<div class="inc"><div class="inc-h"><b>Last 24 hours</b></div><div class="inc-w">${I ? "No history yet" : "Loading…"}</div></div>`;
      const ago = ((m) => (m < 1 ? "just now" : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`))(Math.round((now - new Date(s.last_updated).getTime()) / 60e3));
      return { head: this._head(s.attributes.icon || "mdi:home-thermometer-outline", true, `Updated ${ago}`, ""), scale, hint: this._hint(tip), tiles: this._tiles(tiles), chart,
        control: ac ? `<div class="acts one"><button class="pri" data-act="swap" data-e="${esc(C.climate)}"><ha-icon icon="${esc(ac.attributes.icon || "mdi:air-conditioner")}"></ha-icon>${esc(acName)} controls</button></div>` : "" };
    }
    _genericBlocks(s) { const on = this._isOnState(s), can = SWITCHABLE.includes(this._dom()); // a sensor gets no power button
      return { head: this._head(this._c.icon || s.attributes.icon || domIcon(s, on), on, this._c.status != null ? this._text(this._c.status) : this._state(s), can ? this._svc(`homeassistant.toggle`) : ""), tiles: this._tiles(this._userTiles() || this._autoTiles()) }; }
    // no main entity: the device's name, its maker and model, and its readings
    _deviceBlocks() { const P = this._plan, dv = P.dev;
      return { head: this._head(PROFILES[P.profile]?.icon || "mdi:devices", false, this._c.status != null ? this._text(this._c.status) : [dv?.manufacturer, dv?.model].filter(Boolean).join(" "), ""),
        tiles: this._tiles(this._userTiles() || this._autoTiles()) }; }
    // covers and valves: open, stop and close; locks: lock and unlock
    _coverBlocks(s) { const d = this._dom(), on = /^open/.test(s.state), a = s.attributes, v = d === "valve" ? "valve" : "cover";
      return { head: this._head(a.icon || (d === "valve" ? "mdi:valve" : "mdi:window-shutter"), on, this._state(s), ""), tiles: this._tiles(this._userTiles() || this._autoTiles()),
        // (only what it can do: open 1, close 2, stop 8 in its supported features)
        actions: this._chips(d === "valve" ? "Valve" : "Move", [["open", "Open", "mdi:arrow-up", 1], ["stop", "Stop", "mdi:stop", 8], ["close", "Close", "mdi:arrow-down", 2]]
          .filter(([, , , bit]) => (num(a.supported_features, 0) ? num(a.supported_features, 0) & bit : bit !== 8))
          .map(([k, label, icon]) => ({ label, icon, attrs: this._svc(`${d}.${k}_${v}`) }))) }; }
    _valveBlocks(s) { return this._coverBlocks(s); }
    _lockBlocks(s) { const locked = s.state === "locked", a = s.attributes;
      return { head: this._head(a.icon || (locked ? "mdi:lock" : "mdi:lock-open-variant"), !locked, this._state(s), ""), tiles: this._tiles(this._userTiles() || this._autoTiles()),
        actions: this._chips("Lock", [{ label: "Lock", icon: "mdi:lock", on: locked, attrs: this._svc("lock.lock") }, { label: "Unlock", icon: "mdi:lock-open-variant", on: !locked, attrs: this._svc("lock.unlock") }]) }; }
    // tiles for the entities placed as tiles, after the ones a block already shows (used), at most room of them
    _autoTiles(used = [], room = 6) {
      const skip = new Set(used.filter(Boolean)), first = this._plan?.roles?.filter; // a profile's filter comes first: it needs looking after
      return this._placed("tile").filter((x) => !skip.has(x.id)).sort((a, b) => (b.id === first) - (a.id === first)).slice(0, Math.max(0, room)).map((x) => this._sensorTile({ ...x.o, entity: x.id, name: x.o.name || x.name }));
    }
    // states as chips: "Door · Open", "Defrosting · On"; a tap opens the entity
    _statusBlock() {
      const l = this._placed("status"); if (!l.length) return "";
      return this._chips(this._c.status_title || "Status", l.map((x) => { const st = this._s(x.id); this._seen.add(x.id);
        return { label: `${x.name} · ${this._state(st)}`, icon: x.o.icon, on: st.state === "on", attrs: `data-act="more" data-e="${esc(x.id)}"` }; }));
    }
    // a line for each alert entity that holds now: a problem, leak, smoke or tamper sensor that is on, a battery under 15%,
    // or your own rule on it (state, above, below, with title and text)
    _autoAlerts() {
      const ICON = { smoke: "mdi:smoke-detector-alert", gas: "mdi:gas-cylinder", carbon_monoxide: "mdi:molecule-co", moisture: "mdi:water-alert", battery: "mdi:battery-alert",
        tamper: "mdi:shield-alert-outline", safety: "mdi:alert-octagon-outline", heat: "mdi:thermometer-alert", cold: "mdi:snowflake-alert" };
      return this._placed("alert").map((x) => {
        const st = this._s(x.id), o = x.o, n = num(st.state), dc = st.attributes.device_class, own = o.state != null || o.above != null || o.below != null;
        const hit = own ? (o.state == null || [].concat(o.state).map(String).includes(st.state)) && (o.above == null || n > num(o.above)) && (o.below == null || n < num(o.below))
          : x.id.startsWith("binary_sensor.") ? st.state === "on" : dc === "battery" ? n < 15 : false;
        if (!hit) return "";
        this._seen.add(x.id);
        const r = this._value(st, o), fill = (t) => String(t || "").replace(/\{name\}/g, x.name).replace(/\{value\}/g, r.v + r.u);
        return this._hint([o.title ? fill(o.title) : x.name, o.text ? fill(o.text) : `${r.v}${r.u}`, o.icon || ICON[dc] || "mdi:alert-circle-outline",
          o.color || (["smoke", "gas", "carbon_monoxide", "moisture", "heat", "safety"].includes(dc) ? "#ff7a90" : "#ffb36b")]);
      }).join("");
    }
    // everything no other block showed (and what you placed in More), folded away under one line
    _moreBlock() {
      const l = (this._plan?.list || []).filter((x) => x.place !== "hidden" && this._s(x.id) && !this._seen.has(x.id))
        .sort((a, b) => (a.place === "more") - (b.place === "more") || (a.rank === b.rank ? 0 : a.rank < b.rank ? -1 : 1));
      for (const x of l) this._land?.set(x.id, "more");
      if (!l.length) return "";
      const open = !!this._fold;
      return `<div class="sec mo"><button class="fold" data-act="fold" aria-expanded="${open}"><span>More</span><small>${l.length}</small><ha-icon icon="mdi:chevron-${open ? "up" : "down"}"></ha-icon></button>
        ${open ? `<div class="lks">${l.map((x) => { const st = this._s(x.id), r = this._value(st, x.o), icon = x.o.icon || this._h.entities?.[x.id]?.icon || st.attributes.icon;
          return `<button class="lk" data-act="more" data-e="${esc(x.id)}"><span class="ic off">${icon ? `<ha-icon icon="${esc(icon)}"></ha-icon>` : `<ha-state-icon data-e="${esc(x.id)}"></ha-state-icon>`}</span>
            <span class="tx"><b>${esc(x.name)}</b><small>${esc(r.v + r.u)}</small></span><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></button>`; }).join("")}</div>` : ""}</div>`;
    }
    // picture: an image of your own (a link, or what the editor's media field saves), with readings pinned on it.
    // pins: [{ entity, x, y, name, icon, show: value | name | both | icon }]: x and y are % from the left and the top
    _picSrc() {
      const p = this._c.picture, id = typeof p === "string" ? p : p?.media_content_id;
      if (!id) return "";
      if (!/^media-source:\/\//.test(id)) return id;
      // an upload or a file in your media: Home Assistant gives a link for it (signed, so it is asked again before it runs out)
      const R = this._picR;
      if (R?.id === id && (R.url || Date.now() - R.at < 30e3) && !(R.url && Date.now() - R.at > 3e5)) return R.url || "";
      this._picR = { id, at: Date.now(), url: R?.id === id ? R.url : "" };
      this._h.callWS({ type: "media_source/resolve_media", media_content_id: id, expires: 3600 })
        .then((r) => { if (this._picR?.id === id) { this._picR = { id, at: Date.now(), url: r.url }; this._redraw(); } }).catch(() => {});
      return this._picR.url;
    }
    // picture_style is a preset (inline, banner, background, framed, arch, round); picture_focus, picture_dim, picture_fade and picture_height change one thing each, so no CSS is needed
    _picLook() {
      const c = this._c, style = PIC_STYLES.includes(c.picture_style) ? c.picture_style : "inline", f = PIC_FOCUS.includes(c.picture_focus) ? c.picture_focus : "";
      const h = num(c.picture_height, 0), dim = Math.max(0, Math.min(100, num(c.picture_dim, 0)));
      const fade = PIC_FADE.includes(c.picture_fade) && c.picture_fade !== "auto" ? c.picture_fade : style === "background" ? "bottom" : "none";
      const focus = f && f !== "center" ? [f.includes("left") ? "0%" : f.includes("right") ? "100%" : "50%", f.includes("top") ? "0%" : f.includes("bottom") ? "100%" : "50%"].join(" ") : "";
      return { style, focus, dim: Math.round(dim), fade, height: h > 0 ? Math.min(2000, Math.round(h)) : 0, cover: style !== "inline" || !!focus || h > 0 };
    }
    _pictureBlock() {
      const src = this._picSrc(); if (!this._c.picture) return "";
      const pins = (this._c.pins || []).map(item).filter((x) => this._s(x.entity));
      const L = this._picLook(), cls = ["pic", L.style !== "inline" ? `s-${L.style}` : "", L.cover ? "cv" : "", L.dim ? "dim" : "", L.fade !== "none" ? `f${L.fade[0]}` : "", L.height && L.style !== "background" ? "ph" : ""].filter(Boolean).join(" ");
      const vars = [L.focus ? `--pf:${L.focus}` : "", L.dim ? `--pd:${L.dim}` : "", L.height ? `--ph:${L.height}px` : ""].filter(Boolean).join(";");
      return `<div class="${cls}"${vars ? ` style="${vars}"` : ""}>${src ? `<img src="${esc(src)}" alt="${esc(this._c.picture_alt || "")}">` : `<div class="pic-wait"></div>`}${pins.map((x) => {
        // a whole number that comes as 38.0 shows as 38, as on a tile; anything else as Home Assistant formats it
        const st = this._s(x.entity), r0 = this._value(st, x), r = { ...r0, v: x.precision == null ? String(r0.v).replace(/([0-9])[.,]0+$/, "$1") : r0.v }, show = x.show || (x.name ? "both" : "value"), nm = x.name || this._plan?.list.find((y) => y.id === x.entity)?.name || this._name(x.entity);
        const icon = x.icon || (show === "icon" ? this._h.entities?.[x.entity]?.icon || st.attributes.icon : "");
        this._seen.add(x.entity);
        // a pin's own anchor moves with it, so one at the edge stays inside the picture
        const px = Math.max(0, Math.min(100, num(x.x, 50))), py = Math.max(0, Math.min(100, num(x.y, 50))), pos = `left:${px}%;top:${py}%;--px:${px};--py:${py}`;
        return `<button class="pin ${show}" style="${pos}" data-act="more" data-e="${esc(x.entity)}" aria-label="${esc(`${nm}: ${r.v}${r.u}`)}">${icon ? `<ha-icon icon="${esc(icon)}"></ha-icon>`
          : show === "icon" ? `<ha-state-icon data-e="${esc(x.entity)}"></ha-state-icon>` : ""}${show === "name" || show === "both" ? `<small>${esc(nm)}</small>` : ""}${show === "value" || show === "both" ? `<b>${esc(r.v)}${r.u ? `<i>${esc(r.u)}</i>` : ""}</b>` : ""}</button>`; }).join("")}</div>`;
    }
    // a device's own picture, from its profile. Ventilation: the four airs around the unit, and how much heat it keeps
    _profileBlock() {
      const P = this._plan; if (P?.profile !== "ventilation") return "";
      const R = P.roles, val = (k) => num(this._s(R[k])?.state), NAMES = { outdoor: "Outdoor", supply: "Supply", extract: "Extract", exhaust: "Exhaust" };
      const cell = (k, warm) => { const id = R[k], st = this._s(id); if (!st) return `<div class="vp none ${k}"></div>`;
        this._seen.add(id); const x = P.list.find((y) => y.id === id), r = this._value(st, x?.o || {});
        return `<button class="vp ${k} ${warm ? "warm" : "cold"}" data-act="more" data-e="${esc(id)}"><small>${esc(x?.o.name || NAMES[k])}</small><b>${esc(r.v)}<i>${esc(r.u)}</i></b></button>`; };
      const o = val("outdoor"), su = val("supply"), ex = val("extract"), eh = val("exhaust"), gap = ex - o;
      // heat recovery: how far the supply air was warmed (or the extract air cooled) towards the inside, of all it could be
      const eff = Number.isFinite(gap) && Math.abs(gap) >= 3 ? (Number.isFinite(su) ? (su - o) / gap : Number.isFinite(eh) ? (ex - eh) / gap : NaN) : NaN;
      const bp = this._s(R.bypass), open = !!bp && (/^(on|open|opened|opening|active|true)$/i.test(bp.state) || num(bp.state) > 0);
      const mid = open ? ["mdi:debug-step-over", "Bypass", "Fresh air skips the heat exchanger"] : Number.isFinite(eff) ? ["mdi:sync", `${Math.round(Math.max(0, Math.min(1, eff)) * 100)}%`, "Heat recovered"]
        : ["mdi:sync", "–", Number.isFinite(gap) ? "Needs 3° between inside and out" : "Heat recovery"];
      const ar = (dir, k) => `<span class="ar ${k}" aria-hidden="true"><ha-icon icon="mdi:arrow-${dir}"></ha-icon></span>`;
      return `<div class="ventw"><div class="vent" role="group" aria-label="Air flow">${cell("outdoor")}${ar("right", "a1")}<div class="vu"><ha-icon icon="${mid[0]}"></ha-icon><b>${esc(mid[1])}</b><small>${esc(mid[2])}</small></div>${ar("right", "a2")}${cell("supply", true)}${cell("exhaust")}${ar("left", "a3")}${ar("left", "a4")}${cell("extract", true)}</div></div>`;
    }

    _climateBlocks(s, kind = "climate") {
      const a = s.attributes, on = s.state !== "off" && s.state !== "unavailable", d = this._dom(), U = this._unit();
      const room = num(a.current_temperature, num(this._s(this._sensorOf("temperature"))?.state)), target = this._target();
      const w = this._s(this._weather()), out = num(w?.attributes?.temperature);
      const hum = num(a.current_humidity, num(this._s(this._c.humidity || this._sensorOf("humidity"))?.state));
      const pwId = this._sensorOf("power"), pw = num(this._s(pwId)?.state);
      const mode = d === "water_heater" ? a.operation_mode || s.state : s.state;
      const sub = on ? `${label(CTL_MODE, a.hvac_action && a.hvac_action !== "idle" && d === "climate" ? mode : mode)}${Number.isFinite(target) ? ` to ${fmt(target, a.target_temp_step >= 1 || Math.abs(target - Math.round(target)) < 0.05 ? 0 : 1)}°` : ""}` : this._state(s);
      const f1 = (x) => fmt(x, Math.abs(x - Math.round(x)) < 0.05 ? 0 : 1);
      let tip = null;
      if (!Number.isFinite(room)) tip = on ? ["Running", sub, "mdi:thermostat", "#8e9dff"] : null;
      else if (on && Number.isFinite(target)) { const gap = target - room;
        tip = Math.abs(gap) < 0.5 ? [`Room is at ${f1(room)}°`, `Holding ${f1(target)}°`, "mdi:check-circle-outline", "#7ee2a8"]
          // the mode decides what can happen: a heater with the room already warmer waits, it doesn't cool
          : gap > 0 ? (d === "climate" && /^(cool|dry|fan_only)$/.test(mode) ? [`Room is ${f1(gap)}° under ${f1(target)}°`, "Cooling waits until it is warmer", "mdi:pause-circle-outline", "#7ee2a8"]
            : [`Heating, ${f1(gap)}° to go`, `Room ${f1(room)}° → ${f1(target)}°`, "mdi:fire", "#ff9f7a"])
          : d !== "climate" || /^(heat|dry|fan_only)$/.test(mode) ? [`Room is ${f1(-gap)}° over ${f1(target)}°`, `${d === "climate" && mode !== "heat" ? "It" : "Heating"} waits until it is cooler`, "mdi:pause-circle-outline", "#7ee2a8"]
            : [`Cooling, ${f1(-gap)}° to go`, `Room ${f1(room)}° → ${f1(target)}°`, "mdi:snowflake", "#6fd3ff"]; }
      else if (Number.isFinite(target)) { const gap = room - target, o = Number.isFinite(out) ? `, ${Math.round(out)}° outside` : "";
        tip = gap < -1 ? [`${f1(-gap)}° below your ${f1(target)}°`, `${f1(room)}° inside${o}. Turn it on to reach it`, "mdi:snowflake-alert", "#6fd3ff"]
          : gap > 1 ? [`${f1(gap)}° above your ${f1(target)}°`, `${f1(room)}° inside${o}. Turn it on to cool down`, "mdi:sun-thermometer-outline", "#ffb36b"]
          : [`Right at your ${f1(target)}°`, `${f1(room)}° inside${o}. No need to run it`, "mdi:sofa-outline", "#7ee2a8"]; }
      const range = !Number.isFinite(target) && Number.isFinite(num(a.target_temp_low)) ? `${f1(num(a.target_temp_low))}–${f1(num(a.target_temp_high))}` : null;
      const power = (on ? (a.hvac_modes || []).includes("off") || d === "water_heater" : true) ? this._svc(on ? `${d}.turn_off` : `${d}.turn_on`) : "";
      return {
        head: this._head(d === "water_heater" ? "mdi:water-boiler" : a.hvac_modes?.includes("cool") ? "mdi:air-conditioner" : "mdi:thermostat", on, sub, power),
        hint: this._hint(tip),
        target: `<div class="big ${on ? "" : "dim"}">${range ? "" : `<button class="tk" data-act="step" data-d="-1" aria-label="Lower"><ha-icon icon="mdi:minus"></ha-icon></button>`}
          <div><b>${range || (Number.isFinite(target) ? f1(target) : "–")}<small>${esc(U)}</small></b><span>${on ? "Target" : "Your desired temperature"}</span></div>
          ${range ? "" : `<button class="tk" data-act="step" data-d="1" aria-label="Raise"><ha-icon icon="mdi:plus"></ha-icon></button>`}</div>`,
        tiles: this._tiles(this._userTiles() || [
          Number.isFinite(room) ? { cls: "temp", label: d === "water_heater" ? "Water" : "Room", value: f1(room), unit: "°", art: ART.thermo(room, U === "°F" ? 50 : 10, U === "°F" ? 86 : 30), foot: Number.isFinite(target) ? `${on ? "Target" : "Desired"} ${f1(target)}°` : "" } : null,
          Number.isFinite(hum) ? { cls: "hum", label: "Humidity", value: Math.round(hum), unit: "%", art: ART.ring(hum), foot: hum < 35 ? "Dry air" : hum <= 60 ? "Comfortable" : "Humid" }
            : this._c.humidity ? { e: this._c.humidity, cls: "hum", label: "Humidity", value: null, art: ART.ring(NaN), foot: "" } : null,
          w ? { e: w.entity_id, cls: "sky", label: "Outside", value: Number.isFinite(out) ? Math.round(out) : null, unit: "°", art: ART.icon(WX_ICON[w.state] || "mdi:weather-partly-cloudy"), foot: WX_TEXT[w.state] || word(w.state) } : null,
          pwId ? { e: pwId, cls: on && pw > 0 ? "power" : "idle", label: "Power", value: Number.isFinite(pw) && pw > 0 ? Math.round(pw) : "Off", unit: Number.isFinite(pw) && pw > 0 ? " W" : "", art: ART.icon("mdi:lightning-bolt"), foot: pw > 0 ? "Using now" : "Not using power" }
            : { cls: on ? "time" : "idle", label: "Mode", value: label(CTL_MODE, mode), unit: "", art: ART.icon(icn(CTL_MODE, mode, "mdi:thermostat")), foot: a.hvac_action ? word(a.hvac_action) : "" },
        ].filter(Boolean).concat(this._autoTiles([this._sensorOf("temperature"), this._sensorOf("humidity"), this._c.humidity, pwId], 1))),
        modes: d === "water_heater" ? this._chips("Mode", (a.operation_list || []).map((m) => ({ label: word(m), on: a.operation_mode === m, attrs: this._svc("water_heater.set_operation_mode", { operation_mode: m }) })))
          : this._chips("Mode", (a.hvac_modes || []).filter((m) => m !== "off").map((m) => ({ label: label(CTL_MODE, m), icon: icn(CTL_MODE, m, "mdi:thermostat"), on: s.state === m, attrs: this._svc("climate.set_hvac_mode", { hvac_mode: m }) }))),
        fan: this._chips("Fan speed", [...(a.fan_modes || [])].sort((x, y) => (/^(silent|quiet)$/.test(y) ? 1 : 0) - (/^(silent|quiet)$/.test(x) ? 1 : 0)).map((m) => ({ label: label(CTL_FAN, m), icon: icn(CTL_FAN, m, "mdi:fan"), on: a.fan_mode === m, attrs: this._svc("climate.set_fan_mode", { fan_mode: m }) }))),
        swing: this._chips("Swing", (a.swing_modes || []).map((m) => ({ label: label(CTL_SWING, m), icon: icn(CTL_SWING, m, "mdi:arrow-oscillating"), on: a.swing_mode === m, attrs: this._svc("climate.set_swing_mode", { swing_mode: m }) }))),
        presets: this._chips("Preset", (a.preset_modes || []).map((m) => ({ label: label(CTL_PRESET, m), icon: icn(CTL_PRESET, m, "mdi:tune-variant"), on: a.preset_mode === m, attrs: this._svc("climate.set_preset_mode", { preset_mode: m }) }))),
      };
    }
    _water_heaterBlocks(s) { return this._climateBlocks(s); }

    _humidifierBlocks(s) {
      const a = s.attributes, on = s.state === "on", now = num(a.current_humidity, num(this._s(this._sensorOf("humidity"))?.state)), target = this._target();
      const dry = a.device_class === "dehumidifier";
      const tip = !Number.isFinite(now) || !Number.isFinite(target) ? null : Math.abs(now - target) < 3 ? ["Humidity is where you want it", `${Math.round(now)}% now`, "mdi:check-circle-outline", "#7ee2a8"]
        : (now > target) === dry ? [on ? `${dry ? "Drying" : "Adding moisture"}, ${Math.abs(Math.round(now - target))}% to go` : `${Math.round(now)}% now, your target is ${Math.round(target)}%`, on ? `${Math.round(now)}% → ${Math.round(target)}%` : "Turn it on to reach it", "mdi:water-percent", "#6fb6ff"]
        : ["No need to run it", `${Math.round(now)}% now, target ${Math.round(target)}%`, "mdi:sofa-outline", "#7ee2a8"];
      return {
        head: this._head(dry ? "mdi:air-humidifier-off" : "mdi:air-humidifier", on, on ? `${a.mode ? word(a.mode) + " · " : ""}${Number.isFinite(target) ? `to ${Math.round(target)}%` : "On"}` : this._state(s), this._svc("humidifier.toggle")),
        hint: this._hint(tip),
        target: `<div class="big ${on ? "" : "dim"}"><button class="tk" data-act="step" data-d="-1" aria-label="Lower"><ha-icon icon="mdi:minus"></ha-icon></button>
          <div><b>${Number.isFinite(target) ? Math.round(target) : "–"}<small>%</small></b><span>Target humidity</span></div><button class="tk" data-act="step" data-d="1" aria-label="Raise"><ha-icon icon="mdi:plus"></ha-icon></button></div>`,
        tiles: this._tiles(this._userTiles() || [Number.isFinite(now) ? { cls: "hum", label: "Humidity", value: Math.round(now), unit: "%", art: ART.ring(now), foot: now < 35 ? "Dry air" : now <= 60 ? "Comfortable" : "Humid" } : null,
          ...this._autoTiles(this._kinBy((x) => x.attributes.device_class === "humidity"), 3)]),
        modes: this._chips("Mode", (a.available_modes || []).map((m) => ({ label: label(CTL_PRESET, m), icon: icn(CTL_PRESET, m, "mdi:tune-variant"), on: a.mode === m, attrs: this._svc("humidifier.set_mode", { mode: m }) }))),
      };
    }

    _fanBlocks(s) {
      const a = s.attributes, on = s.state === "on", f = a.supported_features || 0, pct = num(a.percentage);
      const sensors = this._kinBy((x, id) => id.startsWith("sensor."));
      const aq = sensors.find((id) => ["pm25", "aqi", "pm10"].includes(this._s(id).attributes.device_class));
      const aqv = num(this._s(aq)?.state), bad = Number.isFinite(aqv) && aqv > 35;
      const filt = sensors.find((id) => /filter/.test(id) && this._s(id).attributes.unit_of_measurement === "%"), fv = num(this._s(filt)?.state);
      const tip = Number.isFinite(fv) && fv < 15 ? ["Replace the filter soon", `${Math.round(fv)}% left`, "mdi:air-filter", "#ffb36b"]
        : aq ? (bad ? [on ? "Cleaning the air" : "The air needs cleaning", `${this._h.entities?.[aq]?.name || "Air quality"} ${Math.round(aqv)}`, on ? "mdi:air-purifier" : "mdi:alert-outline", "#ffb36b"]
          : ["The air is clean", on ? "Keeping it that way" : "No need to run it", "mdi:leaf", "#7ee2a8"]) : null;
      const steps = num(a.percentage_step, 0) >= 10 ? Math.round(100 / a.percentage_step) : 4;
      const manual = (a.preset_modes || []).find((m) => /^manual$/i.test(m)), speedNow = !manual || (on && a.preset_mode === manual);
      return {
        head: this._head(PROFILES[this._plan?.profile]?.icon || (aq ? "mdi:air-purifier" : "mdi:fan"), on, on ? [a.preset_mode && word(a.preset_mode), Number.isFinite(pct) && `${Math.round(pct)}%`].filter(Boolean).join(" · ") || "On" : this._state(s), this._svc("fan.toggle")),
        hint: this._hint(tip),
        tiles: this._tiles(this._userTiles() || [
          f & 1 ? { cls: on ? "net" : "idle", label: "Speed", value: on && Number.isFinite(pct) ? Math.round(pct) : "Off", unit: on && Number.isFinite(pct) ? "%" : "", art: ART.bars(on ? Math.max(1, Math.ceil((pct || 0) / 20)) : 0), foot: a.preset_mode ? word(a.preset_mode) : "" } : null,
          ...this._autoTiles([], 3)]),
        presets: this._chips("Mode", (a.preset_modes || []).map((m) => ({ label: label(CTL_PRESET, m), icon: icn(CTL_PRESET, m, "mdi:tune-variant"), on: on && a.preset_mode === m, attrs: this._svc("fan.set_preset_mode", { preset_mode: m }) }))),
        speed: (f & 1 && speedNow ? this._chips("Speed", Array.from({ length: Math.min(steps, 6) }, (_, i) => { const p = Math.round(((i + 1) * 100) / Math.min(steps, 6));
            return { label: steps <= 6 ? `Level ${i + 1}` : `${p}%`, icon: `mdi:fan-speed-${Math.min(3, i + 1)}`, on: on && Math.abs((pct || 0) - p) < 100 / Math.min(steps, 6) / 2, attrs: this._svc("fan.set_percentage", { percentage: p }) }; })) : "")
          + this._chips("Air flow", [f & 2 ? { label: a.oscillating ? "Oscillating" : "Oscillate", icon: "mdi:arrow-oscillating", on: !!a.oscillating, attrs: this._svc("fan.oscillate", { oscillating: !a.oscillating }) } : null,
            f & 4 ? { label: a.direction === "reverse" ? "Reverse" : "Forward", icon: "mdi:swap-horizontal", on: false, attrs: this._svc("fan.set_direction", { direction: a.direction === "reverse" ? "forward" : "reverse" }) } : null].filter(Boolean)),
      };
    }

    _vacuumBlocks(s) {
      const a = s.attributes, st = s.state, off = st === "unavailable" || st === "unknown";
      const STATUS = { docked: "Docked", cleaning: "Cleaning", returning: "Returning to dock", paused: "Paused", idle: "Idle", error: "Needs help" };
      const batId = this._sensorOf("battery"), bat = num(a.battery_level, num(this._s(batId)?.state));
      const sub = [off ? "Offline" : STATUS[st] || word(st), Number.isFinite(bat) && `${Math.round(bat)}%`].filter(Boolean).join(" · ");
      // parts: [{ entity, name, reset }] (else the % sensors of the device); water: its mop water select; mop: a sensor that is on while the mop is attached;
      // area, duration: the last clean; room: the room it is in now; picks: [{ entity, name, icon }] helpers to pick rooms, with picks_run to clean them;
      // rooms: [{ script, name, icon }] one tap cleans that room; suction_names: your words for its suction levels, such as { max: "Strong" }
      const C = this._c, own = (C.parts || []).map(item).filter((x) => x.entity);
      // each part's reset button: reset: on the part, or the device's button of the same name with reset_ in it (button.robot_reset_filter_life for sensor.robot_filter_life)
      const resets = this._kinBy((x, id) => id.startsWith("button.") && id.includes("reset")), resetOf = (id) => resets.find((b) => b.slice(7).replace("reset_", "") === id.slice(7));
      const parts = (own.length ? own.map((x) => ({ id: x.entity, name: x.name, reset: x.reset ?? resetOf(x.entity), v: num(this._s(x.entity)?.state, NaN) }))
        : this._kinBy((x, id) => id.startsWith("sensor.") && /brush|filter|mop|sensor_dirt|life/.test(id) && x.attributes.unit_of_measurement === "%").map((id) => ({ id, reset: resetOf(id), v: num(this._s(id).state) }))).filter((p) => Number.isFinite(p.v));
      const pn = (p) => p.name || this._h.entities?.[p.id]?.name || "A part";
      const worn = parts.filter((p) => p.v < 15).sort((x, y) => x.v - y.v);
      const area = num(this._s(C.area)?.state, NaN), dur = num(this._s(C.duration)?.state, NaN), room = this._s(C.room)?.state;
      const water = this._s(C.water), mop = C.mop ? this._s(C.mop)?.state === "on" : !!water;
      const SN = (f) => C.suction_names?.[f] || label(CTL_SUCTION, f);
      const tip = off ? ["Vacuum is offline", "It left the Wi-Fi. Check that it is on and on its dock", "mdi:wifi-off", "#ff7a90"]
        : st === "error" ? ["Vacuum needs help", a.status || "Check it for a stuck brush or a full bin", "mdi:alert-circle-outline", "#ff7a90"]
        : st === "cleaning" ? [`Cleaning${room && room !== "None" ? ` the ${room.toLowerCase()}` : ""}`, Number.isFinite(area) && area > 0 ? `${Math.round(area)} m² so far` : "Just started", "mdi:robot-vacuum", "#8e9dff"]
        : worn.length ? [`${pn(worn[0])} needs ${worn[0].v <= 1 ? "attention now" : "replacing soon"}`, worn.map((p) => `${pn(p)} ${Math.round(p.v)}%`).join(" · "), "mdi:wrench-outline", "#ffb36b"]
        : ["Ready to clean", parts.length ? "All parts are in good shape" : "", "mdi:check-circle-outline", "#7ee2a8"];
      const busy = ["cleaning", "paused", "returning"].includes(st);
      const btn = (icon, text, svc, cls = "", dis = false) => `<button class="${cls}" ${this._svc(svc)} ${dis ? "disabled" : ""}><ha-icon icon="${icon}"></ha-icon>${text}</button>`;
      return {
        head: this._head("mdi:robot-vacuum", st === "cleaning" || st === "returning", sub, ""),
        hint: this._hint(tip),
        actions: `<div class="acts ${busy ? "four" : ""}" ${off ? 'aria-disabled="true"' : ""}>${st === "cleaning" ? btn("mdi:pause", "Pause", "vacuum.pause", "pri") : btn("mdi:play", st === "paused" ? "Resume" : "Clean all", "vacuum.start", "pri")}
          ${busy ? btn("mdi:stop", "Stop", "vacuum.stop") : ""}${btn("mdi:home-import-outline", "Dock", "vacuum.return_to_base", "", st === "docked")}${btn("mdi:map-marker-radius-outline", "Find", "vacuum.locate")}</div>`,
        tiles: this._tiles(this._userTiles() || [
          { e: batId, cls: Number.isFinite(bat) && bat < 20 ? "warn" : "air", label: "Battery", value: Number.isFinite(bat) ? Math.round(bat) : null, unit: "%", art: ART.battery(bat), foot: st === "docked" ? (bat >= 100 ? "Fully charged" : "Charging") : STATUS[st] || st },
          area > 0 ? { e: C.area, cls: "time", label: st === "cleaning" ? "Cleaned" : "Last clean", value: Math.round(area), unit: " m²", art: ART.icon("mdi:floor-plan"), foot: dur > 0 ? `${Math.round(dur)} min${st === "cleaning" ? " so far" : ""}` : "" }
            : { cls: "time", label: "Suction", value: a.fan_speed ? SN(a.fan_speed) : null, unit: "", art: ART.bars(Math.max(1, (a.fan_speed_list || []).indexOf(a.fan_speed) + 1) + ((a.fan_speed_list || []).length <= 4 ? 1 : 0)), foot: "For the next clean" },
          water ? { e: C.water, cls: mop ? "hum" : "idle", label: "Mop", value: mop ? "On" : "Off", unit: "", art: ART.icon(mop ? "mdi:water" : "mdi:water-off-outline"), foot: mop ? `Water ${water.state}` : "Mop not attached" } : null,
          { cls: worn.length ? "warn" : "net", label: "Parts", value: parts.length ? Math.round(Math.min(...parts.map((p) => p.v))) : null, unit: "%", art: ART.bars(parts.length ? Math.max(1, Math.ceil(Math.min(...parts.map((p) => p.v)) / 20)) : 0), foot: worn.length ? `${worn.length} need${worn.length === 1 ? "s" : ""} care` : "Lowest part" }]),
        suction: this._chips("Suction", (a.fan_speed_list || []).map((f) => ({ label: SN(f), icon: icn(CTL_SUCTION, f, "mdi:fan"), on: a.fan_speed === f, attrs: this._svc("vacuum.set_fan_speed", { fan_speed: f }) }))),
        // rooms: one tap runs that room's script (or any entity that turns on)
        rooms: (() => { const l = (C.rooms || []).map((x) => (typeof x === "string" ? { script: x } : x)).filter((x) => this._s(x.script || x.entity)); return this._chips(C.rooms_title || "Clean one room",
          l.map((x) => { const id = x.script || x.entity; return { label: x.name || this._name(id), icon: x.icon, on: this._s(id).state === "on", done: this._isDone(x), attrs: this._svc(`${id.split(".")[0] === "script" ? "script" : "homeassistant"}.turn_on`, {}, id) }; }), true); })(),
        // pick rooms with helpers, then clean them in one run
        picks: (() => { const l = (C.picks || []).map(item).filter((x) => this._s(x.entity)); if (!l.length) return "";
          const on = l.filter((x) => this._s(x.entity).state === "on"), run = C.picks_run;
          return this._chips(C.picks_title || "Rooms · tap to pick, then clean them together", l.map((x) => ({ label: x.name || this._name(x.entity), icon: x.icon, on: this._s(x.entity).state === "on", done: this._isDone(x), attrs: this._svc("input_boolean.toggle", {}, x.entity) })), true)
            + (run ? `<div class="acts one"><button class="pri" ${on.length ? this._svc("script.turn_on", {}, run) : "disabled"}><ha-icon icon="mdi:play"></ha-icon>${on.length ? `Clean ${on.length} room${on.length > 1 ? "s" : ""}` : "Pick rooms to clean"}</button></div>` : ""); })(),
        water: water ? this._chips(mop ? "Mop water" : "Mop water (mop not attached)", (water.attributes.options || []).map((o) => ({ label: word(o), on: water.state === o,
          icon: { low: "mdi:water-outline", medium: "mdi:water", high: "mdi:water-plus", ultrahigh: "mdi:waves" }[o] || "mdi:water", attrs: this._svc("select.select_option", { option: o }, C.water) }))) : "",
        parts: parts.length ? `<div class="sec"><small>Parts${parts.some((p) => p.reset && this._s(p.reset)) ? " · reset after replacing" : ""}</small><div class="rbars slim">${parts.map((p) => `<div class="rb ${p.v < 15 ? "warn" : ""}"><span>${esc(pn(p))}</span>
          <span class="br"><em style="width:${Math.max(2, Math.min(100, p.v))}%;background:${p.v < 15 ? "#ffb36b" : p.v < 40 ? "#f5d76e" : "#7ee2a8"}"></em></span><b>${Math.round(p.v)}%</b>${p.reset && this._s(p.reset) ? `<button class="pr" data-act="partreset" data-e="${esc(p.reset)}" data-name="${esc(pn(p))}" aria-label="Reset ${esc(pn(p))}"><ha-icon icon="mdi:restore"></ha-icon></button>` : ""}</div>`).join("")}</div></div>` : "",
        more: `<button class="more" data-act="more" data-e="${esc(C.entity)}"><ha-icon icon="mdi:tune-variant"></ha-icon>All settings</button>`,
      };
    }

    // apps: [{ id, name, icon, logo, color }] (id: the remote's activity or the player's source; color: one colour or [light, dark]);
    // apps_style: chips for a row of names; now / now_seek / now_apps / lookup: what an app plays, as on the welcome card
    _media_playerBlocks() {
      const rId = this._remote(), mId = this._media(), r = this._s(rId), m = this._s(mId), a = m?.attributes || {};
      const on = this._isOnState(m) || r?.state === "on", keys = keyMap(this, rId, mId, this._c.commands);
      const appName = r?.attributes.current_activity || a.app_name || a.source || "";
      const raw = this._c.apps?.length ? this._c.apps : (r?.attributes.activity_list || a.source_list || []).slice(0, 8);
      const APPS = raw.map((x) => (typeof x === "string" ? { id: x, name: x } : { ...x, id: x.id ?? x.name, name: x.name ?? x.id })).filter((x) => x.id != null);
      const appOf = (id, name) => APPS.find((x) => (id != null && x.id === id) || (name && (x.name === name || x.id === name))) || (id != null ? (this._c.now_apps || []).find((x) => x.id === id) : null);
      const cur = (on && appOf(a.app_id, appName)) || {};
      const DEF = ["var(--halcyon-tv-1, var(--halcyon-accent, #8e9dff))", "var(--halcyon-tv-2, color-mix(in srgb, var(--halcyon-accent, #8e9dff) 62%, #2a1fc0))"];
      const col = (x) => (x?.color ? (Array.isArray(x.color) ? x.color : [x.color, x.color]) : TV_BRAND[x?.icon] || DEF);
      const logo = (x, big) => (x?.logo ? `<span class="lg ${big ? "big" : ""} img"><img alt="" src="${esc(x.logo)}"></span>` : x?.icon === "mdi:youtube" ? `<span class="lg ${big ? "big" : ""}">${TV_YT}</span>` : "");
      const k = (key, icon, lbl, cls = "") => keys[key] ? `<button class="tk ${cls}" data-act="key" data-k="${key}" aria-label="${lbl}" title="${lbl}" ${on ? "" : "disabled"}><ha-icon icon="${icon}"></ha-icon></button>` : "";
      const tc = (icon, lbl, attrs, cls = "") => `<button class="tc ${cls}" ${attrs} aria-label="${lbl}"><ha-icon icon="${icon}"></ha-icon></button>`;
      const vol = a.volume_level != null ? Math.round(a.volume_level * 100) : null, f = a.supported_features || 0;
      const pwr = rId ? this._svc("remote.toggle", {}, rId) : mId ? this._svc("media_player.toggle", {}, mId) : "";
      // what is on: the title an app plays (now), else the player's own
      const n = on && this._c.now ? this._nowItem() : null, playing = on && m && ["playing", "paused", "buffering"].includes(m.state) && a.media_title;
      const mpos = num(a.media_position, 0) + (m?.state === "playing" && a.media_position_updated_at ? (Date.now() - new Date(a.media_position_updated_at)) / 1000 : 0);
      const it = n ? { app: { ...(appOf(n.pkg) || {}), ...(n.app?.name ? n.app : {}) }, title: n.title, sub: n.sub, paused: n.state !== "playing", pic: "", pos: n.pos, dur: n.dur, now: true }
        : playing ? { app: cur, title: a.media_title, sub: a.media_season && a.media_episode ? `S${a.media_season}:E${a.media_episode}${a.media_series_title ? "" : ""}` : a.media_artist || a.media_series_title || "",
          paused: m.state !== "playing", pic: a.entity_picture || "", pos: mpos, dur: num(a.media_duration, 0), now: false } : null;
      let now;
      if (!on) now = `<button class="tvh off" ${pwr}><span class="tvh-ic"><ha-icon icon="mdi:power"></ha-icon></span><div class="tvh-t"><small>Standby</small><b>The TV is off</b><span>Tap to turn it on</span></div></button>`;
      else if (it) {
        const hc = it.app.icon || it.app.color ? col(it.app) : TV_BRAND["mdi:cast"], seek10 = it.now ? this._nowSeek() && it.dur : f & 2;
        const jump = (sec) => (it.now ? `data-act="nvjump" data-sec="${sec}"` : f & 2 ? `data-act="seek" data-sec="${sec}"` : `data-act="key" data-k="${sec < 0 ? "rewind" : "fast_forward"}"`);
        const pp = it.now || !(f & 1 || f & 16384) ? `data-act="key" data-k="play_pause"` : this._svc("media_player.media_play_pause", {}, mId);
        now = `<div class="tvh now ${it.pic ? "pic" : ""}" style="--c1:${hc[0]};--c2:${hc[1]}">${it.pic ? `<div class="tvh-bg" style="background-image:url('${esc(it.pic)}')"></div>` : ""}
          <div class="tvh-row">${it.pic ? `<img alt="" src="${esc(it.pic)}">` : logo(it.app, true) || `<span class="tvh-ic"><ha-icon icon="${esc(it.app.icon || "mdi:television-play")}"></ha-icon></span>`}
            <div class="tvh-t"><small>${esc(it.app.name || "Playing")}${it.paused ? " · paused" : ""}</small><b class="two">${esc(it.title)}</b>${it.sub ? `<span>${esc(it.sub)}</span>` : ""}</div></div>
          ${it.dur > 0 ? `<div class="tvh-prog" data-p0="${it.pos.toFixed(1)}" data-t0="${Date.now()}" data-dur="${it.dur}" ${it.paused ? "" : "data-run"}><i style="width:${Math.min(100, (it.pos / it.dur) * 100).toFixed(2)}%"></i></div>
            <div class="tvh-times"><span>${tvClock(it.pos)}</span><span>-${tvClock(it.dur - it.pos)}</span></div>` : ""}
          <div class="tvh-ctl">${!it.now && f & 16 ? tc("mdi:skip-previous", "Previous", this._svc("media_player.media_previous_track", {}, mId), "sm") : ""}
            ${tc(seek10 ? "mdi:rewind-10" : "mdi:rewind", "Back", jump(-10))}${tc(it.paused ? "mdi:play" : "mdi:pause", it.paused ? "Play" : "Pause", pp, "big")}${tc(seek10 ? "mdi:fast-forward-10" : "mdi:fast-forward", "Forward", jump(10))}
            ${!it.now && f & 32 ? tc("mdi:skip-next", "Next", this._svc("media_player.media_next_track", {}, mId), "sm") : ""}</div></div>`;
      } else {
        const hc = cur.icon || cur.color ? col(cur) : DEF, icon = cur.icon || (this._c.app_icons || {})[appName] || "mdi:television";
        now = `<div class="tvh" style="--c1:${hc[0]};--c2:${hc[1]}">${logo(cur, true) || `<span class="tvh-ic"><ha-icon icon="${esc(icon)}"></ha-icon></span>`}
          <div class="tvh-t"><small>Now on TV</small><b>${esc(cur.name || appName || "Home screen")}</b><span>${vol != null ? `Volume ${vol}%${a.is_volume_muted ? ", muted" : ""}` : ""}</span></div></div>`;
      }
      const isCur = (x) => on && ((a.app_id != null && x.id === a.app_id) || (appName && (x.name === appName || x.id === appName)));
      const apps = !APPS.length ? "" : this._c.apps_style === "chips"
        ? `<div class="chips apps">${APPS.map((x) => `<button data-act="app" data-app="${esc(x.id)}" class="${isCur(x) ? "cur" : ""}" ${on ? "" : "disabled"}>${x.icon ? `<ha-icon icon="${esc(x.icon)}"></ha-icon>` : ""}${esc(x.name)}</button>`).join("")}</div>`
        : `<div class="tva">${APPS.map((x) => { const cc = col(x); return `<button style="--c1:${cc[0]};--c2:${cc[1]}" class="${isCur(x) ? "cur" : ""}" data-act="app" data-app="${esc(x.id)}" ${on ? "" : "disabled"}>
            ${logo(x) || `<ha-icon icon="${esc(x.icon || "mdi:application-outline")}"></ha-icon>`}<b>${esc(x.name)}</b>${isCur(x) ? `<em>Open</em>` : ""}</button>`; }).join("")}
            <button class="more" data-act="more" data-e="${esc(mId || rId)}"><ha-icon icon="mdi:dots-horizontal"></ha-icon><b>More</b></button></div>`;
      // the remote as arrows or as a touchpad (swipe to move, tap for OK), remembered on this device; a keyboard that types
      // into the TV's search box, with an Android TV Remote (its own or keyboard: remote.x)
      const kb = keys.up ? this._kbRemote(rId, mId) : null, padOk = keys.up && this._c.touchpad !== false, pad = padOk && tvPad() === "touch";
      // an Android or Google TV without the Android TV Remote integration: the keyboard button says what typing needs
      const tvPlat = this._h.entities?.[rId]?.platform || this._h.entities?.[mId]?.platform || "";
      const kbNeed = !kb && keys.up && this._c.keyboard !== false && ["braviatv", "androidtv", "philips_js", "cast"].includes(tvPlat);
      const tvBar = padOk || kb || kbNeed ? `<div class="tvm">${padOk ? `<div class="seg" role="group" aria-label="Remote style">
          <button class="${pad ? "" : "on"}" data-act="tvpad" data-m="keys" aria-pressed="${!pad}"><ha-icon icon="mdi:gamepad-round-outline"></ha-icon>Arrows</button>
          <button class="${pad ? "on" : ""}" data-act="tvpad" data-m="touch" aria-pressed="${pad}"><ha-icon icon="mdi:gesture-tap"></ha-icon>Touchpad</button></div>` : "<span></span>"}
        ${kb || kbNeed ? `<button class="kbb ${this._kbOpen ? "on" : ""} ${kb ? "" : "need"}" data-act="tvkb" aria-label="Keyboard" aria-pressed="${!!this._kbOpen}" title="Type on the TV" ${on || !kb ? "" : "disabled"}><ha-icon icon="mdi:keyboard-outline"></ha-icon></button>` : ""}</div>` : "";
      const kbRow = kbNeed && this._kbOpen ? `<div class="tvk-need"><ha-icon icon="mdi:information-outline"></ha-icon><div><b>Typing needs one more step</b>
          <span>Add the TV with Home Assistant's Android TV Remote integration (it shows a code on the TV to pair), then turn on <i>Enable IME</i> in its options. The keyboard then sends text to the search box on the TV.</span>
          ${this._h.user?.is_admin ? `<button data-act="tvkset"><ha-icon icon="mdi:plus"></ha-icon>Add Android TV Remote</button>` : ""}</div></div>`
        : kb && this._kbOpen && on ? `<div class="tvk"><label><input class="tvk-in" type="text" enterkeyhint="send" placeholder="Type here" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Text to type on the TV"></label>
          <button class="tk" data-act="tvkdel" aria-label="Delete a letter" title="Delete a letter"><ha-icon icon="mdi:backspace-outline"></ha-icon></button>
          <button class="tk" data-act="tvkenter" aria-label="Enter" title="Enter (search)"><ha-icon icon="mdi:keyboard-return"></ha-icon></button>
          <button class="tk go" data-act="tvksend" aria-label="Send" title="Send"><ha-icon icon="mdi:send"></ha-icon></button></div>
        <small class="tvk-h">Pick a search box on the TV first. Send types it there, Enter searches.</small>` : "";
      return {
        head: this._head("mdi:television", on, "", pwr),
        now, apps,
        // speakers: the ones to offer, or false for none
        speakers: this._c.speakers === false ? "" : this._joinBlock(mId, this._c.speakers),
        remote: rId || keys.up ? `<div class="tvr ${on ? "" : "off"}">${tvBar}${pad ? `<div class="tpad ${on ? "" : "off"}" role="application" tabindex="${on ? 0 : -1}" aria-label="Touchpad: swipe to move, tap for OK. Arrow keys move too."><span class="tph"><ha-icon icon="mdi:gesture-swipe"></ha-icon>Swipe to move, tap for OK</span>${[["up", "u"], ["down", "d"], ["left", "l"], ["right", "r"]].map(([d, c]) => `<ha-icon class="tpa ${c}" data-d="${d}" icon="mdi:chevron-${d}"></ha-icon>`).join("")}<i class="tpd"></i></div>`
            : `<div class="dpad">${k("up", "mdi:chevron-up", "Up", "u")}${k("left", "mdi:chevron-left", "Left", "l")}
            <button class="ok" data-act="key" data-k="ok" aria-label="OK" ${on ? "" : "disabled"}>OK</button>${k("right", "mdi:chevron-right", "Right", "r")}${k("down", "mdi:chevron-down", "Down", "d")}</div>`}${kbRow}
            <div class="keys">${k("back", "mdi:arrow-u-left-top", "Back")}${k("home", "mdi:home-outline", "Home")}${k("play_pause", "mdi:play-pause", "Play or pause")}${k("mute", a.is_volume_muted ? "mdi:volume-off" : "mdi:volume-high", "Mute", a.is_volume_muted ? "muted" : "")}</div>
            <div class="vol">${k("vol_down", "mdi:minus", "Volume down")}<div class="bar ${vol == null || !on ? "off" : ""}" style="--p:${vol ?? 0}%"><i></i><span><ha-icon icon="${a.is_volume_muted ? "mdi:volume-off" : "mdi:volume-medium"}"></ha-icon>${vol == null || !on ? "Volume" : `${vol}%`}</span></div>${k("vol_up", "mdi:plus", "Volume up")}</div></div>` : "",
      };
    }
  }
  HalcyonCard.prototype._hassAction = AdaptiveCard.prototype._hassAction; // the Devices card runs a tile's hold_action with it
  AdaptiveCard.prototype._remoteBlocks = AdaptiveCard.prototype._media_playerBlocks;
  for (const k of ["_nowItem", "_nowPos", "_nowSeek", "_nowCall", "_nowLen"]) AdaptiveCard.prototype[k] = WelcomeCard.prototype[k];
  for (const k of ["_favs", "_favTiles", "_img", "_on", "_play"]) AdaptiveCard.prototype[k] = FavoritesCard.prototype[k];
  AdaptiveCard.options.push("favorites", "favorites_title");
  AdaptiveCard.css = `
    ${JOIN_CSS}
    ${FAV_CSS}
    .intro { display:flex; flex-direction:column; gap:14px; padding:18px; }
    .intro-h { display:flex; align-items:center; gap:12px; } .intro-h small { display:block; font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); } .intro-h b { font-size:20px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    .intro-ic { flex:none; width:46px; height:46px; border-radius:calc(14px * var(--halcyon-round, 1)); display:grid; place-items:center; --mdc-icon-size:26px;
      color:var(--halcyon-accent-text, var(--halcyon-accent, var(--primary-color))); background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 16%, transparent); }
    .intro p { margin:0; font-size:13.5px; line-height:1.45; color:var(--halcyon-text-2, var(--secondary-text-color)); }
    .intro-k { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; }
    .intro-k span { display:flex; flex-direction:column; align-items:center; gap:6px; padding:12px 4px; border-radius:calc(14px * var(--halcyon-round, 1)); font-size:12px; --mdc-icon-size:22px;
      background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    /* a device's energy: today, its share, and a curve of its use */
    .edh { display:flex; flex-direction:column; gap:12px; padding:16px; margin:4px 0 10px; border-radius:calc(22px * var(--halcyon-round, 1)); background:linear-gradient(160deg, color-mix(in srgb, var(--c) 18%, var(--halcyon-surface-2, rgba(127,127,127,.14))), var(--halcyon-surface-2, rgba(127,127,127,.14)) 70%); }
    .edh-top { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
    .edh-t { display:flex; flex-direction:column; gap:2px; } .edh-t small { font-size:13px; color:var(--halcyon-muted); }
    .edh-t b { font-size:44px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; line-height:1.05; font-variant-numeric:tabular-nums; font-family:var(--halcyon-font-display, inherit); } .edh-t b i { font-style:normal; font-size:18px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); margin-left:4px; opacity:.8; }
    .edh-t span { font-size:13px; color:color-mix(in srgb, var(--c) 70%, currentColor); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .co2h .edh-t span { color:inherit; }
    .edh-l { display:flex; flex-direction:column; align-items:flex-end; padding:8px 12px; border-radius:calc(16px * var(--halcyon-round, 1)); background:rgba(127,127,127,.12); }
    .edh-l b { display:flex; align-items:center; gap:6px; font-size:18px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; } .edh-l b i { width:7px; height:7px; border-radius:50%; background:var(--halcyon-muted); } .edh-l.on b i { background:var(--c); }
    .edh-l small { font-size:12px; color:var(--halcyon-muted); }
    .edh-s { display:flex; flex-direction:column; gap:6px; } .edh-s div { height:6px; border-radius:99px; background:rgba(127,127,127,.18); overflow:hidden; } .edh-s div i { display:block; height:100%; border-radius:inherit; background:var(--c); }
    .edh-s span { font-size:12.5px; color:var(--halcyon-muted); } .edh-s span b { color:var(--primary-text-color, inherit); }
    .edc { background:var(--halcyon-surface-2, rgba(127,127,127,.14)); border-radius:calc(20px * var(--halcyon-round, 1)); padding:14px 14px 10px; margin:10px 0; display:flex; flex-direction:column; gap:10px; }
    .edc-top { display:flex; align-items:flex-start; justify-content:space-between; gap:10px; }
    .edc-s b { display:flex; align-items:baseline; gap:6px; font-size:24px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; } .edc-s b i { font-style:normal; font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); opacity:.8; }
    .edc-s em { font-style:normal; font-size:12px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); padding:2px 7px; border-radius:99px; align-self:center; } .edc-s em.up { color:#ffb36b; background:rgba(255,179,107,.14); } .edc-s em.down { color:#7ee2a8; background:rgba(126,226,168,.14); }
    .edc-s span { display:block; font-size:12.5px; color:var(--halcyon-muted); margin-top:2px; }
    .edc-seg { display:flex; gap:2px; padding:3px; border-radius:calc(12px * var(--halcyon-round, 1)); background:rgba(127,127,127,.12); } .edc-seg button { white-space:nowrap; padding:5px 10px; border-radius:calc(9px * var(--halcyon-round, 1)); font-size:12.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted); }
    .edc-seg button.on { background:rgba(127,127,127,.22); color:inherit; }
    .edc-p { display:grid; grid-template-columns:34px 1fr; gap:6px; height:140px; }
    .edc-y { display:flex; flex-direction:column; justify-content:space-between; font-size:11px; color:var(--halcyon-muted); text-align:right; padding-bottom:8px; white-space:nowrap; } .edc-y small { font-size:10px; }
    .edc-g { position:relative; background:repeating-linear-gradient(to bottom, rgba(127,127,127,.12) 0 1px, transparent 1px 50%); }
    .edc-g svg { position:absolute; left:0; right:0; top:0; bottom:8px; width:100%; height:calc(100% - 8px); overflow:visible; }
    .edc-g svg .l { fill:none; stroke:var(--c); stroke-width:2.5; vector-effect:non-scaling-stroke; stroke-linejoin:round; }
    .edc-c { position:absolute; inset:0; display:grid; grid-template-columns:repeat(var(--n), minmax(0,1fr)); }
    .edc-c .b { position:relative; height:100%; } .edc-c .b i { position:absolute; left:50%; width:9px; height:9px; margin:0 0 -4.5px -4.5px; border-radius:50%; background:var(--c); border:2px solid #fff; display:none; }
    .edc-c .b.now i, .edc-c .b:hover i { display:block; } .edc-c .b u { position:absolute; left:1px; right:1px; bottom:0; height:3px; border-radius:2px; text-decoration:none; } .edc-c .b u.cheap { background:#7ee2a8; opacity:.8; }
    .edc-c .b::after { content:attr(data-tip); position:absolute; bottom:calc(100% + 6px); left:50%; transform:translateX(-50%); white-space:nowrap; padding:5px 9px; border-radius:10px; background:#0f1218; color:#fff; font-size:12px; display:none; pointer-events:none; z-index:2; }
    .edc-c .b:hover::after { display:block; } .edc-c .b:nth-child(-n+5):hover::after { left:0; transform:none; } .edc-c .b:nth-last-child(-n+5):hover::after { left:auto; right:0; transform:none; }
    .edc-x { display:grid; grid-template-columns:repeat(var(--n), minmax(0,1fr)); margin-left:40px; } .edc-x span { display:flex; justify-content:center; font-size:11px; color:var(--halcyon-muted); white-space:nowrap; overflow:visible; }
    .edc-x[style*="30"] span:last-child { justify-content:flex-end; } /* a date under a narrow column stays inside the box */
    .edc-lg { display:flex; gap:14px; font-size:12px; color:var(--halcyon-muted); } .edc-lg span { display:flex; align-items:center; gap:6px; } .edc-lg i { width:12px; height:4px; border-radius:2px; } .edc-lg i.ch { background:#7ee2a8; }
    .edc-w { height:140px; display:grid; place-items:center; color:var(--halcyon-muted); font-size:13px; }
    /* a room's temperature: the reading on a comfort scale, and the last 24 hours */
    .ins { display:flex; flex-direction:column; gap:14px; padding:16px; margin:4px 0 10px; border-radius:calc(22px * var(--halcyon-round, 1)); background:linear-gradient(160deg, color-mix(in srgb, var(--c) 16%, var(--halcyon-surface-2, rgba(127,127,127,.14))), var(--halcyon-surface-2, rgba(127,127,127,.14)) 70%); }
    .ins-now { display:flex; align-items:baseline; gap:12px; } .ins-now b { font-size:52px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); letter-spacing:-.04em; line-height:1; color:var(--c); font-variant-numeric:tabular-nums; font-family:var(--halcyon-font-display, inherit); }
    .ins-now b i { font-style:normal; font-size:20px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); margin-left:2px; opacity:.8; } .ins-now span { font-size:17px; font-weight:calc(620 + var(--halcyon-weight-shift, 0)); }
    .ins-bar { position:relative; height:10px; border-radius:calc(999px * var(--halcyon-round, 1)); background:linear-gradient(90deg, #6fd3ff 0%, #8ec9ff 22%, #7ee2a8 33%, #7ee2a8 56%, #f5d76e 67%, #ffb36b 78%, #ff7a90 100%); }
    .ins-bar::before { content:""; position:absolute; inset:0; border-radius:inherit; background:rgba(13,16,22,.45); }
    .ins-bar .rng { position:absolute; top:0; bottom:0; border-radius:inherit; background:rgba(255,255,255,.35); }
    .ins-bar .now { position:absolute; top:50%; width:18px; height:18px; border-radius:50%; background:var(--c); border:3px solid #fff; transform:translate(-50%,-50%); box-shadow:0 2px 8px rgba(0,0,0,.4); }
    .ins-bar .want { position:absolute; top:-5px; bottom:-5px; width:2px; border-radius:2px; background:#fff; opacity:.75; transform:translateX(-50%); }
    .ins-ticks { display:flex; justify-content:space-between; font-size:11.5px; color:var(--halcyon-muted); margin-top:-6px; } .ins-ticks .ok { color:#7ee2a8; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .inc { background:var(--halcyon-surface-2, rgba(127,127,127,.14)); border-radius:calc(20px * var(--halcyon-round, 1)); padding:14px 14px 10px; margin:10px 0; display:flex; flex-direction:column; gap:10px; }
    .inc-h { display:flex; align-items:center; justify-content:space-between; } .inc-h b { font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    .inc-h span { display:flex; align-items:center; gap:6px; font-size:12px; color:var(--halcyon-muted); } .inc-h i { width:14px; height:4px; border-radius:2px; background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
    .inc-p { display:grid; grid-template-columns:28px 1fr; gap:6px; height:130px; }
    .inc-y { display:flex; flex-direction:column; justify-content:space-between; font-size:11px; color:var(--halcyon-muted); text-align:right; padding-bottom:8px; }
    .inc-b { display:grid; grid-template-columns:repeat(24, minmax(0,1fr)); gap:3px; align-items:end; background:repeating-linear-gradient(to bottom, rgba(127,127,127,.12) 0 1px, transparent 1px 50%); }
    .inc-b .b { position:relative; height:100%; display:flex; flex-direction:column; justify-content:flex-end; gap:3px; }
    .inc-b .b i { display:block; width:100%; border-radius:calc(5px * var(--halcyon-round, 1)) calc(5px * var(--halcyon-round, 1)) 2px 2px; opacity:.8; }
    .inc-b .b.now i, .inc-b .b:hover i { opacity:1; }
    .inc-b .b u { display:block; height:4px; border-radius:2px; background:rgba(127,127,127,.14); text-decoration:none; } .inc-b .b u.on { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
    .inc-b .b::after { content:attr(data-tip); position:absolute; bottom:calc(100% + 6px); left:50%; transform:translateX(-50%); white-space:nowrap; padding:5px 9px; border-radius:10px; background:#0f1218; color:#fff; font-size:12px; display:none; pointer-events:none; z-index:2; }
    .inc-b .b:hover::after { display:block; } .inc-b .b:nth-child(-n+5):hover::after { left:0; transform:none; } .inc-b .b:nth-last-child(-n+5):hover::after { left:auto; right:0; transform:none; }
    .inc-x { display:grid; grid-template-columns:repeat(24, minmax(0,1fr)); gap:3px; margin-left:34px; } .inc-x span { font-size:11px; color:var(--halcyon-muted); white-space:nowrap; }
    .inc-w { height:130px; display:grid; place-items:center; color:var(--halcyon-muted); font-size:13px; }
    /* the Adaptive card: your picture with readings pinned on it */
    .pic { position:relative; container-type:inline-size; border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); }
    .pic img { display:block; width:100%; height:auto; } .pic-wait { aspect-ratio:16 / 9; }
    .pic img { object-position:var(--pf, 50% 50%); } .pic.cv img { object-fit:cover; } .pic.ph img { height:var(--ph); } .pic.dim img { filter:brightness(calc(1 - var(--pd) / 100)); }
    .pic.fb::after, .pic.ft::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(var(--fd), transparent 35%, var(--halcyon-surface, var(--card-background-color, #000)) 100%); }
    .pic.fb { --fd:180deg; } .pic.ft { --fd:0deg; } .pic .pin { z-index:1; }
    .pic.s-banner { border-radius:0; margin-inline:calc(var(--pp) * -1); } .pic.s-banner:first-child { margin-top:calc(var(--pp) * -1); } .pic.s-banner img { aspect-ratio:21 / 9; }
    .pic.s-framed { box-shadow:0 10px 30px rgba(0,0,0,.22); } .pic.s-framed img { aspect-ratio:16 / 9; }
    .pic.s-arch, .pic.s-round { width:62%; margin-inline:auto; } .pic.s-arch { border-radius:999px 999px calc(8px * var(--halcyon-round, 1)) calc(8px * var(--halcyon-round, 1)); } .pic.s-arch img { aspect-ratio:3 / 4; }
    .pic.s-round { border-radius:50%; } .pic.s-round img { aspect-ratio:1 / 1; }
    .ctl.pbg { position:relative; min-height:var(--ph, 480px); } .ctl.pbg > .pic { position:absolute; inset:0; z-index:0; border-radius:0; background:none; } .ctl.pbg > .pic img { width:100%; height:100%; aspect-ratio:auto; }
    .ctl.pbg > :not(.pic) { position:relative; z-index:1; } .ctl.pbg > .sec { margin-top:auto; }
    .pin { position:absolute; transform:translate(calc(var(--px, 50) * -1%), calc(var(--py, 50) * -1%)); display:inline-flex; align-items:center; gap:.4em; max-width:60%; padding:.3em .7em; border-radius:99px; white-space:nowrap;
      background:rgba(15,18,24,.66); color:#fff; font-size:clamp(10px, 3.4cqi, 13px); line-height:1.2; box-shadow:0 1px 6px rgba(0,0,0,.25); --mdc-icon-size:1.25em; }
    .pin small { font-size:.92em; opacity:.85; overflow:hidden; text-overflow:ellipsis; } .pin b { font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; }
    .pin b i { font-style:normal; font-weight:500; opacity:.8; } .pin.icon { padding:.45em; } .pin.icon ha-state-icon, .pin.icon ha-icon { --mdc-icon-size:1.4em; }
    /* the Adaptive card: More folded under one line, and a ventilation unit's air flow */
    .fold { display:flex; align-items:center; gap:8px; width:100%; padding:4px 2px; font-size:13px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted); }
    .fold small { min-width:20px; padding:1px 7px; box-sizing:border-box; border-radius:99px; background:rgba(127,127,127,.16); font-size:11.5px; text-align:center; } .fold ha-icon { margin-left:auto; --mdc-icon-size:18px; }
    .mo .lks { margin-top:8px; } .mo .lk { padding:8px 10px; } .mo .lk .ic { width:32px; height:32px; --mdc-icon-size:18px; }
    .ventw { container-type:inline-size; }
    .vent { display:grid; grid-template-columns:minmax(0,1fr) 16px minmax(84px,.9fr) 16px minmax(0,1fr); grid-template-rows:auto auto; gap:8px 4px; align-items:center; }
    .vent .vp { display:flex; flex-direction:column; gap:2px; min-width:0; padding:10px 12px; text-align:left; border-radius:calc(16px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--c) 20%, var(--halcyon-surface-2, rgba(127,127,127,.14))); }
    .vent .vp small { font-size:12px; color:var(--halcyon-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .vent .vp b { font-size:20px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; white-space:nowrap; } .vent .vp b i { font-style:normal; font-size:13px; opacity:.8; margin-left:1px; }
    .vent .vp.none { visibility:hidden; } .vent .cold { --c:#6fb6ff; } .vent .warm { --c:#ffb36b; }
    .vent .ar { display:grid; place-items:center; color:var(--halcyon-muted); --mdc-icon-size:16px; }
    .vent .vu { grid-column:3; grid-row:1 / 3; align-self:stretch; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; padding:10px; text-align:center;
      border-radius:calc(18px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 14%, var(--halcyon-surface-2, rgba(127,127,127,.14))); }
    .vent .vu ha-icon { --mdc-icon-size:22px; color:var(--halcyon-accent, var(--primary-color)); } .vent .vu b { font-size:22px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; }
    .vent .vu small { font-size:11.5px; line-height:1.25; color:var(--halcyon-muted); max-width:96px; }
    .vent .outdoor { grid-area:1 / 1; } .vent .a1 { grid-area:1 / 2; } .vent .a2 { grid-area:1 / 4; } .vent .supply { grid-area:1 / 5; }
    .vent .exhaust { grid-area:2 / 1; } .vent .a3 { grid-area:2 / 2; } .vent .a4 { grid-area:2 / 4; } .vent .extract { grid-area:2 / 5; }
    @container (max-width:400px) { .vent { grid-template-columns:minmax(0,1fr) 12px minmax(64px,.8fr) 12px minmax(0,1fr); gap:6px 2px; } .vent .vp { padding:8px 9px; } .vent .vp b { font-size:17px; }
      .vent .vu { padding:8px 6px; } .vent .vu b { font-size:19px; } .vent .ar { --mdc-icon-size:13px; } }
    .ctl { --pp:calc(clamp(16px, 1.2cqi + 12px, 20px) * var(--halcyon-pad, 1)); box-sizing:border-box; padding:var(--pp); display:flex; flex-direction:column; gap:calc(18px * var(--halcyon-gap, 1)); }
    button { font:inherit; color:inherit; border:0; background:none; cursor:pointer; padding:0; -webkit-tap-highlight-color:transparent; }
    button:disabled { opacity:.4; cursor:default; }
    .hd { display:flex; align-items:center; gap:12px; }
    .ap { width:48px; height:48px; flex:none; border-radius:calc(15px * var(--halcyon-round, 1)); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:var(--halcyon-muted); --mdc-icon-size:26px; }
    .ap.on { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 16%, transparent); color:var(--halcyon-accent, var(--primary-color)); }
    .tt { flex:1; min-width:0; display:flex; flex-direction:column; }
    .tt small, .tt span { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .tt b { font-size:21px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); letter-spacing:-.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .pw, .x { width:42px; height:42px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:20px; }
    .pw.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); } .x { background:transparent; color:var(--halcyon-muted); }
    .rbars { display:flex; flex-direction:column; gap:8px; }
    .lks { display:flex; flex-direction:column; gap:8px; }
    .grps { display:flex; flex-direction:column; gap:12px; }
    .grp { padding:14px; border-radius:calc(18px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 5%, transparent); display:flex; flex-direction:column; gap:10px; }
    .grp.down { box-shadow:inset 0 0 0 1px color-mix(in srgb, #ff7a90 50%, transparent); }
    .gh { display:flex; align-items:center; gap:12px; width:100%; text-align:left; }
    .gh .ic { flex:none; width:38px; height:38px; display:grid; place-items:center; border-radius:calc(12px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 9%, transparent); --mdc-icon-size:20px; }
    .gh .tx { flex:1; min-width:0; display:flex; flex-direction:column; } .gh b { font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .gh small { font-size:12.5px; }
    .gh .dot { width:8px; height:8px; border-radius:50%; flex:none; } .gh .dot.ok { background:var(--success-color, #3ec46d); box-shadow:0 0 0 3px color-mix(in srgb, var(--success-color, #3ec46d) 25%, transparent); } .gh .dot.bad { background:#ff7a90; } .gh .dot.idle { background:color-mix(in srgb, currentColor 30%, transparent); }
    .grp .rb { background:none; padding:4px 2px; }
    .lk { display:flex; align-items:center; gap:12px; width:100%; padding:10px 12px; box-sizing:border-box; text-align:left; border-radius:calc(14px * var(--halcyon-round, 1));
      background:color-mix(in srgb, currentColor 5%, transparent); }
    .lk .ic { flex:none; width:38px; height:38px; display:grid; place-items:center; border-radius:calc(12px * var(--halcyon-round, 1)); background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); --mdc-icon-size:20px; }
    .lk .ic.off { background:color-mix(in srgb, currentColor 8%, transparent); color:inherit; }
    .lk .ic.up { background:color-mix(in srgb, #ffb36b 22%, transparent); color:#ffb36b; } .lk .ic.ok { background:color-mix(in srgb, var(--success-color, #3ec46d) 20%, transparent); color:var(--success-color, #3ec46d); }
    .lk .tx { flex:1; min-width:0; display:flex; flex-direction:column; } .lk .tx b { font-size:14.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .lk .tx small { font-size:12.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .lk .dot { width:8px; height:8px; border-radius:50%; flex:none; } .lk .dot.ok { background:var(--success-color, #3ec46d); } .lk .dot.bad { background:#ffb36b; }
    .lk .chev { flex:none; opacity:.5; --mdc-icon-size:18px; } .lk.none { cursor:default; }
    .rk { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:2px; counter-reset:rk; }
    .rk li { counter-increment:rk; display:grid; grid-template-columns:22px minmax(0, 1.4fr) minmax(40px, 1fr) auto; align-items:center; gap:10px; padding:7px 4px; font-size:13.5px; }
    .rk li::before { content:counter(rk); font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); text-align:right; }
    .rk li > span:first-of-type { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .rk b { font-variant-numeric:tabular-nums; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .rk .br { height:5px; border-radius:3px; background:color-mix(in srgb, currentColor 10%, transparent); overflow:hidden; } .rk .br em { display:block; height:100%; background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); border-radius:3px; }
    .rk-none { font-size:13.5px; padding:6px 2px; }
    .rb { display:grid; grid-template-columns:minmax(0, 1fr) minmax(60px, 1.2fr) auto; align-items:center; gap:12px; width:100%; padding:10px 14px; box-sizing:border-box; text-align:left;
      border-radius:calc(14px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 5%, transparent); font-size:14.5px; }
    @container style(--halcyon-style: glass) or style(--halcyon-style: mono) or style(--halcyon-style: mission) or style(--halcyon-style: tactile) or style(--halcyon-style: dot) or style(--halcyon-style: monochrome) or style(--halcyon-style: minimal) or style(--halcyon-style: condensed) { .rbars.slim .br em { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)) !important; } .rbars.slim .warn .br em { background:#ffb36b !important; } }
    .rbars.slim { gap:8px; } .rbars.slim .rb { grid-template-columns:92px minmax(0, 1fr) 44px; gap:10px; padding:0; background:none; font-size:13.5px; border-radius:0; }
    .rbars.slim .rb > span:first-child { color:var(--halcyon-muted, var(--secondary-text-color)); } .rbars.slim .rb b { text-align:right; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .rbars.slim .rb:has(.pr) { grid-template-columns:92px minmax(0, 1fr) 44px 34px; } .rb .pr { width:34px; height:34px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:18px; }
    .rb > span:first-child { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .rb b { font-variant-numeric:tabular-nums; white-space:nowrap; }
    .rb .br { height:6px; border-radius:3px; background:color-mix(in srgb, currentColor 10%, transparent); overflow:hidden; }
    .rb .br em { display:block; height:100%; border-radius:3px; background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); } .rb.warn .br em { background:#ffb36b; } .rb.warn b { color:#ffb36b; }
    ${TIP_CSS}
    div.big { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:2px 4px; } /* the big number row only: icons and logos also carry the class big */
    div.big > div { text-align:center; display:flex; flex-direction:column; }
    div.big b { font-size:60px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); letter-spacing:-.04em; line-height:1; font-variant-numeric:tabular-nums; } .big b small { font-size:18px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); line-height:0; color:var(--halcyon-muted); margin-left:2px; }
    div.big span { font-size:13.5px; color:var(--halcyon-muted); margin-top:6px; } .big.dim b { color:var(--halcyon-muted); }
    .tk { width:52px; height:52px; flex:none; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); --mdc-icon-size:22px; transition:transform .1s; }
    .big .tk { width:58px; height:58px; --mdc-icon-size:26px; } .tk:active, .chips button:active, .acts button:active { transform:scale(.94); }
    ${BENTO_CSS}
    .sec > small { display:block; font-size:12.5px; color:var(--halcyon-muted); margin:0 0 8px 2px; }
    h3.sh { margin:0 2px; font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    .stp { display:flex; align-items:center; gap:14px; } .stp b { min-width:64px; text-align:center; font-size:20px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; }
    .stp b small { font-size:13px; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); margin-left:4px; color:var(--halcyon-muted); }
    .chips { display:flex; flex-wrap:wrap; gap:8px; }
    .chips button { display:inline-flex; align-items:center; gap:7px; min-height:42px; padding:0 15px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); font-size:14.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:18px; }
    .chips button.cur { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    /* a vacuum's rooms: equal columns, with the corners of the buttons under them */
    .chips.even { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(140px, 100%), 1fr)); }
    .chips.even button { justify-content:center; min-width:0; min-height:48px; padding:6px 10px; line-height:1.2; overflow-wrap:break-word; border-radius:calc(16px * var(--halcyon-round, 1)); }
    .chips.even ha-icon { flex:none; }
    .chips .did { flex:none; color:color-mix(in srgb, var(--halcyon-green, var(--success-color, #2e9e5b)) 70%, var(--halcyon-text, var(--primary-text-color))); } .chips .cur .did { color:inherit; }
    .acts { display:grid; grid-template-columns:2fr 1fr 1fr; gap:8px; } .acts.four { grid-template-columns:1.5fr 1fr 1fr 1fr; } .acts[aria-disabled] { opacity:.4; pointer-events:none; }
    .acts button { display:flex; align-items:center; justify-content:center; gap:8px; height:52px; border-radius:calc(16px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.14)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); font-size:14.5px; --mdc-icon-size:20px; }
    .ttl { display:flex; align-items:center; justify-content:space-between; gap:12px; } .ttl b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    .hd .pill { margin-left:auto; align-self:center; } .ttl .pill, .hd .pill { flex:none; height:32px; padding:0 14px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); font-size:13.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .ttl .pill.on, .hd .pill.on { background:color-mix(in srgb, var(--halcyon-green, #3ec46d) 16%, transparent); color:var(--halcyon-green, #3ec46d); }
    .acts.one { grid-template-columns:1fr; }
    /* the ad blocking page */
    .pi-t { display:flex; align-items:center; justify-content:space-between; gap:12px; } .pi-w { font-size:15px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-accent, var(--primary-color)); font-variant-numeric:tabular-nums; }
    .pi-w.bad { color:var(--halcyon-red, #ff7a90); } .pi-note { font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .pi-none { padding:12px 14px; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); font-size:13.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .pc { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); border-radius:calc(22px * var(--halcyon-round, 1)); padding:18px 18px 14px; display:flex; flex-direction:column; gap:14px; }
    .pc-big { display:flex; align-items:baseline; gap:6px; } .pc-big b { font-size:clamp(38px, 10.5cqi, 44px); font-weight:calc(700 + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; line-height:1; font-variant-numeric:tabular-nums; }
    .pc-big span { font-size:15px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .pc-meta { display:flex; align-items:center; gap:10px; height:26px; margin-top:8px; overflow:hidden; white-space:nowrap; font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .pc-meta b { color:var(--halcyon-text, var(--primary-text-color)); font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    .pc-meta em { font-style:normal; font-size:12.5px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); padding:3px 9px; border-radius:999px; background:color-mix(in srgb, #ffb36b 14%, transparent); color:#ffb36b; }
    .pc-chart { display:grid; grid-template-columns:36px 1fr; grid-template-rows:180px 26px; column-gap:8px; }
    .pc-grid { display:flex; flex-direction:column; justify-content:space-between; font-size:11px; text-align:right; color:var(--halcyon-muted, var(--secondary-text-color)); font-variant-numeric:tabular-nums; }
    .pc-bars, .pc-x { grid-column:2; display:grid; grid-template-columns:repeat(24, minmax(0, 1fr)); gap:clamp(2px, .6vw, 6px); align-items:end; }
    .pcb { height:100%; display:flex; align-items:flex-end; } .pcb i { display:block; width:100%; border-radius:6px 6px 2px 2px;
      background:linear-gradient(to top, #ff7a90 0 var(--bl), color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 55%, transparent) var(--bl) 100%); }
    .pcb.now i { background:linear-gradient(to top, #ff7a90 0 var(--bl), var(--halcyon-accent, var(--primary-color)) var(--bl) 100%); }
    .pc-x { line-height:16px; } .pc-x span { font-size:11.5px; white-space:nowrap; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .pc-legend { display:flex; gap:16px; font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); } .pc-legend span { display:flex; align-items:center; gap:6px; }
    .pc-legend i { width:9px; height:9px; border-radius:3px; } .pc-legend .d { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 55%, transparent); } .pc-legend .b { background:#ff7a90; }
    .ptwo { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 250px), 1fr)); gap:18px; } .ptwo section { display:flex; flex-direction:column; gap:10px; min-width:0; }
    .pl { display:flex; flex-direction:column; gap:6px; }
    .pr, .pd, .pk { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); border-radius:calc(14px * var(--halcyon-round, 1)); font-size:13.5px; align-items:center; }
    .pr { display:grid; grid-template-columns:18px minmax(0, 1fr) 60px 44px; gap:10px; padding:9px 12px; } .pr > i { font-style:normal; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); font-variant-numeric:tabular-nums; }
    .pr > span:first-of-type { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .pr > b, .pd > b, .pk > b { text-align:right; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; }
    .pr .br, .pd .br { height:6px; border-radius:999px; overflow:hidden; background:color-mix(in srgb, currentColor 7%, transparent); } .pr .br em, .pd .br em { display:block; height:100%; border-radius:inherit; }
    .pd { display:grid; grid-template-columns:10px minmax(0, 1.4fr) minmax(30px, 1fr) 44px; gap:10px; padding:calc(10px * var(--halcyon-pad, 1)) calc(14px * var(--halcyon-pad, 1)); border-radius:calc(16px * var(--halcyon-round, 1)); }
    .pd .dot { width:10px; height:10px; border-radius:50%; } .pd .n { display:flex; flex-direction:column; min-width:0; }
    .pd .n b { font-size:14px; font-weight:calc(620 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .pd .n small { font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .pd > b { font-size:14px; }
    .pstack { display:flex; gap:3px; height:14px; border-radius:999px; overflow:hidden; } .pstack i { min-width:3px; }
    .pk { display:flex; gap:10px; padding:9px 14px; } .pk > i { width:10px; height:10px; border-radius:3px; flex:none; } .pk > span { flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .pw-d { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); border-radius:calc(16px * var(--halcyon-round, 1)); padding:12px 14px; display:flex; flex-direction:column; gap:8px; }
    .pw-h { display:flex; flex-direction:column; } .pw-h b { font-size:14.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .pw-h small { font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .pw-k { display:flex; flex-wrap:wrap; gap:6px; } .pw-k span { font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .pw-k i { font-style:normal; font-size:12.5px; padding:4px 10px; border-radius:999px; background:color-mix(in srgb, var(--halcyon-green, #7ee2a8) 12%, transparent); color:var(--halcyon-green, #7ee2a8); }
    .pw-k i.new { background:color-mix(in srgb, #ff7a90 16%, transparent); color:#ff7a90; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    @container (max-width: 420px) { .pr { grid-template-columns:18px minmax(0, 1fr) 44px; } .pr .br { display:none; } .pc-chart { grid-template-rows:150px 26px; } } .acts.one .pri:disabled { opacity:1; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .more { display:flex; align-items:center; justify-content:center; gap:8px; height:44px; border-radius:calc(14px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:18px; }
    .acts .pri { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .pcam { position:relative; display:block; width:100%; aspect-ratio:16/9; border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; background:#000; cursor:pointer; }
    .pcam img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; pointer-events:none; }
    /* TV: what is on, on the app's colours */
    .tvh { position:relative; box-sizing:border-box; display:flex; align-items:center; gap:14px; width:100%; padding:16px; border-radius:calc(22px * var(--halcyon-round, 1)); overflow:hidden; color:#fff; text-align:left; font:inherit;
      background:var(--hx-g, none), var(--c2, #5b4fe0); box-shadow:inset 0 1px 0 rgba(255,255,255,.22); }
    .tvh::before { content:""; position:absolute; inset:0; background:radial-gradient(110% 80% at 85% 0%, rgba(255,255,255,.26), transparent 60%); pointer-events:none; }
    .tvh > * { position:relative; }
    .tvh.off { cursor:pointer; color:inherit; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); box-shadow:none; } .tvh.off::before { display:none; } .tvh.off .tvh-ic { background:color-mix(in srgb, currentColor 10%, transparent); }
    .tvh-ic { flex:none; width:54px; height:54px; border-radius:calc(17px * var(--halcyon-round, 1)); display:grid; place-items:center; background:rgba(255,255,255,.22); --mdc-icon-size:30px; }
    .tvh-t { display:flex; flex-direction:column; min-width:0; }
    .tvh-t small { font-size:12.5px; opacity:.85; } .tvh-t b { font-size:21px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); letter-spacing:-.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .tvh-t span { font-size:13px; opacity:.88; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .tvh.now { flex-direction:column; align-items:stretch; gap:12px; }
    .tvh-t b.two { white-space:normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; font-size:19px; line-height:1.2; }
    .tvh-bg { position:absolute !important; inset:-20px; background-size:cover; background-position:center; filter:blur(22px) saturate(1.3); opacity:.55; }
    .tvh-row { display:flex; align-items:center; gap:14px; min-width:0; }
    .tvh-row img { width:64px; height:64px; border-radius:calc(14px * var(--halcyon-round, 1)); object-fit:cover; flex:none; box-shadow:0 6px 18px rgba(0,0,0,.35); }
    .tvh-prog { height:4px; border-radius:calc(4px * var(--halcyon-round, 1)); background:rgba(255,255,255,.25); overflow:hidden; } .tvh-prog i { display:block; height:100%; background:#fff; border-radius:inherit; }
    .tvh-times { display:flex; justify-content:space-between; font-size:11px; opacity:.85; margin-top:-6px; font-variant-numeric:tabular-nums; }
    .tvh-ctl { display:flex; align-items:center; justify-content:center; gap:14px; margin-top:2px; }
    .tc { width:44px; height:44px; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; color:#fff; background:rgba(255,255,255,.16); --mdc-icon-size:24px; }
    .tc:active { transform:scale(.9); background:rgba(255,255,255,.3); }
    .tc.sm { width:38px; height:38px; background:transparent; --mdc-icon-size:22px; }
    .tc.big { width:58px; height:58px; background:#fff; color:#15182a; --mdc-icon-size:32px; box-shadow:0 6px 18px rgba(0,0,0,.28); display:grid; place-items:center; place-content:center; padding:0; gap:0; } /* (not the .big row above) */
    .lg { display:grid; place-items:center; width:34px; height:34px; border-radius:calc(10px * var(--halcyon-round, 1)); background:#fff; box-shadow:0 2px 8px rgba(0,0,0,.18); flex:none; }
    .lg svg { width:24px; } .lg.img { background:#11131a; overflow:hidden; } .lg.img img { width:100%; height:100%; object-fit:cover; }
    .lg.big { width:54px; height:54px; border-radius:calc(17px * var(--halcyon-round, 1)); } .lg.big svg { width:36px; }
    /* TV: the apps as coloured tiles */
    .tva { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; }
    .tva button { position:relative; display:flex; flex-direction:column; align-items:flex-start; gap:6px; padding:12px; border-radius:calc(18px * var(--halcyon-round, 1)); color:#fff; text-align:left; font:inherit; overflow:hidden;
      background:var(--hx-g, none), var(--c2); box-shadow:inset 0 1px 0 rgba(255,255,255,.22); --mdc-icon-size:24px; }
    .tva button:active { transform:scale(.96); }
    .tva button b { font-size:14px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; }
    .tva button em { position:absolute; top:10px; right:10px; font-style:normal; font-size:10.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); padding:2px 7px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:rgba(255,255,255,.28); }
    .tva button.cur { box-shadow:inset 0 0 0 2px rgba(255,255,255,.75); }
    .tva .more { height:auto; flex-direction:column; align-items:flex-start; justify-content:flex-start; font-size:inherit; background:var(--halcyon-surface-2, rgba(127,127,127,.14)); color:inherit; box-shadow:none; } .tva .more ha-icon { color:var(--halcyon-muted, var(--secondary-text-color)); }
    .more[data-act="more"], .tva .more { display:var(--halcyon-simple, flex); } /* simple mode: no link to settings */
    .tva button:disabled { opacity:.4; pointer-events:none; filter:saturate(.6); }
    .apps button { min-height:40px; } .apps ha-icon { --mdc-icon-size:18px; }
    /* TV: the remote in a panel of its own, the OK key lit */
    .tvr { display:flex; flex-direction:column; align-items:center; gap:16px; padding:18px 16px 16px; border-radius:calc(24px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .tvr.off { opacity:.55; }
    .tk:active { transform:scale(.9); background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 22%, transparent); }
    .dpad { --dp:196px; position:relative; width:var(--dp); height:var(--dp); flex:none; border-radius:var(--halcyon-circle, 50%);
      background:radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--halcyon-hi, #fff) 12%, var(--halcyon-surface-2, #262b3a)), color-mix(in srgb, var(--halcyon-surface, #151927) 80%, transparent) 75%);
      box-shadow:inset 0 1px 0 color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent), 0 10px 30px color-mix(in srgb, var(--halcyon-lo, #000) 25%, transparent); }
    .dpad .tk { position:absolute; width:56px; height:56px; background:transparent; color:color-mix(in srgb, currentColor 75%, transparent); --mdc-icon-size:30px; }
    .dpad .u { top:6px; left:calc(50% - 28px); } .dpad .d { bottom:6px; left:calc(50% - 28px); } .dpad .l { left:6px; top:calc(50% - 28px); } .dpad .r { right:6px; top:calc(50% - 28px); }
    .dpad .ok { position:absolute; inset:27.6%; margin:0; padding:0; border-radius:var(--halcyon-circle, 50%); display:grid; place-items:center; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-size:15px; letter-spacing:.04em;
      background:var(--hx-g, none), var(--halcyon-ok-1, color-mix(in srgb, var(--halcyon-accent, #8e9dff) 82%, #fff));
      color:var(--halcyon-ok-ink, #0f1222); box-shadow:0 6px 20px color-mix(in srgb, var(--halcyon-accent, #6d6af0) 45%, transparent); }
    .dpad .ok:active { transform:scale(.94); filter:brightness(1.12); }
    @media (max-width:640px) { .dpad { --dp:210px; } } /* the bottom sheet on a phone: a bigger pad for a thumb */
    /* TV: arrows or touchpad, and the keyboard. Drawn from the theme's own parts: the switch is its tab bar, the pad is the
       D-pad's well, the lit parts take the OK key's colour, and the small buttons are the remote's keys */
    .tvm { width:100%; display:flex; align-items:center; justify-content:space-between; gap:10px; }
    .tvm .seg { display:flex; gap:4px; padding:4px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.1));
      box-shadow:var(--halcyon-well-shadow, none); }
    .tvm .seg button { display:flex; align-items:center; gap:6px; min-height:34px; padding:6px 14px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); white-space:nowrap;
      font-family:var(--halcyon-label-font, inherit); font-size:13.5px; text-transform:var(--halcyon-label-case, none); letter-spacing:var(--halcyon-label-spacing, normal);
      color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:17px; }
    .tvm .seg button.on { background:var(--hx-g, none), var(--halcyon-nav-on, var(--halcyon-on, var(--primary-color, #8e9dff))); color:var(--halcyon-nav-on-ink, var(--halcyon-on-ink, var(--halcyon-ink, #fff)));
      box-shadow:var(--halcyon-nav-on-shadow, none); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .tvm .kbb { width:42px; height:42px; flex:none; display:grid; place-items:center; padding:0; border-radius:var(--halcyon-circle, 50%); --mdc-icon-size:21px;
      background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent); }
    .tvm .kbb.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color, #8e9dff)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); box-shadow:var(--halcyon-on-shadow, none); }
    .tpad { position:relative; width:100%; max-width:340px; height:var(--tp-h, 212px); flex:none; overflow:hidden; display:grid; place-items:center; touch-action:none; user-select:none; -webkit-user-select:none;
      border-radius:calc(28px * var(--halcyon-round, 1));
      background:radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--halcyon-hi, #fff) 12%, var(--halcyon-surface-2, #262b3a)), color-mix(in srgb, var(--halcyon-surface, #151927) 80%, transparent) 75%);
      box-shadow:var(--halcyon-well-shadow, inset 0 1px 0 color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent), 0 10px 30px color-mix(in srgb, var(--halcyon-lo, #000) 25%, transparent)); }
    .tpad.off { pointer-events:none; } .tpad:focus { outline:none; } .tpad:focus-visible { box-shadow:inset 0 0 0 2px var(--halcyon-accent, var(--primary-color, #8e9dff)); }
    .tph { display:flex; align-items:center; gap:8px; font-family:var(--halcyon-label-font, inherit); font-size:13px; text-transform:var(--halcyon-label-case, none); letter-spacing:var(--halcyon-label-spacing, normal);
      color:var(--halcyon-muted, var(--secondary-text-color)); pointer-events:none; --mdc-icon-size:20px; transition:opacity .15s; }
    .tpa { position:absolute; --mdc-icon-size:26px; color:color-mix(in srgb, currentColor 28%, transparent); pointer-events:none; transition:color .2s, transform .2s; }
    .tpa.u { top:8px; left:calc(50% - 13px); } .tpa.d { bottom:8px; left:calc(50% - 13px); } .tpa.l { left:10px; top:calc(50% - 13px); } .tpa.r { right:10px; top:calc(50% - 13px); }
    .tpa.hit { color:var(--halcyon-ok-1, color-mix(in srgb, var(--halcyon-accent, #8e9dff) 82%, #fff)); transition:none; }
    .tpa.u.hit { transform:translateY(-3px); } .tpa.d.hit { transform:translateY(3px); } .tpa.l.hit { transform:translateX(-3px); } .tpa.r.hit { transform:translateX(3px); }
    .tpd { position:absolute; left:-30px; top:-30px; width:60px; height:60px; border-radius:var(--halcyon-circle, 50%); pointer-events:none; opacity:0; transition:opacity .15s;
      background:radial-gradient(circle, color-mix(in srgb, var(--halcyon-ok-1, var(--halcyon-accent, #8e9dff)) 60%, transparent), transparent 70%); }
    .tpad.down .tpd { opacity:1; } .tpad.down .tph { opacity:.3; }
    .tpad.hit .tpd { opacity:1; transform-origin:center; background:radial-gradient(circle, var(--halcyon-ok-1, var(--halcyon-accent, #8e9dff)), transparent 72%); }
    @media (max-width:640px) { .tpad { --tp-h:232px; } }
    .tvk { width:100%; display:flex; align-items:center; gap:8px; }
    .tvk label { flex:1; min-width:0; display:flex; }
    .tvk input { flex:1; min-width:0; height:44px; box-sizing:border-box; padding:0 14px; border:0; outline:none; font:inherit; font-size:15px; color:var(--halcyon-text, inherit);
      border-radius:calc(14px * var(--halcyon-round, 1)); background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent);
      box-shadow:var(--halcyon-well-shadow, inset 0 0 0 var(--halcyon-line-width, 1px) var(--halcyon-line, color-mix(in srgb, currentColor 10%, transparent))); }
    .tvk input::placeholder { color:var(--halcyon-muted, var(--secondary-text-color)); }
    .tvk input:focus { box-shadow:inset 0 0 0 2px var(--halcyon-accent, var(--primary-color, #8e9dff)); }
    .tvk .tk { width:44px; height:44px; flex:none; background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent); --mdc-icon-size:21px; }
    .tvk .tk.go { background:var(--hx-g, none), var(--halcyon-ok-1, color-mix(in srgb, var(--halcyon-accent, #8e9dff) 82%, #fff)); color:var(--halcyon-ok-ink, #0f1222); }
    .tvm .kbb.need:not(.on) { color:var(--halcyon-muted, var(--secondary-text-color)); }
    .tvk-need { width:100%; box-sizing:border-box; display:flex; gap:10px; padding:12px 14px; border-radius:calc(16px * var(--halcyon-round, 1)); --mdc-icon-size:20px;
      background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent); box-shadow:var(--halcyon-well-shadow, none); }
    .tvk-need > ha-icon { flex:none; color:var(--halcyon-accent-text, var(--halcyon-accent, var(--primary-color, #8e9dff))); }
    .tvk-need div { display:flex; flex-direction:column; align-items:flex-start; gap:6px; font-size:13px; line-height:1.4; }
    .tvk-need span { color:var(--halcyon-text-2, var(--secondary-text-color)); }
    .tvk-need button { display:flex; align-items:center; gap:6px; margin-top:2px; padding:7px 12px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:13px; --mdc-icon-size:17px;
      font-weight:calc(600 + var(--halcyon-weight-shift, 0)); background:var(--hx-g, none), var(--halcyon-on, var(--primary-color, #8e9dff)); color:var(--halcyon-on-ink, var(--halcyon-ink, #fff)); }
    .tvk-h { width:100%; margin-top:-8px; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .keys { display:flex; justify-content:center; gap:14px; }
    .keys .tk { width:50px; height:50px; background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent); }
    .keys .tk.muted { background:color-mix(in srgb, #ff7a90 20%, transparent); color:#ff9aac; }
    .vol { width:100%; display:flex; align-items:center; gap:10px; } .vol .tk { width:44px; height:44px; flex:none; background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent); }
    .bar { flex:1; position:relative; height:44px; border-radius:calc(14px * var(--halcyon-round, 1)); overflow:hidden; background:color-mix(in srgb, var(--halcyon-hi, #fff) 6%, transparent); }
    .bar i { position:absolute; inset:0 auto 0 0; width:var(--p); border-radius:inherit; opacity:.9; background:var(--hx-g, none), var(--halcyon-volume, var(--halcyon-accent, #8e9dff)); }
    .bar span { position:absolute; inset:0; display:flex; align-items:center; gap:6px; padding-left:12px; font-size:13.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:18px; color:#fff; text-shadow:0 1px 4px rgba(0,0,0,.35); }
    .bar.off i { display:none; } .bar.off span { color:inherit; text-shadow:none; } .muted { color:var(--halcyon-muted); }
    @media (hover:hover) { .chips button:hover, .tk:hover, .acts button:hover, .pw:hover { filter:brightness(1.12); } }
  `;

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

  class HalcyonPopup extends HTMLElement {
    open(entityId, opts, still) {
      this._id = entityId; opts = opts && typeof opts === "object" ? opts : {};
      const ha = document.querySelector("home-assistant"), hass = ha?.hass, s = hass?.states[entityId];
      if (!hass) return;
      this._h = hass; speak(this);
      const domain = entityId.split(".")[0], kind = (opts.card === "adaptive" ? "control" : opts.card) || (POPUP_CARD[domain] && !(domain === "sensor" && !Number.isFinite(parseFloat(s?.state))) ? POPUP_CARD[domain] : Object.keys(opts).length ? "control" : null);
      if (!this.shadowRoot) { this.attachShadow({ mode: "open" }); window.__halcyonStyle?.(this); }
      const title = typeof opts.title === "string" && opts.title ? opts.title : s?.attributes.friendly_name || entityId;
      this.shadowRoot.innerHTML = `<style>${POPUP_CSS}</style><dialog aria-label="${esc(title)}"><div class="in" tabindex="-1" autofocus><span class="grab"></span>
        <header>${opts.title_icon ? `<ha-icon class="hi" icon="${esc(opts.title_icon)}"></ha-icon>` : `<ha-state-icon class="hi"></ha-state-icon>`}<span class="tx"><b>${esc(title)}</b><small class="st"></small></span>
          <button class="x" data-act="close" aria-label="${say("close")}"><ha-icon icon="mdi:close"></ha-icon></button></header>
        <div class="body"></div>
        ${opts.footer === false ? "" : `<footer${typeof opts.footer === "string" ? "" : ' class="set"'}><button class="more" data-act="ha"><ha-icon icon="${esc(opts.footer_icon || "mdi:tune-variant")}"></ha-icon>${esc(typeof opts.footer === "string" ? opts.footer : say("popup.all_settings"))}</button></footer>`}</div></dialog>`;
      const body = this.shadowRoot.querySelector(".body");
      if (kind) {
        const card = document.createElement(`halcyon-${kind}-card`);
        const conf = { type: `custom:halcyon-${kind}-card`, more_info: "home-assistant", css: "ha-card { background:none !important; box-shadow:none !important; border:0 !important; backdrop-filter:none !important; } .name, .tx b.disp, .top .tx, .who, .h b { display:none; } .slider { min-height:170px; } .dial { min-height:260px; }" };
        if (kind === "security") conf.alarm = entityId; else if (kind === "agenda") conf.entities = [entityId]; else conf.entity = entityId;
        if (kind === "sensor") conf.hours = 24;
        if (kind === "weather") { conf.detail = true; conf.close = true; conf.css += " .sw { padding:6px 10px 4px; }"; this.shadowRoot.querySelector("dialog").classList.add("own"); }
        // the pop-up's own options for this entity (any option of the card it shows); its css comes after the pop-up's
        const { type: _t, entity: _e, css: ownCss, footer: _f, footer_icon: _fi, card: _k, title: _ti, title_icon: _tic, subtitle: _su, also, ...more } = opts; Object.assign(conf, more);
        // the Adaptive card brings its own header (room, name, power and close), so the pop-up's own one steps aside
        if (kind === "control") { conf.close = true; conf.css = "ha-card { background:none !important; box-shadow:none !important; border:0 !important; backdrop-filter:none !important; } .ctl { padding:6px 10px 4px; }";
          this.shadowRoot.querySelector("dialog").classList.add("own");
          // its look's background and text colour go on the pop-up itself, since the card inside it is see-through
          const lk = plain(opts.look) ? opts.look : {}, dlg = this.shadowRoot.querySelector("dialog");
          if (typeof lk.background === "string" && lk.background) dlg.style.setProperty("--halcyon-dialog", lk.background);
          if (typeof lk.text === "string" && lk.text) dlg.style.color = lk.text;
          // and its corners, so the pop-up is as round as the card it belongs to (a bottom sheet rounds only its top)
          if (lk.corners != null && Number.isFinite(+lk.corners)) { const r = `${Math.min(64, Math.max(0, +lk.corners))}px`; dlg.style.setProperty("--ha-dialog-border-radius", r); dlg.style.setProperty("--ha-bottom-sheet-border-radius", r); } }
        if (ownCss) conf.css += ownCss;
        card.setConfig(conf); card.style.setProperty("--h", { light: "260px", climate: "360px", sensor: "120px", media: "160px", remote: "420px" }[kind] || "0");
        body.append(card); this._card = card;
        // also: more entities shown the same way, each with its own options ({ entity, name, ... })
        this._more = (Array.isArray(also) ? also : []).filter((x) => x?.entity).map((x) => {
          const c2 = document.createElement(`halcyon-${kind}-card`); c2.setConfig({ ...conf, ...x, type: `custom:halcyon-${kind}-card` });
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
        const line = this.shadowRoot.querySelector(".st"), say = typeof opts.subtitle === "string" ? opts.subtitle : txt;
        if (!this._card) line.setAttribute("aria-live", "polite"); // a pop-up with a card in it: the card says what you changed
        if (line.textContent !== say) line.textContent = say;
        if (this._card) { this._card.hass = h; this._more?.forEach((c) => { c.hass = h; }); }
        else if (this._gen !== st?.last_updated) { this._gen = st?.last_updated; body.innerHTML = this._generic(h, st, domain, txt); body.querySelectorAll("ha-state-icon").forEach((e) => { e.hass = h; e.stateObj = st; }); this._markdown(body, st); }
      };
      this._tick = () => { this._gen = null; tick(); };
      tick(); this._t = setInterval(tick, 400);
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
      const link = a.release_url ? `<a class="pill" href="${esc(a.release_url)}" target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:open-in-new"></ha-icon>${f & 16 ? say("update.read_more") : say("update.notes")}</a>` : "";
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
        customElements.whenDefined("ha-markdown").then(() => this._tick?.());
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
            .then((text) => { this._notes = { v, text: text || say("update.no_notes") }; }, (e) => { this._notes = { v, text: say("update.notes_failed", { error: e?.message || e }) }; })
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
  const popup = (entityId, opts, still) => { if (!entityId) return; if (opts && typeof opts === "object") POPUP_OPTS.set(entityId, opts);
    if (HA_DIALOG.has(entityId.split(".")[0]) && !POPUP_OPTS.has(entityId)) { (document.querySelector("home-assistant") || window).dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId, halcyon: true }, bubbles: true, composed: true })); return; }
    const p = document.createElement("halcyon-popup"); document.body.append(p); p.open(entityId, POPUP_OPTS.get(entityId), still); };

  // Any card can open it: tap_action: { action: fire-dom-event, halcyon_popup: light.kitchen }
  window.addEventListener("ll-custom", (ev) => { if (ev.detail?.halcyon_popup) popup(ev.detail.halcyon_popup, ev.detail.halcyon_popup_options); });
  // Integration option "Use Halcyon pop-ups everywhere": every card's pop-up becomes ours (Home Assistant's stays one tap away)
  let everywhere = false;
  try { everywhere = new URL(import.meta.url).searchParams.get("popups") === "all"; } catch {}
  if (everywhere) window.addEventListener("hass-more-info", (ev) => {
    const d = ev.detail; if (!d?.entityId || d.halcyon || d.view || d.tab) return;
    ev.stopImmediatePropagation(); ev.stopPropagation(); popup(d.entityId);
  }, true);


  // ---------- The visual editor every Halcyon card uses: the card's own form (getConfigForm), made safe for settings the
  // form can't draw. Chips and tiles with their own options ({entity, name, icon}) show by their device and keep those
  // options when you add, remove or reorder; a value richer than its field (a background for each part of the day) gets a
  // YAML box instead of "[object Object]"; a message with a template gets a code box. Empty fields leave the YAML.
  const isTpl = (v) => typeof v === "string" && /\{[{%]/.test(v);
  const idOf = (x) => (typeof x === "string" ? x : x?.entity);
  const plain = (x) => !!x && typeof x === "object" && !Array.isArray(x);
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
  // Options outside a card's own form, shown under "More settings": [label, selector, help, value when left out]
  const OBJ = { object: {} }, TXT = { text: {} }, BOOL = { boolean: {} };
  // Settings that hold a list or a group of values get real fields. A list is rows to add, edit, drag and delete (Home
  // Assistant's object selector with fields); a group is a fold-out of fields, saved as one object. Each field:
  // [name, label, selector, help or required]. Keys a field doesn't show stay as they are.
  const IC = { icon: {} }, NUM = { number: { mode: "box", step: "any" } }, ENT = (domain) => ({ entity: domain ? { domain } : {} });
  // the Adaptive card's own tiles and buttons, which take over from the ones it picks
  const OWN_TILES = [{ type: "expandable", name: "", title: "Your own tiles and buttons", icon: "mdi:view-grid-plus-outline", schema: [
    { name: "tiles", selector: { entity: { multiple: true } } },
    { name: "rows", selector: { entity: { multiple: true, domain: ["select", "input_select", "number", "input_number", "switch", "input_boolean", "light", "fan", "siren", "valve", "lock", "button", "input_button", "scene", "script"] } } }] }];
  const PIC_STYLES = ["inline", "banner", "background", "framed", "arch", "round"], PIC_FADE = ["auto", "none", "bottom", "top"];
  const PIC_FOCUS = ["top-left", "top", "top-right", "left", "center", "right", "bottom-left", "bottom", "bottom-right"];
  const PIN_PCT = { number: { min: 0, max: 100, step: 1, mode: "slider", unit_of_measurement: "%" } };
  const SEL = (...o) => ({ select: { mode: "dropdown", options: o.map(([value, label]) => ({ value, label })) } });
  const LIST = (fields, label_field, description_field) => ({ object: { multiple: true, ...(label_field ? { label_field } : {}), ...(description_field ? { description_field } : {}),
    fields: Object.fromEntries(fields.map(([k, label, selector, req]) => [k, { label, selector, ...(req === true ? { required: true } : {}) }])) } });
  const GROUP = (icon, fields) => ({ group: fields, icon });
  const ROW = (name, label, selector, helper) => ({ name, selector, label, ...(helper ? { helper } : {}) });
  const groupOf = (name, title, g) => ({ type: "expandable", name, title, icon: g.icon, schema: g.group.map(([n, l, sel, help]) => ROW(n, l, sel, typeof help === "string" ? help : undefined)) });
  const KEY_NAMES = { up: "Up", down: "Down", left: "Left", right: "Right", ok: "OK", back: "Back", home: "Home", vol_up: "Volume up", vol_down: "Volume down", mute: "Mute", play_pause: "Play and pause" };
  const BLOCK = {
    buttons: LIST([["name", "Name", TXT], ["icon", "Icon", IC], ["tap_action", "What it does", { ui_action: { actions: ["perform-action", "toggle", "more-info", "navigate", "url"] } }],
      ["when", "Only while it is", { text: { multiple: true } }, "Such as cleaning, or docked and idle. Empty: always."], ["when_entity", "Check this device", ENT(), "Empty: the card's entity."],
      ["done", "Done mark", { object: { fields: { entity: { label: "Device or reading", selector: ENT() }, state: { label: "While it is", selector: TXT } } } }],
      ["action", "Or an action by name", TXT, "The older way, such as pi_hole.disable, with Data below."], ["entity", "Device or reading", ENT()], ["data", "Data", OBJ], ["visibility", "Show only when", OBJ, "Home Assistant's visibility conditions, such as state, numeric_state or time. Empty: always."]], "name", "action"),
    bars: LIST([["entity", "Reading", ENT(), true], ["name", "Name", TXT], ["min", "Lowest", NUM], ["max", "Highest", NUM], ["warn_below", "Warn below", NUM], ["warn_above", "Warn above", NUM],
      ["color", "Colour", TXT], ["unit", "Unit", TXT], ["visibility", "Show only when", OBJ, "Home Assistant's visibility conditions, such as state, numeric_state or time. Empty: always."]], "name", "entity"),
    alerts: LIST([["entity", "Device or reading", ENT()], ["state", "While it is", TXT], ["above", "When above", NUM], ["below", "When below", NUM], ["title", "Title", TXT], ["text", "Text", TXT],
      ["icon", "Icon", IC], ["color", "Colour", TXT], ["visibility", "Show only when", OBJ, "Home Assistant's visibility conditions, such as state, numeric_state or time. Empty: always."]], "title", "entity"),
    links: LIST([["name", "Name", TXT], ["icon", "Icon", IC], ["entity", "Device or reading", ENT()], ["path", "Page to open", TXT], ["url", "Web address to open", TXT], ["foot", "Note", TXT], ["status", "Status", TXT], ["visibility", "Show only when", OBJ, "Home Assistant's visibility conditions, such as state, numeric_state or time. Empty: always."]], "name", "entity"),
    lists: LIST([["source", "From", SEL(["sensor", "A sensor's attribute"], ["pihole", "Pi-hole"])], ["entity", "Reading", ENT()], ["attribute", "Which detail of it", TXT],
      ["list", "Pi-hole list", SEL(["blocked", "Blocked most"], ["domains", "Asked for most"], ["clients", "Busiest devices"])], ["count", "Rows", NUM], ["title", "Title", TXT], ["visibility", "Show only when", OBJ, "Home Assistant's visibility conditions, such as state, numeric_state or time. Empty: always."]], "title", "entity"),
    groups: LIST([["name", "Name", TXT], ["icon", "Icon", IC], ["entity", "Device or reading", ENT()], ["text", "Line under the name", TXT], ["text_entity", "Value for {value}", ENT()],
      ["off_text", "When it is down", TXT], ["bars", "Bars", OBJ], ["visibility", "Show only when", OBJ, "Home Assistant's visibility conditions, such as state, numeric_state or time. Empty: always."]], "name", "entity"),
    ok: GROUP("mdi:check-circle-outline", [["title", "Title", TXT, "Empty: All good."], ["text", "Text", TXT], ["icon", "Icon", IC], ["color", "Colour", TXT]]),
  };
  const OPT = {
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
  const hex6 = (v) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(v ?? "").trim()) || /^#?([0-9a-f]{3})$/i.exec(String(v ?? "").trim()); if (!m) return null;
    const h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1]; return "#" + h.toLowerCase(); };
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
  // the kinds of device that have a colour of their own on the Room and Devices cards: field, label, default, help, classes
  const KINDS = [
    ["kind_climate", "Heating and cooling", "#1d727a", "Thermostats and air conditioners", ["climate"]],
    ["kind_fan", "Fans and air", "#257450", "Fans, purifiers and humidifiers", ["fan", "humidifier"]],
    ["kind_vacuum", "Vacuums and mowers", "#3a6aa6", "Also valves", ["vacuum", "lawn_mower", "valve"]],
    ["kind_media", "TV and media", "#a84a63", "TVs, speakers and players", ["media_player"]],
    ["kind_lock", "Locks and doors", "#a5512f", "Locks and door sensors", ["lock", "binary_sensor"]],
  ];
  const LOOK = [
    ["Colours", "mdi:palette-outline", [
      ["accent", "Accent", COL, "Buttons, bars, and tiles that are on"],
      ["accent_ink", "Text on the accent", COL, "Readable on the accent unless you pick one"],
      ["background", "Card background", COL],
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
  const LOOK_DEF = { gradients: "theme", roundness: 100, padding: 100, spacing: 100, scale: 100, shadow: "theme", font: "theme", weight: "0" };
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
        if (sel.text && !sel.text.multiple && isTpl(v)) return { ...f, selector: { template: {} } };
        return f;
      });
      const schema = adapt(form.schema);
      // Style: what the card looks like, shown as it is now (the theme's colours where nothing is set)
      const now = this._lookNow(), look = { ...LOOK_DEF, ...now };
      const pal = ["accent", "background", "tiles", "text", "secondary", "border"].map((k) => now[k]).filter(Boolean);
      for (const [k, v] of Object.entries(c.look || {})) look[k] = k === "weight" ? String(v) : v;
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
      schema.push({ type: "expandable", name: "look", title: "Style", icon: "mdi:brush-variant", schema: [
        // colours two to a row (Home Assistant's grid wraps them to one on a narrow screen)
        { name: "preset", selector: { select: { mode: "dropdown", options: [{ value: "", label: "Keep as it is" }, ...Object.entries(PRESETS).map(([value, [label]]) => ({ value, label }))] } } },
        ...LOOK.map(([title, icon, fields]) => [title, icon, fields.filter(([name]) => name in (c.look || {}) || (!noLook.includes(name) && (!name.startsWith("kind_") || (this.card.kindColors && (name.endsWith("_off") || c.colors !== false)))) || (name === "accent" && c.color) || (name === "accent_ink" && c.color_ink))])
          .filter(([, , fields]) => fields.length).map(([title, icon, fields]) => { const f = fields.map(([name, , selector]) => ({ name, selector: selector === COL ? { halcyon_colour: { theme: now[name], palette: pal } } : selector }));
          const grid = (x) => ({ type: "grid", name: "", column_min_width: "196px", schema: x }), reset = { name: GROUP_RESET[title], selector: { boolean: {} } };
          // a card with parts that turn on and off: its colours as the card's own, then on, then off, each pair side by side
          if (title === "Colours" && this.card.hasStates) {
            const pick = (names, labels = {}) => f.filter((x) => names.includes(x.name)).map((x) => ({ ...x, ...(labels[x.name] ? { label: labels[x.name][0], helper: labels[x.name][1] } : {}) }));
            const own = pick(["background", "text", "secondary", "border"]);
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
      if (this._all === undefined) this._all = localStorage.getItem("halcyon-editor-all") === "1";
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
        st.textContent = `
          /* The parts bar: a rounded tray in a solid colour that stays at the top while the form scrolls. The tray's corner is the
             buttons' corner plus its padding, so the two curves sit evenly inside each other. */
          .hx-jump { position: sticky; top: -8px; z-index: 3; display: flex; align-items: center; gap: 4px; overflow-x: auto; scrollbar-width: none;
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
    _mode(all) { this._all = all; localStorage.setItem("halcyon-editor-all", all ? "1" : "0"); this._render(); }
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
        (x.add && admin) || x.link ? `<div>${x.add && admin ? `<a href="/_my_redirect/config_flow_start?domain=${esc(x.add)}" target="_blank" rel="noreferrer">Add the integration</a>` : ""}${x.link ? `<a href="${esc(x.link)}" target="_blank" rel="noreferrer">How to set it up</a>` : ""}</div>` : ""}</div></li>`; }).join("")}</ul>`;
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
        // a group put back: its settings return to the theme's (dropped from what was set, and from what the fields hold)
        for (const [title, key] of Object.entries(GROUP_RESET)) {
          if (!l[key]) continue;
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
  // The layout's own settings in Edit dashboard: no YAML needed
  class HalcyonStrategyEditor extends HTMLElement {
    setConfig(config) { this._c = { ...config }; this._render(); }
    set hass(h) { this._h = h; this._render(); }
    _render() {
      if (!this._h || !this._c) return;
      if (!this._form) {
        this._form = document.createElement("ha-form");
        this._form.computeLabel = (s) => ({ title: "Title", layout: "Layout", columns: "Columns on a wide screen", areas: "Rooms",
          hide: "Leave out", name: "Name in the greeting" })[s.name];
        this._form.computeHelper = (s) => ({ layout: "Home: a greeting and every device, with weather, modes and climate beside them. Rooms: a card for each room.",
          areas: "Shown in this order: drag a room by its handle to move it. Empty: every room. Rooms come from Settings > Areas.", hide: "Devices to keep off the dashboard. Or give a device, an entity or a whole area the label halcyon-hide.",
          name: "Empty: the person who is signed in." })[s.name];
        this._form.addEventListener("value-changed", (ev) => {
          const config = { ...this._c, ...ev.detail.value };
          for (const k of Object.keys(config)) if (config[k] === "" || config[k] == null || (Array.isArray(config[k]) && !config[k].length)) delete config[k];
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
        { name: "areas", selector: { area: { multiple: true, reorder: true } } },
        { name: "hide", selector: { entity: { multiple: true } } },
      ];
      this._form.data = { layout: "rooms", columns: 3, ...this._c, name: this._c.cards?.welcome?.name || "" };
    }
  }
  if (!customElements.get("halcyon-strategy-editor")) customElements.define("halcyon-strategy-editor", HalcyonStrategyEditor);

  class HalcyonDashboardStrategy extends HTMLElement {
    static getConfigElement() { return document.createElement("halcyon-strategy-editor"); }
    static async generate(config, hass) {
      config = { ...config };
      const reg = hass.entities || {}, devs = hass.devices || {}, hide = new Set(config.hide || []);
      const areaOf = (id) => reg[id]?.area_id || devs[reg[id]?.device_id]?.area_id || null;
      // a label named halcyon-hide ("Halcyon hide" too) on an entity, its device or its area; Home Assistant makes the label's ID halcyon_hide
      const off = (x) => (x?.labels || []).some((l) => l.replace(/-/g, "_") === "halcyon_hide");
      for (const id of Object.keys(hass.states)) if (off(reg[id]) || off(devs[reg[id]?.device_id]) || off(hass.areas?.[areaOf(id)])) hide.add(id);
      const visible = (id) => { const e = reg[id]; return !hide.has(id) && hass.states[id] && !(e && (e.hidden || e.entity_category)); };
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
      // garage doors and gates come first: as a cover, and not again as the door sensor of the same device
      const gates = of("cover").filter((id) => ["garage", "gate", "door"].includes(dc(id))), gateDev = new Set(gates.map((id) => reg[id]?.device_id).filter(Boolean));
      const doors = [...gates, ...of("binary_sensor").filter((id) => ["door", "window", "garage_door", "opening"].includes(dc(id)) && !gateDev.has(reg[id]?.device_id))];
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
        return [C("room", { name: a.name, icon: a.icon || ICON[key] || "mdi:home-outline",
          temperature: ents.find((id) => dc(id) === "temperature"), humidity: ents.find((id) => dc(id) === "humidity"), entities: devices, ...half }), ...more].map((c) => (own.has(c) ? c : Object.assign(c, { room: opts })));
      }).filter(Boolean);
      if (!rooms.length) { // no areas yet: one card per kind of device
        for (const [label, icon, d] of [["Lights", "mdi:lightbulb-group-outline", ["light"]], ["Switches", "mdi:toggle-switch-outline", ["switch", "fan", "humidifier"]], ["Blinds and doors", "mdi:window-shutter", ["cover", "lock", "valve"]]]) {
          const e = of(...d).slice(0, 6); if (e.length) rooms.push([C("room", { name: label, icon, entities: e, ...half })]);
        }
      }

      // Blocks the layout is made of. config.sections picks which ones, in what order and how wide; config.cards adds options to them.
      const roomsAll = rooms;
      const B = {
        welcome: () => [C("welcome", { weather, entities: [temps[0], alarm, locks[0]].filter(Boolean), ...full })],
        modes: () => modeSel ? [C("modes", { entity: modeSel, ...full })] : scenes.length ? [C("modes", { entities: scenes, ...full })] : [],
        rooms: (o) => roomsAll.slice(o.from || 0, o.to ?? roomsAll.length).flat(),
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
      if (config.layout === "home" && !config.sections) config = { ...config, sections: HOME };
      const extra = config.cards || {};
      const sections = [];
      for (const sdef of config.sections || DEFAULT) {
        const list = Array.isArray(sdef) ? sdef : sdef.blocks || [];
        const cards = list.flatMap((b) => {
          if (typeof b === "object" && b.type) return [b]; // any card, as written
          const [key, opts] = typeof b === "string" ? [b, {}] : Object.entries(b)[0];
          // the layout's own settings first, then yours from config.cards
          return (B[key]?.(opts || {}) || []).map((c) => { if (own.has(c)) return c; const { room, ...x } = c; return { ...x, ...(opts?.card || {}), ...(extra[key] || {}), ...room }; });
        });
        if (cards.length) sections.push({ type: "grid", ...((sdef.span || 1) > 1 ? { column_span: sdef.span } : {}), ...(sdef.heading ? {} : {}),
          cards: sdef.heading ? [{ type: "heading", heading: sdef.heading, heading_style: "title" }, ...cards] : cards });
      }
      if (config.extra?.length) sections.push({ type: "grid", column_span: 2, cards: config.extra });
      return { title: config.title || "Home", views: [{ title: config.title || "Home", path: "home", icon: "mdi:home-outline", type: "sections", max_columns: config.columns || 3, dense_section_placement: true, sections }] };
    }
  }
  // The same strategy with the Home layout, so it can be picked in Add dashboard without writing any YAML
  class HalcyonHomeStrategy extends HTMLElement {
    static getConfigElement() { return document.createElement("halcyon-strategy-editor"); }
    static async generate(config, hass) { return HalcyonDashboardStrategy.generate({ layout: "home", ...config }, hass); }
  }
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
      `- Theme: ${theme || "default"}, ${h?.themes?.darkMode ? "dark" : "light"}`, `- Page: ${location.pathname}`, `- Halcyon UI off here: ${localStorage.getItem("halcyon-ui-off") ? "yes" : "no"}`, ""];
    for (const c of cards) {
      const ent = [...new Set(c._deps?.() || [])].filter(Boolean).slice(0, 20);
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

  // ---------- Network: download and upload now with a line of the last hours, ping, speed test and data used.
  // detail: true makes it a whole page (a panel view): a range switch, peak and average, the speed test with a Run button,
  // data used, devices online and any extra rows such as Pi-hole.
  const RATE = { "bit/s": 1, "kbit/s": 1e3, "Mbit/s": 1e6, "Gbit/s": 1e9, "B/s": 8, "kB/s": 8e3, "MB/s": 8e6, "GB/s": 8e9,
    "KiB/s": 8192, "MiB/s": 8388608, "GiB/s": 8589934592 };
  const SIZE = { B: 1, kB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1048576, GiB: 1073741824, TiB: 1099511627776 };
  // a speed in bits per second, or in bytes with unit: bytes
  const speed = (bps, bytes) => {
    if (!Number.isFinite(bps)) return ["–", ""];
    const v = bytes ? bps / 8 : bps, u = bytes ? ["B/s", "kB/s", "MB/s", "GB/s"] : ["bit/s", "kbit/s", "Mbit/s", "Gbit/s"];
    let i = 0, n = Math.abs(v);
    while (n >= 1000 && i < 3) { n /= 1000; i++; }
    return [fmt(Math.sign(v) * n, n < 10 && i ? 1 : 0), u[i]];
  };
  const size = (b) => { let i = 0, n = b; const u = ["B", "kB", "MB", "GB", "TB"]; while (n >= 1000 && i < 4) { n /= 1000; i++; } return [fmt(n, n < 10 && i ? 1 : 0), u[i]]; };
  const ago = (t) => { const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };

  class NetworkCard extends HalcyonCard {
    static options = ["hours", "lead", "style", "test_every", "traffic_title", "traffic_note", "entities_title", "entities_path"]; // options it reads that its editor doesn't show
    static getStubConfig(hass) {
      const rates = stub(hass, ["sensor"], (s) => s.attributes.device_class === "data_rate");
      return { type: "custom:halcyon-network-card", download: rates.find((i) => /down|recv|receiv|in\b/i.test(i)) || rates[0], upload: rates.find((i) => /up|sent|send|out\b/i.test(i)) || rates[1] };
    }
    static getConfigForm() {
      const rate = { entity: { domain: "sensor", device_class: "data_rate" } };
      return { schema: [
        { type: "grid", name: "", schema: [{ name: "download", required: true, selector: rate }, { name: "upload", selector: rate }] },
        { name: "name", selector: { text: {} } },
        { type: "grid", name: "", schema: [{ name: "online", selector: { entity: { domain: "binary_sensor" } } }, { name: "latency", selector: { entity: { domain: "sensor" } } }] },
        { type: "grid", name: "", schema: [{ name: "detail", selector: { boolean: {} } }, { name: "bytes", selector: { boolean: {} } }] },
        { type: "expandable", name: "", title: "Speed test", icon: "mdi:speedometer", schema: [{ type: "grid", name: "", schema: [
          { name: "speedtest_download", selector: rate }, { name: "speedtest_upload", selector: rate }, { name: "speedtest_ping", selector: { entity: { domain: "sensor" } } }] }] },
        { type: "expandable", name: "", title: "More rows", icon: "mdi:format-list-bulleted", schema: [
          { name: "data", selector: { entity: { multiple: true, domain: "sensor" } } },
          { name: "devices", selector: { entity: { multiple: true, domain: ["device_tracker", "sensor"] } } },
          { name: "entities", selector: { entity: { multiple: true } } },
        ] },
        { name: "navigation_path", selector: { text: {} } },
      ], computeLabel: (s) => ({ download: "Download now", upload: "Upload now", name: "Name", online: "Internet connection",
        latency: "Ping", speedtest_download: "Download", speedtest_upload: "Upload", speedtest_ping: "Ping",
        data: "Data used", devices: "Devices online", entities: "Other rows",
        detail: "Whole page", bytes: "Show bytes", navigation_path: "Page to open" })[s.name],
      computeHelper: (s) => ({ online: "Optional.", latency: "Optional, in ms.", detail: "Put it in a panel view.", bytes: "MB/s instead of Mbit/s.",
        devices: "Empty: every device the router tracks.", entities: "Such as Pi-hole.", navigation_path: "Opens when tapped, such as your network page." })[s.name] };
    }
    _check(c) { if (!c.download) throw new Error("Pick a download speed sensor"); }
    getGridOptions() { return this._c?.detail ? { columns: "full", rows: "auto" } : { columns: 6, rows: 4, min_columns: 6, min_rows: 3 }; }
    getCardSize() { return this._c?.detail ? 12 : 4; }
    _hours() { return this._range || num(this._c.hours, this._c.detail ? 24 : 6); }
    _trackers() {
      const list = ids(this._c.devices);
      if (list.length) return list;
      return this._pick(["device_tracker"], (s) => s.attributes.source_type === "router");
    }
    _deps() {
      const c = this._c;
      return [c.download, c.upload, c.online, c.latency, c.speedtest_download, c.speedtest_upload, c.speedtest_ping, ...ids(c.data), ...(c.data || []).map((x) => x?.upload).filter(Boolean), ...ids(c.entities), ...this._trackers()].filter(Boolean);
    }
    _extra() { return `${this._hours()}|${this._pts ? this._pts.n : "-"}`; }
    set hass(h) { super.hass = h; const t = Date.now(); if (!this._at || t - this._at > 5 * 60 * 1000) { this._at = t; this._load(); } }
    _bps(id, v) { const s = this._s(id); return num(v ?? s?.state) * (RATE[s?.attributes.unit_of_measurement] ?? 1e6); }
    async _load() {
      const c = this._c, list = [c.download, c.upload].filter(Boolean); if (!list.length || !this._h) return;
      const hours = this._hours(), start = new Date(Date.now() - hours * 3600e3).toISOString(), out = {};
      try {
        // five-minute statistics for a day or less (Home Assistant keeps those for ten days), hourly ones for longer
        for (const period of hours > 48 ? ["hour"] : ["5minute", "hour"]) {
          const r = await this._h.callWS({ type: "recorder/statistics_during_period", start_time: start, statistic_ids: list, period, types: ["mean", "max"] });
          for (const id of list) out[id] = (r[id] || []).map((x) => ({ t: x.start, v: this._bps(id, x.mean), m: this._bps(id, x.max ?? x.mean) })).filter((p) => Number.isFinite(p.v));
          if (list.every((id) => out[id].length >= 3)) break;
        }
        if (list.some((id) => out[id].length < 3)) {
          const hr = await this._h.callWS({ type: "history/history_during_period", start_time: start, entity_ids: list, minimal_response: true, no_attributes: true });
          for (const id of list) out[id] = (hr[id] || []).map((x) => ({ t: (x.lu ?? 0) * 1000, v: this._bps(id, x.s) })).filter((p) => Number.isFinite(p.v)).map((p) => ({ ...p, m: p.v }));
        }
      } catch { /* no history: the card still shows the speeds now */ }
      this._pts = { ...out, n: Date.now() };
      this._paint();
    }
    _act(act, el) {
      if (act === "range") { this._range = num(el.dataset.r, 24); this._pts = null; this._paint(); this._load(); }
      if (act === "period") this._period((this._c.data || []).map(item).filter((x) => x.entity)[num(el.dataset.i, 0)]);
    }
    // a period of data (today, this week): its total in the title, then what came in and what went out, each with its history
    _period(x) {
      if (!x) return;
      if (this._c.more_info === "home-assistant") return super._more(x.entity);
      const b = (id) => { const s = this._s(id), u = s?.attributes.unit_of_measurement; return SIZE[u] ? num(s.state) * SIZE[u] : NaN; };
      const name = x.name || this._name(x.entity), d = b(x.entity), u = x.upload ? b(x.upload) : NaN;
      const t = (Number.isFinite(d) ? d : 0) + (Number.isFinite(u) ? u : 0);
      // as the tiles write them: two decimals under 10, one under 100
      const dec = (v) => { let y = Math.abs(v); while (y >= 1000) y /= 1000; return y < 10 ? 2 : y < 100 ? 1 : 0; };
      const gb = (v) => { const k = ["B", "kB", "MB", "GB", "TB", "PB"]; let i = 0, y = Math.abs(v); while (y >= 1000 && i < k.length - 1) { y /= 1000; i++; } return `${fmt(y, dec(v))} ${k[i]}`; };
      const key = `${x.entity} ${x.upload || ""} ${name}`.toLowerCase(), hours = /month/.test(key) ? 24 * 31 : /week/.test(key) ? 168 : 24;
      const one = (id, v) => { const u = this._s(id)?.attributes.unit_of_measurement; return SIZE[u] ? { format: "bytes", scale: SIZE[u], unit: "", precision: Number.isFinite(v) ? dec(v) : 1 } : {}; };
      popup(x.entity, { card: "sensor", title: name, title_icon: "mdi:swap-vertical", subtitle: Number.isFinite(d) || Number.isFinite(u) ? `${gb(t)} in all` : "", name: "Received", icon: "mdi:arrow-down", hours, ...one(x.entity, d),
        also: x.upload ? [{ entity: x.upload, name: "Sent", icon: "mdi:arrow-up", ...one(x.upload, u) }] : [], footer: false });
    }
    // download and upload as two lines on one scale
    _chart(tall) {
      const c = this._c, d = [...(this._pts?.[c.download] || [])], u = c.upload ? [...(this._pts?.[c.upload] || [])] : [];
      const nowD = this._bps(c.download), nowU = c.upload ? this._bps(c.upload) : NaN;
      if (Number.isFinite(nowD)) d.push({ v: nowD, m: nowD }); if (Number.isFinite(nowU)) u.push({ v: nowU, m: nowU });
      if (d.length < 2) return { svg: "", top: 0, d, u };
      const top = Math.max(1, ...d.map((p) => p.v), ...u.map((p) => p.v)) * 1.12, H = 40;
      const line = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${((i / (pts.length - 1)) * 100).toFixed(2)} ${(H - (p.v / top) * (H - 2)).toFixed(2)}`).join(" ");
      const ld = line(d), lu = u.length > 1 ? line(u) : "";
      const grid = tall ? [0.25, 0.5, 0.75].map((f) => `<path class="g" d="M0 ${(H - f * (H - 2)).toFixed(2)} L100 ${(H - f * (H - 2)).toFixed(2)}" vector-effect="non-scaling-stroke"/>`).join("") : "";
      return { top, d, u, svg: `<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">${grid}<path class="a" d="${ld} L100 ${H} L0 ${H} Z"/>
        ${lu ? `<path class="lu" d="${lu}" vector-effect="non-scaling-stroke"/>` : ""}<path class="l" d="${ld}" vector-effect="non-scaling-stroke"/></svg>` };
    }
    _speed(bps) { const [v, u] = speed(bps, this._c.bytes); return `${v}<small>${u}</small>`; }
    _val(id) {
      const s = this._s(id); if (!s) return "–";
      const u = s.attributes.unit_of_measurement, v = num(s.state);
      if (u in RATE) return this._speed(v * RATE[u]);
      if (u in SIZE) { const [a, b] = size(v * SIZE[u]); return `${a}<small>${b}</small>`; }
      return Number.isFinite(v) ? `${fmt(v, Math.abs(v) < 10 && v % 1 ? 1 : 0)}<small>${esc(u || "")}</small>` : esc(this._state(s));
    }
    _status() {
      const c = this._c, on = c.online ? this._s(c.online) : null, tr = this._trackers();
      const dev = ids(this._c.devices).length === 1 && tr[0]?.startsWith("sensor.") ? num(this._s(tr[0])?.state) : tr.filter((id) => this._s(id)?.state === "home").length;
      const off = on && on.state === "off";
      return { off, text: [on ? (off ? "Offline" : "Online") : "", tr.length ? `${fmt(dev)} device${dev === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ") };
    }
    _html() {
      const c = this._c;
      if (!this._s(c.download)) return this._missing(c.download);
      this.toggleAttribute("cards", !!c.detail && c.style === "cards");
      return c.detail ? (c.style === "cards" ? this._cards() : this._page()) : c.style === "totals" ? this._totals() : this._small();
    }
    // style: totals: the speed now in a chip, then what was used in each period of data ({ entity, upload, name }), split into received and sent
    _totals() {
      const c = this._c, b = (id) => { const x = this._s(id), u = x?.attributes.unit_of_measurement || "B", v = num(x?.state); return x && Number.isFinite(v) && SIZE[u] ? v * SIZE[u] : NaN; };
      const mb = (bps) => { const m = bps / 1e6; return Number.isFinite(m) ? fmt(m, m < 1 ? 2 : m < 10 ? 1 : 0) : "–"; };
      const sz = (x) => { if (!Number.isFinite(x)) return ["–", ""]; const [u, f] = x >= 1e12 ? ["TB", 1e12] : x >= 1e9 ? ["GB", 1e9] : x >= 1e6 ? ["MB", 1e6] : ["kB", 1e3]; const y = x / f; return [fmt(y, y < 10 ? 2 : y < 100 ? 1 : 0), u]; };
      const rows = (c.data || []).map(item).filter((x) => x.entity).map((x, i) => { const d = b(x.entity), u = b(x.upload), has = Number.isFinite(d) || Number.isFinite(u), t = (Number.isFinite(d) ? d : 0) + (Number.isFinite(u) ? u : 0), [n, un] = has ? sz(t) : ["–", ""];
        return `<button class="tt" data-act="period" data-i="${i}"><span>${esc(x.name || this._name(x.entity))}</span><div class="v"><b class="disp">${n}</b><em>${un}</em></div>
          <div class="split ${!has || t <= 0 ? "none" : ""}"><i style="flex:${Number.isFinite(d) ? d : 0} 1 0"></i>${x.upload ? `<i style="flex:${Number.isFinite(u) ? u : 0} 1 0"></i>` : ""}</div>
          <div class="tdl"><span class="d"><ha-icon icon="mdi:arrow-down"></ha-icon>${sz(d).join(" ")}</span>${x.upload ? `<span class="u"><ha-icon icon="mdi:arrow-up"></ha-icon>${sz(u).join(" ")}</span>` : ""}</div></button>`; }).join("");
      const sd = this._bps(c.download), su = c.upload ? this._bps(c.upload) : NaN;
      return `<div class="wrap totals"><div class="th"><b class="disp">${esc(c.name || "Network")}</b>
          <span class="nowc"><i></i><span><ha-icon icon="mdi:arrow-down"></ha-icon><b>${mb(sd)}</b></span>${c.upload ? `<span><ha-icon icon="mdi:arrow-up"></ha-icon><b>${mb(su)}</b></span>` : ""}<span>Mbit/s</span></span></div>
        <div class="tg">${rows}</div>
        ${c.navigation_path ? `<button class="lkr" data-act="nav" data-path="${esc(c.navigation_path)}"><span class="ic"><ha-icon icon="mdi:speedometer"></ha-icon></span><span class="tx"><b>Network details</b><small class="muted">Speed test, ping, traffic over time</small></span><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></button>` : ""}</div>`;
    }
    _small() {
      const c = this._c, st = this._status(), ch = this._chart(false);
      const chips = [
        c.latency && this._s(c.latency) ? ["mdi:pulse", "Ping", this._val(c.latency), c.latency] : null,
        c.speedtest_download && this._s(c.speedtest_download) ? ["mdi:speedometer", "Speed test", this._val(c.speedtest_download), c.speedtest_download] : null,
        ...(c.data || []).map(item).filter((x) => x.entity).slice(0, 1).map((x) => ["mdi:swap-vertical", this._name(x.entity, x.name), this._val(x.entity), x.entity]),
      ].filter(Boolean).slice(0, 2);
      const tap = c.navigation_path ? `data-act="nav" data-path="${esc(c.navigation_path)}"` : `data-act="more" data-e="${esc(c.download)}"`;
      return `<div class="wrap small">
        <button class="head" ${tap}><span class="bubble ${st.off ? "bad" : "on"}"><ha-icon icon="${st.off ? "mdi:wifi-off" : "mdi:router-wireless"}"></ha-icon></span>
          <span class="tx"><b class="disp">${esc(c.name || "Network")}</b><small class="muted">${esc(st.text || "Now")}</small></span>
          ${c.navigation_path ? `<ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>` : ""}</button>
        <div class="now">
          <button class="rate" data-act="more" data-e="${esc(c.download)}"><span class="k"><i class="dl"></i>Download</span><b class="disp">${this._speed(this._bps(c.download))}</b></button>
          ${c.upload ? `<button class="rate" data-act="more" data-e="${esc(c.upload)}"><span class="k"><i class="ul"></i>Upload</span><b class="disp">${this._speed(this._bps(c.upload))}</b></button>` : ""}
        </div>
        <div class="chart">${ch.svg}</div>
        ${chips.length ? `<div class="chips">${chips.map(([icon, label, v, id]) => `<button class="chip" data-act="more" data-e="${esc(id)}"><ha-icon icon="${icon}"></ha-icon><span class="muted">${esc(label)}</span><b>${v}</b></button>`).join("")}</div>` : ""}
      </div>`;
    }
    // detail with style: cards: the page as separate cards: the internet line (the speed test as one big number), the traffic
    // of the download / upload sensors with a line, data used (data, with upload in each period) and the entities as tiles
    _cards() {
      const c = this._c, ch = this._chart(true), hours = this._hours(), lang = this._h.locale?.language || navigator.language;
      const mb = (id) => { const s = this._s(id), v = (num(s?.state) * (RATE[s?.attributes.unit_of_measurement] ?? 1e6)) / 1e6; return Number.isFinite(v) ? fmt(v, v < 10 ? 1 : 0) : "–"; };
      const on = this._s(c.online), lat = this._s(c.latency), lv = num(lat?.state);
      const status = on ? `<span class="n-pill"><i class="n-dot ${on.state === "on" ? "" : "off"}"></i>${on.state === "on" ? "Internet online" : "Internet offline"}${Number.isFinite(lv) ? ` · <b>${fmt(lv, 0)} ms</b>` : ""}</span>` : "";
      const sd = this._s(c.speedtest_download), last = sd?.last_updated;
      let line = "";
      if (sd) { const up = this._s(c.speedtest_upload), pg = this._s(c.speedtest_ping), pv = num(pg?.state), gb = num(sd.state, 0) + num(up?.state, 0);
        const chips = [up ? `<button class="n-fs" data-act="more" data-e="${esc(c.speedtest_upload)}"><span>Upload</span><b>${mb(c.speedtest_upload)}</b><em>Mbps</em></button>` : "",
          pg ? `<button class="n-fs" data-act="more" data-e="${esc(c.speedtest_ping)}"><span>Latency</span><b>${Number.isFinite(pv) ? fmt(pv, 0) : "–"}</b><em>ms</em></button>` : ""].join("");
        line = `<div class="n-card"><div class="n-head"><h2 class="disp">Internet line</h2>${status}
            <button class="n-run" data-act="call" data-svc="homeassistant.update_entity" data-e="${esc(c.speedtest_download)}"><ha-icon icon="mdi:speedometer"></ha-icon><span>Run speed test</span></button></div>
          <button class="n-fast" data-act="more" data-e="${esc(c.speedtest_download)}"><span class="n-fl">Your internet speed is</span><span class="n-fv"><b>${mb(c.speedtest_download)}</b><em>Mbps</em></span></button>
          ${chips ? `<div class="n-fsm">${chips}</div>` : ""}
          <p class="n-note">Measured against ${esc(sd.attributes.server || "a server")}, ${last ? esc(ago(last)) : "not run yet"}. ${c.test_every ? `Runs ${esc(c.test_every)}${gb ? `, about ${fmt(gb / 1000, 1)} GB each time` : ""}.` : ""}</p></div>`; }
      const stat = (pts) => { const v = pts.slice(0, -1); return v.length ? { peak: Math.max(...v.map((p) => p.m)), avg: v.reduce((a, p) => a + p.v, 0) / v.length } : null; };
      const sp = (b) => speed(b, c.bytes).join(" ");
      const big = (id, cls, label, st) => { const [a, b] = speed(this._bps(id), c.bytes); return `<button class="n-t" data-act="more" data-e="${esc(id)}"><span><i class="${cls}"></i>${label}</span>
        <div class="n-v"><b>${a}</b><em>${b}</em></div>${st ? `<div class="n-pa"><span>Peak ${sp(st.peak)}</span><span>Average ${sp(st.avg)}</span></div>` : ""}</button>`; };
      const t0 = new Date(Date.now() - hours * 3600e3), tm = new Date(Date.now() - hours * 1800e3);
      const when = (t) => hours > 48 ? t.toLocaleDateString(lang, { weekday: "short" }) : t.toLocaleTimeString(lang, { hour: "numeric", minute: "2-digit" });
      const ranges = [[1, "1 h"], [24, "24 h"], [168, "7 days"]].map(([r, l]) => `<button class="${r === hours ? "sel" : ""}" data-act="range" data-r="${r}">${l}</button>`).join("");
      const traffic = `<div class="n-card"><div class="n-head"><h2 class="disp">${esc(c.traffic_title || "Traffic")}</h2>${sd ? "" : status}<div class="seg" role="group" aria-label="Range">${ranges}</div></div>
        <div class="n-grid">${big(c.download, "dl", "Receiving", stat(ch.d))}${c.upload ? big(c.upload, "ul", "Sending", stat(ch.u)) : ""}</div>
        <div class="plot n-plot">${ch.svg ? `<span class="max muted">${sp(ch.top / 1.12)}</span>${ch.svg}<div class="ticks muted"><span>${esc(when(t0))}</span><span>${esc(when(tm))}</span><span>Now</span></div>`
          : this._pts ? `<div class="muted nohist">No history yet. The line fills in as Home Assistant records the speed.</div>` : ""}</div>
        ${c.traffic_note ? `<p class="n-note">${esc(c.traffic_note)}</p>` : ""}</div>`;
      const used = ids(c.data).length ? `<div class="n-card">${this._totals().replace('<b class="disp">' + esc(c.name || "Network") + "</b>", '<b class="disp">Data used</b>')}</div>` : "";
      const ex = (c.entities || []).map(item).filter((x) => this._s(x.entity));
      const more = ex.length ? `<div class="n-card"><div class="n-head"><h2 class="disp">${esc(c.entities_title || "More")}</h2>${c.entities_path ? `<button class="n-pill" data-act="nav" data-path="${esc(c.entities_path)}">Open<ha-icon icon="mdi:chevron-right"></ha-icon></button>` : ""}</div>
        <div class="n-grid">${ex.map((x) => { const s = this._s(x.entity), v = num(s.state), u = s.attributes.unit_of_measurement || "";
          return `<button class="n-t" data-act="more" data-e="${esc(x.entity)}"><span>${esc(this._name(x.entity, x.name))}</span><div class="n-v"><b>${Number.isFinite(v) ? fmt(v, Math.abs(v) < 10 && v % 1 ? 1 : 0) : esc(this._state(s))}</b><em>${esc(u)}</em></div></button>`; }).join("")}</div></div>` : "";
      return `<div class="n-page">${line}${traffic}${used}${more}</div>`;
    }
    _page() {
      const c = this._c, st = this._status(), ch = this._chart(true), hours = this._hours(), lang = this._h.locale?.language || navigator.language;
      const stat = (pts) => { const v = pts.slice(0, -1).map((p) => p.v); return v.length ? { peak: Math.max(...pts.slice(0, -1).map((p) => p.m)), avg: v.reduce((a, b) => a + b, 0) / v.length } : null; };
      const sd = stat(ch.d), su = stat(ch.u);
      const big = (id, cls, label, s) => `<button class="big" data-act="more" data-e="${esc(id)}"><span class="k"><i class="${cls}"></i>${label}</span>
        <b class="disp">${this._speed(this._bps(id))}</b>${s ? `<small class="muted pa"><span>Peak ${this._speed(s.peak)}</span><span>Average ${this._speed(s.avg)}</span></small>` : ""}</button>`;
      const t0 = new Date(Date.now() - hours * 3600e3), tm = new Date(Date.now() - hours * 1800e3);
      const when = (t) => hours > 48 ? t.toLocaleDateString(lang, { weekday: "short" }) : t.toLocaleTimeString(lang, { ...hm(this._h), hour: "numeric" });
      const ranges = [[1, "1 h"], [24, "24 h"], [168, "7 days"]].map(([r, l]) => `<button class="${r === hours ? "sel" : ""}" data-act="range" data-r="${r}">${l}</button>`).join("");
      const tests = [[c.speedtest_download, "Download", "mdi:download"], [c.speedtest_upload, "Upload", "mdi:upload"], [c.speedtest_ping, "Ping", "mdi:pulse"]].filter(([id]) => id && this._s(id));
      const last = tests.length ? this._s(tests[0][0]).last_updated : null;
      const tile = (id, label, icon) => `<button class="tile" data-act="more" data-e="${esc(id)}"><span class="bubble"><ha-icon icon="${icon}"></ha-icon></span>
        <span class="muted">${esc(label)}</span><b class="disp">${this._val(id)}</b></button>`;
      const tr = this._trackers().filter((id) => id.startsWith("device_tracker."));
      const online = tr.filter((id) => this._s(id)?.state === "home").sort((a, b) => this._name(a).localeCompare(this._name(b)));
      const extra = ids(c.entities).filter((id) => this._s(id));
      const lead = tests.length ? `<section><div class="sh"><b>Speed test</b><span class="muted">${last ? esc(ago(last)) : ""}</span>
            <button class="run" data-act="call" data-svc="homeassistant.update_entity" data-e="${esc(tests[0][0])}"><ha-icon icon="mdi:play"></ha-icon>Run test</button></div>
          <div class="tiles">${tests.map(([id, l, i]) => tile(id, l, i)).join("")}</div></section>` : "";
      return `<div class="wrap page">
        <div class="top">
          <div class="head"><span class="bubble ${st.off ? "bad" : "on"}"><ha-icon icon="${st.off ? "mdi:wifi-off" : "mdi:router-wireless"}"></ha-icon></span>
            <span class="tx"><b class="disp">${esc(c.name || "Network")}</b><small class="muted">${esc(st.text || "Live speed")}</small></span></div>
          <div class="seg" role="group" aria-label="Range">${ranges}</div>
        </div>
        ${c.lead === "speedtest" ? lead : ""}
        <div class="bigs">${big(c.download, "dl", "Download", sd)}${c.upload ? big(c.upload, "ul", "Upload", su) : ""}
          ${c.latency && this._s(c.latency) ? `<button class="big" data-act="more" data-e="${esc(c.latency)}"><span class="k"><ha-icon icon="mdi:pulse"></ha-icon>Ping</span><b class="disp">${this._val(c.latency)}</b></button>` : ""}</div>
        <div class="plot">${ch.svg ? `<span class="max muted">${this._speed(ch.top / 1.12)}</span>${ch.svg}
          <div class="ticks muted"><span>${esc(when(t0))}</span><span>${esc(when(tm))}</span><span>Now</span></div>` : this._pts ? `<div class="muted nohist">No history yet. The line fills in as Home Assistant records the speed.</div>` : ""}</div>
        ${c.lead === "speedtest" ? "" : lead}
        ${ids(c.data).length ? `<section><div class="sh"><b>Data used</b></div><div class="tiles">${(c.data || []).map(item).filter((x) => this._s(x.entity)).map((x) => tile(x.entity, this._name(x.entity, x.name), x.icon || "mdi:swap-vertical")).join("")}</div></section>` : ""}
        ${extra.length ? `<section><div class="sh"><b>More</b></div><div class="tiles">${extra.map((id) => `<button class="tile" data-act="more" data-e="${esc(id)}"><span class="bubble">${this._icon(id)}</span>
          <span class="muted">${esc(this._name(id))}</span><b class="disp">${this._val(id)}</b></button>`).join("")}</div></section>` : ""}
        ${tr.length ? `<section><div class="sh"><b>Devices online</b><span class="muted">${online.length} of ${tr.length}</span></div>
          <div class="devs">${online.map((id) => { const a = this._s(id).attributes; return `<button class="dev" data-act="more" data-e="${esc(id)}"><ha-icon icon="${esc(a.icon || "mdi:lan-connect")}"></ha-icon>
            <span><b>${esc(this._name(id))}</b><small class="muted">${esc(a.ip || a.host_name || "")}</small></span></button>`; }).join("") || `<span class="muted">Nothing online</span>`}</div></section>` : ""}
      </div>`;
    }
  }
  NetworkCard.css = `
    /* detail, style: cards */
    :host([cards]) ha-card { background:none; border:0; box-shadow:none; backdrop-filter:none; -webkit-backdrop-filter:none; overflow:visible; }
    .n-page { display:grid; gap:calc(16px * var(--halcyon-gap, 1)); container-type:inline-size; }
    .n-card { background:var(--ha-card-background, var(--card-background-color)); border:var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color)); box-shadow:var(--ha-card-box-shadow, none);
      backdrop-filter:var(--ha-card-backdrop-filter, none); -webkit-backdrop-filter:var(--ha-card-backdrop-filter, none);
      border-radius:var(--ha-card-border-radius, calc(28px * var(--halcyon-round, 1))); padding:calc(24px * var(--halcyon-pad, 1)); min-width:0; display:grid; gap:16px; }
    .n-card > .wrap.totals { padding:0; }
    .n-head { display:flex; align-items:center; gap:12px; flex-wrap:wrap; } .n-head h2 { margin:0; font-size:19px; font-weight:calc(620 + var(--halcyon-weight-shift, 0)); letter-spacing:-.01em; flex:1; min-width:0; }
    .n-pill { display:inline-flex; align-items:center; gap:8px; height:30px; padding:0 12px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12));
      font-size:13px; white-space:nowrap; color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:18px; } .n-pill b { color:var(--halcyon-text, var(--primary-text-color)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); }
    .n-dot { width:8px; height:8px; border-radius:50%; background:color-mix(in srgb, var(--halcyon-green, #7ee2a8) 55%, var(--halcyon-teal, #5ec4b6)); } .n-dot.off { background:#ff7a6b; }
    .n-run { display:inline-flex; align-items:center; gap:6px; height:36px; padding:0 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color));
      color:var(--halcyon-on-ink, #0d1016); font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:18px; }
    .n-fast { display:grid; justify-items:center; gap:4px; padding:12px 0 4px; width:100%; text-align:center; } .n-fl { font-size:15px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .n-fv { display:flex; align-items:flex-start; gap:10px; } .n-fv b { font-size:clamp(72px, 16cqi, 132px); line-height:1; font-weight:300; letter-spacing:-.04em; font-variant-numeric:tabular-nums; }
    .n-fv em { font-style:normal; font-size:clamp(18px, 3.5cqi, 26px); margin-top:.5em; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .n-fsm { display:flex; justify-content:center; gap:calc(12px * var(--halcyon-gap, 1)); flex-wrap:wrap; }
    .n-fs { display:flex; align-items:baseline; gap:6px; padding:10px 18px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .n-fs span { font-size:13px; margin-right:4px; color:var(--halcyon-muted, var(--secondary-text-color)); } .n-fs b { font-size:20px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; }
    .n-fs em { font-style:normal; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .n-note { margin:0; font-size:12.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .n-grid { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:calc(12px * var(--halcyon-gap, 1)); }
    .n-t { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); border-radius:calc(20px * var(--halcyon-round, 1)); padding:calc(16px * var(--halcyon-pad, 1)); min-width:0; display:grid; gap:8px; align-content:start; }
    .n-t > span { display:flex; align-items:center; gap:7px; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); } .n-t > span i { width:9px; height:9px; border-radius:50%; }
    .n-v { display:flex; align-items:baseline; gap:6px; min-width:0; } .n-v b { font-size:clamp(24px, 5.4cqi, 30px); font-weight:calc(700 + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; font-variant-numeric:tabular-nums; white-space:nowrap; }
    .n-v em { font-style:normal; font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .n-pa { display:flex; flex-wrap:wrap; gap:2px 12px; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); font-variant-numeric:tabular-nums; }
    .n-t i.dl { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); } .n-t i.ul { background:var(--halcyon-teal, #5ec4b6); }
    .n-plot { height:clamp(160px, 26vh, 260px); margin:6px 0 20px; }
    @container (max-width: 560px) { .n-card { padding:calc(18px * var(--halcyon-pad, 1)); } .n-grid { grid-template-columns:1fr 1fr; gap:8px; } .n-grid > .n-t:nth-child(3):last-child { grid-column:1 / -1; }
      .n-head:has(.n-run) h2 { flex-basis:100%; } .n-head .n-run { margin-left:auto; } }
    .totals { gap:12px; container-type:inline-size; }
    /* wide: the label on top and a bigger number, three across */
    @container (min-width: 461px) { .totals .tg { grid-template-columns:repeat(3, minmax(0, 1fr)); gap:12px; } .totals .tt { grid-template-columns:1fr; gap:14px; padding:calc(16px * var(--halcyon-pad, 1)); }
      .totals .tt > span { justify-self:start; } .totals .tt .v { order:0; margin-top:4px; } .totals .tt .v b { font-size:34px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .totals .tt .v em { font-size:15px; } } .th { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; } .th > b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); }
    .nowc { display:inline-flex; align-items:center; gap:8px; font-size:13px; height:28px; padding:0 11px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); white-space:nowrap;
      background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); font-variant-numeric:tabular-nums; --mdc-icon-size:16px; }
    .nowc > i { width:6px; height:6px; border-radius:50%; background:color-mix(in srgb, var(--halcyon-green, #7ee2a8) 55%, var(--halcyon-teal, #5ec4b6)); }
    .nowc b { color:var(--halcyon-text, var(--primary-text-color)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .nowc span { display:inline-flex; align-items:center; gap:2px; }
    .tg { display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:calc(8px * var(--halcyon-gap, 1)); }
    .tt { display:grid; grid-template-columns:1fr auto; align-items:baseline; gap:8px 12px; padding:calc(14px * var(--halcyon-pad, 1)); border-radius:calc(20px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); min-width:0; }
    .tt > span { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); justify-self:end; } .tt .v { order:-1; display:flex; align-items:baseline; gap:6px; min-width:0; }
    .tt .v b { font-size:24px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); letter-spacing:-.03em; font-variant-numeric:tabular-nums; white-space:nowrap; } .tt .v em { font-style:normal; font-size:14px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .split { grid-column:1 / -1; display:flex; height:8px; gap:3px; } .split i { min-width:3px; border-radius:999px; background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
    .split i + i { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 40%, var(--halcyon-surface-2, #1c212b)); }
    .split.none i { flex:1 !important; background:transparent; border:1.5px dashed color-mix(in srgb, currentColor 12%, transparent); } .split.none i + i { display:none; }
    .tdl { grid-column:1 / -1; display:flex; flex-wrap:wrap; gap:4px 12px; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); font-variant-numeric:tabular-nums; --mdc-icon-size:14px; }
    .tdl span { display:inline-flex; align-items:center; gap:2px; white-space:nowrap; } .tdl .d ha-icon { color:var(--halcyon-accent, var(--primary-color)); }
    /* the same quiet wash as the link rows of a device panel (All statistics), so it reads on any card colour */
    .lkr { display:flex; align-items:center; gap:12px; padding:12px; border-radius:calc(16px * var(--halcyon-round, 1)); background:color-mix(in srgb, currentColor 5%, transparent); text-align:left; }
    .lkr .ic { width:38px; height:38px; flex:none; display:grid; place-items:center; border-radius:calc(12px * var(--halcyon-round, 1)); background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); --mdc-icon-size:20px; }
    .lkr .tx { flex:1; display:flex; flex-direction:column; min-width:0; } .lkr .tx b { font-size:15px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .lkr .tx small { font-size:13px; } .lkr .chev { opacity:.5; }
    .wrap { height:100%; box-sizing:border-box; padding:calc(16px * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:12px; }
    .head { display:flex; align-items:center; gap:12px; width:100%; min-width:0; }
    .head .bubble { width:44px; height:44px; --mdc-icon-size:22px; }
    .bubble.bad { background:color-mix(in srgb, var(--halcyon-warn, #e0aa45) 24%, transparent); color:var(--halcyon-warn-text, var(--halcyon-warn, #e0aa45)); }
    .tx { display:flex; flex-direction:column; min-width:0; flex:1; }
    .tx b { font-size:17px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .tx small { font-size:13px; }
    .chev { --mdc-icon-size:20px; opacity:.5; }
    .k { display:flex; align-items:center; gap:7px; font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); --mdc-icon-size:16px; }
    .k i { width:9px; height:9px; border-radius:50%; flex:none; }
    .dl { background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); }
    .ul { background:var(--halcyon-net-up, #3fae9f); }
    small { font-weight:calc(500 + var(--halcyon-weight-shift, 0)); }
    b small { font-size:.5em; margin-left:4px; opacity:.7; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); }
    .now { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
    .rate { display:flex; flex-direction:column; gap:2px; min-width:0; }
    .rate b { font-size:clamp(22px, 8cqi, 30px); font-weight:calc(650 + var(--halcyon-weight-shift, 0)); line-height:1.15; font-variant-numeric:tabular-nums; white-space:nowrap; }
    .chart { flex:1; min-height:40px; position:relative; }
    .chart svg, .plot svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
    .a { fill:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 16%, transparent); }
    .l, .lu { fill:none; stroke-width:2; stroke-linejoin:round; stroke-linecap:round; }
    .l { stroke:var(--halcyon-accent, var(--primary-color)); }
    .lu { stroke:var(--halcyon-net-up, #3fae9f); }
    .g { stroke:color-mix(in srgb, currentColor 9%, transparent); stroke-width:1; stroke-dasharray:3 4; }
    .chips { display:flex; gap:8px; }
    .chip { flex:1; min-width:0; display:flex; align-items:center; gap:7px; padding:8px 12px; min-height:40px; box-sizing:border-box; border-radius:calc(14px * var(--halcyon-round, 1));
      background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:17px; font-size:13px; }
    .chip span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; flex:1; min-width:0; }
    .chip b { font-variant-numeric:tabular-nums; white-space:nowrap; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); } .chip b small { font-size:.8em; }
    ha-card:has(> .small) { container-type:size; }
    @container (max-width: 300px) { .chip span { display:none; } }
    /* a short card keeps the speeds and the line, and leaves the chips out */
    @container (max-height: 250px) { .small .chips { display:none; } }
    .page { gap:20px; padding:calc(22px * var(--halcyon-pad, 1)); }
    .top { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
    .top .head { flex:1 1 220px; width:auto; }
    .seg { display:flex; padding:4px; gap:2px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .seg button { padding:0 16px; height:36px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); text-align:center; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .seg button.sel { background:var(--hx-g, none), var(--halcyon-nav-on, var(--halcyon-accent, var(--primary-color))); color:var(--halcyon-nav-on-ink, var(--halcyon-ink, #fff)); }
    .bigs { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 150px), 1fr)); gap:12px; }
    .big { display:flex; flex-direction:column; gap:4px; padding:16px 18px; border-radius:calc(20px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); min-width:0; }
    .big b { font-size:clamp(26px, 4vw, 44px); font-weight:calc(650 + var(--halcyon-weight-shift, 0)); line-height:1.1; font-variant-numeric:tabular-nums; white-space:nowrap; }
    .pa { display:flex; flex-wrap:wrap; column-gap:12px; font-size:12.5px; } .pa span { white-space:nowrap; } .pa small { font-size:inherit; margin-left:2px; }
    .plot { position:relative; height:clamp(180px, 30vh, 300px); margin:4px 0 22px; }
    .plot .max { position:absolute; top:-4px; left:0; font-size:12px; z-index:1; }
    .plot .max small { font-size:inherit; margin-left:3px; }
    .ticks { position:absolute; left:0; right:0; bottom:-22px; display:flex; justify-content:space-between; font-size:12px; }
    .nohist { padding:40px 0; text-align:center; }
    section { display:flex; flex-direction:column; gap:10px; }
    .sh { display:flex; align-items:center; gap:10px; } .sh b { font-size:16px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); } .sh .muted { font-size:13px; flex:1; }
    .run { display:flex; align-items:center; gap:6px; height:40px; padding:0 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1)); font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); --mdc-icon-size:18px;
      background:var(--hx-g, none), var(--halcyon-accent, var(--primary-color)); color:var(--halcyon-ink, #fff); }
    .tiles { display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 210px), 1fr)); gap:10px; }
    .tile { display:grid; grid-template-columns:auto 1fr; grid-template-rows:auto auto; column-gap:12px; align-items:center; padding:14px; min-width:0;
      border-radius:calc(18px * var(--halcyon-round, 1)); background:var(--halcyon-surface-2, rgba(127,127,127,.12)); }
    .tile .bubble { grid-row:span 2; width:40px; height:40px; background:color-mix(in srgb, currentColor 8%, transparent); }
    .tile span.muted { font-size:13px; line-height:1.3; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
    .tile b { font-size:20px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; white-space:nowrap; } .tile b small { font-size:.6em; }
    .devs { display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:8px; }
    .dev { display:flex; align-items:center; gap:12px; padding:10px 14px; min-height:48px; box-sizing:border-box; border-radius:calc(14px * var(--halcyon-round, 1));
      background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:20px; min-width:0; }
    .dev span { display:flex; flex-direction:column; min-width:0; } .dev b { font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .dev small { font-size:12px; font-variant-numeric:tabular-nums; }
  `;

  // ---------- Page: a whole page in two panels. On the left a header (icon, small line, title, status and a button) over any
  // card you pick, as big as the screen allows (a camera, a 3D plan, a map, a picture); on the right the device panel's
  // blocks (hints, tiles, chips, bars, links, updates, lists), set under side: like a device panel card.
  class PageCard extends HalcyonCard {
    static options = ["card", "side", "button", "height", "flat", "more", "aspect", "long", "joined"]; // options it reads that its editor doesn't show
    static getStubConfig(hass) { const cam = stub(hass, ["camera"])[0];
      return { type: "custom:halcyon-page-card", title: "Camera", icon: "mdi:cctv", entity: cam, card: { type: "picture-entity", entity: cam, show_name: false, show_state: false } }; }
    static getConfigForm() {
      return { schema: [
        { type: "grid", name: "", schema: [{ name: "title", selector: { text: {} } }, { name: "subtitle", selector: { text: {} } }] },
        { name: "icon", selector: { icon: {} } },
        { name: "entity", selector: { entity: {} } }, { name: "status", selector: { text: { multiline: true } } },
        { type: "expandable", name: "", title: "Main card", icon: "mdi:card-outline", schema: [{ name: "card", selector: { object: {} } }] },
        { type: "expandable", name: "", title: "Side panel", icon: "mdi:dock-right", schema: [{ name: "side", selector: { object: {} } }] },
      ], computeLabel: (s) => ({ title: "Title", subtitle: "Line above the title", icon: "Icon", entity: "Status from",
          status: "Status line", card: "Card", side: "Cards" })[s.name],
      computeHelper: (s) => ({ entity: "Optional.", status: "Your own words. Empty: what the device is doing now.",
        card: "Any card, shown large on the left, in YAML.", side: "The cards on the right, in YAML." })[s.name] };
    }
    getGridOptions() { return { columns: "full", rows: "auto" }; }
    getCardSize() { return 12; }
    disconnectedCallback() { this._untext(); this._unsub?.then((u) => u()).catch(() => {}); this._unsub = this._tplFor = null; }
    set hass(h) { super.hass = h; this._tpl(); if (this._main) this._main.hass = h; if (this._side) this._side.hass = h; for (const x of this._below || []) x.hass = h; }
    get hass() { return this._h; }
    _tpl() {
      const m = String(this._c?.status || "");
      if (!this._h?.connection || !/\{[{%]/.test(m) || this._tplFor === m) return;
      this._unsub?.then((u) => u()).catch(() => {});
      this._tplFor = m; this._tplOut = "";
      this._unsub = this._h.connection.subscribeMessage((r) => { if (r?.result !== undefined) { this._tplOut = String(r.result); this._paint(); } }, { type: "render_template", template: m });
      this._unsub.catch(() => { this._tplOut = ""; });
    }
    _deps() { return [this._c.entity, this._c.button?.entity].filter(Boolean); }
    _extra() { return this._tplOut || ""; }
    _act(act) {
      const b = this._c.button; if (act !== "btn" || !b) return;
      // method: a function of the card inside to run, such as toggle on a plan with a Wi-Fi layer; its on property lights the button
      if (b.method && typeof this._main?.[b.method] === "function") { this._main[b.method](); this._psig = null; setTimeout(() => { this._psig = null; this._paint(); }, 60); return; }
      if (/^[a-z_]+\.[a-z0-9_]+$/.test(b.action || "")) this._call(b.action, { ...(b.entity ? { entity_id: b.entity } : {}), ...(b.data || {}) });
      else if (b.entity) this._toggle(b.entity); else if (b.path) this._nav(b.path);
    }
    _head() {
      const c = this._c, st = this._s(c.entity), b = c.button, bs = b?.entity ? this._s(b.entity) : null, lit = b?.method ? !!this._main?.on : bs ? this._isOn(bs) : false;
      const status = /\{[{%]/.test(String(c.status || "")) ? this._tplOut : c.status || (st ? this._state(st) : "");
      return `<span class="sq">${c.icon ? `<ha-icon icon="${esc(c.icon)}"></ha-icon>` : st ? this._icon(c.entity) : `<ha-icon icon="mdi:view-dashboard-outline"></ha-icon>`}</span>
        <div>${c.subtitle ? `<small>${esc(c.subtitle)}</small>` : ""}<b class="disp">${esc(c.title || (st ? this._name(c.entity) : "Page"))}</b>${status ? `<span>${esc(status)}</span>` : ""}</div>
        ${b?.style === "pill" ? `<button class="pb pill ${lit ? "on" : ""}" data-act="btn">${esc(lit ? b.name_on || "On" : b.name || "Off")}</button>`
        : b ? ((nm) => `<button class="pb ${lit ? "on" : ""} ${nm ? "" : "round"}" data-act="btn" aria-label="${esc(nm || b.label || ((b.icon || "mdi:power") === "mdi:power" ? "Power" : "Button"))}"><ha-icon icon="${esc(b.icon || "mdi:power")}"></ha-icon>${nm ? esc(nm) : ""}</button>`)(lit && b.name_on ? b.name_on : b.name) : ""}`;
    }
    _html() {
      const h = this._c.height;
      // flat: true, for a card that is a panel of its own (a device panel): no frame, no black box, as tall as it needs
      // long: true lets the panel on the right run down the page instead of scrolling inside itself
      return `<div class="pg${this._c.side || this._c.more ? "" : " one"}${this._c.long ? " long" : ""}${this._c.joined ? " joined" : ""}"><ha-card class="mm"><div class="hd">${this._head()}</div>
        <div class="slot${this._c.flat ? " flat" : ""}${/^[\d.]+\s*\/\s*[\d.]+$/.test(this._c.aspect || "") && !this._c.height ? " asp" : ""}" style="${h ? `height:${esc(typeof h === "number" ? h + "px" : h)};` : ""}${/^[\d.]+\s*\/\s*[\d.]+$/.test(this._c.aspect || "") ? `--pg-aspect:${esc(this._c.aspect)}` : ""}"></div></ha-card><div class="side"></div></div>`;
    }
    // the two cards inside stay where they are; only the header is drawn again
    _paint() {
      if (!this._h || !this._c) return;
      const box = this.shadowRoot.querySelector(".pg");
      if (!box || this._drawnFor !== this._c) { this._drawnFor = this._c; this._sig = null; super._paint(); }
      else { const sig = this._shown() + "|" + this._extra() + "|" + this._deps().map((id) => { const x = this._s(id); return x ? x.state + "|" + x.last_updated : "-"; }).join(",");
        if (sig !== this._psig) { this._psig = sig; box.querySelector(".hd").innerHTML = this._head(); } }
      this._mount();
    }
    async _mount() {
      const key = JSON.stringify([this._c.card, this._c.side, this._c.more]);
      if (this._mkey !== key) {
        this._mkey = key; this._main = this._side = null; this._below = [];
        try {
          const helpers = await window.loadCardHelpers(); if (this._mkey !== key) return;
          if (this._c.card) { this._main = helpers.createCardElement(this._c.card); if (!this._c.flat) this._main.layout = "grid"; }
          if (this._c.side) this._side = helpers.createCardElement({ type: "custom:halcyon-adaptive-card", ...this._c.side });
          this._below = (this._c.more || []).map((x) => helpers.createCardElement(x)); // more: cards under the panel on the right
        } catch { return; }
      }
      const main = this.shadowRoot.querySelector(".slot"), side = this.shadowRoot.querySelector(".side");
      if (this._main) { this._main.hass = this._h; if (main && this._main.parentNode !== main) main.replaceChildren(this._main); }
      const right = [this._side, ...(this._below || [])].filter(Boolean);
      for (const el of right) { el.hass = this._h; el.setAttribute("in-panel", ""); }
      if (side && (side.children.length !== right.length || right.some((el, i) => side.children[i] !== el))) side.replaceChildren(...right);
    }
  }
  PageCard.css = `
    ha-card:has(.pg) { container-type:inline-size; background:none; border:none; box-shadow:none; backdrop-filter:none; -webkit-backdrop-filter:none; overflow:visible; }
    .pg { display:grid; grid-template-columns:minmax(0, 1fr); gap:calc(18px * var(--halcyon-gap, 1)); align-items:start; }
    @container (min-width:880px) { .pg:not(.one) { grid-template-columns:minmax(0, 1fr) minmax(340px, 32%); }
      /* side by side, both stay in view: the page fits the window and a long panel scrolls inside itself. They stick just under
         the header, higher than where the view starts, so at rest neither is pushed down and both columns start level */
      .pg:not(.one) > .mm { height:auto; align-self:start; position:sticky; top:calc(var(--header-height, 56px) + 8px); }
      .pg:not(.one):not(.long) > .side { position:sticky; top:calc(var(--header-height, 56px) + 8px); max-height:calc(100dvh - var(--header-height, 56px) - 40px); overflow-y:auto; overscroll-behavior:contain; scrollbar-width:thin; border-radius:calc(28px * var(--halcyon-round, 1)); } }
    .mm { --mp:calc(clamp(16px, 1.6cqi + 10px, 22px) * var(--halcyon-pad, 1)); display:flex; flex-direction:column; gap:calc(16px * var(--halcyon-gap, 1)); min-width:0; padding:var(--mp); box-sizing:border-box; }
    /* a narrow card: a button with a name goes to its own line under the title, so the title and status keep the width */
    @container (max-width:600px) { .hd { flex-wrap:wrap; row-gap:12px; } .hd:has(> .pb:not(.round):not(.pill)) > div { flex-basis:calc(100% - 80px); } .hd > .pb:not(.round):not(.pill) { order:3; height:34px; padding:0 12px; font-size:13px; gap:6px; --mdc-icon-size:16px; }
      .mm .slot.flat { margin:calc(-1 * var(--mp)) !important; } }
    .hd { display:flex; align-items:center; gap:14px; } .hd > div { flex:1; display:flex; flex-direction:column; min-width:0; } .hd b { font-size:24px; font-weight:calc(700 + var(--halcyon-weight-shift, 0)); line-height:1.25; }
    .hd small, .hd span { font-size:13.5px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .sq { flex:none; width:48px; height:48px; display:grid; place-items:center; border-radius:calc(15px * var(--halcyon-round, 1));
      background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 12%, transparent); color:var(--halcyon-accent-text, var(--halcyon-accent, var(--primary-color))); --mdc-icon-size:26px; }
    .pb { flex:none; display:inline-flex; align-items:center; gap:8px; height:40px; padding:0 16px; border-radius:calc(var(--halcyon-pill, 999px) * var(--halcyon-round, 1));
      font-size:14px; font-weight:calc(600 + var(--halcyon-weight-shift, 0)); background:color-mix(in srgb, currentColor 8%, transparent); --mdc-icon-size:18px; }
    .pb.round { width:40px; padding:0; justify-content:center; }
    /* style: pill, an On / Off switch as a small word */
    .pb.pill, .pb.pill.on { height:32px; padding:0 14px; font-size:13.5px; font-weight:calc(650 + var(--halcyon-weight-shift, 0)); box-shadow:none; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .pb.pill.on { background:color-mix(in srgb, var(--halcyon-green, #7ee2a8) 16%, transparent); color:var(--halcyon-green, #7ee2a8); }
    .pb.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); box-shadow:var(--halcyon-on-shadow, none); }
    .slot { height:max(420px, calc(100vh - 260px)); border-radius:calc(18px * var(--halcyon-round, 1)); overflow:hidden; background:#05070b; }
    .slot > * { display:block; height:100%; --ha-card-border-radius:0; }
    /* aspect (such as 16/9) without a height: the box takes the picture's shape at every width, so nothing is letterboxed */
    .slot.asp { height:auto; aspect-ratio:var(--pg-aspect); }
    /* one column (a phone): with aspect (such as 16/9) the card takes that shape, else 62% of the screen's height (at least 380px) */
    @container (max-width:879px) { .slot.asp:not(.flat) { height:auto !important; } .slot:not(.flat):not(.asp) { height:62vh !important; min-height:380px; } }
    .slot.flat { height:auto; background:none; border-radius:0; overflow:visible; margin:0 calc(-1 * var(--mp, 22px)) calc(-1 * var(--mp, 22px)); }
    .slot.flat > * { height:auto; --halcyon-flat:1; --ha-card-background:transparent; --card-background-color:transparent; --ha-card-border-width:0; --ha-card-box-shadow:none; --ha-card-backdrop-filter:none; }
    .side { display:flex; flex-direction:column; gap:calc(18px * var(--halcyon-gap, 1)); } .side > * { display:block; }
    /* joined: the panel and the cards under it read as one card, as sections of it */
    .joined > .side { gap:0; background:var(--ha-card-background, var(--card-background-color)); border-radius:var(--ha-card-border-radius, calc(28px * var(--halcyon-round, 1)));
      border:var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color)); box-shadow:var(--ha-card-box-shadow, none); backdrop-filter:var(--ha-card-backdrop-filter, none); -webkit-backdrop-filter:var(--ha-card-backdrop-filter, none); }
    .joined > .side > * { --ha-card-background:transparent; --card-background-color:transparent; --ha-card-border-width:0; --ha-card-box-shadow:none; --ha-card-backdrop-filter:none; }
    .joined > .side > * + * { margin-top:calc(-8px * var(--halcyon-pad, 1)); }
  `;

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
    _updates() { return Object.values(this._h.states).filter((x) => x.entity_id.startsWith("update.") && x.state === "on").length; }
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
    time { font-size:clamp(88px, min(24vw, 38vh), 300px); line-height:1; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); font-variant-numeric:tabular-nums; white-space:nowrap; } time small { font-size:.28em; margin:0 .4em; }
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
    document.querySelectorAll("halcyon-popup").forEach((p) => p.shadowRoot?.querySelector("dialog")?.close());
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

  // ---------- Canvas: a card you arrange yourself, with no code. Each piece (a name, a reading, a button, a slider, a graph,
  // a picture, a clock, a part of a device's panel, a whole card) sits on a grid: at: [column, row, width, height], counted
  // in cells. Columns share the card's width, so a layout keeps its shape at any size. On a narrow card (a phone) each piece
  // goes to its own place there (phone: [...]), or without one, the pieces stack in reading order. The editor is a full
  // screen studio (halcyon-canvas-studio, below): drag, resize, undo, and plain settings for every piece.
  const CV = { cols: 12, row: 40, gap: 8, pad: 12, narrow: 480 };
  const cvAt = (a) => { if (!Array.isArray(a) || a.length !== 4) return null; const v = a.map((n) => Math.max(0, Math.round(+n || 0))); v[2] = Math.max(1, v[2]); v[3] = Math.max(1, v[3]); return v; };
  const cvCols = (c) => Math.min(24, Math.max(4, Math.round(num(c?.columns, CV.cols))));
  const cvRow = (c) => ({ compact: 32, normal: 40, roomy: 52 })[c?.rows] || Math.min(120, Math.max(20, num(c?.row_height, CV.row)));
  // where each piece goes on a wide card, filling the first free spot for a piece with no place yet
  const cvWide = (pieces, cols) => {
    const out = [], taken = [];
    const free = (x, y, w, h) => !taken.some(([a, b, c, d]) => x < a + c && a < x + w && y < b + d && b < y + h);
    for (const p of pieces) {
      let at = cvAt(p?.at);
      if (!at) { const w = Math.min(cols, ({ name: cols, text: cols, slider: cols, graph: cols, part: cols, card: cols, picture: cols / 2 })[p?.type] || cols / 2), h = ({ graph: 3, part: 4, card: 4, picture: 4, reading: 2, button: 2, clock: 2 })[p?.type] || 1;
        let y = 0, x = 0; for (;; y++) { for (x = 0; x + w <= cols && !free(x, y, w, h); x++); if (x + w <= cols) break; } at = [x, y, w, h]; }
      at[2] = Math.min(at[2], cols); at[0] = Math.min(at[0], cols - at[2]);
      out.push(at); taken.push(at);
    }
    return out;
  };
  // on a phone: a piece's own phone place, or (for the rest) reading order, small pieces two to a row, the rest full width
  const cvPhone = (pieces, wide, cols) => {
    const out = pieces.map((p) => { const a = cvAt(p?.phone); if (a) { a[2] = Math.min(a[2], cols); a[0] = Math.min(a[0], cols - a[2]); } return a; });
    let y = out.reduce((m, a) => (a ? Math.max(m, a[1] + a[3]) : m), 0), x = 0, rowH = 0;
    const order = pieces.map((_, i) => i).filter((i) => !out[i]).sort((a, b) => wide[a][1] - wide[b][1] || wide[a][0] - wide[b][0]);
    for (const i of order) {
      const half = wide[i][2] <= cols / 3, w = half ? cols / 2 : cols, h = wide[i][3];
      if (x + w > cols) { y += rowH; x = 0; rowH = 0; }
      out[i] = [x, y, w, h]; x += w; rowH = Math.max(rowH, h);
      if (x >= cols) { y += rowH; x = 0; rowH = 0; }
    }
    return out;
  };
  // colours by name follow the theme; anything else is taken as a CSS colour
  const CV_COLORS = ["accent", "blue", "cyan", "teal", "green", "yellow", "orange", "red", "purple"];
  const cvColor = (v) => { const s = cssVal(v); if (!s) return ""; if (s === "accent") return "var(--halcyon-accent, var(--primary-color))"; return CV_COLORS.includes(s) ? `var(--halcyon-${s})` : s; };
  const CV_SIZE = { s: 0.72, m: 0.86, l: 1, xl: 1.3 };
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
  const CV_TAP = { button: "toggle", reading: "more-info", icon: "more-info", graph: "more-info", name: "more-info", picture: "more-info" };
  // the parts of a device's panel a piece can show (Adaptive card blocks), with plain names
  const CV_PARTS = [["head", "Name and status"], ["target", "Temperature dial"], ["tiles", "Readings"], ["modes", "Modes"], ["presets", "Presets"], ["speed", "Speed"], ["actions", "Buttons"],
    ["now", "Now playing"], ["remote", "Remote control"], ["apps", "Apps"], ["speakers", "Speakers"], ["chart", "Graph"], ["options", "Settings"], ["alert", "Alerts"], ["status", "Status"], ["hint", "Hint"]];
  // a starting set of pieces for one device: its name, its reading, a button, a slider and a graph where they fit
  const cvFromEntity = (hass, id, top = 0, cols = CV.cols) => {
    const s = hass?.states?.[id]; if (!s) return [];
    const d = id.slice(0, id.indexOf(".")), numeric = Number.isFinite(parseFloat(s.state)), h = cols / 2, out = [];
    out.push({ type: "name", entity: id, at: [0, top, cols, 1] });
    const canSwitch = ["light", "switch", "fan", "input_boolean", "cover", "media_player", "lock", "climate", "humidifier", "vacuum", "valve", "scene", "script", "button", "siren"].includes(d);
    if (numeric || d === "climate") out.push({ type: "reading", entity: id, ...(d === "climate" ? { attribute: "current_temperature", unit: "°" } : {}), at: [0, top + 1, canSwitch ? h : cols, 2] });
    else out.push({ type: "reading", entity: id, at: [0, top + 1, canSwitch ? h : cols, 2] });
    if (canSwitch) out.push({ type: "button", entity: id, at: [h, top + 1, h, 2] });
    if (cvSlide(s)) out.push({ type: "slider", entity: id, at: [0, top + 3, cols, 1] });
    if (numeric && d === "sensor") out.push({ type: "graph", entity: id, at: [0, top + 3, cols, 3] });
    return out;
  };

  class CanvasCard extends HalcyonCard {
    static getConfigElement() { return document.createElement("halcyon-canvas-editor"); }
    static getStubConfig(hass) {
      const light = stub(hass, ["light"])[0], temp = stub(hass, ["sensor"], isTemp)[0], pieces = [{ type: "name", text: "My card", at: [0, 0, 12, 1] }];
      if (temp) pieces.push({ type: "reading", entity: temp, at: [0, 1, light ? 6 : 12, 2], size: "l" });
      if (light) pieces.push({ type: "button", entity: light, at: [temp ? 6 : 0, 1, temp ? 6 : 12, 2] }, { type: "slider", entity: light, at: [0, 3, 12, 1] });
      return { type: "custom:halcyon-canvas-card", pieces };
    }
    _check(c) { if (c.pieces != null && !Array.isArray(c.pieces)) throw new Error("pieces: a list of pieces"); }
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 3 }; }
    getCardSize() { const p = this._c?.pieces || [], at = cvWide(p, cvCols(this._c)), rows = at.reduce((m, a) => Math.max(m, a[1] + a[3]), 1); return Math.max(1, Math.ceil((rows * (cvRow(this._c) + CV.gap)) / 50)); }
    // the studio shows every piece, also those whose conditions fail now (they are drawn faint there)
    _shown() { if (this._studio && this._given) { this._c.pieces = this._given.pieces; return "studio"; } return super._shown(); }
    _ids() { return (this._c.pieces || []).flatMap((p) => [p?.entity, ...(Array.isArray(p?.visibility) ? p.visibility.map((v) => v?.entity) : [])]).filter((x) => typeof x === "string"); }
    _deps() { return [...new Set(this._ids())]; }
    _extra() {
      const clock = (this._c.pieces || []).some((p) => p?.type === "clock") ? new Date().toTimeString().slice(0, 5) : "";
      return clock + "|" + Object.entries(this._pts || {}).map(([k, v]) => k + v.length).join() + "|" + (this._studio ? this.getAttribute("force-phone") + JSON.stringify(this._c.pieces) : "");
    }
    set hass(h) {
      super.hass = h;
      // graphs load their history every five minutes; a clock looks again every 20 s
      const t = Date.now(), ids = [...new Set((this._c?.pieces || []).filter((p) => p?.type === "graph" && p.entity).map((p) => `${p.entity}|${num(p.hours, 24)}`))];
      if (ids.join() !== this._gk || !this._gat || t - this._gat > 300000) { this._gk = ids.join(); this._gat = t; for (const k of ids) this._load(k); }
      if (!this._tick && (this._c?.pieces || []).some((p) => p?.type === "clock")) this._tick = setInterval(() => this.isConnected && this._paint(), 20000);
    }
    async _load(k) {
      const [id, hours] = k.split("|"); if (!this._h?.callWS) return;
      const start = new Date(Date.now() - hours * 3600e3).toISOString();
      try {
        const r = await this._h.callWS({ type: "history/history_during_period", start_time: start, entity_ids: [id], minimal_response: true, no_attributes: true });
        (this._pts ||= {})[k] = (r[id] || []).map((x) => num(x.s)).filter(Number.isFinite);
      } catch { (this._pts ||= {})[k] = []; }
      this._paint();
    }
    disconnectedCallback() { super.disconnectedCallback(); clearInterval(this._tick); this._tick = null; }
    // a click on the card in Home Assistant's edit dialog opens the studio at that piece
    _editPick(ev) {
      if (!this.hasAttribute("hx-pick") && !inPreview(this)) return;
      ev.stopPropagation(); ev.preventDefault();
      const el = ev.composedPath().find((n) => n.dataset?.i != null && n.classList?.contains("pc"));
      window.dispatchEvent(new CustomEvent("halcyon-canvas-open", { detail: { piece: el ? +el.dataset.i : null } }));
    }
    _dragDown() {} // pieces are moved in the studio, not by the list dragging of other cards
    _html() {
      const c = this._c, cols = cvCols(c), row = cvRow(c), all = c.pieces || [];
      const wide = cvWide(all, cols), phone = cvPhone(all, wide, cols), studio = !!this._studio;
      const area = ([x, y, w, h]) => `grid-area:${y + 1} / ${x + 1} / span ${h} / span ${w}`;
      const pos = all.map((_, i) => `.p${i} { ${area(wide[i])}; }`).join(" "), pph = all.map((_, i) => `.p${i} { ${area(phone[i])}; }`).join(" ");
      const css = `.cv { --cols:${cols}; --row:${row}px; } ${pos} ${this.hasAttribute("force-phone") ? pph : this.hasAttribute("force-wide") ? "" : `@container cv (max-width:${CV.narrow}px) { ${pph} }`}`;
      const off = (p) => studio && p?.visibility != null && !cvOpen(p.visibility) && !meets(p.visibility, { h: this._h, tpl: (t) => this._text(t), mq: (q) => this._mq(q), own: p.entity });
      const bg = cvColor(c.background), acc = cvColor(c.accent);
      const style = (bg ? `background:${bg};` : "") + (acc ? `--halcyon-accent:${acc}; --halcyon-on:${acc};` : "");
      return `<style>${css}</style><div class="cv${c.background === "none" ? " bare" : ""}"${style ? ` style="${esc(style)}"` : ""}>${all.map((p, i) => this._piece(p || {}, i, off(p))).join("")}
        ${!all.length ? `<div class="none muted">${studio ? "Drag something here from the left" : "Open the editor to add pieces"}</div>` : ""}</div>`;
    }
    _piece(p, i, off) {
      const t = p.type || "text", s = this._s(p.entity), k = CV_SIZE[p.size] || 1, col = cvColor(p.color), bgc = p.background && p.background !== "tile" && p.background !== "none" ? cvColor(p.background) : "";
      const st = [`--k:${k}`, col ? (["button", "slider"].includes(t) ? `--halcyon-on:${col}; --halcyon-accent:${col}` : `color:${col}`) : "", bgc ? `background:${bgc}` : "",
        p.align ? `--al:${({ left: "flex-start", center: "center", right: "flex-end" })[p.align] || "flex-start"}; --ta:${esc(p.align)}` : ""].filter(Boolean).join("; ");
      const tap = p.tap_action?.action || (p.entity ? CV_TAP[t] : "") || "none", acts = tap !== "none" && !["slider", "part", "card"].includes(t);
      const name = esc(p.name || (p.entity ? this._name(p.entity) : ""));
      let body = "";
      if (t === "name") body = `<b class="tx">${esc(p.text || p.name || (p.entity ? this._name(p.entity) : "Name"))}</b>`;
      else if (t === "text") body = `<span class="tx">${esc(this._text(p.text ?? "Text")).replace(/\n/g, "<br>")}</span>`;
      else if (t === "reading") {
        const r = s ? this._value(s, p) : { v: "–", u: "" };
        body = `<div class="rd"><b class="v">${esc(r.v)}${r.u ? `<small>${esc(r.u.trim())}</small>` : ""}</b>${p.label === false ? "" : `<span class="muted l">${name}</span>`}</div>`;
      }
      else if (t === "icon") body = `<span class="ic${s && this._isOn(s) ? " on" : ""}">${p.icon ? `<ha-icon icon="${esc(p.icon)}"></ha-icon>` : p.entity ? this._icon(p.entity) : `<ha-icon icon="mdi:star-four-points-outline"></ha-icon>`}</span>`;
      else if (t === "button") {
        const on = s && this._isOn(s);
        body = `<div class="bt${on ? " on" : ""}"><span class="bubble">${p.icon ? `<ha-icon icon="${esc(p.icon)}"></ha-icon>` : p.entity ? this._icon(p.entity) : `<ha-icon icon="mdi:gesture-tap"></ha-icon>`}</span>
          <span class="bn"><b>${name || "Button"}</b>${p.state === false || !s ? "" : `<small>${esc(this._state(s))}</small>`}</span></div>`;
      }
      else if (t === "slider") {
        const sl = cvSlide(s), [v, lo, hi, step, , unit] = sl || [0, 0, 100, 1, null, ""], pc = hi > lo ? ((v - lo) / (hi - lo)) * 100 : 0;
        body = `<label class="sl"><input type="range" min="${lo}" max="${hi}" step="${step}" value="${v}" style="--p:${pc}%" data-slide="${i}" aria-label="${name || "Slider"}"${sl && !this._studio ? "" : " disabled"}>
          <span class="sn">${name}</span><span class="sv">${esc(fmt(v, step % 1 ? 1 : 0))}${esc(unit)}</span></label>`;
      }
      else if (t === "graph") {
        const pts = [...(this._pts?.[`${p.entity}|${num(p.hours, 24)}`] || []), num(s?.state)].filter(Number.isFinite);
        let path = "";
        if (pts.length > 1) { const lo = Math.min(...pts), hi = Math.max(...pts), sp = hi - lo;
          path = pts.map((x, j) => `${j ? "L" : "M"}${((j / (pts.length - 1)) * 100).toFixed(2)} ${(sp ? 36 - ((x - lo) / sp) * 30 - 3 : 20).toFixed(2)}`).join(" "); }
        const r = s ? this._value(s, p) : { v: "–", u: "" };
        body = `<div class="gr">${p.label === false ? "" : `<span class="gl"><span class="muted">${name}</span><b>${esc(r.v)}${esc(r.u)}</b></span>`}
          ${path ? `<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="${path} L100 40 L0 40 Z"/><path class="ln" d="${path}" vector-effect="non-scaling-stroke"/></svg>` : `<span class="muted gw">No history yet</span>`}</div>`;
      }
      else if (t === "picture") {
        const src = p.image || s?.attributes?.entity_picture || "";
        body = src ? `<img src="${esc(src)}" alt="${name}" style="object-fit:${p.fit === "whole" ? "contain" : "cover"}">` : `<span class="muted pic"><ha-icon icon="mdi:image-outline"></ha-icon></span>`;
      }
      else if (t === "clock") {
        const d = new Date(), time = d.toLocaleTimeString(this._h?.locale?.language || undefined, { hour: "2-digit", minute: "2-digit" }), date = d.toLocaleDateString(this._h?.locale?.language || undefined, { weekday: "long", day: "numeric", month: "long" });
        body = `<div class="ck">${p.show !== "date" ? `<b class="v">${esc(time)}</b>` : ""}${p.show !== "time" ? `<span class="${p.show === "date" ? "tx" : "muted l"}">${esc(date)}</span>` : ""}</div>`;
      }
      else if (t === "part" || t === "card") body = `<div class="slot" data-slot="${i}"></div>`;
      const cls = `pc p${i} k-${esc(t)}${p.background === "tile" ? " tile" : ""}${off ? " off" : ""}`;
      return `<div class="${cls}" data-i="${i}"${st ? ` style="${esc(st)}"` : ""}${acts ? ` data-act="piece" role="button" tabindex="0" aria-label="${name || esc(t)}"` : ""}>${body}</div>`;
    }
    _act(act, el) {
      if (act !== "piece" || this._studio) return;
      const p = (this._c.pieces || [])[+el.closest(".pc")?.dataset.i]; if (!p) return;
      const a = p.tap_action || { action: CV_TAP[p.type] || "none" };
      this._hassAction({ ...a, entity: a.entity || p.entity });
    }
    _change(ev) {
      const el = ev.target; if (!el?.dataset?.slide || this._studio) return;
      const p = (this._c.pieces || [])[+el.dataset.slide], sl = cvSlide(this._s(p?.entity)); if (!sl) return;
      const [svc, data] = sl[4](num(el.value, 0)); this._call(svc, data);
    }
    _paint() {
      super._paint();
      const r = this.shadowRoot; if (!r) return;
      for (const el of r.querySelectorAll("input[data-slide]")) if (!el._cv) { el._cv = true; el.addEventListener("input", () => { const lo = num(el.min, 0), hi = num(el.max, 100); el.style.setProperty("--p", ((el.value - lo) / (hi - lo || 1)) * 100 + "%"); }); }
      this._mount();
    }
    // parts of a device's panel and whole cards: their own elements, kept between draws and put back in their slots
    async _mount() {
      const r = this.shadowRoot, all = this._c?.pieces || []; if (!r) return;
      this._kids ||= new Map();
      const want = new Set();
      for (const [i, p] of all.entries()) {
        if (p?.type !== "part" && p?.type !== "card") continue;
        const cfg = p.type === "part" ? (p.entity ? { type: "custom:halcyon-adaptive-card", entity: p.entity, sections: [p.part || "head"] } : null) : p.card;
        if (!cfg) continue;
        const key = JSON.stringify(cfg); want.add(key);
        let kid = this._kids.get(key);
        if (!kid) {
          if (p.type === "part") { kid = document.createElement("halcyon-adaptive-card"); try { kid.setConfig(cfg); } catch { continue; } }
          else { try { const helpers = await window.loadCardHelpers?.(); if (!helpers) continue; kid = helpers.createCardElement(cfg); } catch { continue; } }
          kid.setAttribute("in-panel", ""); this._kids.set(key, kid);
        }
        kid.hass = this._h;
        const slot = r.querySelector(`.slot[data-slot="${i}"]`); if (slot && kid.parentNode !== slot) slot.replaceChildren(kid);
      }
      for (const k of [...this._kids.keys()]) if (!want.has(k)) this._kids.delete(k);
    }
  }
  CanvasCard.css = `
    ha-card { display:block; height:auto; overflow:hidden; container:cv / inline-size; }
    .cv { display:grid; grid-template-columns:repeat(var(--cols), minmax(0, 1fr)); grid-auto-rows:var(--row); gap:${CV.gap}px; padding:calc(${CV.pad}px * var(--halcyon-pad, 1)); border-radius:inherit; min-height:var(--row); }
    .cv.bare { background:none; }
    .none { grid-column:1 / -1; grid-row:1 / span 2; display:grid; place-items:center; font-size:14px; }
    .pc { position:relative; min-width:0; min-height:0; container-type:size; display:flex; align-items:center; justify-content:var(--al, flex-start); text-align:var(--ta, left); border-radius:calc(14px * var(--halcyon-round, 1)); box-sizing:border-box; }
    .pc.tile { background:var(--halcyon-surface-2, rgba(127,127,127,.12)); padding:0 calc(12px * var(--halcyon-pad, 1)); }
    .pc[data-act] { cursor:pointer; } .pc[data-act]:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
    .pc.off { opacity:.35; }
    .tx { display:block; width:100%; font-size:calc(min(62cqh, 9cqw) * var(--k)); line-height:1.2; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:calc(500 + var(--halcyon-weight-shift, 0)); }
    .k-name .tx { font-weight:calc(700 + var(--halcyon-weight-shift, 0)); }
    .k-text .tx { white-space:normal; font-size:calc(min(52cqh, 7cqw) * var(--k)); max-height:100%; }
    .rd, .ck { display:flex; flex-direction:column; justify-content:center; align-items:var(--al, flex-start); width:100%; height:100%; min-width:0; }
    .rd .v, .ck .v { font-size:calc(min(52cqh, 24cqw) * var(--k)); line-height:1; font-weight:calc(400 + var(--halcyon-weight-shift, 0)); letter-spacing:-.01em; font-variant-numeric:tabular-nums; white-space:nowrap; }
    .rd .v small { font-size:.5em; margin-left:2px; opacity:.7; vertical-align:top; }
    .l { font-size:calc(min(18cqh, 9cqw, 15px) * max(var(--k), 1)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; margin-top:4px; }
    .ic { display:grid; place-items:center; width:100%; height:100%; --mdc-icon-size:calc(min(70cqh, 70cqw) * var(--k)); color:var(--halcyon-muted, var(--secondary-text-color)); }
    .ic.on { color:var(--halcyon-accent, var(--primary-color)); }
    .k-icon[style*="color:"] .ic { color:inherit; }
    .bt { display:flex; align-items:center; gap:10px; width:100%; height:100%; padding:0 12px; box-sizing:border-box; border-radius:inherit; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); transition:background .2s, color .2s; }
    .bt.on { background:var(--hx-g, none), var(--halcyon-on, var(--primary-color)); color:var(--halcyon-on-ink, #fff); }
    .bt .bubble { flex:none; display:grid; place-items:center; width:min(40px, 70cqh); height:min(40px, 70cqh); border-radius:50%; background:color-mix(in srgb, currentColor 10%, transparent); --mdc-icon-size:min(22px, 40cqh); }
    .bt .bn { display:flex; flex-direction:column; min-width:0; } .bt b { font-size:calc(min(15px, 30cqh) * var(--k)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .bt small { font-size:calc(min(13px, 24cqh) * var(--k)); opacity:.75; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .sl { position:relative; display:block; width:100%; height:100%; }
    .sl input { -webkit-appearance:none; appearance:none; margin:0; width:100%; height:100%; border-radius:calc(14px * var(--halcyon-round, 1)); cursor:pointer;
      background:linear-gradient(90deg, color-mix(in srgb, var(--halcyon-on, var(--primary-color)) 55%, transparent) var(--p, 0%), var(--halcyon-surface-2, rgba(127,127,127,.14)) var(--p, 0%)); }
    .sl input::-webkit-slider-thumb { -webkit-appearance:none; width:6px; height:60%; border-radius:3px; background:var(--halcyon-on-ink, #fff); box-shadow:0 0 0 1px rgb(0 0 0 / .1); }
    .sl input::-moz-range-thumb { width:6px; height:60%; border:0; border-radius:3px; background:var(--halcyon-on-ink, #fff); }
    .sl input:disabled { cursor:default; }
    .sn, .sv { position:absolute; top:50%; transform:translateY(-50%); pointer-events:none; font-size:calc(min(14px, 36cqh) * var(--k)); font-weight:calc(600 + var(--halcyon-weight-shift, 0)); white-space:nowrap; }
    .sn { left:14px; max-width:60%; overflow:hidden; text-overflow:ellipsis; } .sv { right:14px; font-variant-numeric:tabular-nums; }
    .gr { position:relative; width:100%; height:100%; display:flex; flex-direction:column; }
    .gl { display:flex; justify-content:space-between; gap:8px; font-size:calc(min(14px, 20cqh) * var(--k)); padding:2px 2px 0; } .gl b { font-variant-numeric:tabular-nums; }
    .gr svg { flex:1; width:100%; min-height:0; } .gw { margin:auto; font-size:13px; }
    .gr .a { fill:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 16%, transparent); }
    .gr .ln { fill:none; stroke:var(--halcyon-accent, var(--primary-color)); stroke-width:2; stroke-linejoin:round; stroke-linecap:round; }
    .k-graph[style*="color:"] .gr .ln { stroke:currentColor; } .k-graph[style*="color:"] .gr .a { fill:color-mix(in srgb, currentColor 16%, transparent); }
    .k-picture img { width:100%; height:100%; border-radius:inherit; display:block; }
    .pic { display:grid; place-items:center; width:100%; height:100%; border-radius:inherit; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); --mdc-icon-size:32px; }
    .slot { width:100%; height:100%; overflow:auto; scrollbar-width:none; border-radius:inherit; }
    .slot > * { display:block; }
  `;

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
  const CV_KINDS = [["name", "Name", "mdi:format-title"], ["reading", "Reading", "mdi:numeric"], ["button", "Button", "mdi:gesture-tap-button"], ["slider", "Slider", "mdi:tune-variant"],
    ["icon", "Icon", "mdi:emoticon-outline"], ["graph", "Graph", "mdi:chart-bell-curve-cumulative"], ["text", "Text", "mdi:text"], ["picture", "Picture", "mdi:image-outline"],
    ["clock", "Clock", "mdi:clock-outline"], ["part", "Device panel", "mdi:view-dashboard-outline"]];
  const CV_KIND = Object.fromEntries(CV_KINDS.map(([k, n, i]) => [k, { n, i }]));
  const CV_SIZEOF = { name: [12, 1], text: [12, 1], reading: [4, 2], button: [6, 2], slider: [12, 1], icon: [2, 2], graph: [12, 3], picture: [6, 4], clock: [6, 2], part: [12, 5] };
  // which devices fit each kind of piece, for its picker and for a good first pick
  const CV_FOR = { reading: ["sensor", "climate", "weather", "binary_sensor", "number", "input_number"], graph: ["sensor"], button: ["light", "switch", "fan", "input_boolean", "cover", "lock", "scene", "script", "media_player", "climate", "button", "vacuum"],
    slider: ["light", "cover", "media_player", "fan", "number", "input_number", "climate", "humidifier", "valve", "water_heater"], icon: ["light", "switch", "binary_sensor", "lock", "cover", "sensor"],
    part: ["climate", "media_player", "fan", "vacuum", "cover", "light", "humidifier", "water_heater", "lock", "remote", "sensor"], picture: ["camera", "image", "person", "media_player"], name: null };
  const CV_SWATCH = ["", ...CV_COLORS];
  const CV_TAPS = [["none", "Do nothing"], ["toggle", "Switch it on or off"], ["more-info", "Show more about it"], ["navigate", "Open another page"], ["url", "Open a website"], ["perform-action", "Do something else…"]];
  const CV_SHOW = [["always", "Always"], ["on", "Only while a device is on"], ["off", "Only while a device is off"], ["above", "Only while a reading is above…"], ["below", "Only while a reading is below…"],
    ["phone", "Only on phones"], ["big", "Only on bigger screens"]];
  const CV_PHONE_Q = "(max-width: 767px)", CV_BIG_Q = "(min-width: 768px)";
  // what counts as off, for any kind of device: heating is "heat" and a TV "playing" when on, a door "closed" when not open
  const CV_OFF = ["off", "closed", "locked", "docked", "idle", "standby"], CV_GONE = ["unavailable", "unknown"];
  const CV_ONOFF = ["light", "switch", "fan", "input_boolean", "binary_sensor", "climate", "media_player", "cover", "lock", "humidifier", "water_heater", "vacuum", "valve", "siren", "remote", "automation"];
  const CV_NUM = ["sensor", "number", "input_number"];
  // "Show it" from Home Assistant's conditions, when they are one of the simple kinds the studio offers
  const cvShowOf = (v) => {
    if (v == null || (Array.isArray(v) && !v.length)) return { k: "always" };
    const c = Array.isArray(v) && v.length === 1 ? v[0] : null; if (!isObj(c)) return { k: "custom" };
    if (c.condition === "screen") return { k: c.media_query === CV_PHONE_Q ? "phone" : c.media_query === CV_BIG_Q ? "big" : "custom" };
    if ((c.condition === "state" || c.condition == null) && !c.attribute) {
      if (c.state === "on" || String(c.state_not) === String([...CV_OFF, ...CV_GONE])) return { k: "on", e: c.entity };
      if (c.state === "off" || String(c.state) === String(CV_OFF)) return { k: "off", e: c.entity };
    }
    if (c.condition === "numeric_state" && c.above != null && c.below == null) return { k: "above", e: c.entity, n: c.above };
    if (c.condition === "numeric_state" && c.below != null && c.above == null) return { k: "below", e: c.entity, n: c.below };
    return { k: "custom" };
  };
  const cvShowTo = (k, e, n) => k === "always" ? undefined : k === "phone" ? [{ condition: "screen", media_query: CV_PHONE_Q }] : k === "big" ? [{ condition: "screen", media_query: CV_BIG_Q }]
    : k === "on" ? [{ condition: "state", entity: e || "", state_not: [...CV_OFF, ...CV_GONE] }] : k === "off" ? [{ condition: "state", entity: e || "", state: [...CV_OFF] }] : [{ condition: "numeric_state", entity: e || "", [k]: num(n, 0) }];
  // a "Show it" rule whose device isn't picked yet: it hides nothing, and isn't kept
  const cvOpen = (v) => Array.isArray(v) && v.length === 1 && v[0]?.entity === "";
  const CV_STUDIO_CSS = `
    :host { all:initial; } dialog { position:fixed; inset:0; width:100vw; height:100dvh; max-width:none; max-height:none; margin:0; padding:0; border:0; overflow:hidden;
      background:var(--halcyon-bg, var(--primary-background-color, #f2f4f7)); color:var(--halcyon-text, var(--primary-text-color, #1c2430));
      font-family:var(--halcyon-font, var(--ha-font-family-body, Roboto, system-ui, sans-serif)); font-size:14px; -webkit-font-smoothing:antialiased; }
    dialog::backdrop { background:rgb(0 0 0 / .4); }
    .app { display:grid; grid-template-rows:auto 1fr; height:100%; }
    button, input, select, textarea { font:inherit; color:inherit; }
    .top { display:flex; align-items:center; gap:8px; padding:10px 14px; background:var(--ha-card-background, var(--card-background-color, #fff)); border-bottom:1px solid var(--halcyon-line, var(--divider-color, #e2e6ec)); flex-wrap:wrap; }
    .top h1 { font-size:17px; margin:0 10px 0 4px; font-weight:700; white-space:nowrap; } .sp { flex:1; }
    .b { display:inline-flex; align-items:center; gap:6px; min-height:40px; padding:0 14px; border-radius:999px; border:1px solid var(--halcyon-line, var(--divider-color, #d7dce4)); background:transparent; cursor:pointer; --mdc-icon-size:18px; white-space:nowrap; }
    .b:hover { background:color-mix(in srgb, currentColor 6%, transparent); } .b:disabled { opacity:.4; cursor:default; background:none; }
    .b:focus-visible, .t:focus-visible, .seg button:focus-visible, .sw:focus-visible { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
    .b.p { background:var(--halcyon-accent, var(--primary-color)); border-color:transparent; color:var(--halcyon-on-ink, var(--text-primary-color, #fff)); font-weight:600; }
    .b.red { color:var(--halcyon-red, #d33); }
    .seg { display:inline-flex; background:var(--halcyon-surface-2, rgba(127,127,127,.12)); border-radius:999px; padding:3px; gap:2px; flex-wrap:wrap; }
    .seg button { border:0; background:none; border-radius:999px; min-height:34px; padding:0 12px; cursor:pointer; display:inline-flex; gap:6px; align-items:center; --mdc-icon-size:18px; }
    .seg button[aria-pressed="true"] { background:var(--ha-card-background, var(--card-background-color, #fff)); box-shadow:0 1px 3px rgb(0 0 0 / .18); font-weight:600; }
    .main { display:grid; grid-template-columns:220px minmax(0, 1fr) 330px; min-height:0; }
    .pal, .props { background:var(--ha-card-background, var(--card-background-color, #fff)); overflow:auto; padding:16px; min-height:0; }
    .pal { border-right:1px solid var(--halcyon-line, var(--divider-color, #e2e6ec)); } .props { border-left:1px solid var(--halcyon-line, var(--divider-color, #e2e6ec)); }
    h3 { font-size:12px; text-transform:uppercase; letter-spacing:.06em; color:var(--halcyon-muted, var(--secondary-text-color)); margin:2px 0 10px; display:flex; align-items:center; gap:8px; --mdc-icon-size:18px; }
    .kinds { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
    .t { display:flex; flex-direction:column; align-items:center; gap:4px; padding:12px 6px; border-radius:14px; border:0; background:var(--halcyon-surface-2, rgba(127,127,127,.1)); cursor:grab; font-size:13px; touch-action:none; user-select:none; -webkit-user-select:none; --mdc-icon-size:24px; }
    .t:hover { background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 14%, transparent); }
    .hint { font-size:13px; color:var(--halcyon-muted, var(--secondary-text-color)); line-height:1.5; background:var(--halcyon-surface-2, rgba(127,127,127,.08)); border-radius:12px; padding:10px 12px; margin:14px 0 0; }
    .stage { position:relative; overflow:auto; padding:28px 20px 90px; display:flex; justify-content:center; align-items:flex-start; }
    .frame { position:relative; width:var(--fw, 560px); max-width:100%; flex:none; transition:width .2s; }
    .frame > .lbl { position:absolute; top:-22px; left:4px; font-size:12px; color:var(--halcyon-muted, var(--secondary-text-color)); }
    .ov { position:absolute; touch-action:pan-y; }
    .ov.grid::before { content:""; position:absolute; inset:0; pointer-events:none; border-radius:4px; opacity:.35; transition:opacity .15s;
      background-image:linear-gradient(to right, color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 9%, transparent) 0 var(--cw), transparent var(--cw)),
      linear-gradient(to bottom, color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 9%, transparent) 0 var(--rh), transparent var(--rh)); background-size:var(--sx) var(--sy); }
    .ov.busy::before { opacity:1; }
    .box { position:absolute; border-radius:12px; cursor:grab; touch-action:none; outline:1px dashed color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 45%, transparent); outline-offset:2px; }
    .box:hover { outline:2px solid color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 60%, transparent); }
    .box.sel { outline:2px solid var(--halcyon-accent, var(--primary-color)); z-index:3; }
    .box.lift { cursor:grabbing; background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 10%, transparent); }
    .box .tag { position:absolute; left:-2px; top:-24px; font-size:11.5px; font-weight:600; padding:3px 8px; border-radius:6px; white-space:nowrap; pointer-events:none;
      background:var(--halcyon-accent, var(--primary-color)); color:var(--halcyon-on-ink, #fff); display:none; } .box.sel .tag { display:block; }
    .box .h { position:absolute; width:28px; height:28px; display:none; touch-action:none; } .box.sel .h { display:block; }
    .box .h::after { content:""; position:absolute; inset:7px; border-radius:50%; background:var(--ha-card-background, #fff); border:2px solid var(--halcyon-accent, var(--primary-color)); box-sizing:border-box; }
    .h.nw { left:-14px; top:-14px; cursor:nwse-resize; } .h.ne { right:-14px; top:-14px; cursor:nesw-resize; } .h.sw { left:-14px; bottom:-14px; cursor:nesw-resize; } .h.se { right:-14px; bottom:-14px; cursor:nwse-resize; }
    .guide { position:absolute; background:#e5489b; pointer-events:none; z-index:4; } .guide.v { width:2px; margin-left:-1px; } .guide.hz { height:2px; margin-top:-1px; }
    .drop { position:absolute; border-radius:12px; border:2px dashed var(--halcyon-accent, var(--primary-color)); background:color-mix(in srgb, var(--halcyon-accent, var(--primary-color)) 12%, transparent); pointer-events:none; }
    .ghost { position:fixed; z-index:10; pointer-events:none; padding:10px 14px; border-radius:14px; background:var(--halcyon-accent, var(--primary-color)); color:var(--halcyon-on-ink, #fff); font-weight:600; display:flex; gap:8px; align-items:center; box-shadow:0 12px 30px rgb(0 0 0 / .3); transform:translate(-50%, -50%); }
    .f { margin:0 0 16px; } .f > label, .f > .lab { display:block; font-size:13px; font-weight:600; margin:0 0 6px; }
    .f input[type=text], .f input[type=number], .f input[type=url], .f select, .f textarea { width:100%; box-sizing:border-box; min-height:42px; padding:8px 12px; border-radius:10px;
      border:1px solid var(--halcyon-line, var(--divider-color, #d7dce4)); background:var(--ha-card-background, var(--card-background-color, #fff)); }
    .f textarea { min-height:70px; resize:vertical; } .f small { display:block; color:var(--halcyon-muted, var(--secondary-text-color)); margin-top:4px; font-size:12px; }
    .f .row { display:flex; gap:8px; align-items:center; } .f .row > * { flex:1; min-width:0; }
    .sws { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
    .sw { width:30px; height:30px; border-radius:50%; border:0; cursor:pointer; background:var(--c); box-shadow:inset 0 0 0 1px rgb(0 0 0 / .15); padding:0; display:grid; place-items:center; --mdc-icon-size:16px; }
    .sw[aria-pressed="true"] { outline:2px solid var(--halcyon-accent, var(--primary-color)); outline-offset:2px; }
    .sw.none { background:repeating-linear-gradient(45deg, transparent 0 5px, rgb(127 127 127 / .25) 5px 7px); }
    .sw.own { position:relative; overflow:hidden; background:conic-gradient(red, yellow, lime, cyan, blue, magenta, red); } .sw.own input { position:absolute; inset:0; opacity:0; cursor:pointer; }
    .acts { display:flex; flex-wrap:wrap; gap:8px; margin-top:8px; }
    .toast { position:absolute; left:50%; bottom:20px; transform:translateX(-50%); background:#222; color:#fff; border-radius:12px; padding:10px 10px 10px 16px; display:flex; gap:12px; align-items:center; z-index:20; box-shadow:0 8px 24px rgb(0 0 0 / .3); }
    .toast button { background:none; border:0; color:#9cc2ff; font-weight:700; cursor:pointer; padding:6px 8px; }
    .ask { position:absolute; inset:0; background:rgb(0 0 0 / .35); display:grid; place-items:center; z-index:30; }
    .ask > div { background:var(--ha-card-background, var(--card-background-color, #fff)); border-radius:20px; padding:22px; max-width:360px; margin:16px; box-shadow:0 20px 50px rgb(0 0 0 / .3); }
    .ask p { margin:0 0 18px; font-size:16px; line-height:1.4; } .ask .acts { justify-content:flex-end; }
    .add, .shut { display:none; }
    @media (max-width:900px) {
      .main { grid-template-columns:minmax(0, 1fr); } .top { flex-wrap:nowrap; padding:8px 10px; gap:6px; } .top h1, .b .w, .seg .w { display:none; } .b { padding:0 11px; } .top .sp { flex:1; min-width:0; } .top .b { padding:0 9px; } .top .b.p { padding:0 12px; } .top .seg { flex-wrap:nowrap; } .top .seg button { padding:0 9px; }
      .toast { bottom:84px; max-width:calc(100% - 32px); box-sizing:border-box; }
      .pal { position:absolute; left:0; right:0; bottom:0; max-height:62%; z-index:8; border-radius:22px 22px 0 0; box-shadow:0 -8px 30px rgb(0 0 0 / .2); border:0; transform:translateY(105%); transition:transform .25s; }
      .pal.open { transform:none; }
      .props { position:absolute; left:0; right:0; bottom:0; max-height:52%; z-index:7; border-radius:22px 22px 0 0; box-shadow:0 -8px 30px rgb(0 0 0 / .2); border:0; }
      .props:not(.open) { display:none; }
      .add { display:inline-flex; position:absolute; right:16px; bottom:18px; z-index:6; box-shadow:0 8px 20px rgb(0 0 0 / .25); min-height:48px; padding:0 20px; font-size:15px; }
      .shut { display:inline-flex; position:sticky; float:right; top:0; }
      .kinds { grid-template-columns:repeat(auto-fill, minmax(92px, 1fr)); }
    }
    @media (prefers-reduced-motion:reduce) { .frame, .pal, .bt { transition:none !important; } }
  `;
  // a device panel with nothing in it
  const cvBlank = (el) => !el?.shadowRoot?.querySelector("ha-card .ctl")?.childElementCount;
  class CanvasStudio extends HTMLElement {
    set hass(h) { this._h = h; if (this._card) this._card.hass = h; for (const el of this._live || []) el.hass = h; }
    get hass() { return this._h; }
    open(cfg, piece, done) {
      this._c = JSON.parse(JSON.stringify(cfg)); this._c.pieces ||= [];
      this._start = JSON.stringify(this._c); this._done = done; this._undo = []; this._redo = [];
      this._sel = piece != null && this._c.pieces[piece] ? piece : null; this._mode = window.matchMedia(CV_PHONE_Q).matches ? "phone" : "wide";
      const r = this.attachShadow({ mode: "open" });
      r.innerHTML = `<style>${CV_STUDIO_CSS}</style><dialog aria-label="Arrange your card"><div class="app">
        <div class="top"><button class="b" data-do="close" aria-label="Close"><ha-icon icon="mdi:close"></ha-icon><span class="w">Close</span></button><h1>Arrange your card</h1>
          <button class="b" data-do="undo" aria-label="Undo"><ha-icon icon="mdi:undo"></ha-icon><span class="w">Undo</span></button>
          <button class="b" data-do="redo" aria-label="Redo"><ha-icon icon="mdi:redo"></ha-icon><span class="w">Redo</span></button>
          <span class="seg" role="group" aria-label="Screen size"><button data-mode="wide"><ha-icon icon="mdi:monitor"></ha-icon><span class="w">Big screens</span></button><button data-mode="phone"><ha-icon icon="mdi:cellphone"></ha-icon><span class="w">Phones</span></button></span>
          <span class="sp"></span><button class="b" data-do="reset"><ha-icon icon="mdi:restart"></ha-icon><span class="w">Start over</span></button>
          <button class="b p" data-do="done"><ha-icon icon="mdi:check"></ha-icon><span>Done</span></button></div>
        <div class="main">
          <div class="pal"><button class="b shut" data-do="pal" aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button><h3>Add to the card</h3><div class="kinds">${CV_KINDS.map(([k, n, i]) => `<button class="t" data-kind="${k}"><ha-icon icon="${i}"></ha-icon>${esc(n)}</button>`).join("")}</div>
            <p class="hint"><b>Drag</b> a piece onto the card, or tap it to add it. <b>Drag</b> pieces to move them, pull a round corner to make them bigger or smaller. Tap a piece to change it.</p></div>
          <div class="stage"><div class="frame"><span class="lbl"></span><div class="host"></div><div class="ov grid"></div></div>
            <button class="b p add" data-do="pal"><ha-icon icon="mdi:plus"></ha-icon>Add</button></div>
          <div class="props"></div>
        </div></div></dialog>`;
      this._dlg = r.querySelector("dialog"); this._ov = r.querySelector(".ov"); this._frame = r.querySelector(".frame");
      this._card = document.createElement("halcyon-canvas-card"); this._card._studio = true;
      r.querySelector(".host").append(this._card);
      // inside Home Assistant's own element: its pickers ask the elements around them for its texts and data
      (document.querySelector("home-assistant")?.shadowRoot || document.body).append(this);
      r.addEventListener("click", (e) => this._click(e));
      this._dlg.addEventListener("cancel", (e) => { e.preventDefault(); if (this._sel != null) { this._pick(null); } else this._close(); });
      this._dlg.addEventListener("keydown", (e) => this._key(e));
      this._ov.addEventListener("pointerdown", (e) => this._down(e));
      for (const t of r.querySelectorAll(".t")) t.addEventListener("pointerdown", (e) => this._palDown(e, t.dataset.kind));
      this._ro = new ResizeObserver(() => this._boxes()); this._ro.observe(this._frame);
      this._dlg.showModal();
      this._sync(true);
    }
    // ----- changes, with undo
    _snap() { return JSON.stringify(this._c); }
    _commit(before) { if (before === this._snap()) return; this._undo.push(before); if (this._undo.length > 200) this._undo.shift(); this._redo = []; this._sync(); }
    _edit(fn, { panel = true, group } = {}) {
      const before = this._snap();
      // typing in one field is one step to undo, not one per letter
      if (!(group && this._group === group && Date.now() - this._groupT < 1500)) { this._undo.push(before); if (this._undo.length > 200) this._undo.shift(); }
      this._group = group; this._groupT = Date.now(); this._redo = [];
      fn(this._c); this._sync(panel);
    }
    _undoIt() { if (!this._undo.length) return; this._redo.push(this._snap()); this._c = JSON.parse(this._undo.pop()); this._group = null; if (this._sel != null && !this._c.pieces[this._sel]) this._sel = null; this._sync(true); }
    _redoIt() { if (!this._redo.length) return; this._undo.push(this._snap()); this._c = JSON.parse(this._redo.pop()); this._group = null; if (this._sel != null && !this._c.pieces[this._sel]) this._sel = null; this._sync(true); }
    _sync(panel = true) {
      const r = this.shadowRoot, phone = this._mode === "phone";
      this._card.toggleAttribute("force-phone", phone); this._card.toggleAttribute("force-wide", !phone); this._frame.style.setProperty("--fw", phone ? "380px" : "560px");
      r.querySelector(".lbl").textContent = phone ? "How it looks on a phone" : "How it looks on a computer or tablet";
      for (const b of r.querySelectorAll("[data-mode]")) b.setAttribute("aria-pressed", String(b.dataset.mode === this._mode));
      r.querySelector('[data-do="undo"]').disabled = !this._undo.length; r.querySelector('[data-do="redo"]').disabled = !this._redo.length;
      this._card.setConfig(this._c); if (this._h) this._card.hass = this._h;
      requestAnimationFrame(() => this._boxes());
      if (panel) this._panel();
    }
    // ----- where things are: each piece's cells in the arrangement being edited
    _places() { const all = this._c.pieces, cols = cvCols(this._c), wide = cvWide(all, cols); return this._mode === "phone" ? cvPhone(all, wide, cols) : wide; }
    _geo() {
      const cv = this._card.shadowRoot?.querySelector(".cv"); if (!cv) return null;
      const fr = this._frame.getBoundingClientRect(), b = cv.getBoundingClientRect(), cs = getComputedStyle(cv);
      const pl = parseFloat(cs.paddingLeft) || 0, pt = parseFloat(cs.paddingTop) || 0, cols = cvCols(this._c), row = cvRow(this._c), gap = CV.gap;
      const w = b.width - pl * 2, cw = (w - (cols - 1) * gap) / cols;
      return { x: b.left - fr.left + pl, y: b.top - fr.top + pt, w, cw, row, gap, cols, sx: cw + gap, sy: row + gap };
    }
    _rect(g, [x, y, w, h]) { return { l: x * g.sx, t: y * g.sy, w: w * g.cw + (w - 1) * g.gap, h: h * g.row + (h - 1) * g.gap }; }
    _boxes() {
      const g = this._geo(); if (!g) return; this._g = g;
      const ov = this._ov, at = this._places(), rows = Math.max(3, at.reduce((m, a) => Math.max(m, a[1] + a[3]), 0) + 2);
      Object.assign(ov.style, { left: g.x + "px", top: g.y + "px", width: g.w + "px", height: rows * g.sy - g.gap + "px" });
      ov.style.setProperty("--cw", g.cw + "px"); ov.style.setProperty("--rh", g.row + "px"); ov.style.setProperty("--sx", g.sx + "px"); ov.style.setProperty("--sy", g.sy + "px");
      // the card grows to the rows the studio shows, so there is room to drop below the last piece
      const cv = this._card.shadowRoot.querySelector(".cv"); if (cv) cv.style.minHeight = rows * g.sy - g.gap + "px";
      ov.replaceChildren(...this._c.pieces.map((p, i) => {
        const r = this._rect(g, at[i]), el = document.createElement("div"), k = CV_KIND[p.type] || { n: "Piece" };
        el.className = "box" + (i === this._sel ? " sel" : "") + (this._drag?.i === i ? " lift" : ""); el.dataset.i = i;
        Object.assign(el.style, { left: r.l + "px", top: r.t + "px", width: r.w + "px", height: r.h + "px" });
        const who = p.entity && this._h?.states[p.entity] ? ` · ${this._h.states[p.entity].attributes.friendly_name || p.entity}` : "";
        el.innerHTML = `<span class="tag">${esc(k.n + who)}</span>${["nw", "ne", "sw", "se"].map((c) => `<span class="h ${c}" data-h="${c}"></span>`).join("")}`;
        el.setAttribute("aria-label", k.n + who);
        return el;
      }), ...(this._lines || []).map(([d, v]) => { const el = document.createElement("div"); el.className = "guide " + d;
        Object.assign(el.style, d === "v" ? { left: v + "px", top: "-12px", bottom: "-12px" } : { top: v + "px", left: "-12px", right: "-12px" }); return el; }),
      ...(this._dropAt ? [(() => { const r = this._rect(g, this._dropAt), el = document.createElement("div"); el.className = "drop"; Object.assign(el.style, { left: r.l + "px", top: r.t + "px", width: r.w + "px", height: r.h + "px" }); return el; })()] : []));
    }
    // a piece's place in the arrangement being edited; on phones the first change fixes every piece's phone place, as it shows now
    _setAt(c, i, at) {
      if (this._mode === "phone") { if (!c.pieces.some((p) => cvAt(p.phone))) { const now = this._places(); c.pieces.forEach((p, j) => { p.phone = now[j]; }); } c.pieces[i].phone = at; }
      else c.pieces[i].at = at;
    }
    // a piece put in a new place: pieces it now covers move down out of its way (and the ones they then cover, in turn),
    // so pieces never sit on top of each other by accident
    _place(c, i, at) {
      this._setAt(c, i, at);
      const all = this._placesOf(c), done = new Set([i]);
      const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
      for (let n = 0; n < 400; n++) {
        let moved = false;
        for (const j of all.map((_, k) => k).sort((a, b) => all[a][1] - all[b][1])) {
          if (j === i) continue;
          const over = [...done].filter((k) => k !== j && hit(all[j], all[k]));
          if (!over.length) { done.add(j); continue; }
          all[j] = [all[j][0], Math.max(...over.map((k) => all[k][1] + all[k][3])), all[j][2], all[j][3]]; this._setAt(c, j, all[j]); done.add(j); moved = true;
        }
        if (!moved) break;
      }
    }
    _placesOf(c) { const cols = cvCols(c), wide = cvWide(c.pieces, cols); return this._mode === "phone" ? cvPhone(c.pieces, wide, cols) : wide; }
    // ----- dragging a piece, or a corner of it
    _down(e) {
      if (e.button > 0) return;
      const box = e.target.closest?.(".box"); if (!box) { this._pick(null); return; }
      e.preventDefault();
      const i = +box.dataset.i, h = e.target.dataset?.h || "", at = this._places()[i];
      this._sel = i; // its settings open once the finger is up, so a sheet never slides over a drag
      this._drag = { i, h, x: e.clientX, y: e.clientY, at, before: this._snap(), moved: false }; this._ov.classList.add("busy");
      this._ov.setPointerCapture(e.pointerId);
      const move = (ev) => this._move(ev), up = (ev) => { this._ov.removeEventListener("pointermove", move); this._ov.removeEventListener("pointerup", up); this._ov.removeEventListener("pointercancel", up); this._up(ev); };
      this._ov.addEventListener("pointermove", move); this._ov.addEventListener("pointerup", up); this._ov.addEventListener("pointercancel", up);
    }
    _move(e) {
      const d = this._drag, g = this._g; if (!d || !g) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 4) return; d.moved = true;
      const cx = Math.round(dx / g.sx), cy = Math.round(dy / g.sy); let [x, y, w, h] = d.at;
      if (!d.h) { x = Math.min(Math.max(0, x + cx), g.cols - w); y = Math.max(0, y + cy); }
      else {
        if (d.h.includes("e")) w = Math.min(Math.max(1, w + cx), g.cols - x);
        if (d.h.includes("s")) h = Math.max(1, h + cy);
        if (d.h.includes("w")) { const nx = Math.min(Math.max(0, x + cx), x + w - 1); w += x - nx; x = nx; }
        if (d.h.includes("n")) { const ny = Math.min(Math.max(0, y + cy), y + h - 1); h += y - ny; y = ny; }
      }
      const at = [x, y, w, h]; if (d.now && d.now.join() === at.join()) return; d.now = at;
      // from where everything was when the drag began: this piece in its new place, and any piece it lands on pushed down
      this._c = JSON.parse(d.before); this._place(this._c, d.i, at);
      this._lines = this._guides(d.i, at);
      this._card.setConfig(this._c); this._boxes();
    }
    _up() {
      const d = this._drag; this._drag = null; this._lines = null; this._ov.classList.remove("busy");
      if (d?.moved && d.now) this._commit(d.before); else this._boxes();
      if (d) this._panel(); // a tap or a drag: either way the piece's settings show
    }
    // pink lines where the piece's edges or middle line up with another piece's
    _guides(i, at) {
      const g = this._g, all = this._places(), r = this._rect(g, at), out = [];
      const xs = (q) => [q.l, q.l + q.w, q.l + q.w / 2], ys = (q) => [q.t, q.t + q.h, q.t + q.h / 2];
      for (const [j, a] of all.entries()) { if (j === i) continue; const q = this._rect(g, a);
        for (const v of xs(r)) if (xs(q).some((u) => Math.abs(u - v) < 1)) out.push(["v", v]);
        for (const v of ys(r)) if (ys(q).some((u) => Math.abs(u - v) < 1)) out.push(["hz", v]); }
      return out;
    }
    // ----- the pieces on the left: drag one onto the card, or tap it to add it where there is room
    _palDown(e, kind) {
      if (e.button > 0) return; e.preventDefault();
      const sx = e.clientX, sy = e.clientY, t = e.currentTarget; let ghost = null;
      t.setPointerCapture(e.pointerId);
      const cell = (ev) => { const g = this._g, o = this._ov.getBoundingClientRect(), st = this.shadowRoot.querySelector(".stage").getBoundingClientRect();
        if (!g || ev.clientX < st.left || ev.clientX > st.right || ev.clientY < st.top || ev.clientY > st.bottom) return null;
        const [w, h] = this._sizeOf(kind); return [Math.min(Math.max(0, Math.round((ev.clientX - o.left) / g.sx - w / 2)), g.cols - w), Math.max(0, Math.round((ev.clientY - o.top) / g.sy - h / 2)), w, h]; };
      const move = (ev) => {
        if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
        if (!ghost) { ghost = document.createElement("div"); ghost.className = "ghost"; ghost.innerHTML = `<ha-icon icon="${CV_KIND[kind].i}"></ha-icon>${esc(CV_KIND[kind].n)}`; this.shadowRoot.querySelector(".app").append(ghost); this.shadowRoot.querySelector(".pal").classList.remove("open"); }
        ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px";
        const at = cell(ev); if (String(at) !== String(this._dropAt)) { this._dropAt = at; this._boxes(); }
      };
      const up = (ev) => {
        t.removeEventListener("pointermove", move); t.removeEventListener("pointerup", up); t.removeEventListener("pointercancel", up);
        const at = ghost ? cell(ev) : undefined; ghost?.remove(); this._dropAt = null;
        if (ev.type === "pointercancel" || (ghost && !at)) { this._boxes(); return; }
        this._add(kind, at);
      };
      t.addEventListener("pointermove", move); t.addEventListener("pointerup", up); t.addEventListener("pointercancel", up);
    }
    _sizeOf(kind) { const [w, h] = CV_SIZEOF[kind] || [6, 2], cols = cvCols(this._c); return [Math.max(1, Math.round((w * cols) / 12)), h]; }
    // a good first device for a new piece: the picked piece's, if it fits, else the first of a kind that fits
    _firstFor(kind) {
      const want = CV_FOR[kind]; if (want === undefined) return undefined;
      const fits = (id) => id && this._h?.states[id] && (!want || want.includes(id.split(".")[0]));
      const own = (id) => fits(id) && (kind !== "part" || !id.startsWith("sensor.")), sel = this._c.pieces[this._sel]?.entity; if (own(sel)) return sel;
      const used = this._c.pieces.map((p) => p.entity).find(own); if (used) return used;
      if (!want) return undefined;
      const st = Object.values(this._h?.states || {});
      for (const d of want) { const s = st.find((x) => x.entity_id.startsWith(d + ".") && x.state !== "unavailable" && (kind !== "graph" && kind !== "reading" || d !== "sensor" || Number.isFinite(parseFloat(x.state)))); if (s) return s.entity_id; }
      return undefined;
    }
    _add(kind, at) {
      const [w, h] = this._sizeOf(kind), p = { type: kind }, e = this._firstFor(kind);
      if (e) p.entity = e;
      if (kind === "text") p.text = "Your text";
      if (kind === "part") p.part = this._firstPart(e);
      if (kind === "name" && !e) p.text = "Name";
      this._edit((c) => {
        c.pieces.push(p); const i = c.pieces.length - 1, cols = cvCols(c);
        if (at) this._place(c, i, at);
        else { const spot = (list) => { const t = cvWide([...list.map((a) => ({ at: a })), { type: kind, at: null }], cols); const s = t.at(-1); return [s[0], s[1], w, h].map((v, j) => (j === 2 ? Math.min(w, cols) : v)); };
          const wide = cvWide(c.pieces.slice(0, i), cols); p.at = spot(wide); this._fixFree(p, wide, cols);
          if (c.pieces.slice(0, i).some((q) => cvAt(q.phone))) { const ph = cvPhone(c.pieces.slice(0, i), wide, cols); p.phone = [0, ph.reduce((m, a) => Math.max(m, a[1] + a[3]), 0), cols, h]; } }
        this._sel = i;
      });
      this._toast(`${CV_KIND[kind].n} added. Drag it where you want it.`);
      if (kind === "part") this._fit(this._sel);
    }
    // the parts a device's panel really has, by drawing each one out of sight. An alert only shows while it holds, so it stays
    _partsOf(id) {
      this._has ||= new Map(); if (this._has.has(id)) return this._has.get(id);
      const got = CV_PARTS.filter(([part]) => {
        if (part === "alert") return true; if (!this._h?.states[id]) return false;
        try { const k = document.createElement("halcyon-adaptive-card"); k.setConfig({ type: "custom:halcyon-adaptive-card", entity: id, sections: [part] }); k.hass = this._h; return !cvBlank(k); } catch { return false; }
      });
      this._has.set(id, got); return got;
    }
    _firstPart(id) {
      const has = this._partsOf(id).map(([k]) => k), want = ({ climate: "target", media_player: "now", fan: "speed", vacuum: "actions", cover: "actions", lock: "actions", remote: "remote", sensor: "tiles" })[(id || "").split(".")[0]];
      return has.includes(want) ? want : "head";
    }
    // a part of a device's panel gets the rows it needs, once it's drawn: no gap under it and nothing cut off. Part of the step
    // before it, so one undo takes both back
    async _fit(i) {
      const p = this._c.pieces[i], key = p && `${p.entity}|${p.part}`, now = () => { const q = this._c.pieces[i]; return this.isConnected && !this._drag && q && `${q.entity}|${q.part}` === key; };
      await new Promise((ok) => setTimeout(ok, 400)); if (!now()) return;
      const kid = this._card.shadowRoot?.querySelector(`.slot[data-slot="${i}"]`)?.firstElementChild, px = kid?.offsetHeight || 0, g = this._geo(); if (!g) return;
      if (cvBlank(kid)) { this._toast("This part has nothing to show right now."); return; }
      const at = this._places()[i], h = Math.max(1, Math.ceil((px + g.gap - 2) / g.sy)); if (h === at[3]) return;
      this._place(this._c, i, [at[0], at[1], at[2], h]); this._sync(false);
    }
    // the first spot where a piece of its own size fits
    _fixFree(p, taken, cols) {
      const [, , w, h] = p.at, free = (x, y) => !taken.some(([a, b, c, d]) => x < a + c && a < x + w && y < b + d && b < y + h);
      for (let y = 0; y < 200; y++) for (let x = 0; x + w <= cols; x++) if (free(x, y)) { p.at = [x, y, w, h]; return; }
    }
    // ----- picking a piece shows its settings
    _pick(i, panel = true) {
      this._sel = i; if (panel) this._panel(); this._boxes();
      this.shadowRoot.querySelector(".props").classList.toggle("open", i != null);
    }
    _click(e) {
      const b = e.target.closest?.("[data-do], [data-mode]"); if (!b) return;
      if (b.dataset.mode) { if (b.dataset.mode !== this._mode) { this._mode = b.dataset.mode; this._sync(true);
        if (this._mode === "phone" && !this._c.pieces.some((p) => cvAt(p.phone))) this._toast("On phones the pieces stack by themselves. Move any of them to make your own phone layout."); } return; }
      const d = b.dataset.do;
      if (d === "undo") this._undoIt(); else if (d === "redo") this._redoIt();
      else if (d === "done") this._finish(JSON.parse(this._snap()));
      else if (d === "close") this._close();
      else if (d === "pal") this.shadowRoot.querySelector(".pal").classList.toggle("open");
      else if (d === "shut") this._pick(null);
      else if (d === "reset") this._ask("Remove every piece and start with an empty card? You can still undo it.", "Start over", () => { this._sel = null; this._edit((c) => { c.pieces = []; }); });
      else if (d === "auto") this._edit((c) => { for (const p of c.pieces) delete p.phone; });
      else if (d === "copy" && this._sel != null) { const i = this._sel; this._edit((c) => { const p = JSON.parse(JSON.stringify(c.pieces[i])); const a = this._places()[i]; delete p.phone;
        p.at = [a[0], a[1] + a[3], a[2], a[3]]; c.pieces.splice(i + 1, 0, p); this._sel = i + 1; }); this._toast("Copied. The copy is just below."); }
      else if (d === "remove" && this._sel != null) { const i = this._sel; this._sel = null; this._edit((c) => { c.pieces.splice(i, 1); }); this._pick(null); this._toast("Removed.", true); }
      else if (d === "front" && this._sel != null) { const i = this._sel; this._edit((c) => { c.pieces.push(...c.pieces.splice(i, 1)); this._sel = c.pieces.length - 1; }); }
      else if (d === "fill") { const id = this._fillWith; if (!id) return; this._edit((c) => { const top = cvWide(c.pieces, cvCols(c)).reduce((m, a) => Math.max(m, a[1] + a[3]), 0); c.pieces.push(...cvFromEntity(this._h, id, top, cvCols(c))); }); this._toast("Added. Move or remove anything you like."); }
    }
    _key(e) {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.composedPath()[0]?.tagName || "") || e.composedPath().some((n) => n.localName?.startsWith?.("ha-selector") || n.localName === "ha-textfield");
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z" && !typing) { e.preventDefault(); e.shiftKey ? this._redoIt() : this._undoIt(); return; }
      if (mod && e.key.toLowerCase() === "y" && !typing) { e.preventDefault(); this._redoIt(); return; }
      if (typing || this._sel == null) return;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); this.shadowRoot.querySelector('[data-do="remove"]')?.click(); return; }
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!step) return;
      e.preventDefault();
      const i = this._sel, cols = cvCols(this._c);
      let [x, y, w, h] = this._places()[i];
      if (e.shiftKey) { w = Math.min(Math.max(1, w + step[0]), cols - x); h = Math.max(1, h + step[1]); } else { x = Math.min(Math.max(0, x + step[0]), cols - w); y = Math.max(0, y + step[1]); }
      this._edit((c) => this._place(c, i, [x, y, w, h]), { panel: false, group: "key" });
    }
    _toast(msg, undo) {
      const app = this.shadowRoot.querySelector(".app"); app.querySelector(".toast")?.remove(); clearTimeout(this._tt);
      const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button data-do="undo">Undo</button>` : ""}`;
      app.append(t); this._tt = setTimeout(() => t.remove(), 4000);
    }
    _ask(msg, yes, then) {
      const a = document.createElement("div"); a.className = "ask"; a.innerHTML = `<div role="alertdialog" aria-label="${esc(msg)}"><p>${esc(msg)}</p><div class="acts"><button class="b">Keep editing</button><button class="b p">${esc(yes)}</button></div></div>`;
      const [no, ok] = a.querySelectorAll("button"); no.onclick = () => a.remove(); ok.onclick = () => { a.remove(); then(); };
      this.shadowRoot.querySelector(".app").append(a); ok.focus();
    }
    _close() { if (this._snap() === this._start) this._finish(null); else this._ask("Leave without keeping your changes?", "Leave", () => this._finish(null)); }
    _finish(cfg) {
      if (cfg) { cfg.pieces = cfg.pieces.map((p) => { const q = { ...p }; if (cvOpen(q.visibility)) delete q.visibility; for (const k of Object.keys(q)) if (q[k] === undefined || q[k] === "") delete q[k]; return q; }); }
      this._ro?.disconnect(); this._dlg.close(); this.remove(); this._done?.(cfg);
    }
    // ----- the settings, in plain words
    _panel() {
      const box = this.shadowRoot.querySelector(".props"); box.replaceChildren(); this._live = [];
      const p = this._c.pieces[this._sel], i = this._sel;
      box.classList.toggle("open", p != null);
      const add = (...els) => box.append(...els);
      const set = (patch, opt) => this._edit((c) => { Object.assign(c.pieces[i], patch); for (const [k, v] of Object.entries(patch)) if (v === undefined) delete c.pieces[i][k]; }, opt);
      if (!p) {
        add(this._h3("mdi:card-outline", "The whole card"));
        add(this._field("Background", this._swatches(this._c.background, (v) => this._edit((c) => { if (v) c.background = v; else delete c.background; }), true)));
        add(this._field("Colour of buttons and sliders", this._swatches(this._c.accent, (v) => this._edit((c) => { if (v) c.accent = v; else delete c.accent; }))));
        add(this._field("Row height", this._seg([["compact", "Small"], ["", "Normal"], ["roomy", "Tall"]], this._c.rows || "", (v) => this._edit((c) => { if (v) c.rows = v; else delete c.rows; delete c.row_height; }))));
        if (this._mode === "phone") add(this._field("Phone layout", Object.assign(document.createElement("div"), { innerHTML: `<button class="b" data-do="auto"><ha-icon icon="mdi:auto-fix"></ha-icon>Let the pieces stack by themselves</button>` })));
        const fill = this._entity(undefined, null, (v) => { this._fillWith = v; });
        const go = Object.assign(document.createElement("div"), { className: "acts", innerHTML: `<button class="b p" data-do="fill"><ha-icon icon="mdi:auto-fix"></ha-icon>Add its pieces</button>` });
        add(this._field("Quick start: add a device's name, reading and buttons at once", fill, go));
        add(Object.assign(document.createElement("p"), { className: "hint", innerHTML: "Tap a piece on the card to change it. Keys: arrows move it, Shift + arrows resize it, Delete removes it, Ctrl + Z undoes." }));
        return;
      }
      const t = p.type, k = CV_KIND[t] || { n: "Piece", i: "mdi:shape" };
      const head = this._h3(k.i, k.n); head.append(Object.assign(document.createElement("span"), { className: "sp" }));
      const shut = Object.assign(document.createElement("button"), { className: "b", innerHTML: `<ha-icon icon="mdi:close"></ha-icon>`, title: "Close" }); shut.dataset.do = "shut"; shut.setAttribute("aria-label", "Close"); head.append(shut);
      add(head);
      if (t === "name" || t === "text") add(this._field(t === "name" ? "Text (leave empty to use the device's name)" : "Text", this._text(p.text, (v) => set({ text: v }, { panel: false, group: "text" + i }), t === "text")));
      if (CV_FOR[t] !== undefined || t === "picture") add(this._field(t === "name" ? "Name of" : t === "picture" ? "Picture of (or give an address below)" : "Shows", this._entity(p.entity, CV_FOR[t], (v) => { set({ entity: v || undefined, ...(t === "part" && v && !this._partsOf(v).some(([k]) => k === p.part) ? { part: this._firstPart(v) } : {}) }); if (t === "part") this._fit(i); })));
      if (t === "part") add(this._field("Which part", this._select(CV_PARTS.filter(([k]) => k === (p.part || "head") || this._partsOf(p.entity).some(([x]) => x === k)), p.part || "head", (v) => { set({ part: v }); this._fit(i); })));
      if (["reading", "button", "slider", "graph"].includes(t)) add(this._field("Name (leave empty to use the device's)", this._text(p.name, (v) => set({ name: v || undefined }, { panel: false, group: "name" + i }))));
      if (t === "reading") {
        add(this._field("Name under it", this._seg([["", "Show"], ["no", "Hide"]], p.label === false ? "no" : "", (v) => set({ label: v ? false : undefined }))));
        add(this._field("Decimals", this._seg([["", "Auto"], ["0", "0"], ["1", "1"], ["2", "2"]], p.precision == null ? "" : String(p.precision), (v) => set({ precision: v === "" ? undefined : +v }))));
      }
      if (t === "graph") add(this._field("Time it covers", this._seg([["6", "6 h"], ["12", "12 h"], ["", "Day"], ["48", "2 days"], ["168", "Week"]], p.hours ? String(p.hours) : "", (v) => set({ hours: v ? +v : undefined }))));
      if (t === "button") add(this._field("State under the name", this._seg([["", "Show"], ["no", "Hide"]], p.state === false ? "no" : "", (v) => set({ state: v ? false : undefined }))));
      if (t === "icon" || t === "button") add(this._field("Icon (leave empty for the device's own)", this._icon(p.icon, (v) => set({ icon: v || undefined }))));
      if (t === "picture") { add(this._field("Picture address", this._text(p.image, (v) => set({ image: v || undefined }, { panel: false, group: "img" + i }))));
        add(this._field("Fit", this._seg([["", "Fill the space"], ["whole", "Show it whole"]], p.fit || "", (v) => set({ fit: v || undefined })))); }
      if (t === "clock") add(this._field("Show", this._seg([["", "Time and date"], ["time", "Time"], ["date", "Date"]], p.show || "", (v) => set({ show: v || undefined }))));
      if (!["part", "picture"].includes(t)) add(this._field("Size", this._seg([["s", "S"], ["m", "M"], ["", "L"], ["xl", "XL"]], p.size === "l" ? "" : p.size || "", (v) => set({ size: v || undefined }))));
      if (["name", "text", "reading", "clock", "icon"].includes(t)) add(this._field("Line up", this._seg([["", "Left"], ["center", "Middle"], ["right", "Right"]], p.align === "left" ? "" : p.align || "", (v) => set({ align: v || undefined }))));
      if (!["part", "picture"].includes(t)) add(this._field(t === "button" || t === "slider" ? "Colour when on" : "Colour", this._swatches(p.color, (v) => set({ color: v || undefined }))));
      if (!["button", "slider", "part", "picture"].includes(t)) add(this._field("Background", this._seg([["", "None"], ["tile", "Soft box"]], p.background === "tile" ? "tile" : "", (v) => set({ background: v || undefined }))));
      if (!["slider", "part"].includes(t)) add(this._tapField(p, set));
      add(this._showField(p, set));
      add(Object.assign(document.createElement("div"), { className: "acts", innerHTML: `<button class="b" data-do="copy"><ha-icon icon="mdi:content-copy"></ha-icon>Copy</button>
        <button class="b" data-do="front"><ha-icon icon="mdi:arrange-bring-to-front"></ha-icon>To the front</button><button class="b red" data-do="remove"><ha-icon icon="mdi:delete-outline"></ha-icon>Remove</button>` }));
    }
    _h3(icon, text) { const h = document.createElement("h3"); h.innerHTML = `<ha-icon icon="${esc(icon)}"></ha-icon><span>${esc(text)}</span>`; return h; }
    _field(label, ...els) { const f = document.createElement("div"); f.className = "f"; const l = document.createElement("span"); l.className = "lab"; l.textContent = label; f.append(l, ...els.filter(Boolean)); return f; }
    _seg(opts, now, on) {
      const s = document.createElement("div"); s.className = "seg"; s.setAttribute("role", "group");
      for (const [v, l] of opts) { const b = document.createElement("button"); b.type = "button"; b.textContent = l; b.setAttribute("aria-pressed", String(v === now)); b.onclick = () => on(v); s.append(b); }
      return s;
    }
    _select(opts, now, on) { const s = document.createElement("select"); for (const [v, l] of opts) s.append(new Option(l, v, false, v === now)); s.onchange = () => on(s.value); return s; }
    _text(now, on, long) { const t = document.createElement(long ? "textarea" : "input"); if (!long) t.type = "text"; t.value = now ?? ""; t.oninput = () => on(t.value); return t; }
    // Home Assistant's own pickers where they are loaded (the edit dialog loads them), else a plain field
    _haSel(selector, now, on, label) {
      if (customElements.get("ha-selector")) {
        const el = document.createElement("ha-selector"); el.hass = this._h; el.selector = selector; el.value = now; if (label) el.label = label;
        el.addEventListener("value-changed", (ev) => { ev.stopPropagation(); on(ev.detail.value); }); this._live.push(el); return el;
      }
      return null;
    }
    _entity(now, domains, on) {
      // the devices by id, not by kind: given a kind, Home Assistant's list also offers to create a helper, in a dialog that would open behind this one
      const el = this._haSel({ entity: domains ? { include_entities: Object.keys(this._h?.states || {}).filter((x) => domains.includes(x.split(".")[0])) } : {} }, now, on, now ? "" : "Pick a device");
      if (el) { el.required = false; return el; }
      const i = document.createElement("input"); i.type = "text"; i.value = now || ""; i.placeholder = "Pick a device";
      const dl = document.createElement("datalist"); dl.id = "ents" + Math.random().toString(36).slice(2); i.setAttribute("list", dl.id);
      for (const id of Object.keys(this._h?.states || {}).filter((x) => !domains || domains.includes(x.split(".")[0])).sort()) dl.append(new Option(this._h.states[id].attributes.friendly_name || id, id));
      i.onchange = () => on(i.value.trim()); const w = document.createElement("div"); w.append(i, dl); return w;
    }
    _icon(now, on) { return this._haSel({ icon: {} }, now, on) || this._text(now, on); }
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
      return w;
    }
    _tapField(p, set) {
      const a = p.tap_action, now = a?.action || (p.entity ? CV_TAP[p.type] || "none" : "none"), f = this._field("When tapped", this._select(CV_TAPS.filter(([v]) => p.entity || !["toggle", "more-info"].includes(v)), now,
        (v) => set({ tap_action: v === (p.entity ? CV_TAP[p.type] || "none" : "none") ? undefined : v === "navigate" ? { action: v, navigation_path: "" } : v === "url" ? { action: v, url_path: "https://" } : v === "perform-action" ? { action: v } : { action: v } })));
      if (now === "navigate") f.append(this._text(a?.navigation_path, (v) => set({ tap_action: { action: "navigate", navigation_path: v } }, { panel: false, group: "nav" })),
        Object.assign(document.createElement("small"), { textContent: "The end of the page's address, such as /dashboard-home/lights" }));
      if (now === "url") f.append(this._text(a?.url_path, (v) => set({ tap_action: { action: "url", url_path: v } }, { panel: false, group: "url" })));
      if (now === "perform-action") { const el = this._haSel({ ui_action: { actions: ["perform-action", "toggle", "more-info", "navigate", "url"] } }, a, (v) => set({ tap_action: v || undefined }));
        if (el) f.append(el); else f.append(Object.assign(document.createElement("small"), { textContent: "Open this in Home Assistant's card editor to pick the action." })); }
      return f;
    }
    _showField(p, set) {
      const s = cvShowOf(p.visibility), opts = [...CV_SHOW, ...(s.k === "custom" ? [["custom", "A rule of its own (kept as it is)"]] : [])];
      // the device a rule follows: the one picked before, or the piece's own, if it can be on or off (or is a number)
      const kinds = (k) => (k === "on" || k === "off" ? CV_ONOFF : CV_NUM), fit = (id, k) => (id && kinds(k).includes(id.split(".")[0]) ? id : "");
      const f = this._field("Show it", this._select(opts, s.k, (v) => { if (v !== "custom") set({ visibility: cvShowTo(v, fit(s.e, v) || fit(p.entity, v), s.n ?? (v === "above" || v === "below" ? 20 : undefined)) }); }));
      if (["on", "off", "above", "below"].includes(s.k)) {
        f.append(Object.assign(document.createElement("small"), { textContent: s.e ? "The device it follows:" : "Now pick the device it should follow:" }), this._entity(s.e || undefined, kinds(s.k), (v) => set({ visibility: cvShowTo(s.k, v, s.n) })));
        if (s.k === "above" || s.k === "below") { const n = document.createElement("input"); n.type = "number"; n.value = s.n ?? ""; n.setAttribute("aria-label", s.k === "above" ? "Above" : "Below"); n.oninput = () => set({ visibility: cvShowTo(s.k, s.e, n.value) }, { panel: false, group: "num" }); f.append(n); }
      }
      if (s.k !== "always") f.append(Object.assign(document.createElement("small"), { textContent: "While it's hidden, the editor shows it faint." }));
      return f;
    }
  }
  if (!customElements.get("halcyon-canvas-studio")) customElements.define("halcyon-canvas-studio", CanvasStudio);

  // Building blocks for your own cards: class MyCard extends Halcyon.Card { _deps() { ... } _html() { ... } }
  window.Halcyon = { ...(window.Halcyon || {}), Card: HalcyonCard, popup, glance, report, strings, BASE, SKY, esc, fmt, num, partOfDay, WX_TEXT, WX_ICON, energyTips: ENERGY_TIPS };

  const CARDS = [
    ["halcyon-welcome-card", WelcomeCard, "Halcyon Welcome", "A greeting with the date or a clock, a summary of your home and a few chips, on a sky that follows the time of day."],
    ["halcyon-weather-card", WeatherCard, "Halcyon Weather", "Today's weather on a matching sky, and the next five days."],
    ["halcyon-room-card", RoomCard, "Halcyon Room", "A room's temperature and humidity, with a toggle for each device."],
    ["halcyon-climate-card", ClimateCard, "Halcyon Climate", "A dial for a thermostat or air conditioner, with its modes."],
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
    ["halcyon-devices-card", DevicesCard, "Halcyon Devices", "Every device in one panel, with a tab for each room and a search field."],
    ["halcyon-camera-card", CameraCard, "Halcyon Camera", "A camera still that refreshes while it is on screen; tap for the live view."],
    ["halcyon-adaptive-card", AdaptiveCard, "Halcyon Adaptive", "Everything for one device, worked out from what it has: its controls, readings as colour tiles, settings as buttons and alerts while they hold. Change any of it."],
    ["halcyon-remote-card", RemoteCard, "Halcyon Remote", "A TV remote: arrows, OK, back, home, volume, power and app buttons, for Android TV, Apple TV, Roku, Samsung, Sony and LG."],
    ["halcyon-network-card", NetworkCard, "Halcyon Network", "Download and upload now with a line of the last hours, ping, speed test and data used. Make it a whole network page with detail: true."],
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
  CameraCard.noLook = ["accent", "accent_ink", "tiles", "tiles_ink", "text", "secondary"];
  // the player is drawn on its artwork in white; the media page is on the card's own colours
  MediaCard.noLook = (c) => (c.detail ? ["accent_ink"] : ["tiles_ink", "text", "secondary"]);
  PeopleCard.noLook = (c) => (c.detail ? ["tiles_ink"] : ["accent_ink", "tiles", "tiles_ink"]);
  // a page's boxes are the cards inside it, which keep their own Style
  PageCard.noLook = ["tiles", "tiles_ink"];
  // cards with parts that turn on and off: Style groups their colours by state, and the preview can show each state
  for (const C of [RoomCard, DevicesCard, LightCard, ClimateCard, MediaCard, ModesCard, AdaptiveCard, RemoteCard, VacuumCard, SecurityCard]) C.hasStates = true;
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
})();
