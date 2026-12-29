// A made-up home, and a stand-in for the hass object Home Assistant gives a card. Every service call is kept in hass.calls.
const ago = () => new Date(Date.now() - 20 * 60000).toISOString();
let AT = ago(); // everything last changed 20 minutes before its home() was made, however long the tests have been running

const entity = (id, state, attributes = {}) => {
  const name = id.split(".")[1].replace(/_/g, " ");
  return [id, { entity_id: id, state, attributes: { friendly_name: name[0].toUpperCase() + name.slice(1), ...attributes }, last_changed: AT, last_updated: AT, context: {} }];
};
const CLIMATE = { temperature: 21, current_temperature: 19.5, hvac_modes: ["off", "heat", "cool", "heat_cool"], min_temp: 7, max_temp: 30, target_temp_step: 0.5 };
const PLAYER = { volume_level: 0.4, is_volume_muted: false, supported_features: 152511 | 1024, media_duration: 6000, media_position: 600, media_position_updated_at: AT };

const states = () => Object.fromEntries([
  entity("light.desk", "on", { brightness: 128, supported_color_modes: ["hs"], color_mode: "hs", hs_color: [30, 60], rgb_color: [255, 180, 107] }),
  entity("light.hall", "off", { supported_color_modes: ["onoff"] }),
  entity("switch.kettle", "off"),
  entity("input_boolean.guests", "on"),
  entity("lock.front_door", "locked"),
  entity("lock.back_door", "unlocked"),
  entity("cover.blinds", "open", { current_position: 60, supported_features: 15 }),
  entity("cover.blinds_2", "open", { current_position: 80, supported_features: 15 }),
  entity("valve.garden", "closed", { supported_features: 3 }),
  entity("fan.bedroom", "on", { percentage: 50, percentage_step: 25, preset_modes: ["auto", "sleep"], supported_features: 63, oscillating: false, direction: "forward" }),
  entity("humidifier.bedroom", "on", { humidity: 45, current_humidity: 40, min_humidity: 30, max_humidity: 70, available_modes: ["auto", "sleep"], mode: "auto", supported_features: 1 }),
  entity("climate.living_room", "heat", { ...CLIMATE, hvac_action: "heating", supported_features: 385 }),
  entity("climate.bedroom", "off", { ...CLIMATE, supported_features: 385 }),
  entity("climate.office", "off", { ...CLIMATE, supported_features: 1 }), // an older one that can't just turn on
  entity("media_player.speaker", "playing", { ...PLAYER, media_title: "Song", media_artist: "Band" }),
  entity("media_player.kitchen", "idle", PLAYER),
  entity("media_player.bath", "playing", { ...PLAYER, supported_features: PLAYER.supported_features | 524288, media_title: "Song", group_members: ["media_player.bath", "media_player.attic"] }),
  entity("media_player.attic", "playing", { ...PLAYER, supported_features: PLAYER.supported_features | 524288, media_title: "Song", group_members: ["media_player.bath", "media_player.attic"] }),
  entity("media_player.patio", "idle", { ...PLAYER, supported_features: PLAYER.supported_features | 524288, group_members: [] }),
  entity("media_player.tv", "off", { device_class: "tv", supported_features: 152511 }),
  entity("media_player.lg", "on", { device_class: "tv", supported_features: 2048, source_list: ["Films", "Music"], source: "Films" }),
  entity("remote.tv", "on", { supported_features: 4, activity_list: ["Films", "Music"], current_activity: "Films" }),
  entity("remote.tv_adb", "on"),
  entity("remote.roku", "on"),
  entity("vacuum.robot", "docked", { battery_level: 90, supported_features: 16383, fan_speed: "quiet", fan_speed_list: ["quiet", "turbo"] }),
  entity("vacuum.upstairs", "cleaning", { battery_level: 60, supported_features: 16383 }),
  entity("lawn_mower.garden", "docked", { supported_features: 7 }),
  entity("scene.movie", "unknown"),
  entity("script.good_night", "off"),
  entity("button.restart", "unknown"),
  entity("input_select.mode", "Day", { options: ["Day", "Night"] }),
  entity("input_number.amount", "300.0", { min: 0, max: 1000, step: 10, mode: "box", unit_of_measurement: "kcal" }),
  entity("input_text.note", "Tea", { min: 0, max: 100, mode: "text" }),
  entity("alarm_control_panel.home", "disarmed", { supported_features: 7, code_arm_required: false }),
  entity("binary_sensor.window", "on", { device_class: "window" }),
  entity("sensor.temperature", "21.4", { unit_of_measurement: "°C", device_class: "temperature" }),
  entity("sensor.recent", "1", { items: [{ title: "A film", kind: "movie", at: AT, length: 6000, position: 900 }] }),
  entity("person.ana", "home"),
  entity("weather.home", "rainy", { temperature: 12, humidity: 70, wind_speed: 20, temperature_unit: "°C", supported_features: 3 }),
  entity("update.app", "on", { title: "App", installed_version: "1.0", latest_version: "1.1", supported_features: 1 | 4 | 8 | 16, in_progress: false }),
  entity("update.skipped", "off", { installed_version: "1.0", latest_version: "1.1", skipped_version: "1.1", supported_features: 1 }),
  entity("todo.shopping", "2", { supported_features: 15 }),
]);
// what is on each to-do list, as Home Assistant sends it to a card that subscribes
const lists = () => ({ "todo.shopping": [{ uid: "milk", summary: "Milk", status: "needs_action" }, { uid: "bread", summary: "Bread", status: "needs_action" }, { uid: "eggs", summary: "Eggs", status: "completed" }] });
// the integration behind an entity, where a card looks at it
const PLATFORM = { "remote.tv": "androidtv_remote", "remote.tv_adb": "androidtv", "remote.roku": "roku", "media_player.lg": "webostv" };

