[Docs](../../README.md) › [Adaptive card](../README.md) › [Examples](README.md) › Garden

# Garden

Watering zones and a robot mower, in botanical greens.

<img src="../../screenshots/showcase-garden.webp" width="320" alt="The Garden card">

A photo of the lawn with the mower pinned on it, a box for each watering zone with its own line from a template, and buttons that start the mower or stop the watering (that one asks first).

## Its pop-ups

The mower keeps Home Assistant's own dialog, which has Start, Pause and Dock. The Adaptive card doesn't take a `lawn_mower` entity.

## The YAML

Paste it into a new card's code editor and change the entity IDs to your own. Take out what you don't have. Put your own picture in Home Assistant's `www` folder and change `picture` to match.

```yaml
type: custom:halcyon-adaptive-card
entity: valve.front_garden
name: Garden
area: Watering and mowing
icon: mdi:sprout
status: "{{ ['valve.front_garden', 'valve.back_garden', 'valve.orchard', 'valve.trees'] | select('is_state', 'open') | list | count }} of 4 zones watering · mower {{ states('lawn_mower.my_lawn_mower') }}"
sections:
- head
- picture
- groups
- buttons
picture: "/local/showcase/mower.jpg"
picture_alt: A robot lawn mower on a freshly mown lawn
pins:
- entity: lawn_mower.my_lawn_mower
  x: 30
  "y": 46
  name: Mower
  show: both
groups:
- name: Front garden
  icon: mdi:flower-tulip-outline
  text: "{{ 'Watering · 12 min left' if is_state('valve.front_garden', 'open') else 'Next at 06:00' }}"
- name: Back garden
  icon: mdi:grass
  text: "{{ 'Watering · 4 min left' if is_state('valve.back_garden', 'open') else 'Next at 06:20' }}"
- name: Orchard
  icon: mdi:fruit-cherries
  text: "{{ 'Watering' if is_state('valve.orchard', 'open') else 'Next at 06:00' }}"
- name: Trees
  icon: mdi:pine-tree
  text: "{{ 'Drip line on' if is_state('valve.trees', 'open') else 'Off' }}"
buttons_title: Mower
buttons:
- name: Mow now
  icon: mdi:robot-mower-outline
  when: docked
  when_entity: lawn_mower.my_lawn_mower
  tap_action:
    action: perform-action
    perform_action: lawn_mower.start_mowing
    target:
      entity_id: lawn_mower.my_lawn_mower
- name: Back to dock
  icon: mdi:home-import-outline
  when:
  - mowing
  - paused
  when_entity: lawn_mower.my_lawn_mower
  tap_action:
    action: perform-action
    perform_action: lawn_mower.dock
    target:
      entity_id: lawn_mower.my_lawn_mower
- name: Stop watering
  icon: mdi:water-off-outline
  tap_action:
    action: perform-action
    perform_action: valve.close_valve
    target:
      entity_id:
      - valve.front_garden
      - valve.back_garden
      - valve.orchard
      - valve.trees
  confirmation: true
look:
  background: "#eef5e6"
  tiles: "#ffffff"
  text: "#1d3a1f"
  secondary: "#5d7a52"
  corners: 30
  font: rounded
  shadow: none
color: "#2f6b3a"
color_ink: "#ffffff"
css: |
  ha-card { background: linear-gradient(180deg, #f1f7ea, #e6f0dc) !important; }
  .hd .ap { background: #2f6b3a; color: #e8f5d9; border-radius: 50% 50% 50% 8px; }
  .tt b.disp { font-size: 24px; font-weight: 800; color: #1d3a1f; }
  .pic { border-radius: 28px 28px 28px 6px; }
  .pic img { aspect-ratio: 16 / 9; object-fit: cover; object-position: center 60%; }
  .pin { background: #1d3a1f; color: #e8f5d9; }
  h3.sh { font-size: 15px; color: #2f6b3a; }
  .grps { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .grp { background: #fff; border-radius: 22px 22px 22px 6px; padding: 14px; box-shadow: 0 6px 18px rgba(47,107,58,.08); }
  .gh { flex-direction: column; align-items: flex-start; gap: 10px; }
  .gh .ic { width: 42px; height: 42px; border-radius: 50%; background: #e3f1d3; color: #2f6b3a; --mdc-icon-size: 22px; }
  .gh b { font-size: 15px; } .gh small { color: #5d7a52; }
  .chips button { background: #fff; color: #1d3a1f; box-shadow: 0 4px 12px rgba(47,107,58,.08); }
  .chips button:first-child { background: #2f6b3a; color: #fff; }
```

## Photo credit

[Husqvarna Automower 308 in a lawn](https://commons.wikimedia.org/wiki/File:Husqvarna_Automower_308_with_track_marks_in_lawn.jpg), by W.carter, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). The screenshots on this page are shared on the same terms as the photo.

## Related

- Next example: [Garage & gate](garage-and-gate.md)
- [All thirteen examples](README.md)
- [All Adaptive card options](../options.md)
