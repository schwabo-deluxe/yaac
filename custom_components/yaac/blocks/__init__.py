"""Block library; importing this package registers all blocks."""

from . import analog, compare, daytime, inout, logic, math, math_adv, note, pid, refs, select, timer  # noqa: F401
from .base import REGISTRY, Block, catalog, get_block_class, register  # noqa: F401
