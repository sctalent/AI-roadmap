from helpers import expect, expect_raises


def check_percentile(lab):
    """percentiles use the nearest rank and do not need sorted input"""
    values = list(range(100, 0, -1))
    expect([lab.percentile(values, p) for p in (50, 99, 100)], [50, 99, 100], "p50, p99 and p100 of 1 to 100")
    expect(lab.percentile([30, 10, 20], 50), 20, "p50 of three values")
    expect(lab.percentile([30, 10, 20], 0), 10, "p0 is the smallest value")


def flaky(failures, error, log):
    def function():
        log.append("call")
        if len(log) <= failures:
            raise error
        return "ok"
    return function


def check_retry(lab):
    """transient errors are retried with growing delays"""
    calls, delays = [], []
    result = lab.call_with_retry(flaky(2, lab.TransientError(), calls), 4, 0.5, delays.append)
    expect((result, len(calls), delays), ("ok", 3, [0.5, 1.0]), "result, calls and delays")
    delays = []
    lab.call_with_retry(flaky(1, lab.TransientError(), []), 4, 0.5, delays.append, lambda: 0.5)
    expect(delays, [0.25], "delays with jitter 0.5")


def check_giving_up(lab):
    """retries are bounded, and permanent errors are not retried"""
    calls, delays = [], []
    expect_raises(lab.TransientError, lambda: lab.call_with_retry(
        flaky(9, lab.TransientError(), calls), 3, 1, delays.append), "after the last attempt")
    expect((len(calls), delays), (3, [1, 2]), "calls and delays")
    calls = []
    expect_raises(KeyError, lambda: lab.call_with_retry(
        flaky(9, KeyError("bad request"), calls), 3, 1, delays.append), "a permanent error")
    expect(len(calls), 1, "calls for a permanent error")


LIMITS = {"max_score_drop": 0.02, "p99_ms": 1000, "error_rate": 0.01}
BASELINE = {"scores": {"answerable": 0.85, "abstain": 0.90}, "latencies_ms": [200] * 100, "error_rate": 0.0}


def check_release(lab):
    """a release that meets every limit goes ahead"""
    candidate = {**BASELINE, "scores": {"answerable": 0.90, "abstain": 0.89, "new": 0.1}}
    expect(lab.release_gate(BASELINE, candidate, LIMITS), [], "reasons")


def check_limits(lab):
    """landing exactly on a limit is allowed, and one outlier in 100 does not move p99"""
    baseline = {"scores": {"answerable": 0.75}, "latencies_ms": [200], "error_rate": 0.0}
    candidate = {"scores": {"answerable": 0.5}, "latencies_ms": [1000] * 99 + [9000], "error_rate": 0.25}
    limits = {"max_score_drop": 0.25, "p99_ms": 1000, "error_rate": 0.25}
    expect(lab.release_gate(baseline, candidate, limits), [], "reasons")


def check_hidden_regressions(lab):
    """a better average does not hide a weak category or a slow tail"""
    candidate = {
        "scores": {"answerable": 0.99, "abstain": 0.80}, "latencies_ms": [100] * 98 + [4000] * 2, "error_rate": 0.0,
    }
    expect(lab.release_gate(BASELINE, candidate, LIMITS), ["p99", "score:abstain"], "reasons")


def check_missing_and_errors(lab):
    """an unevaluated category holds the release, and so do errors"""
    candidate = {**BASELINE, "scores": {"answerable": 0.90}, "error_rate": 0.05}
    expect(lab.release_gate(BASELINE, candidate, LIMITS), ["errors", "score:abstain"], "reasons")
