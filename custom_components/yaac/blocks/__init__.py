"""Block library; importing this package registers all blocks."""

from . import (  # noqa: F401
    analog,
    area,
    code,
    color,
    compare,
    daytime,
    inout,
    logic,
    math,
    math_adv,
    net,
    net_in,
    note,
    pid,
    rand,
    refs,
    select,
    timer,
)
from .base import REGISTRY, Block, catalog, get_block_class, register  # noqa: F401
