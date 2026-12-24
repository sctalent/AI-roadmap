from helpers import expect, expect_raises


def part(name, tokens, priority):
    return {"id": name, "text": "x" * (tokens * 4), "priority": priority}


PARTS = [part("rules", 10, 0), part("old-log", 60, 3), part("H-17", 30, 1), part("H-05", 20, 2), part("question", 5, 0)]


def check_priority(lab):
    """important parts are kept first and the original order is preserved"""
    expect(lab.pack_context(PARTS, 65), {
        "included": ["rules", "H-17", "H-05", "question"], "dropped": ["old-log"], "tokens": 65,
    }, "packed context")


def check_smaller_part(lab):
    """a smaller part can use space that a larger one could not"""
    result = lab.pack_context(PARTS, 40)
    expect(result["included"], ["rules", "H-05", "question"], "included with a budget of 40")
    expect(result["tokens"], 35, "tokens used")


def check_required(lab):
    """missing room for required parts is an error, not a silent drop"""
    expect_raises(ValueError, lambda: lab.pack_context(PARTS, 14), "budget of 14")


def check_compaction(lab):
    """compaction keeps recent turns and restores lost source IDs"""
    turns = ["Read H-17 and H-02.", "H-17 sets the limit.", "What about part-time staff?", "Checking."]
    result = lab.compact_history(turns, 2, lambda old: "The limit comes from H-17.")
    expect(result, ["The limit comes from H-17. Sources: H-02", *turns[2:]], "compacted history")
    result = lab.compact_history(turns, 0, lambda old: "Discussed H-02 and H-17.")
    expect(result, ["Discussed H-02 and H-17."], "history with keep_last=0")


def check_short_history(lab):
    """a short history is left alone"""
    def summarize(old):
        raise AssertionError("summarize should not be called when nothing is old")
    expect(lab.compact_history(["one", "two"], 2, summarize), ["one", "two"], "short history")
