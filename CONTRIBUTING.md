# Development

How to build, test and try YAAC on your own machine, e.g. after forking.

## Layout

```
custom_components/yaac/
  engine/, blocks/       HA-free engine and blocks (never import homeassistant)
  *.py                   thin Home Assistant layer (config flow, websocket API, entities)
  frontend/              build output of frontend/ – never edit by hand
frontend/                panel: Lit + TypeScript, Vite, Vitest
  src/model, src/canvas  logic (tested with Vitest) and rendering
  dev/                   dev page with a mock backend
tests/engine             engine and block tests (pytest, FakeClock)
tests/integration        HA integration tests (pytest-homeassistant-custom-component)
scripts/                 test, catalog and deploy helpers
examples/                example plans (loaded by tests)
```

## Requirements

- Python 3.13+ (the HA integration tests need the Python version of the current HA release, at the moment 3.14)
- Node.js 22
- Optional: [uv](https://docs.astral.sh/uv/) (used by `scripts/test-ha.ps1`), PowerShell for the `.ps1` helpers

## Engine and blocks

```bash
python -m venv .venv
. .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install pytest pytest-cov ruff mypy tzdata
pytest tests                    # integration tests are skipped without homeassistant
ruff check . && ruff format --check . && mypy
```

Every new block gets FakeClock tests (`tests/engine`) before it shows up in the frontend. After adding or changing a block, regenerate the catalog the frontend tests use: `python scripts/export_catalog.py`.

## Home Assistant integration tests

Use a separate virtual environment, because `pytest-homeassistant-custom-component` pins its own dependencies:

```bash
python3.14 -m venv .venv-ha && . .venv-ha/bin/activate
pip install pytest-homeassistant-custom-component pytest-cov home-assistant-frontend
pytest tests/integration -p no:cacheprovider -o asyncio_mode=auto
```

On Windows run `scripts/test-ha.ps1` instead (creates `.venv-ha` with uv and adds stubs for `fcntl`/`resource` from `tests/winshim`). Extra arguments are passed to pytest, e.g. `scripts/test-ha.ps1 -q --cov=custom_components/yaac --cov-report=term-missing:skip-covered`.

## Frontend

```bash
cd frontend
npm ci
npm test                        # Vitest
npm run dev                     # dev page with mock backend, example plans and an FPS meter
npm run build                   # type check + build into custom_components/yaac/frontend/
```

The build output is committed; CI fails if it is not up to date with `frontend/src`, so run `npm run build` before committing frontend changes. The build writes `yaac-panel.js` plus lazily loaded chunks (`yaac-<name>-<hash>.js`, currently the CodeMirror editor for Python code blocks); commit them all, old chunk files are removed by the build. Code that is only needed in a dialog should be loaded with a dynamic `import()` so the panel stays small. `python frontend/dev/perf.py [url] [screenshot.png]` measures the dev page in headless Chrome.

## Trying it on a Home Assistant instance

Use a test instance, not your production system.

1. Install the *Advanced SSH & Web Terminal* (or *Terminal & SSH*) add-on with your public key.
2. Copy `.env.example` to `.env` and fill in host, SSH user, port and key (`.env` is git-ignored – never commit it).
3. `scripts/deploy.ps1` builds the frontend, copies `custom_components/yaac` via scp and restarts HA when Python files changed (`-NoBuild`, `-Restart`).
4. Keep the integration option **"Only write to *.yaac_test_* entities"** on and create `input_number.yaac_test_*` / `input_boolean.yaac_test_*` helpers for your test plans. New plans start disabled.

`scripts/ha_ws.py` is a stdlib-only websocket client that runs inside the SSH add-on with its supervisor token, e.g. to list or save plans from a script: `cat scripts/ha_ws.py | ssh <user>@<host> "python3 - '[{\"type\": \"yaac/plans/list\"}]'"`.

## Conventions

- English first: every user-visible text is written in English and gets a German translation – frontend `t()` + `frontend/src/i18n-de.ts`, block texts `blocks/texts/en_<family>.py` + `de_<family>.py` (generic port names in `descriptions.py` / `descriptions_de.py`), HA `strings.json` + `translations/*.json`. Tests check completeness.
- Update README and CHANGELOG (`[Unreleased]`) in the same commit as the change.
- Releases: the tag `vX.Y.Z` must match `version` in `manifest.json`; the release workflow builds `yaac.zip`.
