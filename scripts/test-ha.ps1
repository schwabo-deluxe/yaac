# Run HA integration tests in .venv-ha (Python 3.14 + pytest-homeassistant-custom-component).
# On Windows, tests/winshim provides fcntl/resource stubs that homeassistant.runner imports.
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
if (-not (Test-Path .venv-ha)) {
  uv venv .venv-ha --python 3.14
  uv pip install --python .venv-ha\Scripts\python.exe pytest-homeassistant-custom-component pytest-cov home-assistant-frontend
}
$env:PYTHONPATH = "tests\winshim"
.venv-ha\Scripts\python -m pytest tests/integration -p no:cacheprovider -o asyncio_mode=auto @args
exit $LASTEXITCODE
