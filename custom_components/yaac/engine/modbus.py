"""Modbus TCP for NET_MODBUS_READ/NET_MODBUS_WRITE: framing, data types, client. HA-free.

Pure asyncio, no extra package. A request is an MBAP header (transaction id, protocol 0,
length, unit id) and a PDU (function code and data). Function codes: 1/2/3/4 read coils,
discrete inputs, holding and input registers; 5/6 write one coil/register, 15/16 several.

Registers are 16 bit, big-endian on the wire. A 32-bit value (uint32, int32, float32) spans two
registers; ``word_order`` big means the first register holds the high word (``AB CD``), little
the low word (``CD AB``, "word swap").

``ModbusClient`` keeps one TCP connection to a device (host, port), one request at a time,
reconnects on the next request (after a failed connect only once the backoff has passed).
``ModbusPool`` shares one client per (host, port) between all blocks: many devices and RS485
gateways allow only one or two connections, and a gateway's bus answers one request at a time.
"""

from __future__ import annotations

import asyncio
import math
import struct
from typing import Any

from .net import Backoff

TABLES = ("coil", "discrete", "holding", "input")
#: tables that can be written
WRITE_TABLES = ("coil", "holding")
#: tables of single bits (data_type does not apply)
BIT_TABLES = ("coil", "discrete")
DATA_TYPES = ("uint16", "int16", "uint32", "int32", "float32", "bool")
WORD_ORDERS = ("big", "little")
READ_FC = {"coil": 1, "discrete": 2, "holding": 3, "input": 4}
#: most registers (or values) one read asks for
MAX_COUNT = 125
DEFAULT_PORT = 502
#: Modbus exception codes
EXCEPTIONS = {
    1: "illegal function",
    2: "illegal data address",
    3: "illegal data value",
    4: "server device failure",
    5: "acknowledge",
    6: "server device busy",
    8: "memory parity error",
    10: "gateway path unavailable",
    11: "gateway target device failed to respond",
}
_RANGES = {"uint16": (0, 0xFFFF), "int16": (-0x8000, 0x7FFF), "uint32": (0, 0xFFFFFFFF),
           "int32": (-0x80000000, 0x7FFFFFFF)}  # fmt: skip


class ModbusError(Exception):
    """The device answered with a Modbus exception (``code``, see ``EXCEPTIONS``)."""

    def __init__(self, code: int) -> None:
        self.code = code
        super().__init__(f"Modbus exception {code}: {EXCEPTIONS.get(code, 'unknown')}")


# -- data types ---------------------------------------------------------------------------
def words(data_type: str) -> int:
    """Registers per value."""
    return 2 if data_type in ("uint32", "int32", "float32") else 1


def quantity(table: str, data_type: str, count: int) -> int:
    """Registers (or bits) a read of ``count`` values asks for."""
    return count if table in BIT_TABLES else count * words(data_type)


def decode(
    raw: list[int] | list[bool], table: str, data_type: str, word_order: str = "big"
) -> list[float | bool]:
    """Values of the registers/bits read: bits as bools, registers as numbers of ``data_type``
    (``bool``: register not 0)."""
    if table in BIT_TABLES:
        return [bool(b) for b in raw]
    regs = [int(r) & 0xFFFF for r in raw]
    if data_type == "bool":
        return [r != 0 for r in regs]
    if data_type == "uint16":
        return [float(r) for r in regs]
    if data_type == "int16":
        return [float(r - 0x10000 if r & 0x8000 else r) for r in regs]
    out: list[float | bool] = []
    for i in range(0, len(regs) - 1, 2):
        hi, lo = (regs[i], regs[i + 1]) if word_order != "little" else (regs[i + 1], regs[i])
        packed = struct.pack(">HH", hi, lo)
        if data_type == "float32":
            out.append(float(struct.unpack(">f", packed)[0]))
        elif data_type == "int32":
            out.append(float(struct.unpack(">i", packed)[0]))
        else:
            out.append(float(struct.unpack(">I", packed)[0]))
    return out


def scaled(values: list[float | bool], scale: float, offset: float) -> list[float | bool]:
    """Numbers as ``raw * scale + offset`` (bools stay bools; NaN of a float32 stays NaN)."""
    return [v if isinstance(v, bool) else v * scale + offset for v in values]


