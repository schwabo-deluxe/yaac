from __future__ import annotations

import sys
from typing import Any

import pytest

if sys.platform == "win32":
    # Windows' asyncio needs AF_INET socketpairs; pytest-socket only allows unix ones.
    # Run with PYTHONPATH=tests/winshim (fcntl/resource stubs), see scripts/test-ha.ps1.
    import pytest_socket

    pytest_socket.disable_socket = lambda *a, **k: None
    pytest_socket.socket_allow_hosts = lambda *a, **k: None


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: Any) -> None:
    """Allow loading custom_components/yaac."""
