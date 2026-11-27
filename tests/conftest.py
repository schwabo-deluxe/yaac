import importlib.util

# Integration tests need homeassistant (.venv-ha, scripts/test-ha.ps1); skip them elsewhere.
collect_ignore = [] if importlib.util.find_spec("homeassistant") else ["integration"]
