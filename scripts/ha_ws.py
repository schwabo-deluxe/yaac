"""Minimal HA websocket client (stdlib only), run *inside* the SSH add-on.

Usage (from the dev machine):
    ssh ... root@ha 'python3 - <cmds.json' < scripts/ha_ws.py   # not like this, see below
    cat scripts/ha_ws.py | ssh ... "python3 - '<json list of commands>'"

Each command is a websocket message without ``id``; results are printed as JSON lines.
Authenticates with $SUPERVISOR_TOKEN against ws://supervisor/core/websocket.
"""

from __future__ import annotations

import base64
import json
import os
import socket
import struct
import sys


def _send(sock: socket.socket, text: str) -> None:
    data = text.encode()
    header = bytearray([0x81])
    if len(data) < 126:
        header.append(0x80 | len(data))
    elif len(data) < 65536:
        header += bytes([0x80 | 126]) + struct.pack(">H", len(data))
    else:
        header += bytes([0x80 | 127]) + struct.pack(">Q", len(data))
    mask = os.urandom(4)
    sock.sendall(bytes(header) + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))


def _recv_exact(sock: socket.socket, n: int) -> bytes:
    buf = b""
    while len(buf) < n:
        chunk = sock.recv(n - len(buf))
        if not chunk:
            raise ConnectionError("closed")
        buf += chunk
    return buf


def _recv(sock: socket.socket) -> dict:
    payload = b""
    while True:
        b1, b2 = _recv_exact(sock, 2)
        length = b2 & 0x7F
        if length == 126:
            length = struct.unpack(">H", _recv_exact(sock, 2))[0]
        elif length == 127:
            length = struct.unpack(">Q", _recv_exact(sock, 8))[0]
        payload += _recv_exact(sock, length)
        if b1 & 0x80:
            return json.loads(payload)


def main() -> None:
    commands = json.loads(sys.argv[1])
    sock = socket.create_connection(("supervisor", 80))
    key = base64.b64encode(os.urandom(16)).decode()
    sock.sendall(
        (
            "GET /core/websocket HTTP/1.1\r\nHost: supervisor\r\nUpgrade: websocket\r\n"
            f"Connection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n"
        ).encode()
    )
    response = b""
    while b"\r\n\r\n" not in response:
        response += sock.recv(1)
    _recv(sock)  # auth_required
    _send(sock, json.dumps({"type": "auth", "access_token": os.environ["SUPERVISOR_TOKEN"]}))
    auth = _recv(sock)
    if auth.get("type") != "auth_ok":
        sys.exit(f"auth failed: {auth}")
    for i, cmd in enumerate(commands, start=1):
        _send(sock, json.dumps({**cmd, "id": i}))
        while True:
            msg = _recv(sock)
            if msg.get("id") == i and msg.get("type") == "result":
                print(json.dumps(msg))
                break


if __name__ == "__main__":
    main()
