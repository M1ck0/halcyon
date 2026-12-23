// The setup wizard's knowledge, with no page and no Home Assistant calls in it, so tests/test_wizard.mjs can run it in Node:
// its words, the kinds of device and their brands, what is in a home (things), what goes where (picks), what the one-tap modes
// do (modeSteps) and the dashboard made of it all (build). halcyon-wizard.js is the page that asks the questions.

// ---------- The words. One "key": "text", per line, the same rules as the EN table in halcyon-cards.js. People can change or
// translate them in the same file of their own (docs/reference/languages.md). After a change run
// python3 tests/check_languages.py --write
export const EN = {
    "wizard.title": "Halcyon setup",
    "wizard.menu": "Open the menu",
    "wizard.back": "Back",
    "wizard.next": "Next",
    "wizard.skip": "Skip this step",
    "wizard.close": "Close",
    "wizard.cancel": "Cancel",
    "wizard.retry": "Try again",
    "wizard.simple": "Simple",
    "wizard.detailed": "Detailed",
    "wizard.step_of": "Step {n} of {all}: {name}",
    "wizard.step_short": "{n}/{all} {name}",
    "wizard.finish_now": "Finish now",
    "wizard.saving": "Saving",
    "wizard.loading": "One moment",
    "wizard.auto": "Pick for me",
    "wizard.none": "None",
    "wizard.problem": "Something went wrong: {error}",
    "wizard.offline": "Home Assistant isn't answering. Check your connection and try again.",

    // The steps' names
    "wizard.step.start": "Start",
    "wizard.step.have": "Your devices",
    "wizard.step.connect": "Connect",
    "wizard.step.rooms": "Rooms",
    "wizard.step.home": "Home page",
    "wizard.step.modes": "Modes",
    "wizard.step.pages": "Pages",
    "wizard.step.look": "Look",
    "wizard.step.finish": "Finish",

    // Start
    "wizard.start.title": "Let's set up your home",
    "wizard.start.again": "Welcome back",
    "wizard.start.text": "Answer a few questions and you get a finished dashboard with your own devices on it. You don't need to know anything about Home Assistant.",
    "wizard.start.again_text": "Your answers from last time are filled in. Change what you like and finish, and your dashboard is made again.",
    "wizard.start.simple": "A few easy questions. We choose the rest for you.",
    "wizard.start.simple_tag": "Best for most people",
    "wizard.start.detailed": "The same questions, and you also choose what goes on each page and what each button does.",
    "wizard.start.one": "Or change just one thing",
    "wizard.start.layout": "Layout",
    "wizard.start.tips": "Show the tips again",
    "wizard.start.switch": "You can switch between Simple and Detailed at any moment, at the top of the page.",
    "wizard.start.go": "Start",
    "wizard.start.resume": "Carry on where I stopped",
    "wizard.start.safe": "Nothing you already have is deleted. Your other dashboards stay as they are.",
    "wizard.start.undo": "Put my previous dashboard back",
    "wizard.start.undo_text": "The version from before the wizard last changed it, {when}.",
    "wizard.start.undone": "Your previous dashboard is back.",

    // Your devices
    "wizard.have.title": "What do you have at home?",
    "wizard.have.text": "Tap everything you have. Don't worry if it isn't connected yet, that is the next step.",
    "wizard.have.scan": "I don't know, look for me",
    "wizard.have.scanning": "Looking around your home",
    "wizard.have.scan_here.one": "{n} kind of device is already connected. We ticked it below.",
    "wizard.have.scan_here.other": "{n} kinds of device are already connected. We ticked them below.",
    "wizard.have.scan_found": "Found on your network, and you can connect it in the next step: {names}.",
    "wizard.have.scan_missing": "Is something missing? Tick it yourself. Many devices can't be found this way.",
    "wizard.have.scan_none": "Nothing is connected yet, and nothing showed up on your network. That's normal for many devices. Tick what you have yourself.",
    "wizard.have.found.one": "{n} already here",
    "wizard.have.found.other": "{n} already here",
    "wizard.kind.lights": "Lights",
    "wizard.kind.plugs": "Smart plugs and switches",
    "wizard.kind.climate": "Heating and air conditioning",
    "wizard.kind.media": "TV and speakers",
    "wizard.kind.vacuum": "Robot vacuum",
    "wizard.kind.cameras": "Cameras and doorbells",
    "wizard.kind.security": "Locks and alarm",
    "wizard.kind.blinds": "Blinds, curtains and garage",
    "wizard.kind.sensors": "Temperature, door and motion sensors",
    "wizard.kind.air": "Fans and air purifiers",
    "wizard.kind.energy": "Electricity meter or solar",
    "wizard.kind.appliances": "Washer, dryer and kitchen",
    "wizard.kind.garden": "Garden",
    "wizard.kind.phones": "Phones, to know who is home",
    "wizard.kind.calendar": "Calendar",
    "wizard.kind.weather": "Weather",
    "wizard.kind.network": "Network and home server",

    // Connect
    "wizard.connect.title": "Connect your devices",
    "wizard.connect.text": "Do the ones you like now. You can skip any of them and come back later.",
    "wizard.connect.found": "Found in your home",
    "wizard.connect.found_text": "These are on your network right now. Tap one to add it.",
    "wizard.connect.done": "Already connected",
    "wizard.connect.done_text": "Open one to add another brand.",
    "wizard.connect.all_set": "Everything you picked is connected. You can go on.",
    "wizard.connect.later": "Saved for later",
    "wizard.connect.later_text": "These didn't connect last time. Tap one to try again.",
    "wizard.connect.forget": "Forget {name}",
    "wizard.connect.which": "Which brand?",
    "wizard.connect.here.one": "{n} here already",
    "wizard.connect.here.other": "{n} here already",
    "wizard.connect.nothing": "Not connected yet",
    "wizard.connect.added": "Connected",
    "wizard.connect.more": "More brands",
    "wizard.connect.unlisted": "My brand isn't listed",
    "wizard.connect.unlisted_text": "Type the brand's name. It is usually on the device or its box, or it is the name of its app.",
    "wizard.connect.search": "Brand or app name",
    "wizard.connect.no_match": "Nothing with that name. Try the name of the app you use for it, or look on its box for Matter, Zigbee, Z-Wave or HomeKit.",
    "wizard.connect.stick": "No app, or it came with a small USB stick?",
    "wizard.connect.phone1": "On the phone, get the app called Home Assistant from the App Store or Google Play.",
    "wizard.connect.phone2": "Open it at home, on your own Wi-Fi. It finds your home by itself. If it asks for an address, type {url}",
    "wizard.connect.phone3": "Sign in with that person's own name and password, and allow location when it asks.",
    "wizard.connect.phone4": "Everyone needs a sign-in of their own.",
    "wizard.connect.phone_people": "Add a person",

    // The window that connects a device
    "wizard.flow.title": "Connect {name}",
    "wizard.flow.before": "Have this ready",
    "wizard.flow.starting": "Getting ready",
    "wizard.flow.submit": "Continue",
    "wizard.flow.open_site": "Open the sign-in page",
    "wizard.flow.site_text": "Sign in on the page that opens, then come back here. This window goes on by itself.",
    "wizard.flow.waiting": "Waiting for you",
    "wizard.flow.working": "Working on it. This can take a minute.",
    "wizard.flow.done": "{name} is connected",
    "wizard.flow.done_text": "Its devices appear in a moment. You can put them in rooms in the next step.",
    "wizard.flow.ok": "Done",
    "wizard.flow.stopped": "This didn't work",
    "wizard.flow.already": "This one is already connected, so there is nothing to do.",
    "wizard.flow.none_found": "Nothing was found. Check that it is switched on and on the same Wi-Fi as Home Assistant, then try again.",
    "wizard.flow.needs_keys": "{name} asks for a developer key first. That takes a few more steps, which Home Assistant's own page walks you through.",
    "wizard.flow.gone": "This took too long, so Home Assistant stopped it. Start again.",
    "wizard.flow.later": "Skip, remind me later",
    "wizard.flow.required": "Fill in the fields marked with a star.",
    "wizard.flow.in_ha": "Do this in Home Assistant's settings",
    "wizard.flow.unsupported": "This one has a question that only Home Assistant's own page can ask.",
    "wizard.flow.choose": "Choose one",

    // What to have ready, by brand
    "wizard.need.general": "The name and password you use in its app, if it has one.",
    "wizard.need.account": "The email and password you use in the {name} app.",
    "wizard.need.local": "Switch it on and check that it is on the same Wi-Fi as Home Assistant.",
    "wizard.need.hue": "Stand near your Hue Bridge, the small white box. You'll press the round button on it.",
    "wizard.need.tradfri": "The security code, printed under the gateway.",
    "wizard.need.homekit_controller": "The 8-digit code with a small house on it, printed on the device or its box. A device that is in Apple Home already has to be removed there first.",
    "wizard.need.zha": "A Zigbee USB stick, plugged into the machine that runs Home Assistant.",
    "wizard.need.zwave_js": "A Z-Wave USB stick, plugged into the machine that runs Home Assistant, and the Z-Wave server running.",
    "wizard.need.matter": "The Matter server running, and the device's Matter code, printed on it or its box.",
    "wizard.need.tuya": "The Tuya Smart or Smart Life app on your phone. It shows a User Code under Settings, Account and Security.",
    "wizard.need.tv": "Switch the TV on. It may show a question or a code to accept.",
    "wizard.need.camera": "The camera's address on your network and the name and password you gave it.",
    "wizard.need.usb_none": "Nothing to prepare.",
    "wizard.need.pi_hole": "The address of your Pi-hole and its app password.",
    "wizard.need.co2signal": "A free key from the Electricity Maps website.",

    // What to check when connecting fails, by what the brand needs
    "wizard.help.title": "Check these, then try again",
    "wizard.help.wifi": "It is on, and on the same Wi-Fi as Home Assistant. A guest network doesn't count.",
    "wizard.help.restart": "Unplug it for ten seconds, plug it in again and wait a minute.",
    "wizard.help.general": "The name, password and address are typed exactly as in its app or on its label.",
    "wizard.help.account": "The same email and password work in the {name} app on your phone. If you sign in there with Google or Apple, set a password in that app first.",
    "wizard.help.hue": "You press the round button on the bridge first, and continue within 30 seconds.",
    "wizard.help.tradfri": "The security code is the one printed under the gateway, with capitals and small letters as shown.",
    "wizard.help.homekit_controller": "It isn't in Apple Home or another app any more. It can only be connected to one at a time.",
    "wizard.help.zha": "The USB stick is plugged in, and no other program is using it.",
    "wizard.help.zwave_js": "The USB stick is plugged in, and the Z-Wave server is running.",
    "wizard.help.matter": "The Matter server is running, and the device is new or was reset, so it is ready to pair.",
    "wizard.help.tuya": "The User Code is from the same app you scan with, and you scan the picture within a few minutes.",
    "wizard.help.tv": "The TV is really on, not in standby, and you accept the question that shows on its screen.",
    "wizard.help.camera": "The address opens in a browser, and the name and password are the camera's own, not those of its app.",
    "wizard.help.pi_hole": "The password is the app password from the Pi-hole settings, not the one you sign in with.",
    "wizard.help.co2signal": "The key is copied whole, without spaces before or after it.",

    // Rooms
    "wizard.rooms.title": "Where is everything?",
    "wizard.rooms.text": "Add your rooms, then pick a room for each device.",
    "wizard.rooms.yours": "Your rooms",
    "wizard.rooms.new": "Another room",
    "wizard.rooms.add": "Add",
    "wizard.rooms.placed": "Already in a room",
    "wizard.rooms.all_placed": "Every device has a place. You can go on.",
    "wizard.rooms.more": "Show {n} more",
    "wizard.rooms.count.one": "{n} device",
    "wizard.rooms.count.other": "{n} devices",
    "wizard.rooms.devices": "Your devices",
    "wizard.rooms.names.one": "{n} name could be shorter",
    "wizard.rooms.names.other": "{n} names could be shorter",
    "wizard.rooms.names_text": "Only on your dashboard. The names in Home Assistant and in the devices' own apps stay as they are.",
    "wizard.rooms.names_all": "Use all of them",
    "wizard.rooms.names_was": "Now: {name}",
    "wizard.name.in": "{room} {thing}",
    "wizard.name.light": "light",
    "wizard.name.switch": "plug",
    "wizard.name.climate": "thermostat",
    "wizard.name.fan": "fan",
    "wizard.name.media_player": "speaker",
    "wizard.name.camera": "camera",
    "wizard.name.cover": "blind",
    "wizard.name.lock": "lock",
    "wizard.name.vacuum": "vacuum",
    "wizard.rooms.pick": "Room of {name}",
    "wizard.rooms.choose": "Choose a room",
    "wizard.rooms.whole": "The whole home",
    "wizard.rooms.name": "Name of {name}",
    "wizard.rooms.show": "Show {name} on the dashboard",
    "wizard.rooms.blink": "Blink {name}",
    "wizard.rooms.blink_help": "Not sure which light is which? Tap the lamp and it blinks.",
    "wizard.rooms.eye_help": "Tap the eye to leave something off your dashboard.",
    "wizard.rooms.empty": "No devices yet. That's fine: go on, and run this setup again when you've connected some.",
    "wizard.rooms.suggested": "We guessed some rooms from the names. Check them.",
    "wizard.rooms.exists": "You already have a room with that name.",
    "wizard.room.living": "Living room",
    "wizard.room.kitchen": "Kitchen",
    "wizard.room.bedroom": "Bedroom",
    "wizard.room.bathroom": "Bathroom",
    "wizard.room.kids": "Kids' room",
    "wizard.room.hall": "Hall",
    "wizard.room.office": "Office",
    "wizard.room.dining": "Dining room",
    "wizard.room.garage": "Garage",
    "wizard.room.outside": "Outside",

    // Home page (detailed)
    "wizard.home.title": "Your home page",
    "wizard.home.text": "We picked the best fit for each. Change what you like.",
    "wizard.home.name": "Dashboard name",
    "wizard.home.greeting": "Name in the greeting",
    "wizard.home.greeting_help": "Empty: the name of whoever is looking at it.",
    "wizard.home.tiles": "Devices on the home page",
    "wizard.home.tiles_help": "Up to six show at once, in this order. The rest are a tap away.",
    "wizard.home.tiles_auto": "Pick six for me",
    "wizard.home.weather": "Weather",
    "wizard.home.inside": "Inside temperature",
    "wizard.home.humidity": "Inside humidity",
    "wizard.home.climate": "Heating or air conditioning",
    "wizard.home.camera": "Camera",
    "wizard.home.energy": "Energy meter (kWh)",
    "wizard.home.power": "Power used now (W)",
    "wizard.home.price": "Price of one kWh",
    "wizard.home.price_help": "Empty: no costs are shown.",
    "wizard.home.up": "Move {name} up",
    "wizard.home.remove": "Take {name} off",
    "wizard.home.add": "Add a device",

    // Modes
    "wizard.modes.change": "Change what it does",
    "wizard.modes.title": "One tap for the whole home",
    "wizard.modes.text": "Each of these becomes a button on your home page. Turn off the ones you don't want.",
    "wizard.modes.nothing": "These buttons switch lights, TVs and heating. You have none connected yet, so we leave them out for now.",
    "wizard.modes.existing": "You already have buttons for this: {name}. Use those",
    "wizard.modes.safe": "Smart plugs are never switched, so a fridge or a computer stays on.",
    "wizard.modes.try": "Try it",
    "wizard.modes.try_name": "Try {name}",
    "wizard.modes.trying": "Look around. Everything goes back in 10 seconds.",
    "wizard.modes.tried": "Everything is back as it was.",
    "wizard.modes.try_help": "Try it really switches your devices for 10 seconds. A film or song that was playing may not start again by itself.",
    "wizard.mode.home": "Home",
    "wizard.mode.movie": "Movie",
    "wizard.mode.good_night": "Good night",
    "wizard.mode.away": "Away",
    "wizard.act.lights": "Lights",
    "wizard.act.where": "Which lights",
    "wizard.act.media": "TV and speakers",
    "wizard.act.climate": "Heating and air conditioning",
    "wizard.act.fans": "Fans and purifiers",
    "wizard.act.leave": "Leave as they are",
    "wizard.act.on": "Turn on",
    "wizard.act.off": "Turn off",
    "wizard.act.dim": "Dim",
    "wizard.act.all_rooms": "The whole home",
    "wizard.does.lights_on": "Lights on",
    "wizard.does.lights_off": "Lights off",
    "wizard.does.lights_dim": "Lights dimmed",
    "wizard.does.lights_on_in": "Lights on in {room}",
    "wizard.does.lights_off_in": "Lights off in {room}",
    "wizard.does.lights_dim_in": "{room} dimmed",
    "wizard.does.media_on": "TV on",
    "wizard.does.media_off": "TV off",
    "wizard.does.climate_on": "heating on",
    "wizard.does.climate_off": "heating off",
    "wizard.does.fans_on": "fans on",
    "wizard.does.fans_off": "fans off",
    "wizard.does.nothing": "Only lights up the button",

    // Pages (detailed)
    "wizard.pages.title": "Which pages do you want?",
    "wizard.pages.text": "Each page is a tab. On a phone they are the buttons at the bottom.",
    "wizard.pages.none": "Nothing to show on it yet",
    "wizard.page.home": "Home",
    "wizard.page.home_text": "The greeting, your devices, weather, modes and climate",
    "wizard.page.rooms": "Rooms",
    "wizard.page.rooms_text": "A card for each room, and every device with a search",
    "wizard.page.cameras": "Cameras",
    "wizard.page.cameras_text": "Live pictures",
    "wizard.page.vacuum": "Vacuum",
    "wizard.page.vacuum_text": "Start, rooms, suction and parts",
    "wizard.page.media": "Media",
    "wizard.page.media_text": "TVs, speakers and the remote",
    "wizard.page.energy": "Energy",
    "wizard.page.energy_text": "What you use, when, and tips to use less",
    "wizard.page.network": "Network",
    "wizard.page.network_text": "Ad blocking and your home server",
    "wizard.page.everything": "All devices",

    // Words on the cards it makes
    "wizard.card.empty": "Nothing is connected yet. Open the setup, connect your first device, and it shows up here.",
    "wizard.card.empty_link": "Connect my devices",
    "wizard.card.inside": "Inside",
    "wizard.card.outside": "Outside",
    "wizard.card.using": "Using now",
    "wizard.card.room": "Room",
    "wizard.card.target": "Target",
    "wizard.card.humidity": "Humidity",
    "wizard.card.battery": "Battery",
    "wizard.card.cleaned": "Cleaned",
    "wizard.card.filter": "Filter",
    "wizard.card.energy": "Energy",
    "wizard.card.camera": "Camera",
    "wizard.card.modes": "Modes",

    // Look
    "wizard.look.title": "Pick a look",
    "wizard.look.text": "Tap one and this page changes, so you see it at once. You can change it later with the palette button.",
    "wizard.look.mode": "Light or dark",
    "wizard.look.auto": "Follow my device",
    "wizard.look.light": "Light",
    "wizard.look.dark": "Dark",
    "wizard.look.everyone": "Use this look for everyone at home",
    "wizard.look.only_dark": "This one is always dark.",

    // Finish
    "wizard.finish.title": "Ready to make your dashboard",
    "wizard.finish.pick": "Tap a layout to see your home in it.",
    "wizard.finish.text": "See how it will look, then make it.",
    "wizard.finish.layout": "Pick a layout",
    "wizard.finish.now": "Show what matters now at the top",
    "wizard.finish.now_help": "Such as a door left open or the lights that are on. One calm line when nothing is going on.",
    "wizard.finish.health": "Show whether everything still works",
    "wizard.finish.health_help": "It says when a device is offline or a battery runs low. One calm line when all is well.",
    "wizard.layout.classic": "Everything at a glance",
    "wizard.layout.classic_text": "A bit of everything. Good for most homes",
    "wizard.layout.rooms": "Room by room",
    "wizard.layout.rooms_text": "A card for each room, on the first page",
    "wizard.layout.simple": "Big buttons",
    "wizard.layout.simple_text": "Only the main things, large and easy to tap",
    "wizard.layout.wall": "Wall tablet",
    "wizard.layout.wall_text": "A big clock and three columns, for a screen on the wall",
    "wizard.layout.cameras": "Cameras first",
    "wizard.layout.cameras_text": "Live pictures and locks at the top",
    "wizard.finish.pages": "Pages",
    "wizard.finish.first": "Open it first when I open Home Assistant",
    "wizard.finish.first_help": "For everyone at home.",
    "wizard.finish.icon": "Icon in the menu",
    "wizard.finish.changed": "You changed this dashboard yourself since last time",
    "wizard.finish.fresh": "Keep mine and make a new one beside it",
    "wizard.finish.replace": "Replace it. You can put it back from the start of this setup",
    "wizard.finish.make": "Make my dashboard",
    "wizard.finish.remake": "Update my dashboard",
    "wizard.finish.preview": "Preview of your home page",
    "wizard.do.rooms": "Putting devices in rooms",
    "wizard.do.modes": "Making the mode buttons",
    "wizard.do.dashboard": "Making your dashboard",
    "wizard.do.look": "Setting the look",
    "wizard.do.first": "Opening it first",
    "wizard.done.title": "Your home is ready",
    "wizard.done.text": "Open it and tap anything: every tile switches or opens its device.",
    "wizard.done.empty": "There is nothing on it yet. Connect a device and run this setup again, and it fills itself in.",
    "wizard.done.part": "Your dashboard is ready, but one part didn't work",
    "wizard.done.open": "Open my dashboard",
    "wizard.done.phone": "Put it on your phone",
    "wizard.done.phone_scan": "Open the phone's camera, point it at the square and tap the link. The phone has to be on your Wi-Fi.",
    "wizard.done.phone_type": "Or type this address on the phone:",
    "wizard.done.phone_sign": "Sign in with that person's own name and password.",
    "wizard.done.phone_app": "Use it every day? Get the app called Home Assistant from the App Store or Google Play. It finds your home by itself, and it can also tell who is home.",
    "wizard.done.later": "Still to connect",
    "wizard.done.later_text": "We put a reminder in Home Assistant's notifications too.",
    "wizard.done.again": "New device or a different idea? Run this setup again whenever you want. It is under the palette button at the top of your dashboard, in More settings.",
    "wizard.done.sidebar": "Keep this setup in the menu on the left too",
    "wizard.later.note": "Still to connect: {names}.",
    "wizard.later.go": "Carry on",

    // The tips on the new dashboard, and the note about a new device
    "wizard.tour.count": "Tip {n} of {all}",
    "wizard.tour.skip": "Skip the tips",
    "wizard.tour.next": "Next",
    "wizard.tour.end": "Got it",
    "wizard.tour.devices": "Your devices",
    "wizard.tour.devices_text": "Tap a tile to open the device. Its switch turns it on or off right here.",
    "wizard.tour.modes": "One tap for the whole home",
    "wizard.tour.modes_text": "Movie, Good night and the others each switch several things at once.",
    "wizard.tour.pages": "More pages",
    "wizard.tour.pages_text": "Rooms, cameras and the rest each have their own page here.",
    "wizard.tour.look": "Change how it looks",
    "wizard.tour.look_text": "Colours, light and dark are under this button.",
    "wizard.tour.look_setup": "Colours, light and dark are under this button. So is the setup, in More settings, for when you want to change something.",
    "wizard.new.title": "New: {name}",
    "wizard.new.text": "Which room is it in?",
    "wizard.new.add": "Add it",
    "wizard.new.off": "Leave it off",
    "wizard.new.later": "Ask me later",
    "wizard.new.many": "{n} new devices",
    "wizard.new.many_text": "Give them a room in the setup, then update your dashboard.",
    "wizard.new.many_go": "Open the setup",
    "wizard.new.in_room": "{name} is on the {room} card now.",
    "wizard.new.on_page": "{name} is on the {page} page now.",
    "wizard.new.saved": "Saved. To give {name} a bigger place, run the setup again.",
    "wizard.new.hidden": "{name} stays off your dashboard.",
    "wizard.done.modes_simple": "The mode buttons light up, but they don't switch anything yet: Home Assistant didn't accept the scripts."
};