def encode(value: Any, table: str, data_type: str, word_order: str = "big") -> list[int]:
    """Registers (or one bit as 0/1 for a coil) of a value to write (already divided by
    ``scale``). Raises ValueError for a value that does not fit."""
    if value is None:
        raise ValueError("no value")
    if isinstance(value, dict | list | str):
        raise ValueError("a number or bool is needed")
    if table == "coil" or data_type == "bool":
        return [1 if value else 0]
    x = float(value)
    if math.isnan(x) or (math.isinf(x) and data_type != "float32"):
        raise ValueError(f"{value!r} cannot be written")
    if data_type == "float32":
        hi, lo = struct.unpack(">HH", struct.pack(">f", x))
    else:
        n = round(x)
        lo_lim, hi_lim = _RANGES[data_type]
        if not lo_lim <= n <= hi_lim:
            raise ValueError(f"{n} is out of range for {data_type} ({lo_lim}..{hi_lim})")
        if data_type in ("uint16", "int16"):
            return [n & 0xFFFF]
        hi, lo = struct.unpack(">HH", struct.pack(">I", n & 0xFFFFFFFF))
    return [hi, lo] if word_order != "little" else [lo, hi]


def write_values(value: Any, params: dict[str, Any]) -> list[int]:
    """Registers (or the coil bit) NET_MODBUS_WRITE writes for ``value``: a number is divided
    by ``scale`` first (``scale`` 0.1 writes 21.5 as 215). Raises ValueError."""
    try:
        scale = float(params.get("scale") or 1.0)
    except (TypeError, ValueError):
        scale = 1.0
    if isinstance(value, int | float) and not isinstance(value, bool):
        value = value / scale
    return encode(
        value,
        str(params.get("table") or "holding"),
        str(params.get("data_type") or "uint16"),
        str(params.get("word_order") or "big"),
    )


# -- PDUs and framing ---------------------------------------------------------------------
def read_pdu(table: str, address: int, count: int) -> bytes:
    return struct.pack(">BHH", READ_FC[table], address, count)


