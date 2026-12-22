"""Config flow for Halcyon: one click to add, and a few options."""
from __future__ import annotations

from typing import Any

try:  # Home Assistant moved its form schemas from voluptuous to probatio (same API)
    import probatio as vol
except ImportError:  # pragma: no cover
    import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlowWithReload
from homeassistant.core import callback

from .const import CONF_ALL_DASHBOARDS, CONF_HALCYON_DASHBOARDS, CONF_NEW, CONF_PAGES, CONF_PLAIN_DASHBOARDS, CONF_POPUPS, CONF_THEMES, DOMAIN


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
        if user_input is not None:
            return self.async_create_entry(data=user_input)
        opts = self.config_entry.options
        return self.async_show_form(step_id="init", description_placeholders={"setup": "/halcyon-setup", "themes": "/halcyon-themes"}, data_schema=vol.Schema({
            vol.Optional(CONF_POPUPS, default=opts.get(CONF_POPUPS, False)): bool,
            vol.Optional(CONF_THEMES, default=opts.get(CONF_THEMES, "")): str,
            vol.Optional(CONF_PAGES, default=opts.get(CONF_PAGES, True)): bool,
            vol.Optional(CONF_ALL_DASHBOARDS, default=opts.get(CONF_ALL_DASHBOARDS, False)): bool,
            vol.Optional(CONF_HALCYON_DASHBOARDS, default=opts.get(CONF_HALCYON_DASHBOARDS, "")): str,
            vol.Optional(CONF_PLAIN_DASHBOARDS, default=opts.get(CONF_PLAIN_DASHBOARDS, "")): str,
        }))