let WORDS = {}, TONGUE = "en";
export const setWords = (words, lang) => { WORDS = words || {}; TONGUE = Object.keys(WORDS).length ? lang : "en"; };
const pick = (table, lang, key, v) => { if (table[key] != null) return table[key]; if (v?.n == null) return undefined;
  let f = "other"; try { f = new Intl.PluralRules(lang).select(Number(v.n)); } catch { /* an odd language code */ } return table[`${key}.${f}`] ?? table[`${key}.other`]; };
export const say = (key, v) => String(pick(WORDS, TONGUE, key, v) ?? pick(EN, "en", key, v) ?? key).replace(/\{(\w+)\}/g, (m, k) => v?.[k] ?? m);

// ---------- Kinds of device and the brands people have. d: the integration, n: the brand as people know it, need: what to have
// ready (a wizard.need key). Only the integrations this Home Assistant really has are offered.
const B = (d, n, need) => ({ d, n, need });
const STICKS = [B("matter", "Matter", "matter"), B("zha", "Zigbee", "zha"), B("zwave_js", "Z-Wave", "zwave_js"), B("homekit_controller", "HomeKit", "homekit_controller")];
export const KINDS = [
  { id: "lights", icon: "mdi:lightbulb-group-outline", brands: [B("hue", "Philips Hue", "hue"), B("tradfri", "IKEA TRÅDFRI", "tradfri"), B("tplink", "TP-Link Tapo and Kasa", "account"), B("tuya", "Tuya and Smart Life", "tuya"),
    B("shelly", "Shelly", "local"), B("wiz", "WiZ", "local"), B("govee_light_local", "Govee", "local"), B("lifx", "LIFX", "local"), B("nanoleaf", "Nanoleaf", "local"), B("yeelight", "Yeelight", "local"), B("wled", "WLED", "local"),
    B("lutron_caseta", "Lutron Caséta", "local"), B("twinkly", "Twinkly", "local"), B("elgato", "Elgato", "local"), B("flux_led", "Magic Home", "local")], sticks: true },
  { id: "plugs", icon: "mdi:power-socket-eu", brands: [B("tplink", "TP-Link Tapo and Kasa", "account"), B("shelly", "Shelly", "local"), B("tuya", "Tuya and Smart Life", "tuya"), B("switchbot_cloud", "SwitchBot", "general"),
    B("homewizard", "HomeWizard", "local"), B("fritzbox", "FRITZ!SmartHome", "general"), B("vesync", "VeSync and Levoit", "account"), B("esphome", "ESPHome", "local")], sticks: true },
  { id: "climate", icon: "mdi:thermostat", brands: [B("tado", "tado°", "account"), B("nest", "Google Nest", "account"), B("ecobee", "ecobee", "account"), B("netatmo", "Netatmo", "account"), B("daikin", "Daikin", "local"),
    B("melcloud_home", "Mitsubishi MELCloud Home", "account"), B("melcloud", "Mitsubishi MELCloud", "account"), B("lg_thinq", "LG ThinQ", "general"), B("sensibo", "Sensibo", "general"), B("gree", "Gree", "local"), B("midea", "Midea", "general"),
    B("lyric", "Honeywell Lyric", "account"), B("honeywell", "Honeywell (US)", "account"), B("hive", "Hive", "account"), B("mill", "Mill", "account"), B("nobo_hub", "Nobø", "local"), B("bosch_shc", "Bosch Smart Home", "general")], sticks: true },
  { id: "media", icon: "mdi:television", brands: [B("samsungtv", "Samsung TV", "tv"), B("webostv", "LG TV", "tv"), B("androidtv_remote", "Android TV and Google TV", "tv"), B("apple_tv", "Apple TV", "tv"), B("cast", "Google Cast and Chromecast", "usb_none"),
    B("sonos", "Sonos", "local"), B("braviatv", "Sony TV", "tv"), B("philips_js", "Philips TV", "tv"), B("roku", "Roku", "tv"), B("vizio", "VIZIO", "tv"), B("alexa_devices", "Amazon Echo", "account"), B("spotify", "Spotify", "account"),
    B("heos", "Denon HEOS", "local"), B("denonavr", "Denon and Marantz", "local"), B("yamaha_musiccast", "Yamaha MusicCast", "local"), B("soundtouch", "Bose SoundTouch", "local"), B("bang_olufsen", "Bang & Olufsen", "local"),
    B("plex", "Plex", "account"), B("jellyfin", "Jellyfin", "general"), B("kodi", "Kodi", "local"), B("playstation_network", "PlayStation", "general"), B("xbox", "Xbox", "account")] },
  { id: "vacuum", icon: "mdi:robot-vacuum", brands: [B("roborock", "Roborock", "account"), B("ecovacs", "Ecovacs Deebot", "account"), B("roomba", "iRobot Roomba", "local"), B("xiaomi_miio", "Xiaomi", "account"), B("sharkiq", "Shark", "account"),
    B("tuya", "Tuya and Smart Life", "tuya"), B("neato", "Neato", "account"), B("lg_thinq", "LG ThinQ", "general"), B("smartthings", "Samsung", "account")] },
  { id: "cameras", icon: "mdi:cctv", brands: [B("ring", "Ring", "account"), B("reolink", "Reolink", "camera"), B("tplink", "TP-Link Tapo", "account"), B("blink", "Blink", "account"), B("nest", "Google Nest", "account"), B("unifiprotect", "UniFi Protect", "general"),
    B("ezviz", "EZVIZ", "account"), B("netatmo", "Netatmo", "account"), B("foscam", "Foscam", "camera"), B("axis", "Axis", "camera"), B("onvif", "Any camera with ONVIF", "camera"), B("generic", "Any camera with an address", "camera")] },
  { id: "security", icon: "mdi:lock-outline", brands: [B("nuki", "Nuki", "local"), B("august", "August", "account"), B("yale", "Yale", "account"), B("schlage", "Schlage", "account"), B("yale_smart_alarm", "Yale alarm", "account"), B("ring", "Ring", "account"),
    B("simplisafe", "SimpliSafe", "account"), B("verisure", "Verisure", "account"), B("abode", "Abode", "account"), B("bosch_shc", "Bosch Smart Home", "general")], sticks: true },
  { id: "blinds", icon: "mdi:window-shutter", brands: [B("overkiz", "Somfy", "account"), B("velux", "Velux", "general"), B("hunterdouglas_powerview", "Hunter Douglas PowerView", "local"), B("motion_blinds", "Motionblinds", "general"),
    B("shelly", "Shelly", "local"), B("switchbot_cloud", "SwitchBot", "general"), B("tuya", "Tuya and Smart Life", "tuya"), B("bond", "Bond", "general")], sticks: true },
  { id: "sensors", icon: "mdi:thermometer", brands: [B("hue", "Philips Hue", "hue"), B("switchbot", "SwitchBot (Bluetooth)", "local"), B("xiaomi_ble", "Xiaomi (Bluetooth)", "local"), B("netatmo", "Netatmo", "account"), B("airthings", "Airthings", "general"),
    B("aranet", "Aranet", "local"), B("shelly", "Shelly", "local"), B("tuya", "Tuya and Smart Life", "tuya"), B("esphome", "ESPHome", "local")], sticks: true },
  { id: "air", icon: "mdi:air-purifier", brands: [B("xiaomi_miio", "Xiaomi", "account"), B("vesync", "VeSync and Levoit", "account"), B("tuya", "Tuya and Smart Life", "tuya"), B("smartthings", "Samsung", "account"), B("bond", "Bond", "general"),
    B("airgradient", "AirGradient", "local"), B("awair", "Awair", "local"), B("purpleair", "PurpleAir", "general")] },
  { id: "energy", icon: "mdi:lightning-bolt-outline", brands: [B("homewizard", "HomeWizard", "local"), B("shelly", "Shelly", "local"), B("tibber", "Tibber", "account"), B("enphase_envoy", "Enphase", "local"), B("solaredge", "SolarEdge", "general"),
    B("fronius", "Fronius", "local"), B("sma", "SMA", "general"), B("growatt_server", "Growatt", "account"), B("powerwall", "Tesla Powerwall", "general"), B("solax", "SolaX", "local"), B("dsmr", "Smart meter cable (DSMR)", "local"),
    B("p1_monitor", "P1 Monitor", "local"), B("sense", "Sense", "account"), B("co2signal", "Electricity Maps", "co2signal")] },
  { id: "appliances", icon: "mdi:washing-machine", brands: [B("home_connect", "Bosch and Siemens Home Connect", "account"), B("miele", "Miele", "account"), B("smartthings", "Samsung", "account"), B("lg_thinq", "LG ThinQ", "general"), B("whirlpool", "Whirlpool", "account")] },
  { id: "garden", icon: "mdi:flower-outline", brands: [B("husqvarna_automower", "Husqvarna Automower", "account"), B("gardena_bluetooth", "Gardena (Bluetooth)", "local"), B("rachio", "Rachio", "general"), B("rainbird", "Rain Bird", "general")] },
  { id: "phones", icon: "mdi:cellphone", brands: [] },
  { id: "calendar", icon: "mdi:calendar-outline", brands: [B("google", "Google Calendar", "account"), B("caldav", "iCloud and other calendars (CalDAV)", "general"), B("local_calendar", "A new calendar in Home Assistant", "usb_none")] },
  { id: "weather", icon: "mdi:weather-partly-cloudy", brands: [B("met", "Met.no, free", "usb_none"), B("openweathermap", "OpenWeatherMap", "general"), B("accuweather", "AccuWeather", "general")] },
  { id: "network", icon: "mdi:server-network", detailed: true, brands: [B("pi_hole", "Pi-hole", "pi_hole"), B("adguard", "AdGuard Home", "general"), B("proxmoxve", "Proxmox", "general"), B("systemmonitor", "This machine", "usb_none"),
    B("unifi", "UniFi Network", "general"), B("fritz", "FRITZ!Box", "general"), B("speedtestdotnet", "Speedtest", "usb_none")] },
];
export const STICK_BRANDS = STICKS;
export const brandOf = (d) => { for (const k of KINDS) { const b = k.brands.find((x) => x.d === d); if (b) return b; } return STICKS.find((x) => x.d === d) || null; };

