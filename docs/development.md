# Extensions, development and status

[Back to the README](../README.md)

## Extensions

Other Home Assistant integrations can add templates and block types to YAAC: an integration with `"dependencies": ["yaac"]` calls `async_register_extension(hass, name, snippet_dirs=..., block_types=..., descriptions=...)` from `custom_components.yaac.extensions` during its setup; its templates appear read-only in the template list, its blocks in the block catalog, and the returned callback removes them again. Details and an example: [docs/extensions.md](extensions.md).

## Development

```
frontend/              Lit + TypeScript, Vite (builds into custom_components/yaac/frontend/)
custom_components/yaac/
  engine/, blocks/     HA-free engine and blocks (pytest, FakeClock)
  websocket.py, ...    thin HA layer
tests/engine           engine tests          → pytest
tests/integration      HA integration tests  → scripts/test-ha.ps1
```

Setup, tests, dev page and deploying to a test instance: [CONTRIBUTING.md](../CONTRIBUTING.md).

Between pushes, run only the tests affected by a change (full suites before a push):

```
python scripts/test_affected.py              # changed files from git (diff HEAD, staged, untracked)
python scripts/test_affected.py --base main~3 --explain   # diff vs. a commit, show import chains
python scripts/test_affected.py --run        # pytest + ruff + vitest related on the selection
```

It builds the static import graph (stdlib `ast`) of `custom_components/yaac` and `tests` and
selects every test that transitively imports a changed module, plus rules for the block registry,
data files, `conftest.py` and name affinity (see the top of the script; extend them when a test
depends on something the imports do not show). Integration tests are listed separately with the
`scripts/test-ha.ps1` command; frontend changes use `npx vitest related`.

### Thermal model (groundwork for heat-pump planning)

The simulator `HP_SIM` and the planner `THERMAL_PLAN` run it. `engine/thermal.py` holds an HA-free building and heat-pump model: a first-order
building in temperature units (`tau_h` time constant, `k_h` K at full heat, `k_s` K per W/m² of
irradiance, `k_0` internal and neighbour gains, optional floor lag `tau_floor_h`), heat pump COP
(Carnot fraction or datasheet curves, defrost), heating curve, capacity, DHW tank and one
planning slot per SG Ready state. `engine/thermal_id.py` fits the building parameters to history
(least squares on the multi-step simulation error, standard errors, identifiability checks,
held-out validation against "temperature stays").

`scripts/thermal_identify.py` runs the fit on your Home Assistant's history over SSH (read-only;
`.env` as for deploying): hourly statistics of room, outdoor temperature and measured irradiance,
heat input from a duty-cycle statistic (`--heat duty`), the statistic of a mean valve level per
room in % (`--heat valves`, e.g. a template sensor with `state_class: measurement`, kept as long
as the statistics) or the single valve levels' state history (`--heat valves_history`, only as
far back as the recorder keeps states), window-open hours excluded.
It prints parameters, checks and validation per room and for the whole flat and writes JSON and
CSV files; `--load raw.json` re-runs offline. The room table in the script is an example
installation (`--rooms-json` replaces it). A fit counts as usable for planning when the +24 h
prediction error is at most 0.5 K and at most 70 % of the persistence error; otherwise it is
provisional – re-run it once a few weeks of heating data exist.

Changes: [CHANGELOG.md](../CHANGELOG.md).

## Status

Draft / pre-release (0.x). Formats and blocks may still change; export plans before updating.
