from helpers import expect

PASSAGES = [{"id": f"H-0{n}", "text": f"passage {n}"} for n in range(1, 5)]
GOOD = {
    "question": "q", "retrieved": ["H-01", "H-02"], "in_context": ["H-01"],
    "answer": "You can carry over Five Days.", "cited": ["H-01"], "accepted": True,
}
EXPECTED = {"source_id": "H-01", "fact": "five days"}


def check_context_limit(lab):
    """only the first max_passages passages reach the model"""
    seen = []

    def generate(question, passages):
        seen.extend(passage["id"] for passage in passages)
        return {"answer": "a", "cited": ["H-01"]}

    trace = lab.run_pipeline("q", lambda question: PASSAGES, generate, 2)
    expect(seen, ["H-01", "H-02"], "passages given to generate")
    expect(trace["retrieved"], ["H-01", "H-02", "H-03", "H-04"], "retrieved")
    expect(trace["in_context"], ["H-01", "H-02"], "in_context")


def check_validation(lab):
    """an answer needs at least one citation, and only from the context"""
    for cited, accepted in ([["H-01"], True], [[], False], [["H-01", "H-04"], False]):
        output = {"answer": "a", "cited": cited}
        trace = lab.run_pipeline("q", lambda question: PASSAGES, lambda question, passages: output, 2)
        expect(trace["accepted"], accepted, f"accepted when citing {cited}")


def check_diagnosis(lab):
    """each failure is assigned to the first component that broke"""
    cases = [
        ("ok", {}),
        ("retrieval", {"retrieved": ["H-02"], "in_context": ["H-02"], "answer": "no", "cited": []}),
        ("context", {"in_context": ["H-02"], "answer": "no", "cited": ["H-02"]}),
        ("generation", {"answer": "You can carry over ten days."}),
        ("generation", {"cited": ["H-02"]}),
        ("validation", {"accepted": False}),
    ]
    for component, change in cases:
        expect(lab.diagnose({**GOOD, **change}, EXPECTED), component, f"diagnosis after changing {change}")


def check_counts(lab):
    """failure_counts tallies components across traces"""
    traces = [GOOD, {**GOOD, "retrieved": []}, GOOD]
    expect(lab.failure_counts(traces, [EXPECTED] * 3), {"ok": 2, "retrieval": 1}, "counts")