export const ROOMS = [["living", "mdi:sofa-outline"], ["kitchen", "mdi:silverware-fork-knife"], ["bedroom", "mdi:bed-outline"], ["bathroom", "mdi:shower"], ["kids", "mdi:teddy-bear"], ["hall", "mdi:door"],
  ["office", "mdi:desk"], ["dining", "mdi:table-chair"], ["garage", "mdi:garage"], ["outside", "mdi:tree-outline"]];

// ---------- What is in the home
const dom = (id) => id.split(".")[0];
const attr = (h, id, k) => h.states[id]?.attributes?.[k];
const dc = (h, id) => attr(h, id, "device_class");
export const nameOf = (h, id, a) => a?.names?.[id] || attr(h, id, "friendly_name") || id;
const reg = (h, id) => h.entities?.[id];
const devOf = (h, id) => h.devices?.[reg(h, id)?.device_id];
export const areaOf = (h, id, a) => { const own = a?.rooms?.[id]; if (own !== undefined) return own && h.areas?.[own] ? own : null; return reg(h, id)?.area_id || devOf(h, id)?.area_id || null; };
const areaName = (h, area) => h.areas?.[area]?.name || "";
const labelled = (x) => (x?.labels || []).some((l) => l.replace(/-/g, "_") === "halcyon_hide");
const gone = (h, id) => { const s = h.states[id]?.state; return s === undefined || (s === "unavailable" && attr(h, id, "restored")); };
// everything a person would call theirs: not hidden, not a setting or a diagnostic of a device
const shown = (h, id) => { const e = reg(h, id); return !gone(h, id) && !(e && (e.hidden || e.entity_category)) && !labelled(e) && !labelled(devOf(h, id)) && !labelled(h.areas?.[areaOf(h, id)]); };
const siblings = (h, id) => { const d = reg(h, id)?.device_id; return d ? Object.keys(h.entities).filter((x) => h.entities[x].device_id === d && h.states[x] && x !== id) : []; };

