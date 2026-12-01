"""Modbus TCP: framing, PDUs, data types, word order, scaling, exceptions, params, client."""

from __future__ import annotations

import asyncio
import struct
from typing import Any

import pytest

from custom_components.yaac.engine import modbus
from custom_components.yaac.engine.net import Backoff


# -- framing --------------------------------------------------------------------------------
def test_frame_and_header() -> None:
    pdu = modbus.read_pdu("holding", 0, 2)
    assert pdu == bytes([3, 0, 0, 0, 2])
    raw = modbus.frame(7, 1, pdu)
    assert raw == bytes([0, 7, 0, 0, 0, 6, 1]) + pdu
    assert modbus.parse_header(raw[:7]) == (7, 6, 1)
    with pytest.raises(ValueError):
        modbus.parse_header(bytes([0, 7, 0, 1, 0, 6, 1]))  # protocol id not 0
    with pytest.raises(ValueError):
        modbus.parse_header(raw[:6])


@pytest.mark.parametrize(
    ("table", "fc"), [("coil", 1), ("discrete", 2), ("holding", 3), ("input", 4)]
)
def test_read_function_codes(table: str, fc: int) -> None:
    assert modbus.read_pdu(table, 0x1234, 10) == bytes([fc, 0x12, 0x34, 0, 10])


def test_write_pdus() -> None:
    assert modbus.write_pdu("holding", 5, [215]) == bytes([6, 0, 5, 0, 215])
    assert modbus.write_pdu("holding", 5, [1, 2]) == bytes([16, 0, 5, 0, 2, 4, 0, 1, 0, 2])
    assert modbus.write_pdu("holding", 5, [9], multiple=True) == bytes([16, 0, 5, 0, 1, 2, 0, 9])
    assert modbus.write_pdu("coil", 3, [1]) == bytes([5, 0, 3, 0xFF, 0])
    assert modbus.write_pdu("coil", 3, [0]) == bytes([5, 0, 3, 0, 0])
    assert modbus.write_pdu("coil", 3, [1], multiple=True) == bytes([15, 0, 3, 0, 1, 1, 1])
    bits = [1, 0, 1, 1, 0, 0, 0, 0, 1]
    assert modbus.write_pdu("coil", 0, bits) == bytes([15, 0, 0, 0, 9, 2, 0b1101, 1])


def test_parse_responses() -> None:
    assert modbus.parse_response(bytes([3, 4, 0, 1, 0xFF, 0xFF]), 3, 2) == [1, 0xFFFF]
    assert modbus.parse_response(bytes([1, 2, 0b101, 1]), 1, 9) == [
        True, False, True, False, False, False, False, False, True
    ]  # fmt: skip
    assert modbus.parse_response(bytes([6, 0, 5, 0, 215]), 6) == []
    with pytest.raises(modbus.ModbusError) as err:
        modbus.parse_response(bytes([0x83, 2]), 3, 1)
    assert err.value.code == 2 and "illegal data address" in str(err.value)
    for bad, fc, n in (
        (b"", 3, 1),
        (bytes([4, 2, 0, 1]), 3, 1),  # other function
        (bytes([3, 4, 0, 1]), 3, 2),  # too short
        (bytes([3, 2, 0, 1]), 3, 2),  # fewer registers than asked
        (bytes([1, 1, 0]), 1, 9),  # 9 bits need 2 bytes
        (bytes([6, 0, 5]), 6, 0),
    ):
        with pytest.raises(ValueError):
            modbus.parse_response(bad, fc, n)


# -- data types -----------------------------------------------------------------------------
def test_decode_16_bit_and_bits() -> None:
    assert modbus.decode([215, 0xFFFF], "holding", "uint16") == [215.0, 65535.0]
    assert modbus.decode([215, 0xFFFF], "holding", "int16") == [215.0, -1.0]
    assert modbus.decode([0, 3], "input", "bool") == [False, True]
    assert modbus.decode([True, False], "coil", "int16") == [True, False]  # type ignored


