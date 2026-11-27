"""Windows stub for homeassistant.util.resource."""

RLIMIT_NOFILE = 7
RLIM_INFINITY = -1


def getrlimit(_res):  # noqa: ANN001, ANN201
    return (4096, 4096)


def setrlimit(_res, _limits):  # noqa: ANN001, ANN201
    return None