const MAIN = ["climate", "fan", "humidifier", "media_player", "vacuum", "lawn_mower", "camera", "alarm_control_panel", "water_heater", "light", "cover", "lock", "valve", "switch"];
// a device with one of these is that thing: its switches and lights are settings, such as a camera's status light
const WHOLE = new Set(["climate", "humidifier", "media_player", "vacuum", "lawn_mower", "camera", "alarm_control_panel", "water_heater"]);
const NOT_THINGS = new Set(["browser_mod", "hacs", "marketplace", "adaptive_lighting", "homeassistant", "template_helper"]);
const NETWORK = new Set(["pi_hole", "adguard", "proxmoxve", "systemmonitor", "unifi", "fritz", "speedtestdotnet"]);
const ICONS = { climate: "mdi:thermostat", fan: "mdi:fan", humidifier: "mdi:air-humidifier", media_player: "mdi:speaker", vacuum: "mdi:robot-vacuum", lawn_mower: "mdi:robot-mower", camera: "mdi:cctv", alarm_control_panel: "mdi:shield-home-outline",
  water_heater: "mdi:water-boiler", light: "mdi:lightbulb-outline", cover: "mdi:window-shutter", lock: "mdi:lock-outline", valve: "mdi:pipe-valve", switch: "mdi:power-socket-eu" };
const kindOf = (h, id) => {
  const d = dom(id);
  if (NETWORK.has(reg(h, id)?.platform)) return "network";
  return { climate: "climate", water_heater: "climate", fan: "air", humidifier: "air", media_player: "media", vacuum: "vacuum", lawn_mower: "garden", valve: "garden", camera: "cameras", alarm_control_panel: "security", lock: "security",
    light: "lights", cover: "blinds", switch: "plugs" }[d];
};
export function things(h, a) {
  const all = Object.keys(h.states).filter((id) => MAIN.includes(dom(id)) && shown(h, id) && !NOT_THINGS.has(reg(h, id)?.platform)), byDev = new Map();
  for (const id of all) { const d = reg(h, id)?.device_id; if (d) byDev.set(d, [...(byDev.get(d) || []), dom(id)]); }
  const seen = new Set();
  return all.filter((id) => {
    if (a?.have?.[kindOf(h, id)] === false) return false; // found here, and the person unticked that kind
    const d = dom(id), others = byDev.get(reg(h, id)?.device_id) || [];
    if ((d === "switch" || d === "light" || d === "fan") && others.some((x) => WHOLE.has(x))) return false;
    if (d === "switch" && others.some((x) => ["light", "fan", "cover", "lock", "valve"].includes(x))) return false;
    // a camera's two or three streams, or a TV that two integrations know under one name, count once
    if (d === "camera" || d === "media_player") { const key = d + "|" + (d === "camera" && reg(h, id)?.device_id || nameOf(h, id).toLowerCase()); if (seen.has(key)) return false; seen.add(key); }
    return true;
  }).map((id) => ({ id, domain: dom(id), kind: kindOf(h, id), name: nameOf(h, id, a), area: areaOf(h, id, a), device: reg(h, id)?.device_id || null,
    icon: attr(h, id, "icon") || (d => (d === "media_player" && dc(h, id) === "tv" ? "mdi:television" : d === "cover" && ["garage", "gate"].includes(dc(h, id)) ? "mdi:garage" : ICONS[d]))(dom(id)) }))
    .sort((x, y) => MAIN.indexOf(x.domain) - MAIN.indexOf(y.domain) || x.name.localeCompare(y.name));
}
// how many of each kind are here
export function counts(h) {
  const n = {}, add = (k, v = 1) => { n[k] = (n[k] || 0) + v; };
  for (const t of things(h)) add(t.kind);
  for (const id of Object.keys(h.states)) {
    if (!shown(h, id)) continue;
    const d = dom(id), c = dc(h, id);
    if (d === "weather") add("weather"); else if (d === "calendar") add("calendar");
    else if (d === "person" && (attr(h, id, "device_trackers") || []).length) add("phones");
    else if ((d === "sensor" && ["temperature", "humidity"].includes(c)) || (d === "binary_sensor" && ["door", "window", "opening", "garage_door", "motion", "occupancy"].includes(c))) add("sensors");
    else if (d === "sensor" && c === "energy") add("energy");
  }
  return n;
}