def test_decode_32_bit_word_order() -> None:
    # 1500 W as uint32 = 0x000005DC: big = [0x0000, 0x05DC], little = [0x05DC, 0x0000]
    assert modbus.decode([0, 0x05DC], "holding", "uint32", "big") == [1500.0]
    assert modbus.decode([0x05DC, 0], "holding", "uint32", "little") == [1500.0]
    # the wrong word order gives the classic huge number
    assert modbus.decode([0x05DC, 0], "holding", "uint32", "big") == [98304000.0]
    assert modbus.decode([0xFFFF, 0xFFFE], "input", "int32") == [-2.0]
    hi, lo = struct.unpack(">HH", struct.pack(">f", 21.5))
    assert modbus.decode([hi, lo], "holding", "float32") == [21.5]
    assert modbus.decode([lo, hi], "holding", "float32", "little") == [21.5]
    assert modbus.decode([0, 1, 0, 2], "holding", "uint32") == [1.0, 2.0]


def test_scaling() -> None:
    assert modbus.scaled([215.0, True], 0.1, 0) == [pytest.approx(21.5), True]
    assert modbus.scaled([300.0], 1, -273.15) == [pytest.approx(26.85)]


def test_encode_values() -> None:
    assert modbus.encode(215, "holding", "uint16") == [215]
    assert modbus.encode(-1, "holding", "int16") == [0xFFFF]
    assert modbus.encode(21.6, "holding", "int16") == [22]  # rounded
    assert modbus.encode(1500, "holding", "uint32") == [0, 0x05DC]
    assert modbus.encode(1500, "holding", "uint32", "little") == [0x05DC, 0]
    assert modbus.encode(-2, "holding", "int32") == [0xFFFF, 0xFFFE]
    hi, lo = struct.unpack(">HH", struct.pack(">f", 21.5))
    assert modbus.encode(21.5, "holding", "float32") == [hi, lo]
    assert modbus.encode(True, "coil", "uint16") == [1]
    assert modbus.encode(0.0, "coil", "uint16") == [0]
    assert modbus.encode(2, "holding", "bool") == [1]
    for bad, dtype in ((70000, "uint16"), (-1, "uint16"), (40000, "int16"), (2**32, "uint32")):
        with pytest.raises(ValueError, match="out of range"):
            modbus.encode(bad, "holding", dtype)
    for bad in (None, "x", {"a": 1}, float("nan")):
        with pytest.raises(ValueError):
            modbus.encode(bad, "holding", "uint16")


def test_write_values_divide_by_scale() -> None:
    p = {"table": "holding", "data_type": "int16", "scale": 0.1}
    assert modbus.write_values(21.5, p) == [215]
    assert modbus.write_values(-0.5, p) == [0xFFFB]
    assert modbus.write_values(True, {"table": "coil", "scale": 0.1}) == [1]
    with pytest.raises(ValueError):
        modbus.write_values(4000, p)  # 40000 does not fit into int16


# -- params ---------------------------------------------------------------------------------
def test_check_params() -> None:
    good: dict[str, Any] = {"host": "10.0.0.5", "port": 502, "unit": 1, "table": "input",
                            "address": 30775, "count": 2, "data_type": "int32"}  # fmt: skip
    assert modbus.check_params(good, write=False) == []
    assert modbus.check_params({**good, "table": "input"}, write=True) == [
        "table: one of coil, holding"
    ]
    errs = modbus.check_params(
        {"port": 0, "unit": 256, "address": -1, "data_type": "int64", "word_order": "mixed",
         "scale": 0, "count": 0, "offset": float("inf"), "timeout_s": 100}, write=False
    )  # fmt: skip
    for text in ("port", "unit", "address", "data_type", "word_order", "scale", "count",
                 "offset", "timeout_s"):  # fmt: skip
        assert any(e.startswith(text) for e in errs), text
    assert modbus.check_params({**good, "count": 100}, write=False) == [
        "count: int32 needs 200 registers, at most 125"
    ]
    assert modbus.check_params({**good, "address": 65535}, write=False) == [
        "address + count beyond register 65535"
    ]
    assert modbus.where(good) == "modbus://10.0.0.5:502/1/input/30775"


def test_backoff_doubles_and_resets() -> None:
    b = Backoff(1, 8)
    assert [b.fail() for _ in range(5)] == [1, 2, 4, 8, 8]
    b.reset(3)
    assert b.fail() == 3 and b.fail() == 6


