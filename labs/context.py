"""Lab 05: fit context into a token budget without losing track of sources.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py context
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
    raise NotImplementedError


def compact_history(turns, keep_last, summarize):
    """Replace old turns with one summary and keep the last keep_last turns unchanged.

    turns is a list of strings. summarize(old_turns) returns a string.
    A summary may drop source IDs. Append any ID that was in the old turns but is missing
    from the summary, as " Sources: H-02, H-17" in order of first appearance.
    Return the turns unchanged when there is nothing old enough to summarize.
    """
    raise NotImplementedError
