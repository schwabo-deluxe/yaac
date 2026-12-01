"""Server-Sent Events parser: fields, multi-line data, ids, retry, comments, line ends, chunks."""

from __future__ import annotations

from custom_components.yaac.engine.sse import MAX_LINE, SseEvent, SseParser


def events(*chunks: bytes | str) -> list[SseEvent]:
    p = SseParser()
    out: list[SseEvent] = []
    for c in chunks:
        out += p.feed(c)
    return out


def test_simple_event_and_default_name() -> None:
    assert events(b"data: hello\n\n") == [SseEvent("message", "hello", "")]


def test_multi_line_data_event_name_and_id() -> None:
    p = SseParser()
    got = p.feed(b'event: power\nid: 42\ndata: {"w":\ndata:  1500}\n\n')
    assert got == [SseEvent("power", '{"w":\n 1500}', "42")]
    assert p.last_id == "42"
    # the id stays for the next events until a new one comes
    assert p.feed(b"data: x\n\n") == [SseEvent("message", "x", "42")]


def test_comments_empty_events_and_unknown_fields_are_ignored() -> None:
    assert events(b": keep-alive\n\n", b"foo: bar\n\n", b"event: x\n\n", b"data\n\n") == [
        SseEvent("message", "", "")
    ]  # "data" without colon is an empty data line


def test_retry_sets_the_reconnect_pause() -> None:
    p = SseParser()
    p.feed(b"retry: 2500\n\nretry: soon\n\n")
    assert p.retry_s == 2.5


def test_line_ends_crlf_cr_and_split_chunks() -> None:
    assert events(b"data: a\r\n\r\ndata: b\r\rdata: c\n\n") == [
        SseEvent("message", "a", ""),
        SseEvent("message", "b", ""),
        SseEvent("message", "c", ""),
    ]
    # CR at the end of one chunk, LF at the start of the next: one line end
    assert events(b"data: a\r", b"\n\r", b"\n") == [SseEvent("message", "a", "")]
    # a field split between chunks, a multi-byte character split between chunks
    euro = "€".encode()
    assert events(b"da", b"ta: 5 ", euro[:1], euro[1:] + b"\n", b"\n") == [
        SseEvent("message", "5 €", "")
    ]


def test_bom_and_reset_keep_the_id() -> None:
    p = SseParser()
    assert p.feed("﻿id: 7\ndata: a\n\n".encode()) == [SseEvent("message", "a", "7")]
    p.feed(b"data: half")
    p.reset()  # reconnect: the half event is gone, the id kept
    assert p.feed(b"\ndata: b\n\n") == [SseEvent("message", "b", "7")]


def test_too_long_line_or_data_drops_the_event() -> None:
    p = SseParser()
    p.feed(b"data: " + b"x" * (MAX_LINE + 10))
    assert p.feed(b"\n\ndata: ok\n\n") == [SseEvent("message", "ok", "")]
    line = b"data: " + b"y" * 1000 + b"\n"
    assert p.feed(line * (MAX_LINE // 1000 + 5) + b"\n") == []
    assert p.feed(b"data: next\n\n") == [SseEvent("message", "next", "")]


def test_id_with_nul_is_ignored() -> None:
    p = SseParser()
    p.feed(b"id: 1\n\nid: a\x00b\ndata: x\n\n")
    assert p.last_id == "1"
