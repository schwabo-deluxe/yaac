from __future__ import annotations

import sys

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
