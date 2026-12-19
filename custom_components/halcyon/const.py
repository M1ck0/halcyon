"""Constants for Halcyon."""

DOMAIN = "halcyon"
VERSION = "1.5.0"
URL_BASE = "/halcyon_static"
# Loaded on every page: the dashboard strategies (a small file, so they are registered within Home Assistant's
# 5 seconds), the UI layer (styles Home Assistant's own pages), the theme menu in the dashboard header,
# and the Halcyon cards (they appear in "Add card")
MODULES = ("halcyon-strategies.js", "halcyon-ui.js", "halcyon-theme-menu.js", "halcyon-cards.js")

# Option: open the Halcyon pop-up instead of Home Assistant's for every card
CONF_POPUPS = "popups_everywhere"
# Option: dashboards that always show in one theme, whatever the person picked: "halcyon-home=Halcyon Glass, wall=Halcyon Night"
CONF_THEMES = "dashboard_themes"
