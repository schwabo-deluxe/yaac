# ruff: noqa: E501
"""Headless perf check of the dev page via Chrome DevTools Protocol (stdlib only).

Usage: python frontend/dev/perf.py [url] [screenshot.png]
Needs the Vite dev server running (npm run dev) and a local Chrome.
"""

from __future__ import annotations

import base64
import json
import os
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PORT = 9333
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5179/dev/index.html?n=50"
SHOT = sys.argv[2] if len(sys.argv) > 2 else None

SCRIPT = r"""
(async () => {
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  const panel = document.querySelector("yaac-panel");
  for (let i = 0; i < 100 && !panel.editor; i++) await new Promise((r) => setTimeout(r, 50));
  const ed = panel.editor;
  const canvas = panel.shadowRoot.querySelector("yaac-canvas");
  await canvas.updateComplete;
  const run = async (name, setup, step, end) => {
    setup();
    await frame();
    const times = [];
    let prev = performance.now();
    for (let i = 0; i < 120; i++) {
      step(i);
      await frame();
      const now = performance.now();
      times.push(now - prev);
      prev = now;
    }
    end();
    await frame();
    times.sort((a, b) => a - b);
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    return { name, fps: Math.round(1000 / avg), p95_ms: +times[Math.floor(times.length * 0.95)].toFixed(1),
             max_ms: +times.at(-1).toFixed(1) };
  };
  const res = [];
  res.push(await run("pan", () => ed.pointerDown({ kind: "canvas" }, { x: 400, y: 400 }, { pan: true }),
    (i) => ed.pointerMove({ x: 400 + Math.sin(i / 10) * 300, y: 400 + i }), () => ed.pointerUp()));
  res.push(await run("zoom", () => {}, (i) => ed.wheel({ x: 500, y: 400 }, i < 60 ? -40 : 40), () => {}));
  const ids = ed.model.plan.blocks.slice(0, 10).map((b) => b.id);
  res.push(await run("drag 10 blocks", () => {
      ed.selection.set(ids);
      const b = ed.model.block(ids[0]);
      const p = ed.viewport.toScreen({ x: b.x + 5, y: b.y + 5 });
      ed.pointerDown({ kind: "block", id: ids[0] }, p);
      res.start = p;
    }, (i) => ed.pointerMove({ x: res.start.x + i * 2, y: res.start.y + i }), () => ed.pointerUp()));
  res.push(await run("marquee", () => ed.pointerDown({ kind: "canvas" }, { x: 5, y: 5 }),
    (i) => ed.pointerMove({ x: 5 + i * 8, y: 5 + i * 5 }), () => ed.pointerUp()));
  const moved = ed.model.block(ids[0]);
  ed.undo();
  canvas.fit();
  await frame(); await frame();
  return JSON.stringify({ blocks: ed.model.plan.blocks.length, wires: ed.model.plan.wires.length,
    svgNodes: canvas.shadowRoot.querySelectorAll("*").length, selectedByMarquee: ed.selection.size,
    dragApplied: !!moved, canUndo: ed.history.canUndo, results: res });
})()
"""


class CDP:
    def __init__(self, ws_url: str) -> None:
        host_port, path = ws_url.removeprefix("ws://").split("/", 1)
        host, port = host_port.split(":")
        self.sock = socket.create_connection((host, int(port)))
        key = base64.b64encode(os.urandom(16)).decode()
        self.sock.sendall(
            f"GET /{path} HTTP/1.1\r\nHost: {host_port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n".encode()
        )
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.sock.recv(1)
        self.next_id = 0

    def _send(self, text: str) -> None:
        data = text.encode()
        head = bytearray([0x81])
        if len(data) < 126:
            head.append(0x80 | len(data))
        elif len(data) < 65536:
            head += bytes([0x80 | 126]) + struct.pack(">H", len(data))
        else:
            head += bytes([0x80 | 127]) + struct.pack(">Q", len(data))
        mask = os.urandom(4)
        self.sock.sendall(bytes(head) + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))

    def _exact(self, n: int) -> bytes:
        buf = b""
        while len(buf) < n:
            chunk = self.sock.recv(n - len(buf))
            if not chunk:
                raise ConnectionError("closed")
            buf += chunk
        return buf

    def _recv(self) -> dict:
        payload = b""
        while True:
            b1, b2 = self._exact(2)
            n = b2 & 0x7F
            if n == 126:
                n = struct.unpack(">H", self._exact(2))[0]
            elif n == 127:
                n = struct.unpack(">Q", self._exact(8))[0]
            payload += self._exact(n)
            if b1 & 0x80:
                return json.loads(payload)

    def call(self, method: str, **params: object) -> dict:
        self.next_id += 1
        self._send(json.dumps({"id": self.next_id, "method": method, "params": params}))
        while True:
            msg = self._recv()
            if msg.get("id") == self.next_id:
                if "error" in msg:
                    raise RuntimeError(msg["error"])
                return msg["result"]
            if msg.get("method") == "Runtime.exceptionThrown":
                print(
                    "PAGE EXCEPTION:",
                    msg["params"]["exceptionDetails"].get("text"),
                    file=sys.stderr,
                )
            if msg.get("method") == "Runtime.consoleAPICalled" and msg["params"]["type"] == "error":
                print("CONSOLE ERROR:", msg["params"]["args"], file=sys.stderr)


def main() -> None:
    profile = tempfile.mkdtemp(prefix="yaac-perf-")
    proc = subprocess.Popen(
        [
            CHROME,
            "--headless=new",
            f"--remote-debugging-port={PORT}",
            f"--user-data-dir={profile}",
            "--window-size=1600,900",
            "--no-first-run",
            "--disable-extensions",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        for _ in range(50):
            try:
                pages = json.load(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json"))
                page = next(p for p in pages if p["type"] == "page")
                break
            except Exception:
                time.sleep(0.2)
        cdp = CDP(page["webSocketDebuggerUrl"])
        cdp.call("Runtime.enable")
        cdp.call("Page.enable")
        cdp.call("Page.navigate", url=URL)
        time.sleep(3)
        res = cdp.call("Runtime.evaluate", expression=SCRIPT, awaitPromise=True, returnByValue=True)
        if "exceptionDetails" in res:
            print("ERROR:", res["exceptionDetails"])
        else:
            print(json.dumps(json.loads(res["result"]["value"]), indent=1))
        if SHOT:
            img = cdp.call("Page.captureScreenshot", format="png")["data"]
            Path(SHOT).write_bytes(base64.b64decode(img))
            print("screenshot ->", SHOT)
    finally:
        proc.terminate()


if __name__ == "__main__":
    main()
