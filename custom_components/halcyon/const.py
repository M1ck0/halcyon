"""Constants for Halcyon."""

DOMAIN = "halcyon"
VERSION = "1.0.0"
URL_BASE = "/halcyon_static"
# Loaded on every page: the UI layer (styles Home Assistant's own pages), the theme menu in the dashboard header,
# and the Halcyon cards (they appear in "Add card")
MODULES = ("halcyon-ui.js", "halcyon-theme-menu.js", "halcyon-cards.js")

# Option: open the Halcyon pop-up instead of Home Assistant's for every card
CONF_POPUPS = "popups_everywhere"
