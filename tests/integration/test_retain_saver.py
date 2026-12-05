"""RetainSaver: max delay under continuous changes, debounce when quiet, flush on stop."""

from custom_components.yaac.retain_saver import RetainSaver


class Sched:
    def __init__(self) -> None:
        self.t = 0.0
        self.jobs: list[list] = []  # [due, cb, cancelled]

    def now(self) -> float:
        return self.t

    def call_later(self, delay, cb):
        job = [self.t + delay, cb, False]
        self.jobs.append(job)

        class H:
            def cancel(_self) -> None:
                job[2] = True

        return H()

    def advance(self, dt: float) -> None:
        end = self.t + dt
        while True:
            live = [j for j in self.jobs if not j[2] and j[0] <= end]
            if not live:
                break
            j = min(live, key=lambda x: x[0])
            self.t = j[0]
            j[2] = True
            j[1]()
        self.t = end


def make():
    s = Sched()
    writes: list[tuple[float, float]] = []
    saver = RetainSaver(s.call_later, s.now, lambda d: writes.append((s.t, d)))
    return s, saver, writes


def test_continuous_changes_save_within_max_delay():
    s, saver, writes = make()
    for _ in range(200):  # change every 5 s for 1000 s
        saver.changed()
        s.advance(5)
    times = [w[0] for w in writes]
    assert times and times[0] <= 300
    assert all(b - a <= 300 + 1e-6 for a, b in zip(times, times[1:], strict=False))
    assert len(times) >= 3


def test_quiet_period_keeps_debounce():
    s, saver, writes = make()
    saver.changed()
    s.advance(9)
    assert writes == []
    s.advance(2)
    assert writes == [(10.0, 0)]


def test_debounce_pushes_back_within_burst():
    s, saver, writes = make()
    saver.changed()
    s.advance(8)
    saver.changed()
    s.advance(8)
    assert writes == []
    s.advance(3)
    assert len(writes) == 1


def test_min_interval_between_writes():
    s, saver, writes = make()
    saver.changed()
    s.advance(11)
    saver.changed()  # 11 s after the first write
    s.advance(20)
    assert len(writes) == 1
    s.advance(40)
    assert len(writes) == 2


def test_flush_writes_pending_and_cancels_timer():
    s, saver, writes = make()
    saver.changed()
    saver.flush()
    assert writes == [(0.0, 10)]
    s.advance(100)
    assert len(writes) == 1
    saver.flush()  # nothing pending
    assert len(writes) == 1
