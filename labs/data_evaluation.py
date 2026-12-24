"""Lab 03: split data without leakage and report a score with its uncertainty.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py data-evaluation
"""

import math
import random


def group_split(items, test_fraction, seed=0):
    """Split items into (development, test) without breaking up a group.

    Each item has a "group" key, such as the ticket thread it came from.
    Shuffle the group names with random.Random(seed), then move whole groups into the
    test set until it holds at least test_fraction of the items.
    Sort the group names before shuffling so the result does not depend on item order.
    """
    raise NotImplementedError


def accuracy_by_category(results):
    """Return {category: {"n": int, "accuracy": float}}.

    Each result is {"category": str, "correct": bool}.
    """
    raise NotImplementedError


def wilson_interval(correct, n, z=1.96):
    """Return the (low, high) Wilson score interval for correct successes out of n.

    With p = correct / n:
      center = (p + z^2 / 2n) / (1 + z^2 / n)
      half   = z * sqrt(p(1 - p) / n + z^2 / 4n^2) / (1 + z^2 / n)
    """
    raise NotImplementedError
