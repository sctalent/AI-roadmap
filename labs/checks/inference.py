import json

from helpers import expect, expect_close, expect_raises

SCORES = {"yes": 2.0, "no": 1.0, "maybe": 0.0}


def check_softmax(lab):
    """softmax gives probabilities that sum to 1 and keep the ranking"""
    result = lab.softmax(SCORES)
    expect_close(sum(result.values()), 1.0, "sum")
    expect_close(result["yes"], 0.665241, "probability of yes", 1e-5)


def check_temperature(lab):
    """a low temperature sharpens the distribution and a high one flattens it"""
    cold, normal, hot = (lab.softmax(SCORES, t)["yes"] for t in (0.5, 1.0, 2.0))
    assert cold > normal > hot, f"expected 0.5 > 1.0 > 2.0, got {cold:.3f}, {normal:.3f}, {hot:.3f}"
    expect_raises(ValueError, lambda: lab.softmax(SCORES, 0), "temperature 0")


def check_overflow(lab):
    """large scores do not overflow"""
    expect_close(lab.softmax({"a": 1000.0, "b": 1000.0})["a"], 0.5, "probability of a")


def check_top_p(lab):
    """top_p keeps the smallest sufficient set and renormalizes it"""
    probabilities = {"c": 0.125, "a": 0.5, "b": 0.25, "d": 0.125}
    expect(set(lab.top_p(probabilities, 0.5)), {"a"}, "tokens kept at p=0.5")
    kept = lab.top_p(probabilities, 0.7)
    expect(set(kept), {"a", "b"}, "tokens kept at p=0.7")
    expect_close(kept["a"], 2 / 3, "renormalized probability of a")


def check_validation(lab):
    """each kind of bad response gets its own outcome"""
    good = {"answer": "Five days.", "status": "answered", "source_ids": ["H-17"]}
    cases = [
        ("answered", json.dumps(good)),
        ("parse_error", '{"answer": "Five'),
        ("schema_error", "[]"),
        ("schema_error", json.dumps({**good, "status": "done"})),
        ("schema_error", json.dumps({**good, "source_ids": "H-17"})),
        ("schema_error", json.dumps({**good, "source_ids": [17]})),
        ("schema_error", json.dumps({"status": "answered", "source_ids": []})),
        ("unsupported", json.dumps({"answer": "", "status": "unsupported", "source_ids": []})),
        ("missing_source", json.dumps({**good, "source_ids": []})),
        ("unknown_source", json.dumps({**good, "source_ids": ["H-17", "H-99"]})),
    ]
    for outcome, raw in cases:
        expect(lab.validate_response(raw, {"H-17", "H-05"}), outcome, f"outcome for {raw}")