def write_pdu(table: str, address: int, values: list[int], multiple: bool = False) -> bytes:
    """Write ``values`` (registers, or 0/1 for coils): FC 5/6 for one value, 15/16 for several
    or with ``multiple`` (some devices only know 15/16)."""
    n = len(values)
    if table == "coil":
        if n == 1 and not multiple:
            return struct.pack(">BHH", 5, address, 0xFF00 if values[0] else 0)
        bits = bytearray((n + 7) // 8)
        for i, v in enumerate(values):
            if v:
                bits[i // 8] |= 1 << (i % 8)
        return struct.pack(">BHHB", 15, address, n, len(bits)) + bytes(bits)
    if n == 1 and not multiple:
        return struct.pack(">BHH", 6, address, values[0] & 0xFFFF)
    return struct.pack(f">BHHB{n}H", 16, address, n, 2 * n, *(v & 0xFFFF for v in values))


def frame(tid: int, unit: int, pdu: bytes) -> bytes:
    """MBAP header + PDU."""
    return struct.pack(">HHHB", tid & 0xFFFF, 0, len(pdu) + 1, unit & 0xFF) + pdu


def parse_header(header: bytes) -> tuple[int, int, int]:
    """``(transaction id, bytes that follow incl. the unit id, unit id)``; ValueError for a
    header that is no Modbus TCP."""
    if len(header) != 7:
        raise ValueError("short MBAP header")
    tid, proto, length, unit = struct.unpack(">HHHB", header)
    if proto != 0 or not 2 <= length <= 254:
        raise ValueError("not a Modbus TCP answer")
    return tid, length, unit


def parse_response(pdu: bytes, fc: int, count: int = 0) -> list[int] | list[bool]:
    """Data of an answer PDU to function ``fc``: ``count`` bits (1/2) or registers (3/4), the
    echo is checked for writes (empty list). Raises ModbusError for an exception answer,
    ValueError for a malformed one."""
    if not pdu:
        raise ValueError("empty answer")
    if pdu[0] == fc | 0x80:
        raise ModbusError(pdu[1] if len(pdu) > 1 else 0)
    if pdu[0] != fc:
        raise ValueError(f"answer to function {pdu[0]}, expected {fc}")
    if fc in (1, 2, 3, 4):
        if len(pdu) < 2 or len(pdu) != 2 + pdu[1]:
            raise ValueError("answer length does not match")
        data = pdu[2:]
        if fc in (1, 2):
            if len(data) != (count + 7) // 8:
                raise ValueError(f"expected {count} bits")
            return [bool(data[i // 8] >> (i % 8) & 1) for i in range(count)]
        if len(data) != 2 * count:
            raise ValueError(f"expected {count} registers, got {len(data) // 2}")
        return list(struct.unpack(f">{count}H", data))
    if len(pdu) != 5:
        raise ValueError("answer length does not match")
    return []


# -- params -------------------------------------------------------------------------------
def _whole(params: dict[str, Any], key: str, lo: int, hi: int) -> str | None:
    v = params.get(key)
    if v in (None, ""):
        return None
    if isinstance(v, bool) or not isinstance(v, int | float) or int(v) != v or not lo <= v <= hi:
        return f"{key}: a whole number {lo}..{hi}"
    return None


def _finite(v: Any) -> bool:
    return isinstance(v, int | float) and not isinstance(v, bool) and math.isfinite(v)


def check_params(params: dict[str, Any], write: bool) -> list[str]:
    """Wrong settings of a Modbus block (an empty host is only a warning)."""
    errors: list[str] = []
    for key, lo, hi in (("port", 1, 65535), ("unit", 0, 255), ("address", 0, 65535)):
        if (err := _whole(params, key, lo, hi)) is not None:
            errors.append(err)
    tables = WRITE_TABLES if write else TABLES
    table = params.get("table", "holding")
    if table not in tables:
        errors.append(f"table: one of {', '.join(tables)}")
    data_type = params.get("data_type", "uint16")
    if data_type not in DATA_TYPES:
        errors.append(f"data_type: one of {', '.join(DATA_TYPES)}")
    if params.get("word_order", "big") not in WORD_ORDERS:
        errors.append("word_order: big or little")
    scale = params.get("scale", 1.0)
    if not _finite(scale) or scale == 0:
        errors.append("scale: a number other than 0")
    if not write:
        if (err := _whole(params, "count", 1, MAX_COUNT)) is not None:
            errors.append(err)
        elif table in TABLES and data_type in DATA_TYPES:
            n = quantity(str(table), str(data_type), int(params.get("count") or 1))
            if n > MAX_COUNT:
                errors.append(f"count: {data_type} needs {n} registers, at most {MAX_COUNT}")
            elif int(params.get("address") or 0) + n > 65536:
                errors.append("address + count beyond register 65535")
        if not _finite(params.get("offset", 0.0)):
            errors.append("offset: a number")
    timeout = params.get("timeout_s")
    if timeout not in (None, "") and (not _finite(timeout) or not 0.1 <= timeout <= 60.0):
        errors.append("timeout_s: 0.1..60")
    return errors


def where(params: dict[str, Any]) -> str:
    """Device and register for logs and diagnostics."""
    return (
        f"modbus://{params.get('host') or ''}:{params.get('port') or DEFAULT_PORT}"
        f"/{params.get('unit', 1)}/{params.get('table') or 'holding'}/{params.get('address', 0)}"
    )


# -- client -------------------------------------------------------------------------------
class ModbusClient:
    """One TCP connection to a Modbus device; ``request`` sends one PDU and waits for its
    answer (one request at a time). A lost connection reconnects with the next request; a
    connection refused waits for the backoff (1 s, doubling up to 60 s) before trying again,
    requests before that fail at once."""

    def __init__(self, host: str, port: int) -> None:
        self.host, self.port = host, port
        self._reader: asyncio.StreamReader | None = None
        self._writer: asyncio.StreamWriter | None = None
        self._lock: asyncio.Lock | None = None
        self._tid = 0
        self.backoff = Backoff()
        self._retry_at = -math.inf
        #: blocks using the client (``ModbusPool``)
        self.users = 0
        self.closed = False
        #: statistics for diagnostics
        self.requests = 0
        self.errors = 0
        self.last_error: str | None = None

    @property
    def where(self) -> str:
        return f"[{self.host}]:{self.port}" if ":" in self.host else f"{self.host}:{self.port}"

    @property
    def connected(self) -> bool:
        return self._writer is not None

    async def _connect(self, timeout: float) -> None:
        if self._writer is not None:
            return
        loop = asyncio.get_running_loop()
        now = loop.time()
        if now < self._retry_at:
            raise ConnectionError(
                f"{self.last_error}; next try in {math.ceil(self._retry_at - now)} s"
            )
        try:
            async with asyncio.timeout(timeout):
                self._reader, self._writer = await asyncio.open_connection(self.host, self.port)
        except (OSError, TimeoutError) as err:
            text = "timeout" if isinstance(err, TimeoutError) else (str(err) or type(err).__name__)
            self.last_error = f"connect to {self.where} failed: {text}"[:300]
            self._retry_at = loop.time() + self.backoff.fail()
            raise ConnectionError(self.last_error) from err
        self.backoff.reset()
        self._retry_at = -math.inf

    async def request(self, unit: int, pdu: bytes, timeout: float = 3.0) -> bytes:
        """Answer PDU to ``pdu`` for ``unit``. Raises ConnectionError, TimeoutError or
        ValueError (malformed answer); the connection is dropped after a timeout or a broken
        answer, the next request reconnects."""
        if self._lock is None:
            self._lock = asyncio.Lock()
        async with self._lock:
            if self.closed:
                raise ConnectionError("closed")
            try:
                await self._connect(timeout)
                answer = await self._exchange(unit, pdu, timeout)
            except Exception as err:
                self.errors += 1
                if not isinstance(err, ConnectionError) or self.connected:
                    self.last_error = (
                        "timeout" if isinstance(err, TimeoutError) else str(err) or repr(err)
                    )[:300]
                self._drop()
                raise
            self.requests += 1
            if answer[:1] and answer[0] & 0x80:
                self.errors += 1
            return answer

    async def _exchange(self, unit: int, pdu: bytes, timeout: float) -> bytes:
        reader, writer = self._reader, self._writer
        assert reader is not None and writer is not None
        self._tid = (self._tid + 1) & 0xFFFF
        tid = self._tid
        async with asyncio.timeout(timeout):
            writer.write(frame(tid, unit, pdu))
            await writer.drain()
            while True:
                try:
                    rtid, length, _ = parse_header(await reader.readexactly(7))
                    body = await reader.readexactly(length - 1)
                except asyncio.IncompleteReadError as err:
                    raise ConnectionError("connection closed by the device") from err
                if rtid == tid:
                    return body
                # an answer to an older request (it timed out on another connection): skip

    def _drop(self) -> None:
        writer, self._writer, self._reader = self._writer, None, None
        if writer is not None:
            writer.close()

    async def read(
        self, unit: int, table: str, address: int, count: int, timeout: float = 3.0
    ) -> list[int] | list[bool]:
        """``count`` registers (or bits) of ``table`` from ``address``."""
        fc = READ_FC[table]
        return parse_response(
            await self.request(unit, read_pdu(table, address, count), timeout), fc, count
        )

    async def write(
        self,
        unit: int,
        table: str,
        address: int,
        values: list[int],
        multiple: bool = False,
        timeout: float = 3.0,
    ) -> None:
        pdu = write_pdu(table, address, values, multiple)
        parse_response(await self.request(unit, pdu, timeout), pdu[0])

    def close(self) -> None:
        self.closed = True
        self._drop()

    def summary(self) -> dict[str, Any]:
        """For diagnostics: address, state and counters (no data)."""
        return {
            "where": self.where,
            "connected": self.connected,
            "users": self.users,
            "requests": self.requests,
            "errors": self.errors,
            "error": self.last_error,
        }


class ModbusPool:
    """One ``ModbusClient`` per (host, port), shared by the blocks that use it."""

    def __init__(self) -> None:
        self.clients: dict[tuple[str, int], ModbusClient] = {}

    def acquire(self, host: str, port: int) -> ModbusClient:
        key = (host, int(port))
        client = self.clients.get(key)
        if client is None or client.closed:
            client = self.clients[key] = ModbusClient(host, int(port))
        client.users += 1
        return client

    def release(self, client: ModbusClient) -> None:
        """A block lets go; the last one closes the connection (a moment later, so a plan
        restart keeps it)."""
        client.users -= 1
        if client.users > 0:
            return
        try:
            asyncio.get_running_loop().call_soon(self._close_unused, client)
        except RuntimeError:
            self._close_unused(client)

    def _close_unused(self, client: ModbusClient) -> None:
        if client.users > 0:
            return
        key = (client.host, client.port)
        if self.clients.get(key) is client:
            del self.clients[key]
        client.close()

    def close(self) -> None:
        for client in self.clients.values():
            client.close()
        self.clients.clear()

    def summary(self) -> list[dict[str, Any]]:
        return [c.summary() for c in self.clients.values()]
