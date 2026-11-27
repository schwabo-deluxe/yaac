"""Block library; importing this package registers all blocks."""

from . import compare, inout, logic, math, select  # noqa: F401
from .base import REGISTRY, Block, catalog, get_block_class, register  # noqa: F401
