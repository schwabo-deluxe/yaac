from __future__ import annotations

import sys
from pathlib import Path

import pytest

if sys.platform == "win32":
    # Windows' asyncio needs AF_INET socketpairs; pytest-socket only allows unix ones.
    # Run with PYTHONPATH=tests/winshim (fcntl/resource stubs), see scripts/test-ha.ps1.
    import pytest_socket

    pytest_socket.disable_socket = lambda *a, **k: None
    pytest_socket.socket_allow_hosts = lambda *a, **k: None


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(request: pytest.FixtureRequest) -> None:
    """Allow loading custom_components/yaac (recorder first when a test uses it)."""
    if "recorder_mock" in request.fixturenames:
        request.getfixturevalue("recorder_mock")
    request.getfixturevalue("enable_custom_integrations")


@pytest.fixture(autouse=True)
def trace_file(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    """The debug recording file of a test lives in its own temp dir (the HA test config dir is
    shared by all tests and would leak a recording from one to the next)."""
    path = tmp_path / "yaac.plans.trace.json.gz"
    monkeypatch.setattr("custom_components.yaac.trace_store.FILE_NAME", str(path))
    return path