export function home() {
  AT = PLAYER.media_position_updated_at = ago();
  const all = states(), calls = [], todo = lists(), heard = [];
  return {
    states: all, calls, language: "en", locale: { language: "en", number_format: "language", time_format: "24" }, themes: { darkMode: false },
    user: { id: "ana", name: "Ana", is_admin: true }, config: { unit_system: { temperature: "°C", length: "km" }, components: [], time_zone: "UTC" },
    areas: {}, devices: {}, services: {}, panels: {},
    entities: Object.fromEntries(Object.keys(all).map((id) => [id, { entity_id: id, platform: PLATFORM[id] || "demo" }])),
    formatEntityState: (s, v) => v ?? s.state, formatEntityAttributeValue: (s, k, v) => String(v ?? s.attributes[k]), formatEntityName: (s) => s.attributes.friendly_name,
    localize: () => "", hassUrl: (u) => u,
    callService: (domain, service, data, target) => { calls.push({ service: `${domain}.${service}`, data: { ...data, ...target } }); return Promise.resolve(); },
    callWS: () => Promise.resolve([]), callApi: () => Promise.resolve([]),
    // a to-do list goes to whoever subscribes to it, and again with every todo.tell(entity, items)
    todo: { lists: todo, tell: (id, items) => { todo[id] = items; for (const x of heard) if (x.id === id) x.cb({ items }); } },
    connection: { subscribeMessage: (cb, q) => { if (q?.type === "todo/item/subscribe") { heard.push({ id: q.entity_id, cb }); cb({ items: todo[q.entity_id] || [] }); } return Promise.resolve(() => {}); }, subscribeEvents: () => Promise.resolve(() => {}), addEventListener() {}, removeEventListener() {} },
  };
}

// What these services are called in Home Assistant. A tap that calls anything else, such as lock.toggle, does nothing at home.
const SWITCH = ["turn_on", "turn_off", "toggle"];
export const SERVICES = {
  homeassistant: SWITCH, // works on any kind that can be switched
  light: SWITCH, switch: SWITCH, input_boolean: SWITCH, script: SWITCH,
  fan: [...SWITCH, "set_percentage", "set_preset_mode", "oscillate", "set_direction", "increase_speed", "decrease_speed"],
  humidifier: [...SWITCH, "set_humidity", "set_mode"],
  climate: [...SWITCH, "set_temperature", "set_hvac_mode", "set_preset_mode", "set_fan_mode", "set_swing_mode", "set_swing_horizontal_mode", "set_humidity"],
  media_player: [...SWITCH, "media_play", "media_pause", "media_play_pause", "media_stop", "media_next_track", "media_previous_track", "media_seek", "volume_up", "volume_down",
    "volume_set", "volume_mute", "select_source", "select_sound_mode", "play_media", "join", "unjoin", "shuffle_set", "repeat_set"],
  remote: [...SWITCH, "send_command"], webostv: ["button", "command"],
  lock: ["lock", "unlock", "open"],
  cover: ["open_cover", "close_cover", "stop_cover", "toggle", "set_cover_position", "open_cover_tilt", "close_cover_tilt", "stop_cover_tilt", "set_cover_tilt_position", "toggle_cover_tilt"],
  valve: ["open_valve", "close_valve", "stop_valve", "toggle", "set_valve_position"],
  vacuum: ["start", "pause", "stop", "return_to_base", "locate", "clean_spot", "set_fan_speed", "send_command", "clean_area"],
  lawn_mower: ["start_mowing", "pause", "dock"],
  scene: ["turn_on"], button: ["press"], input_number: ["set_value"], input_text: ["set_value"], input_select: ["select_option"], select: ["select_option"], number: ["set_value"],
  alarm_control_panel: ["alarm_disarm", "alarm_arm_home", "alarm_arm_away", "alarm_arm_night", "alarm_arm_vacation", "alarm_arm_custom_bypass", "alarm_trigger"],
  update: ["install", "skip", "clear_skipped"],
  todo: ["add_item", "update_item", "remove_item", "remove_completed_items", "get_items"],
};
