"""Constants for Halcyon."""

DOMAIN = "halcyon"
VERSION = "1.15.1-beta.6"
URL_BASE = "/halcyon_static"
# Loaded on every page: the dashboard strategies (a small file, so they are registered within Home Assistant's
# 5 seconds), the UI layer (styles Home Assistant's own pages), the theme menu in the dashboard header,
# and the Halcyon cards (they appear in "Add card")
WIZARD = "halcyon-wizard.js"  # the setup wizard's page, loaded only when it is opened (wizard.py)
THEME_EDITOR = "halcyon-theme-editor.js"  # the theme editor's page, the same (own_themes.py)
MODULES = ("halcyon-strategies.js", "halcyon-ui.js", "halcyon-theme-menu.js", "halcyon-cards.js")

# In the entry's data: added with the setup wizard on board, so it is offered until it is finished
CONF_NEW = "new"
# Option: open the Halcyon pop-up instead of Home Assistant's for every card
CONF_POPUPS = "popups_everywhere"
# Option: style Home Assistant's own pages. Off makes halcyon-ui.js leave them alone for everyone, for when a new Home Assistant
# version moved something and a page looks broken. The bottom bar on phones stays
CONF_PAGES = "restyle_pages"
# Option: give every dashboard Halcyon's header and theme menu. Off (the default) keeps them to Halcyon's own dashboards
# (a halcyon: key, a Halcyon strategy or a Halcyon card in the configuration)
CONF_ALL_DASHBOARDS = "style_all_dashboards"
# Options: dashboard addresses that always (or never) get that header and theme menu, whatever their configuration holds
CONF_HALCYON_DASHBOARDS = "halcyon_dashboards"
CONF_PLAIN_DASHBOARDS = "plain_dashboards"
# Option: show scrollbars. Off (the default) hides them wherever a Halcyon theme is on; scrolling works the same
CONF_SCROLLBARS = "show_scrollbars"
# Option: dashboards that always show in one theme, whatever the person picked: "halcyon-home=Halcyon Glass, wall=Halcyon Night"
CONF_THEMES = "dashboard_themes"
# Options for the phone alerts (alerts.py), in a part of their own on the form: on or off, who gets them, and after how many minutes
ALERTS_PART = "phone_alerts"
CONF_ALERTS = "offline_alerts"
CONF_ALERTS_TO = "offline_alerts_to"
CONF_ALERTS_WAIT = "offline_alerts_wait"
# Options for the Pi-hole top lists (pihole.py), in a part of their own on the form: Halcyon keeps its own address and app password
PIHOLE_PART = "pihole"
CONF_PIHOLE_HOST = "pihole_host"
CONF_PIHOLE_SSL = "pihole_ssl"
CONF_PIHOLE_VERIFY = "pihole_verify_ssl"
CONF_PIHOLE_PASSWORD = "pihole_password"
