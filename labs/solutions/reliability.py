"""Reference solution. Try labs/reliability.py yourself first.

Lab 16: measure tail latency, retry safely and decide whether to release.
"""

import math


class TransientError(Exception):
    """A failure that may succeed on retry, such as a timeout."""


def percentile(values, p):
    """Return the nearest-rank percentile: the value at position ceil(p / 100 * n), from 1."""
    return sorted(values)[max(math.ceil(p / 100 * len(values)), 1) - 1]


def call_with_retry(function, attempts, base_delay, sleep, jitter=lambda: 1.0):
    """Call function() up to attempts times and return its result.

    Retry only TransientError. Any other exception goes straight to the caller.
    Before retry number n (starting at 0) call sleep(base_delay * 2 ** n * jitter()).
    After the last attempt, raise the error without sleeping.
    """
    for attempt in range(attempts):
        try:
            return function()
        except TransientError:
            if attempt == attempts - 1:
                raise
            sleep(base_delay * 2 ** attempt * jitter())


def release_gate(baseline, candidate, limits):
    """Return the sorted list of reasons to hold a release. An empty list means go ahead.

    baseline and candidate are {"scores": {category: float}, "latencies_ms": [..], "error_rate": float}.
    limits is {"max_score_drop": float, "p99_ms": float, "error_rate": float}.

    Reasons:
      "score:<category>"  the category fell by more than max_score_drop, or is missing
      "p99"               the candidate's p99 latency is above the limit
      "errors"            the candidate's error rate is above the limit
    """
    reasons = []
    for category, score in baseline["scores"].items():
        new_score = candidate["scores"].get(category)
        if new_score is None or score - new_score > limits["max_score_drop"]:
            reasons.append(f"score:{category}")
    if percentile(candidate["latencies_ms"], 99) > limits["p99_ms"]:
        reasons.append("p99")
    if candidate["error_rate"] > limits["error_rate"]:
        reasons.append("errors")
    return sorted(reasons)
