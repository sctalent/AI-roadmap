"""Lab 01: trace one request through an AI system and name the part that failed.

A passage is {"id": str, "text": str}.
A trace is {"question", "retrieved", "in_context", "answer", "cited", "accepted"}.
"retrieved", "in_context" and "cited" are lists of passage IDs.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py architecture
"""


def run_pipeline(question, search, generate, max_passages):
    """Run search, context assembly, generation and validation. Return a trace.

    search(question) returns a ranked list of passages.
    generate(question, passages) returns {"answer": str, "cited": [ids]}.
    Send only the first max_passages passages to generate.
    Accept the answer only if it cites something and every cited ID was in the context.
    """
    raise NotImplementedError


def diagnose(trace, expected):
    """Return the first component that failed, or "ok".

    expected is {"source_id": str, "fact": str}. Check in pipeline order:
      "retrieval"   the expected source was not retrieved
      "context"     it was retrieved but not sent to the model
      "generation"  the answer lacks the fact (ignore case) or does not cite the source
      "validation"  the answer was right but was not accepted
    """
    raise NotImplementedError


def failure_counts(traces, expectations):
    """Return {component: count} for paired traces and expectations. Include "ok"."""
    raise NotImplementedError