# -- client against a local device ----------------------------------------------------------
class Device:
    """A tiny Modbus TCP server: 100 holding registers, 16 coils; unit 9 answers exception 2."""

    def __init__(self) -> None:
        self.regs = list(range(100))
        self.coils = [False] * 16
        self.requests: list[bytes] = []
        self.drop_next = False

    async def handle(self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
        try:
            while True:
                tid, length, unit = modbus.parse_header(await reader.readexactly(7))
                pdu = await reader.readexactly(length - 1)
                self.requests.append(pdu)
                if self.drop_next:
                    self.drop_next = False
                    writer.close()
                    return
                writer.write(modbus.frame(tid, unit, self.answer(unit, pdu)))
                await writer.drain()
        except (asyncio.IncompleteReadError, ConnectionError):
            writer.close()

    def answer(self, unit: int, pdu: bytes) -> bytes:
        fc = pdu[0]
        if unit == 9:
            return bytes([fc | 0x80, 2])
        if fc == 3:
            addr, n = struct.unpack(">HH", pdu[1:5])
            return struct.pack(f">BB{n}H", 3, 2 * n, *self.regs[addr : addr + n])
        if fc == 1:
            addr, n = struct.unpack(">HH", pdu[1:5])
            bits = bytearray((n + 7) // 8)
            for i, v in enumerate(self.coils[addr : addr + n]):
                bits[i // 8] |= int(v) << (i % 8)
            return bytes([1, len(bits)]) + bytes(bits)
        if fc == 6:
            addr, v = struct.unpack(">HH", pdu[1:5])
            self.regs[addr] = v
            return pdu
        if fc == 5:
            addr, v = struct.unpack(">HH", pdu[1:5])
            self.coils[addr] = v == 0xFF00
            return pdu
        if fc == 16:
            addr, n = struct.unpack(">HH", pdu[1:5])
            self.regs[addr : addr + n] = struct.unpack(f">{n}H", pdu[6 : 6 + 2 * n])
            return pdu[:5]
        return bytes([fc | 0x80, 1])


def test_client_reads_writes_and_recovers() -> None:
    async def run() -> None:
        dev = Device()
        server = await asyncio.start_server(dev.handle, "127.0.0.1", 0)
        port = server.sockets[0].getsockname()[1]
        client = modbus.ModbusClient("127.0.0.1", port)
        try:
            assert await client.read(1, "holding", 10, 3) == [10, 11, 12]
            await client.write(1, "holding", 4, [215])
            await client.write(1, "holding", 6, [1, 2])
            assert dev.regs[4:8] == [215, 5, 1, 2]
            await client.write(1, "coil", 2, [1])
            assert await client.read(1, "coil", 0, 4) == [False, False, True, False]
            with pytest.raises(modbus.ModbusError) as err:
                await client.read(9, "holding", 0, 1)
            assert err.value.code == 2 and client.connected
            dev.drop_next = True  # the device closes the connection mid-request
            with pytest.raises(ConnectionError):
                await client.read(1, "holding", 0, 1)
            assert not client.connected
            assert await client.read(1, "holding", 1, 1) == [1]  # reconnected
            summary = client.summary()
            assert summary["where"] == f"127.0.0.1:{port}" and summary["errors"] == 2
        finally:
            client.close()
            server.close()
            await server.wait_closed()

    asyncio.run(run())


def test_client_connect_failure_waits_for_the_backoff() -> None:
    async def run() -> None:
        server = await asyncio.start_server(lambda r, w: None, "127.0.0.1", 0)
        port = server.sockets[0].getsockname()[1]
        server.close()
        await server.wait_closed()
        client = modbus.ModbusClient("127.0.0.1", port)
        with pytest.raises(ConnectionError, match="connect to"):
            await client.read(1, "holding", 0, 1, timeout=0.5)
        with pytest.raises(ConnectionError, match="next try in"):
            await client.read(1, "holding", 0, 1, timeout=0.5)  # no new attempt yet
        client.close()

    asyncio.run(run())


def test_pool_shares_one_client_per_host_and_port() -> None:
    async def run() -> None:
        pool = modbus.ModbusPool()
        a = pool.acquire("10.0.0.5", 502)
        b = pool.acquire("10.0.0.5", 502)
        c = pool.acquire("10.0.0.6", 502)
        assert a is b and a is not c and a.users == 2
        pool.release(a)
        pool.release(b)
        d = pool.acquire("10.0.0.5", 502)  # a restart in the same loop turn keeps it
        await asyncio.sleep(0)
        assert d is a and not a.closed
        pool.release(d)
        await asyncio.sleep(0)
        assert a.closed and ("10.0.0.5", 502) not in pool.clients
        assert [s["where"] for s in pool.summary()] == ["10.0.0.6:502"]
        pool.close()
        assert c.closed and pool.clients == {}

    asyncio.run(run())
