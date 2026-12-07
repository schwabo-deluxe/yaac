"""Constants for YAAC."""

DOMAIN = "yaac"
PANEL_URL = "yaac"
PANEL_TITLE = "YAAC"
PANEL_ICON = "mdi:vector-polyline"
PANEL_ELEMENT = "yaac-panel"
STATIC_URL = "/yaac_static"
#: block documentation pages (``doc_view.py``): ``/yaac_doc/<lang>/<type>``
DOC_URL = "/yaac_doc"
STORE_KEY = "yaac.plans"
STORE_VERSION = 1
CONF_DEV_ONLY = "dev_only_test_entities"
CONF_EXPOSE_DEVICE = "expose_device"
#: diagnostics download contains the full plans and block types (default off)
CONF_DIAG_PLANS = "diagnostics_plans"
#: event log limits: maximum number of entries and maximum size (MB, entries as JSON)
CONF_LOG_ENTRIES = "event_log_entries"
CONF_LOG_MB = "event_log_mb"
#: manual values (hand mode of an output) end after this many hours, 0 = never
CONF_HAND_MAX_H = "hand_max_h"
DEFAULT_HAND_MAX_H = 24.0
HAND_MAX_H_RANGE = (0.0, 720.0)
DEFAULT_LOG_ENTRIES = 2000
DEFAULT_LOG_MB = 1.0
LOG_ENTRIES_RANGE = (100, 50_000)
LOG_MB_RANGE = (0.1, 20.0)
#: Python code blocks may run; imports (full Home Assistant rights) need a confirmation step
CONF_ALLOW_CODE = "allow_code"
CONF_ALLOW_IMPORTS = "allow_imports"
CONF_CONFIRM = "confirm"
#: device grouping of the exposed entities (sensors and manual controls)
EXPOSE_DEVICE_NONE = "none"
EXPOSE_DEVICE_PLAN = "plan"
EXPOSE_DEVICE_YAAC = "yaac"
EXPOSE_DEVICE_MODES = (EXPOSE_DEVICE_NONE, EXPOSE_DEVICE_PLAN, EXPOSE_DEVICE_YAAC)
#: plan revision history (store ``yaac.plans.history``): earlier versions per plan
HISTORY_MAX_PER_PLAN = 50
#: total size of all stored revisions (plan JSON, bytes); oldest first, deleted plans first
HISTORY_MAX_BYTES = 8_000_000
#: revisions older than this are dropped, except the newest HISTORY_KEEP_MIN of each plan
HISTORY_MAX_AGE_DAYS = 90
HISTORY_KEEP_MIN = 10
#: delayed store write after a change (seconds)
HISTORY_SAVE_DELAY = 10
#: consecutive live tunes of the same user within this time keep only the version before them
HISTORY_COALESCE_SECONDS = 300
#: remote status (maintenance): heartbeat and error reports to a collector (default off)
CONF_REMOTE = "remote_status"
CONF_REMOTE_URL = "remote_url"
CONF_REMOTE_CUSTOMER = "remote_customer"
CONF_REMOTE_TOKEN = "remote_token"
CONF_REMOTE_SECRET = "remote_secret"
CONF_REMOTE_INTERVAL = "remote_interval"
#: update check: versions of pending updates in the report, plan backup on a new
#: pending update (default off)
CONF_REMOTE_UPDATES = "remote_update_check"
DEFAULT_REMOTE_INTERVAL = 15
REMOTE_INTERVAL_RANGE = (5, 1440)
#: options with secrets (redacted in diagnostics)
REMOTE_SECRETS = (CONF_REMOTE_TOKEN, CONF_REMOTE_SECRET)
#: push notification when a plan goes to error or fallback (default off) and the notify
#: services (names, with or without the ``notify.`` prefix) it goes to
CONF_NOTIFY = "notify_plan_problems"
CONF_NOTIFY_SERVICES = "notify_services"
#: re-provision outdated floor heating Shelly scripts in the background check (default off)
CONF_SHELLY_AUTO_UPDATE = "shelly_auto_update"
#: seconds between two ticks of the heartbeat sensor
HEARTBEAT_INTERVAL = 60
