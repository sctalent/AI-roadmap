"""Lab 16: measure tail latency, retry safely and decide whether to release.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py reliability
"""

import math


class TransientError(Exception):
    """A failure that may succeed on retry, such as a timeout."""


def percentile(values, p):
    """Return the nearest-rank percentile: the value at position ceil(p / 100 * n), from 1."""
    raise NotImplementedError


def call_with_retry(function, attempts, base_delay, sleep, jitter=lambda: 1.0):
    """Call function() up to attempts times and return its result.

    Retry only TransientError. Any other exception goes straight to the caller.
    Before retry number n (starting at 0) call sleep(base_delay * 2 ** n * jitter()).
    After the last attempt, raise the error without sleeping.
    """
    raise NotImplementedError


def release_gate(baseline, candidate, limits):
    """Return the sorted list of reasons to hold a release. An empty list means go ahead.

    baseline and candidate are {"scores": {category: float}, "latencies_ms": [..], "error_rate": float}.
    limits is {"max_score_drop": float, "p99_ms": float, "error_rate": float}.

    Reasons:
      "score:<category>"  the category fell by more than max_score_drop, or is missing
      "p99"               the candidate's p99 latency is above the limit
      "errors"            the candidate's error rate is above the limit
    """
    raise NotImplementedError
