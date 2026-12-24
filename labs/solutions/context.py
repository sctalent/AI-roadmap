"""Reference solution. Try labs/context.py yourself first.

Lab 05: fit context into a token budget without losing track of sources.
"""

import math
import re

SOURCE_ID = re.compile(r"\b[A-Z]+-\d+\b")


def estimate_tokens(text):
    """Rough estimate: four characters per token, rounded up. A real tokenizer will differ."""
    return math.ceil(len(text) / 4)


def pack_context(parts, budget):
    """Choose which parts to send. Each part is {"id", "text", "priority"}.

    Priority 0 is required. Among the others, a lower number matters more, and ties keep
    their original order. Go through the parts by priority and add each one that still fits.
    A part that does not fit is dropped, but a later, smaller part may still fit.

    Return {"included": [ids], "dropped": [ids], "tokens": int}, with IDs in original order.
    Raise ValueError if the required parts alone exceed the budget.
    """
    included, used = set(), 0
    for part in sorted(parts, key=lambda part: part["priority"]):
        cost = estimate_tokens(part["text"])
        if used + cost <= budget:
            included.add(part["id"])
            used += cost
        elif part["priority"] == 0:
            raise ValueError("required parts exceed the budget")
    return {
        "included": [part["id"] for part in parts if part["id"] in included],
        "dropped": [part["id"] for part in parts if part["id"] not in included],
        "tokens": used,
    }


def compact_history(turns, keep_last, summarize):
    """Replace old turns with one summary and keep the last keep_last turns unchanged.

    turns is a list of strings. summarize(old_turns) returns a string.
    A summary may drop source IDs. Append any ID that was in the old turns but is missing
    from the summary, as " Sources: H-02, H-17" in order of first appearance.
    Return the turns unchanged when there is nothing old enough to summarize.
    """
    split = max(len(turns) - keep_last, 0)
    old, recent = turns[:split], turns[split:]
    if not old:
        return list(turns)
    summary = summarize(old)
    kept = set(SOURCE_ID.findall(summary))
    missing = [source for source in dict.fromkeys(SOURCE_ID.findall(" ".join(old))) if source not in kept]
    if missing:
        summary += " Sources: " + ", ".join(missing)
    return [summary, *recent]
