"""Reference solution. Try labs/data_evaluation.py yourself first.

Lab 03: split data without leakage and report a score with its uncertainty.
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
    groups = {}
    for item in items:
        groups.setdefault(item["group"], []).append(item)
    names = sorted(groups)
    random.Random(seed).shuffle(names)
    target = test_fraction * len(items)
    test_names, size = set(), 0
    for name in names:
        if size >= target:
            break
        test_names.add(name)
        size += len(groups[name])
    development = [item for item in items if item["group"] not in test_names]
    test = [item for item in items if item["group"] in test_names]
    return development, test


def accuracy_by_category(results):
    """Return {category: {"n": int, "accuracy": float}}.

    Each result is {"category": str, "correct": bool}.
    """
    totals = {}
    for result in results:
        n, correct = totals.get(result["category"], (0, 0))
        totals[result["category"]] = (n + 1, correct + bool(result["correct"]))
    return {category: {"n": n, "accuracy": correct / n} for category, (n, correct) in totals.items()}


def wilson_interval(correct, n, z=1.96):
    """Return the (low, high) Wilson score interval for correct successes out of n.

    With p = correct / n:
      center = (p + z^2 / 2n) / (1 + z^2 / n)
      half   = z * sqrt(p(1 - p) / n + z^2 / 4n^2) / (1 + z^2 / n)
    """
    p = correct / n
    scale = 1 + z * z / n
    center = (p + z * z / (2 * n)) / scale
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / scale
    return center - half, center + half
