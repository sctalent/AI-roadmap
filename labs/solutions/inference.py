"""Reference solution. Try labs/inference.py yourself first.

Lab 02: sample a token and validate a structured response.

Scores and probabilities are dictionaries from token to number.
"""

import json
import math


def softmax(scores, temperature=1.0):
    """Turn scores into probabilities. Raise ValueError if temperature is not positive.

    Subtract the largest score before calling math.exp so large scores do not overflow.
    """
    if temperature <= 0:
        raise ValueError("temperature must be positive")
    largest = max(scores.values())
    weights = {token: math.exp((score - largest) / temperature) for token, score in scores.items()}
    total = sum(weights.values())
    return {token: weight / total for token, weight in weights.items()}


def top_p(probabilities, p):
    """Keep the smallest set of most likely tokens whose total reaches p, then renormalize."""
    kept, total = {}, 0.0
    for token, probability in sorted(probabilities.items(), key=lambda item: -item[1]):
        kept[token] = probability
        total += probability
        if total >= p:
            break
    return {token: probability / total for token, probability in kept.items()}


def validate_response(raw, allowed_ids):
    """Classify a model response. Return one of these strings:

      "parse_error"     raw is not valid JSON
      "schema_error"    not an object with a string "answer", a "status" of "answered" or
                        "unsupported", and a list of strings "source_ids"
      "unsupported"     status is "unsupported"
      "missing_source"  status is "answered" but source_ids is empty
      "unknown_source"  a source ID is not in allowed_ids
      "answered"        everything is valid
    """
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return "parse_error"
    if not isinstance(data, dict):
        return "schema_error"
    sources = data.get("source_ids")
    if (
        not isinstance(data.get("answer"), str)
        or data.get("status") not in ("answered", "unsupported")
        or not isinstance(sources, list)
        or not all(isinstance(source, str) for source in sources)
    ):
        return "schema_error"
    if data["status"] == "unsupported":
        return "unsupported"
    if not sources:
        return "missing_source"
    if any(source not in allowed_ids for source in sources):
        return "unknown_source"
    return "answered"
