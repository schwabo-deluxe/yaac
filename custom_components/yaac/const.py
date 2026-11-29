"""Constants for YAAC."""

DOMAIN = "yaac"
PANEL_URL = "yaac"
PANEL_TITLE = "YAAC"
PANEL_ICON = "mdi:vector-polyline"
PANEL_ELEMENT = "yaac-panel"
STATIC_URL = "/yaac_static"
STORE_KEY = "yaac.plans"
STORE_VERSION = 1
CONF_DEV_ONLY = "dev_only_test_entities"
CONF_EXPOSE_DEVICE = "expose_device"
#: diagnostics download contains the full plans and block types (default off)
CONF_DIAG_PLANS = "diagnostics_plans"
#: device grouping of the exposed entities (sensors and manual controls)
EXPOSE_DEVICE_NONE = "none"
EXPOSE_DEVICE_PLAN = "plan"
EXPOSE_DEVICE_YAAC = "yaac"
EXPOSE_DEVICE_MODES = (EXPOSE_DEVICE_NONE, EXPOSE_DEVICE_PLAN, EXPOSE_DEVICE_YAAC)
