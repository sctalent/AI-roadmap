"""Lab 02: sample a token and validate a structured response.

Scores and probabilities are dictionaries from token to number.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py inference
"""

import json
import math


def softmax(scores, temperature=1.0):
    """Turn scores into probabilities. Raise ValueError if temperature is not positive.

    Subtract the largest score before calling math.exp so large scores do not overflow.
    """
    raise NotImplementedError


def top_p(probabilities, p):
    """Keep the smallest set of most likely tokens whose total reaches p, then renormalize."""
    raise NotImplementedError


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
    raise NotImplementedError
