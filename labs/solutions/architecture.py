"""Reference solution. Try labs/architecture.py yourself first.

Lab 01: trace one request through an AI system and name the part that failed.

A passage is {"id": str, "text": str}.
A trace is {"question", "retrieved", "in_context", "answer", "cited", "accepted"}.
"retrieved", "in_context" and "cited" are lists of passage IDs.
"""


def run_pipeline(question, search, generate, max_passages):
    """Run search, context assembly, generation and validation. Return a trace.

    search(question) returns a ranked list of passages.
    generate(question, passages) returns {"answer": str, "cited": [ids]}.
    Send only the first max_passages passages to generate.
    Accept the answer only if it cites something and every cited ID was in the context.
    """
    retrieved = search(question)
    context = retrieved[:max_passages]
    output = generate(question, context)
    in_context = [passage["id"] for passage in context]
    cited = output["cited"]
    return {
        "question": question,
        "retrieved": [passage["id"] for passage in retrieved],
        "in_context": in_context,
        "answer": output["answer"],
        "cited": cited,
        "accepted": bool(cited) and all(source in in_context for source in cited),
    }


def diagnose(trace, expected):
    """Return the first component that failed, or "ok".

    expected is {"source_id": str, "fact": str}. Check in pipeline order:
      "retrieval"   the expected source was not retrieved
      "context"     it was retrieved but not sent to the model
      "generation"  the answer lacks the fact (ignore case) or does not cite the source
      "validation"  the answer was right but was not accepted
    """
    source = expected["source_id"]
    if source not in trace["retrieved"]:
        return "retrieval"
    if source not in trace["in_context"]:
        return "context"
    if expected["fact"].lower() not in trace["answer"].lower() or source not in trace["cited"]:
        return "generation"
    if not trace["accepted"]:
        return "validation"
    return "ok"


def failure_counts(traces, expectations):
    """Return {component: count} for paired traces and expectations. Include "ok"."""
    counts = {}
    for trace, expected in zip(traces, expectations, strict=True):
        component = diagnose(trace, expected)
        counts[component] = counts.get(component, 0) + 1
    return counts