// The room a name speaks of: "Kitchen lights" is in the Kitchen. The longest room name wins ("Living room 2" over "Living room")
export function guessRoom(h, name) {
  const plain = (s) => ` ${String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `, n = plain(name);
  const hit = Object.values(h.areas || {}).filter((x) => plain(x.name).trim() && n.includes(plain(x.name))).sort((x, y) => y.name.length - x.name.length)[0];
  return hit?.area_id || null;
}

// A short, plain name for one that came with its brand, model or number in it: "Hue Color + White A19 4F2C" in the Kitchen is
// "Kitchen light". Only a suggestion, and null when the name is fine as it is
const NOISE = [/\((?:[^()]*)\)/g, /\b(?:signify|philips|hue|ikea|tr[aå]dfri|tp-?link|tapo|kasa|tuya|shelly|wiz|govee|lifx|nanoleaf|yeelight|sonoff|aqara|xiaomi|roborock|reolink|switchbot|esphome|meross)\b/gi,
  /\bcolou?r\s*(?:\+|&|and)\s*white\b/gi, /\b(?:rgb(?:w{1,2}|cct)?|cct|led|a19|a60|e27|e14|gu10|br30|zigbee|z-?wave|wi-?fi|bluetooth|ble|smart|ambiance|gen ?\d)\b/gi,
  /\b(?:0x)?(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{4,16}\b/gi, /\b\d{5,}\b/g];
const plainOf = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export function tidyName(h, id, a) {
  const now = nameOf(h, id), dev = devOf(h, id), room = areaName(h, areaOf(h, id, a)), d = dom(id); let s = now.replace(/_/g, " ");
  for (const x of [dev?.model, dev?.model_id, dev?.manufacturer]) if (x && String(x).length > 3 && plainOf(s) !== plainOf(x)) s = s.split(new RegExp(String(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")).join(" ");
  for (const x of NOISE) s = s.replace(x, " ");
  let w = s.replace(/(^|\s)[-+&,.:/]+(?=\s|$)/g, " ").trim().split(/\s+/).filter(Boolean); w = w.filter((x, i) => !i || x.toLowerCase() !== w[i - 1].toLowerCase());
  const half = w.length / 2; if (Number.isInteger(half) && half && w.slice(0, half).join(" ").toLowerCase() === w.slice(half).join(" ").toLowerCase()) w = w.slice(0, half);
  s = w.join(" "); const thing = EN[`wizard.name.${d}`] ? (d === "media_player" && dc(h, id) === "tv" ? "TV" : say(`wizard.name.${d}`)) : "";
  const bare = !s || /^(?:lights?|lamps?|bulbs?|plugs?|switch|outlet|sockets?|\d+)$/i.test(s); // nothing left that says which one
  if (bare && plainOf(s) !== plainOf(now)) s = !thing ? "" : room ? say("wizard.name.in", { room, thing }) : s || thing;
  if (!s || plainOf(s) === plainOf(now)) return null;
  return s[0].toUpperCase() + s.slice(1);
}
// the suggestions for this home, each a name nothing else has. One the person typed themselves isn't touched
export function tidyNames(h, a = {}) {
  const T = things(h, a), taken = new Set(T.map((t) => t.name.toLowerCase())), out = [];
  for (const t of T) {
    const now = nameOf(h, t.id), base = tidyName(h, t.id, a), own = a.names?.[t.id]; if (!base) continue;
    if (own && own !== base && !(own.startsWith(`${base} `) && /^\d+$/.test(own.slice(base.length + 1)))) continue;
    let to = own || base; if (!own) for (let i = 2; taken.has(to.toLowerCase()); i++) to = `${base} ${i}`;
    taken.add(to.toLowerCase()); out.push({ id: t.id, now, to, on: !!own });
  }
  return out;
}

// What Home Assistant found on the network: the kinds of device those brands make. A brand that makes several counts for its first
export const kindsHere = (h) => { const n = counts(h); return KINDS.filter((k) => n[k.id]).map((k) => k.id); }; // what works in Home Assistant already
export const kindsOf = (domains) => [...new Set(domains.map((d) => KINDS.find((k) => k.brands.some((b) => b.d === d))?.id).filter(Boolean))];

// ---------- A device that is connected after the setup. Known: every device and entity that was here when the dashboard was made
export const knownNow = (h) => [...new Set([...Object.keys(h.devices || {}), ...Object.keys(h.states).filter((id) => MAIN.includes(dom(id)) && !reg(h, id)?.device_id)])];
// the new ones, one for each device
export function newThings(h, a, known) {
  const old = new Set(known), hide = new Set(a?.hide || []), out = new Map();
  for (const t of things(h, a)) { const key = t.device || t.id; if (!old.has(key) && !hide.has(t.id) && !out.has(key) && t.kind !== "network") out.set(key, { ...t, key }); }
  return [...out.values()];
}
const everyCard = (config, fn) => { const walk = (x, view) => { if (Array.isArray(x)) x.forEach((y) => walk(y, view)); else if (x && typeof x === "object") { if (typeof x.type === "string" && x.type.startsWith("custom:halcyon-")) fn(x, view); for (const v of Object.values(x)) walk(v, view); } }; for (const v of config.views || []) walk(v.sections || v.cards || [], v); };
// Puts one device on a dashboard the wizard made, changing nothing else on it: on its room's card, or as a card on the page for
// its kind. where says which, or "" when there is no place for it but the list of every device
export function addThing(h, config, id, a = {}) {
  const out = JSON.parse(JSON.stringify(config)), d = dom(id), area = areaOf(h, id, a), name = nameOf(h, id, a), room = areaName(h, area); let where = "";
  const page = { camera: "cameras", media_player: "media" }[d], view = page && out.views.find((v) => v.path === page && Array.isArray(v.sections));
  if (view) { view.sections.push({ type: "grid", column_span: 1, cards: [d === "camera" ? C("camera", { entity: id, name, title: name, ...size("full", 6) }) : C("media", { entity: id, name, ...size("full") })] }); where = "page"; }
  if (room && !["camera", "alarm_control_panel"].includes(d)) everyCard(out, (c) => {
    if (c.type !== "custom:halcyon-room-card" || c.name !== room) return; const has = JSON.stringify(c).includes(`"${id}"`); where = "room"; if (has) return;
    if (d === "climate" && !c.climate) c.climate = id; else if (d === "cover" && !["garage", "gate", "door"].includes(dc(h, id))) c.shutters = [...(c.shutters || []), id]; else c.entities = [...(c.entities || []), id];
  });
  return { config: out, where, room, page: where === "page" ? page : "" };
}
// Keeps one device off it: out of the lists that find every device by themselves
export function hideThing(config, id) {
  const out = JSON.parse(JSON.stringify(config)); everyCard(out, (c) => { if ((c.type === "custom:halcyon-devices-card" && !c.entities) || ["custom:halcyon-right-now-card", "custom:halcyon-health-card"].includes(c.type)) c.hide = [...new Set([...(c.hide || []), id])]; }); return out;
}

// ---------- What goes where. Whatever the person picked in the detailed questions (a.pick) wins; "" there means none
const LIVING = /living|lounge|family|sitting|dnevn|wohn|salon|séjour|sala|soggiorno|woonkamer|stue|vardagsrum/i;
const OUTSIDE = /out(side|door)|garden|balcony|terrace|yard|garage|patio|fridge|freezer|cpu|processor|chip|battery|water|boiler|heater|pool|oven|disk|nvme|board/i;
export function picks(h, a = {}) {
  const own = a.pick || {}, off = (k) => a.have?.[k] === false, hide = new Set([...(a.hide || []), ...things(h).filter((t) => off(t.kind)).map((t) => t.id)]), ids = Object.keys(h.states).filter((id) => shown(h, id) && !hide.has(id));
  const of = (...d) => ids.filter((id) => d.includes(dom(id))), T = things(h, a).filter((t) => !hide.has(t.id));
  const living = (id) => LIVING.test(`${areaName(h, areaOf(h, id, a))} ${nameOf(h, id)}`);
  const first = (list) => list.find(living) || list.find((id) => areaOf(h, id, a)) || list[0];
  const sel = (key, auto) => { const v = own[key]; return v === "" || (key === "weather" && off("weather")) || (["energy", "power"].includes(key) && off("energy")) ? undefined : v && h.states[v] ? v : auto; };
  const inside = (cls) => first(of("sensor").filter((id) => dc(h, id) === cls && Number.isFinite(parseFloat(h.states[id].state)) && !NETWORK.has(reg(h, id)?.platform) && !OUTSIDE.test(`${id} ${nameOf(h, id)} ${areaName(h, areaOf(h, id, a))}`)));
  const by = (d) => T.filter((t) => t.domain === d).map((t) => t.id);
  const players = by("media_player").sort((x, y) => (dc(h, y) === "tv") - (dc(h, x) === "tv") || living(y) - living(x));
  const remote = of("remote").find((id) => reg(h, id)?.device_id && reg(h, id).device_id === reg(h, players[0])?.device_id);
  // energy: what the Energy settings name, else a meter whose name says it is the whole home; one plug's meter isn't the home's
  const kwh = of("sensor").filter((id) => dc(h, id) === "energy"), prefs = a.prefs || {}, whole = /total|home|house|grid|main|meter|import|consumption/i;
  const grid = (prefs.energy_sources || []).filter((x) => x.type === "grid").flatMap((x) => [x.stat_energy_from, ...(x.flow_from || []).map((f) => f.stat_energy_from)]).find((id) => id && h.states[id]);
  const energy = sel("energy", grid || kwh.find((id) => whole.test(id + nameOf(h, id))));
  const devices = (prefs.device_consumption || []).map((x) => ({ entity: x.stat_consumption, ...(x.name ? { name: x.name } : {}) })).filter((x) => h.states[x.entity]);
  const watts = of("sensor").filter((id) => dc(h, id) === "power");
  const doors = of("binary_sensor").filter((id) => ["door", "window", "garage_door", "opening"].includes(dc(h, id)));
  const gates = by("cover").filter((id) => ["garage", "gate", "door"].includes(dc(h, id)));
  const cameras = by("camera");
  const lead = sel("camera", cameras.find((id) => h.states[id].state !== "unavailable") || cameras[0]);
  // six devices of different kinds, in the order of the home page this dashboard comes from
  const mix = [], order = ["climate", "fan", "media_player", "vacuum", "light", "cover", "lock", "humidifier", "switch", "lawn_mower", "water_heater", "valve"];
  const lists = order.map((d) => by(d).sort((x, y) => living(y) - living(x) || !!areaOf(h, y, a) - !!areaOf(h, x, a)));
  for (let i = 0; mix.length < 6 && lists.some((l) => l[i]); i++) for (const l of lists) if (l[i] && mix.length < 6) mix.push(l[i]);
  const tiles = (a.tiles || []).filter((id) => h.states[id] && !hide.has(id));
  return { things: T, weather: sel("weather", of("weather").find((id) => id === "weather.home" || id === "weather.forecast_home") || of("weather")[0]), inside: sel("inside", inside("temperature")), humidity: sel("humidity", inside("humidity")),
    climate: sel("climate", first(by("climate"))), cameras: lead ? [lead, ...cameras.filter((id) => id !== lead)] : [], camera: own.camera === "" ? undefined : lead,
    players, remote, alarm: by("alarm_control_panel")[0], locks: by("lock"), watch: [...new Set([...by("lock").slice(0, 4), ...gates, ...by("lock"), ...doors])].slice(0, 6), vacuums: by("vacuum"),
    energy, power: sel("power", watts.find((id) => whole.test(id + nameOf(h, id)))), meters: off("energy") ? [] : devices.length ? devices : kwh.filter((id) => id !== energy && !/\b(mwh)\b/i.test(id)).slice(0, 8).map((entity) => ({ entity })),
    calendars: of("calendar"), people: of("person"), tiles: tiles.length ? tiles : mix, hide: [...hide] };
}
// what can be picked for each question of the detailed form
export function choices(h, key) {
  const ids = Object.keys(h.states).filter((id) => shown(h, id)), cls = { inside: "temperature", humidity: "humidity", energy: "energy", power: "power" }[key];
  const list = cls ? ids.filter((id) => dom(id) === "sensor" && dc(h, id) === cls) : key === "climate" || key === "camera" ? things(h).filter((t) => t.domain === key).map((t) => t.id) : ids.filter((id) => dom(id) === key);
  return list.map((id) => [id, nameOf(h, id)]).sort((x, y) => x[1].localeCompare(y[1]));
}

// ---------- The one-tap modes. What each does: lights and where, players, climate, fans. Plugs are never switched: a fridge or a
// computer may hang on one
export const MODES = [["home", "mdi:home-variant-outline"], ["movie", "mdi:movie-open-outline"], ["good_night", "mdi:weather-night"], ["away", "mdi:exit-run"]];
export const HELPER = { name: "House mode", icon: "mdi:home-switch-outline" };
const FEATURE = { media_player: [128, 256], climate: [256, 128] }; // turn on, turn off
const can = (h, id, on) => { const f = FEATURE[dom(id)]; return !f || !!((attr(h, id, "supported_features") || 0) & f[on ? 0 : 1]); };
export function modeDefaults(h, a, mode) {
  const P = picks(h, a), lit = P.things.filter((t) => t.domain === "light" && t.area), tv = areaOf(h, P.players[0], a);
  const main = [tv, ...Object.keys(h.areas || {}).filter((x) => LIVING.test(areaName(h, x)))].find((x) => x && lit.some((t) => t.area === x)) || lit[0]?.area || "";
  return { home: { lights: "on", where: main }, movie: { lights: "dim", where: main, media: "on" }, good_night: { lights: "off", where: "", media: "off" }, away: { lights: "off", where: "", media: "off", fans: "off" } }[mode];
}
export const modeActs = (h, a, mode) => ({ lights: "leave", where: "", media: "leave", climate: "leave", fans: "leave", ...modeDefaults(h, a, mode), ...(a.modes?.acts?.[mode] || {}) });
export function modeSteps(h, a, mode, helper) {
  const x = modeActs(h, a, mode), P = picks(h, a), steps = [];
  const go = (action, ids, data) => { if (ids.length) steps.push({ action, target: { entity_id: ids }, ...(data ? { data } : {}), continue_on_error: true }); };
  const lights = P.things.filter((t) => t.domain === "light" && (!x.where || t.area === x.where)).map((t) => t.id);
  if (x.lights === "on") go("light.turn_on", lights); else if (x.lights === "off") go("light.turn_off", lights);
  else if (x.lights === "dim") {
    const dims = (id) => (attr(h, id, "supported_color_modes") || []).some((m) => m !== "onoff" && m !== "unknown");
    go("light.turn_on", lights.filter(dims), { brightness_pct: 20 }); go("light.turn_off", lights.filter((id) => !dims(id)));
  }
  if (x.media === "on") go("media_player.turn_on", P.players.slice(0, 1).filter((id) => can(h, id, true)));
  else if (x.media === "off") go("media_player.turn_off", P.players.filter((id) => can(h, id, false)));
  const heat = P.things.filter((t) => t.domain === "climate").map((t) => t.id);
  if (x.climate === "on" || x.climate === "off") go(`climate.turn_${x.climate}`, heat.filter((id) => can(h, id, x.climate === "on")));
  const fans = P.things.filter((t) => t.domain === "fan").map((t) => t.id);
  if (x.fans === "on" || x.fans === "off") go(`fan.turn_${x.fans}`, fans);
  return helper ? [{ action: "input_select.select_option", target: { entity_id: helper }, data: { option: say(`wizard.mode.${mode}`) } }, ...steps] : steps;
}
// "Lights off, TV and speakers off", from what really happens: a part with no device to switch isn't named
export function modeText(h, a, mode) {
  const x = modeActs(h, a, mode), did = modeSteps(h, a, mode).map((s) => s.action.split(".")[0]), room = areaName(h, x.where), out = [];
  if (did.includes("light")) out.push(room ? say(`wizard.does.lights_${x.lights}_in`, { room }) : say(`wizard.does.lights_${x.lights}`));
  if (did.includes("media_player")) out.push(say(`wizard.does.media_${x.media}`));
  if (did.includes("climate")) out.push(say(`wizard.does.climate_${x.climate}`));
  if (did.includes("fan")) out.push(say(`wizard.does.fans_${x.fans}`));
  return out.length ? out.join(", ") : say("wizard.does.nothing");
}
// the modes that are on: the ones the person left on, by default those that switch something
export const modesOn = (h, a) => MODES.map(([m]) => m).filter((m) => a.modes?.on?.[m] ?? modeSteps(h, a, m).length > 0);
// buttons a person made before: a dropdown helper named like "Home mode", with a script or scene for each of its options if there is one
export function ownModes(h, a) {
  const helper = Object.keys(h.states).find((id) => dom(id) === "input_select" && id !== a?.made?.helper && /mode/i.test(`${id} ${nameOf(h, id)}`) && (attr(h, id, "options") || []).length > 1);
  if (!helper) return null;
  const flat = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "_"), run = Object.keys(h.states).filter((id) => ["script", "scene"].includes(dom(id)) && !(a?.made?.scripts || []).includes(id));
  const entities = attr(h, helper, "options").map((o) => ({ entity: run.find((id) => id.split(".")[1] === `mode_${flat(o)}`) || run.find((id) => id.split(".")[1].endsWith(flat(o)) || flat(nameOf(h, id)) === flat(o)), name: o }));
  return { helper, name: nameOf(h, helper), entities: entities.every((e) => e.entity) ? entities : [] };
}

// ---------- The dashboard
const word = (key) => say(`wizard.card.${key}`);
const C = (type, o) => { const out = { type: `custom:halcyon-${type}-card` }; for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && !(Array.isArray(v) && !v.length)) out[k] = v; return out; };
const size = (columns, rows = "auto") => ({ grid_options: { columns, rows } });
const WIDE = [{ condition: "screen", media_query: "(min-width: 768px)" }], PHONE = [{ condition: "screen", media_query: "(min-width: 0px) and (max-width: 767px)" }];
export const PAGES = [["home", "mdi:home-variant-outline"], ["rooms", "mdi:sofa-outline"], ["cameras", "mdi:cctv"], ["vacuum", "mdi:robot-vacuum"], ["media", "mdi:play-box-multiple-outline"], ["energy", "mdi:lightning-bolt-outline"], ["network", "mdi:server-outline"]];
const netThings = (h, a) => { const hide = new Set(a.hide || []), on = (id) => h.states[id] && !hide.has(id) && !reg(h, id)?.hidden, all = Object.keys(h.entities || {}).filter(on);
  return { pihole: all.find((id) => dom(id) === "switch" && reg(h, id).platform === "pi_hole"),
    gauges: all.filter((id) => dom(id) === "sensor" && ["systemmonitor", "proxmoxve"].includes(reg(h, id).platform) && attr(h, id, "unit_of_measurement") === "%").slice(0, 8),
    more: all.filter((id) => NETWORK.has(reg(h, id).platform) && reg(h, id).platform !== "pi_hole" && ["switch", "binary_sensor"].includes(dom(id)) && !reg(h, id).entity_category).slice(0, 8) }; };
// the pages there is something for
export function pagesFor(h, a) {
  const P = picks(h, a), N = netThings(h, a);
  return { home: true, rooms: P.things.length > 0, cameras: P.cameras.length > 0, vacuum: P.vacuums.length > 0, media: P.players.length > 0, energy: !!(P.energy || P.meters.length), network: !!(N.pihole || N.gauges.length || N.more.length) };
}
export const pagesOn = (h, a) => { const can = pagesFor(h, a); return PAGES.map(([p]) => p).filter((p) => p === "home" || (can[p] && (a.pages?.[p] ?? true))); };

// The ways to lay out the home page. The picture is boxes on a grid of 12 by 8: x, y, width, height
export const LAYOUTS = [["classic", [[0, 0, 8, 3], [0, 3, 8, 3], [0, 6, 4, 2], [4, 6, 4, 2], [8, 0, 4, 2], [8, 2, 4, 2], [8, 4, 4, 4]]], ["rooms", [[0, 0, 8, 2], [8, 0, 4, 2], [0, 2, 4, 3], [4, 2, 4, 3], [8, 2, 4, 3], [0, 5, 4, 3], [4, 5, 4, 3], [8, 5, 4, 3]]],
  ["simple", [[0, 0, 12, 2], [0, 2, 3, 2], [3, 2, 3, 2], [6, 2, 3, 2], [9, 2, 3, 2], [0, 4, 4, 4], [4, 4, 4, 4], [8, 4, 4, 4]]], ["wall", [[0, 0, 4, 5], [0, 5, 4, 3], [4, 0, 4, 8], [8, 0, 4, 3], [8, 3, 4, 5]]],
  ["cameras", [[0, 0, 8, 5], [8, 0, 4, 2], [8, 2, 4, 3], [0, 5, 4, 3], [4, 5, 4, 3], [8, 5, 4, 3]]]];
// Whether there is anything the Right now card could ever show, apart from what plays: the Welcome card shows that
export function hasNow(h, a) {
  const hide = new Set(picks(h, a).hide);
  return Object.keys(h.states).some((id) => !hide.has(id) && shown(h, id) && (["light", "lock", "alarm_control_panel", "vacuum", "lawn_mower"].includes(dom(id))
    || (dom(id) === "cover" && ["garage", "gate", "door"].includes(dc(h, id))) || (dom(id) === "binary_sensor" && ["door", "window", "garage_door", "opening", "moisture", "smoke", "gas", "carbon_monoxide", "running"].includes(dc(h, id)))));
}
// Whether there is anything the Health card could ever tell about: a device, or a battery, sensor or lock without one
export function hasHealth(h) {
  return Object.keys(h.states).some((id) => { const e = reg(h, id), dev = h.devices?.[e?.device_id]; return shown(h, id) && e?.platform !== "mobile_app" && dev?.entry_type !== "service"
    && (!!dev || ["lock", "alarm_control_panel"].includes(dom(id)) || ["battery", "moisture", "smoke", "gas", "carbon_monoxide"].includes(dc(h, id))); });
}
export function layoutsFor(h, a) {
  const P = picks(h, a), roomy = P.things.some((t) => t.area && h.areas?.[t.area] && !["camera", "alarm_control_panel"].includes(t.domain)), can = { classic: true, rooms: roomy, simple: P.tiles.length > 0, wall: P.tiles.length > 0, cameras: P.cameras.length > 0 };
  return LAYOUTS.map(([l]) => l).filter((l) => can[l]);
}
export const layoutOf = (h, a) => (layoutsFor(h, a).includes(a.layout) ? a.layout : "classic");

export function build(h, a = {}, made = {}) {
  const P = picks(h, a), pages = pagesOn(h, a), base = `/${made.url || "halcyon-home"}`, to = (p) => (pages.includes(p) ? `${base}/${p}` : undefined);
  const nm = (id) => nameOf(h, id, a), room = (id) => areaName(h, areaOf(h, id, a)), near = (id, test) => siblings(h, id).find((x) => dom(x) === "sensor" && test(x));
  const named = (id) => (a.names?.[id] ? { entity: id, name: a.names[id] } : id);
  // a tile with the readings that matter for its kind
  const tile = (id) => {
    const d = dom(id), t = { entity: id, name: nm(id) }, data = [], r = room(id) || (d === "vacuum" ? say("wizard.rooms.whole") : "");
    if (r) t.room = r;
    if (d === "climate") {
      if (attr(h, id, "current_temperature") != null) data.push({ entity: id, attribute: "current_temperature", name: word("room"), unit: "°", precision: 1 });
      if (attr(h, id, "temperature") != null) data.push({ entity: id, attribute: "temperature", name: word("target"), unit: "°", precision: 1, when: "on" });
      if (P.humidity && areaOf(h, P.humidity, a) && areaOf(h, P.humidity, a) === areaOf(h, id, a)) data.push({ entity: P.humidity, name: word("humidity"), unit: "%", precision: 0, when: "off" });
    } else if (d === "vacuum") {
      const battery = near(id, (x) => dc(h, x) === "battery"), area = near(id, (x) => dc(h, x) === "area" && !/total|lifetime/i.test(x));
      if (battery) data.push({ entity: battery, name: word("battery"), unit: "%", precision: 0, warn: 20 });
      if (area) data.push({ entity: area, name: word("cleaned"), precision: 0 });
    } else if (d === "fan") {
      const pm = near(id, (x) => dc(h, x) === "pm25"), filter = near(id, (x) => /filter/i.test(x) && attr(h, x, "unit_of_measurement") === "%");
      if (pm) data.push({ entity: pm, name: "PM2.5", precision: 0, unit: " µg" });
      if (filter) data.push({ entity: filter, name: word("filter"), unit: "%", precision: 0, warn: 15 });
    }
    if (data.length) t.data = data;
    return t;
  };

  // the buttons for the modes
  const modes = (() => {
    if (a.modes?.off) return null;
    const mine = ownModes(h, a);
    if (mine && a.modes?.own !== false) return { entity: mine.helper, entities: mine.entities };
    const on = modesOn(h, a); if (!on.length || !made.helper) return null;
    const list = on.filter((m) => made.modes?.[m]);
    return { entity: made.helper, entities: list.length === on.length ? on.map((m) => ({ entity: made.modes[m], name: say(`wizard.mode.${m}`), icon: MODES.find((x) => x[0] === m)[1] })) : [],
      ...(list.length === on.length ? { subtitles: on.map((m) => modeText(h, a, m)).join("\n") } : {}) };
  })();

  const S = (cards, span) => ({ type: "grid", column_span: span, cards });

  // Home: the greeting, the devices, energy and the camera on the left, the weather, modes, climate and security on the right.
  // On a phone one column, with a "now" card in place of the greeting and the weather
  const running = P.things.filter((t) => ["climate", "fan", "media_player", "vacuum", "humidifier"].includes(t.domain)).slice(0, 8).map((t) => ({ entity: t.id, name: t.name, icon: t.icon }));
  const well = a.health !== false && hasHealth(h); // the Health card tells about batteries, so the greeting needn't
  const low = Object.keys(h.states).filter((id) => dom(id) === "sensor" && !P.hide.includes(id) && !reg(h, id)?.hidden && attr(h, id, "unit_of_measurement") === "%" && Number.isFinite(parseFloat(h.states[id].state))
    && (dc(h, id) === "battery" ? !well && reg(h, id)?.platform !== "mobile_app" : /filter/i.test(id) && P.things.some((t) => ["fan", "vacuum", "humidifier"].includes(t.domain) && t.device && t.device === reg(h, id)?.device_id)));
  const energy = P.energy || P.meters.length ? { entity: P.energy, power: P.power, devices: P.meters, price: Number(a.price) > 0 ? Number(a.price) : undefined } : null;
  const watch = P.watch.map(named), secure = P.alarm || watch.length;
  const welcome = C("welcome", { name: a.greeting || undefined, weather: P.weather, media: P.players.slice(0, 4), player: P.players.length ? true : undefined, remote: P.remote,
    entities: [P.inside && { entity: P.inside, name: word("inside"), icon: "mdi:thermometer", unit: "°", precision: 1 }, P.power && { entity: P.power, name: word("using"), icon: "mdi:lightning-bolt-outline", precision: 0, ...(to("energy") ? { path: to("energy") } : {}) },
      P.alarm || (P.locks[0] && { entity: P.locks[0], name: nm(P.locks[0]) })].filter(Boolean),
    phone_head: true, bell: "/config/repairs", phone_now: { ...(P.inside ? { inside: P.inside } : {}), ...(P.humidity ? { humidity: P.humidity } : {}), ...(P.inside && room(P.inside) ? { inside_name: room(P.inside) } : {}),
      running, ...(P.climate ? { comfort: { climate: P.climate, margin: 1.5 } } : {}), alerts: low.slice(0, 20).map((entity) => ({ entity, name: nm(entity), below: 15, unit: "%", icon: /filter/i.test(entity) ? "mdi:air-filter" : "mdi:battery-alert-variant-outline" })) }, ...size("full") });
  // What matters now: a line over the whole page. On a phone it comes under the greeting, which is the top of the page there.
  // Each leaves out what the Welcome card beside it shows already: what plays, and on a phone also a vacuum at work
  const nows = a.now !== false && hasNow(h, a), now = (not, o) => ({ ...C("right-now", { hide: P.hide, show: ["safety", "climate", "doors", "locks", "appliances", "lights", "media", "vacuum"].filter((k) => !not.includes(k)), ...o }) });
  // Beside it whether everything still works, so that a quiet home has one line and not two. A smoke or leak sensor that is
  // offline is in the first one only. In a narrow column each has half, with fewer items at once
  const health = (o) => C("health", { hide: P.hide, ...(nows ? { safety: false } : {}), ...o });
  const both = (visibility, max, ...not) => (nows && well ? [now(not, { max, ...size(6) }), health(size(6))] : nows ? [now(not, size("full"))] : well ? [health(size("full"))] : []).map((c) => ({ ...c, visibility }));
  const nowPhone = both(PHONE, 3, "media", "vacuum"), wideRow = nows && well ? C("page", { widths: "2, 1", cards: [now(["media"]), health()], ...size("full") }) : nows ? now(["media"], size("full")) : well ? health(size("full")) : null;
  const top = wideRow ? [{ ...S([{ ...wideRow, visibility: WIDE }], 3), visibility: WIDE }] : [];
  const left = [welcome, ...nowPhone], right = [];
  if (modes) left.push({ ...C("modes", { ...modes, style: "chips", ...size("full") }), visibility: PHONE });
  if (!P.things.length) left.push({ type: "markdown", content: `${say("wizard.card.empty")}\n\n**[${say("wizard.card.empty_link")}](/halcyon-setup)**`, ...size("full") });
  if (P.tiles.length) left.push(C("devices", { title: say("wizard.page.everything"), style: "large", columns: 3, rows: 2, tabs: "phone", search: false, entities: P.tiles.map(tile), ...size("full") }));
  const pair = [energy && C("energy", { ...energy, top: 3, name: word("energy") }), P.camera && C("camera", { entity: P.camera, name: nm(P.camera), title: word("camera"), navigation_path: to("cameras") })].filter(Boolean);
  for (const c of pair) left.push({ ...c, ...size(pair.length > 1 ? 12 : "full", 6) });
  if (P.weather) right.push({ ...C("weather", { entity: P.weather, name: word("outside"), forecast: !modes, ...size("full") }), visibility: WIDE });
  if (modes) right.push({ ...C("modes", { title: word("modes"), ...modes, columns: 2, ...size("full") }), visibility: WIDE });
  if (P.climate) right.push(C("climate", { entity: P.climate, name: nm(P.climate), dial: "ticks", ...size("full") }));
  if (secure) right.push(C("security", { alarm: P.alarm, entities: watch, ...size("full") }));
  const tracked = P.people.filter((id) => (attr(h, id, "device_trackers") || []).length);
  if (tracked.length) right.push(C("people", { entities: tracked, ...size("full") }));
  if (P.calendars.length && a.have?.calendar !== false) right.push(C("agenda", { entities: P.calendars.slice(0, 3), ...size("full") }));

  // a card for each room that has something in it
  const rooms = () => {
    const sections = [], order = Object.values(h.areas || {}), hide = new Set(P.hide);
    for (const x of order) {
      const mine = P.things.filter((t) => t.area === x.area_id && !["camera", "alarm_control_panel"].includes(t.domain)); if (!mine.length) continue;
      const of = (cls) => Object.keys(h.states).find((id) => dom(id) === "sensor" && !hide.has(id) && shown(h, id) && areaOf(h, id, a) === x.area_id && dc(h, id) === cls && !OUTSIDE.test(nameOf(h, id)));
      // "Kitchen lights" on the Kitchen card is "Lights"
      const short = (t) => { const r = t.name.toLowerCase().startsWith(x.name.toLowerCase()) ? t.name.slice(x.name.length).trim() : ""; const n = r ? r[0].toUpperCase() + r.slice(1) : t.name; return n === attr(h, t.id, "friendly_name") ? t.id : { entity: t.id, name: n }; };
      const covers = mine.filter((t) => t.domain === "cover" && !["garage", "gate", "door"].includes(dc(h, t.id))), heat = mine.find((t) => t.domain === "climate");
      sections.push(S([C("room", { name: x.name, icon: x.icon || ROOMS.find(([k]) => x.name.toLowerCase().includes(k))?.[1] || "mdi:home-outline", temperature: of("temperature"), humidity: of("humidity"), climate: heat?.id,
        shutters: covers.map((t) => named(t.id)), entities: mine.filter((t) => t !== heat && !covers.includes(t)).map(short), ...size("full") })], 1));
    }
    return sections;
  };

  // The home page, one way for each layout. Each is one column on a phone, in this order. The wall tablet has what matters now
  // under its clock, so that its three columns stay as high as the screen
  const layout = layoutOf(h, a), full = size("full"), panel = modes && C("modes", { title: word("modes"), ...modes, ...full }), row = modes && C("modes", { ...modes, style: "chips", ...full }), chips = modes && { ...row, visibility: PHONE };
  const wide = (card) => (card ? { ...card, visibility: WIDE } : null), some = (...list) => list.filter(Boolean), empty = left.find((c) => c.type === "markdown");
  const big = (o) => (P.tiles.length ? C("devices", { title: say("wizard.page.everything"), style: "large", tabs: "phone", search: false, entities: P.tiles.map(tile), ...full, ...o }) : null);
  const sky = (forecast) => P.weather && C("weather", { entity: P.weather, name: word("outside"), forecast, ...full }), dial = P.climate && C("climate", { entity: P.climate, name: nm(P.climate), dial: "ticks", ...full });
  const safe = secure && C("security", { alarm: P.alarm, entities: watch, ...full }), family = tracked.length && C("people", { entities: tracked, ...full });
  const meter = energy && C("energy", { ...energy, top: 3, name: word("energy"), ...full }), eye = (id, o) => C("camera", { entity: id, name: nm(id), title: nm(id), navigation_path: to("cameras"), ...size("full", 6), ...o });
  const fit = (list) => { const l = list.filter((x) => x[0].length), n = l.reduce((sum, x) => sum + x[1], 0); return l.map(([c, span]) => S(c, l.length === 1 ? 3 : n < 3 && c === l[0][0] ? span + 3 - n : span)); };
  const { player, ...clock } = { ...welcome, clock: true }; // the clock stays, also while something plays
  const LAYOUT = {
    classic: () => [...top, ...(right.length ? [S(left, 2), S(right, 1)] : [S(left, 3)])],
    rooms: () => [...top, ...fit([[some(welcome, ...nowPhone, row), 2], [some(wide(sky(true))), 1]]), ...rooms(), ...some(P.camera && eye(P.camera), meter, safe, family).map((c) => S([c], 1))],
    simple: () => some(...top, S(some(welcome, ...nowPhone, wide(panel), panel && { ...panel, columns: 2, visibility: PHONE }, empty), 3), P.tiles.length && S([big({ columns: 3, rows: 2 })], 3), ...(dial && P.camera ? [S([eye(P.camera, size("full", 8))], 2), S([dial], 1)] : some(dial, P.camera && eye(P.camera)).map((c) => S([c], 1)))),
    wall: () => fit([[some(clock, ...nowPhone, ...both(WIDE, 2), wide(sky(true)), chips, empty), 1], [some(big({ columns: 2, rows: 3 })), 1], [some(wide(panel && { ...panel, columns: 2, style: "compact" }), dial || safe), 1]]),
    cameras: () => [...top, ...fit([[some(welcome, ...nowPhone, chips, eye(P.cameras[0], { live: true, ...size("full", 8) })), 2], [some(safe, wide(panel && { ...panel, columns: 2 }), family, wide(sky(false))), 1]]), ...P.cameras.slice(1, 7).map((id) => S([eye(id)], 1)), ...some((P.cameras.length - 1) % 3 && meter).map((c) => S([c], 1)), ...some(big({ columns: 3, rows: 2 })).map((c) => S([c], 3))],
  };

  const VIEWS = {
    home: () => LAYOUT[layout](),
    // no list of its own: it finds every device by itself, so one that is added later shows up here too
    rooms: () => [...(layout === "rooms" ? [] : rooms()), S([C("devices", { title: say("wizard.page.everything"), tabs: true, search: true, columns: 4, rows: 4, hide: P.hide, ...size("full") })], 3)],
    cameras: () => P.cameras.map((id, i) => S([C("camera", { entity: id, name: nm(id), title: nm(id), live: i === 0 ? true : undefined, ...size("full", P.cameras.length === 1 ? 10 : 6) })], P.cameras.length === 1 ? 3 : 1)),
    vacuum: () => P.vacuums.map((id) => {
      const map = siblings(h, id).find((x) => ["image", "camera"].includes(dom(x)) && !reg(h, x)?.hidden);
      return S([map ? C("page", { title: nm(id), subtitle: room(id) || say("wizard.rooms.whole"), entity: id, icon: "mdi:robot-vacuum", card: { type: "picture-entity", entity: map, show_name: false, show_state: false },
        side: { entity: id, name: nm(id) }, ...size("full") }) : C("adaptive", { entity: id, name: nm(id), ...size("full") })], map ? 3 : 1);
    }),
    media: () => [...P.players.slice(0, 9).map((id) => S([C("media", { entity: id, name: nm(id), ...size("full") })], 1)), ...(P.remote ? [S([C("remote", { entity: P.remote, ...size("full") })], 1)] : [])],
    energy: () => [S([C("energy", { detail: true, entity: P.energy, power: P.power, price: energy?.price, name: word("energy"), devices: a.prefs?.device_consumption?.length ? undefined : P.meters, ...size("full") }),
      ...(P.energy ? [C("energy-tips", { entity: P.energy, price: energy?.price, ...size("full") })] : [])], 3)],
    // Halcyon's own ready-made pages, filled in from the devices (READY in halcyon-cards.js)
    network: () => { const N = netThings(h, a); return [
      ...(N.pihole ? [S([made.ready?.("halcyon-ad-blocking-page") || C("adaptive", { entity: N.pihole, ...size("full") })], 3)] : []),
      ...(N.gauges.length ? [S([made.ready?.("halcyon-server-page") || C("adaptive", { entity: N.gauges[0], ...size("full") })], 3)] : []),
      ...(N.more.length ? [S([C("security", { entities: N.more, ...size("full") })], 1)] : [])]; },
  };
  const views = pages.map((p) => ({ title: say(p === "rooms" && layout === "rooms" ? "wizard.page.everything" : `wizard.page.${p}`), path: p, icon: PAGES.find((x) => x[0] === p)[1], type: "sections", max_columns: 3, ...(p === "home" && layout === "classic" ? {} : { dense_section_placement: true }), sections: VIEWS[p]() })).filter((v) => v.sections.length);
  return { title: a.title || say("wizard.page.home"), halcyon: { setup: true, phone_nav: views.slice(0, 5).map((v) => v.path) }, views };
}

// A short mark of a configuration, to see whether a person changed it since. Home Assistant may give the keys in another order
export function markOf(config) {
  const flat = (x) => (Array.isArray(x) ? `[${x.map(flat)}]` : x && typeof x === "object" ? `{${Object.keys(x).sort().map((k) => `${k}:${flat(x[k])}`)}}` : JSON.stringify(x) ?? "null");
  let n = 5381; for (const c of flat(config)) n = ((n * 33) ^ c.codePointAt(0)) >>> 0;
  return n.toString(36);
}
