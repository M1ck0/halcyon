"""Config flow for Halcyon: one click to add, and a few options."""
from __future__ import annotations

from typing import Any

try:  # Home Assistant moved its form schemas from voluptuous to probatio (same API)
    import probatio as vol
except ImportError:  # pragma: no cover
    import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlowWithReload
from homeassistant.core import callback
from homeassistant.data_entry_flow import section
from homeassistant.helpers.selector import TextSelector, TextSelectorConfig, TextSelectorType, NumberSelector, NumberSelectorConfig, NumberSelectorMode, SelectOptionDict, SelectSelector, SelectSelectorConfig, SelectSelectorMode

from . import alerts
from .const import ALERTS_PART, CONF_ALERTS, CONF_ALERTS_TO, CONF_ALERTS_WAIT, CONF_ALL_DASHBOARDS, CONF_HALCYON_DASHBOARDS, CONF_NEW, CONF_PAGES, CONF_PIHOLE_HOST, CONF_PIHOLE_PASSWORD, CONF_PIHOLE_SSL, CONF_PIHOLE_VERIFY, CONF_PLAIN_DASHBOARDS, CONF_POPUPS, CONF_SCROLLBARS, CONF_THEMES, DOMAIN, PIHOLE_PART


class HalcyonConfigFlow(ConfigFlow, domain=DOMAIN):
    """Add Halcyon once."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        if user_input is not None:
            return self.async_create_entry(title="Halcyon", data={CONF_NEW: True})
        return self.async_show_form(step_id="user")

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> HalcyonOptionsFlow:
        return HalcyonOptionsFlow()


class HalcyonOptionsFlow(OptionsFlowWithReload):
    """Halcyon's options; saving reloads Halcyon, then refresh the browser."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        opts, errors = self.config_entry.options, {}
        if user_input is not None:
            part = user_input.pop(ALERTS_PART, None)
            if part is None:  # a form without that part leaves it as it is
                part = {k: opts[k] for k in (CONF_ALERTS, CONF_ALERTS_TO, CONF_ALERTS_WAIT) if k in opts}
            pi = user_input.pop(PIHOLE_PART, None)
            if pi is None:
                pi = {k: opts[k] for k in (CONF_PIHOLE_HOST, CONF_PIHOLE_SSL, CONF_PIHOLE_VERIFY, CONF_PIHOLE_PASSWORD) if k in opts}
            elif not pi.get(CONF_PIHOLE_PASSWORD) and pi.get(CONF_PIHOLE_HOST):  # left empty: keep the saved one
                pi = {**pi, CONF_PIHOLE_PASSWORD: opts.get(CONF_PIHOLE_PASSWORD, "")}
            opts = {**user_input, **part, **{k: v for k, v in pi.items() if v not in ("", None)}}
            if not opts.get(CONF_ALERTS) or opts.get(CONF_ALERTS_TO):
                return self.async_create_entry(data=opts)
            errors["base"] = "alerts_to"
        who = alerts.choices(self.hass)
        for gone in opts.get(CONF_ALERTS_TO, []):
            who.setdefault(gone, f"{gone} (?)")
        return self.async_show_form(step_id="init", errors=errors, description_placeholders={"setup": "/halcyon-setup", "themes": "/halcyon-themes"}, data_schema=vol.Schema({
            vol.Optional(CONF_POPUPS, default=opts.get(CONF_POPUPS, False)): bool,
            vol.Optional(CONF_THEMES, default=opts.get(CONF_THEMES, "")): str,
            vol.Optional(CONF_PAGES, default=opts.get(CONF_PAGES, True)): bool,
            vol.Optional(CONF_SCROLLBARS, default=opts.get(CONF_SCROLLBARS, False)): bool,
            vol.Optional(CONF_ALL_DASHBOARDS, default=opts.get(CONF_ALL_DASHBOARDS, False)): bool,
            vol.Optional(CONF_HALCYON_DASHBOARDS, default=opts.get(CONF_HALCYON_DASHBOARDS, "")): str,
            vol.Optional(CONF_PLAIN_DASHBOARDS, default=opts.get(CONF_PLAIN_DASHBOARDS, "")): str,
            vol.Optional(ALERTS_PART): section(vol.Schema({
                vol.Optional(CONF_ALERTS, default=opts.get(CONF_ALERTS, False)): bool,
                vol.Optional(CONF_ALERTS_TO, default=opts.get(CONF_ALERTS_TO, [])): SelectSelector(SelectSelectorConfig(
                    options=[SelectOptionDict(value=k, label=v) for k, v in who.items()], multiple=True, mode=SelectSelectorMode.DROPDOWN)),
                vol.Optional(CONF_ALERTS_WAIT, default=opts.get(CONF_ALERTS_WAIT, alerts.WAIT)): NumberSelector(NumberSelectorConfig(min=1, max=1440, step=1, unit_of_measurement="min", mode=NumberSelectorMode.BOX)),
            }), {"collapsed": not opts.get(CONF_ALERTS)}),
            vol.Optional(PIHOLE_PART): section(vol.Schema({
                vol.Optional(CONF_PIHOLE_HOST, default=opts.get(CONF_PIHOLE_HOST, "")): str,
                vol.Optional(CONF_PIHOLE_SSL, default=opts.get(CONF_PIHOLE_SSL, False)): bool,
                vol.Optional(CONF_PIHOLE_VERIFY, default=opts.get(CONF_PIHOLE_VERIFY, False)): bool,
                vol.Optional(CONF_PIHOLE_PASSWORD): TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD)),
            }), {"collapsed": not opts.get(CONF_PIHOLE_HOST)}),
        }))
