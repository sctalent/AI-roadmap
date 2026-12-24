from helpers import expect


def lookup(term):
    if term == "boom":
        raise ValueError("index offline")
    return f"text about {term}"


def make_tools(log):
    def send(to):
        log.append(to)
        return "sent"
    return {"search": {"run": lookup, "writes": False}, "send": {"run": send, "writes": True}}


def scripted(*decisions):
    """Return a decide function that plays back decisions and fails if the loop will not stop."""
    remaining = list(decisions)

    def decide(steps):
        assert remaining, "the loop kept going after it should have stopped"
        return remaining.pop(0)
    return decide


def search(term):
    return {"tool": "search", "args": {"term": term}}


ANSWER = {"answer": "Five days.", "sources": ["H-17"]}


def check_answer(lab):
    """a run that finds evidence finishes with an answer and a record of its steps"""
    result = lab.run_agent(scripted(search("leave"), ANSWER), make_tools([]), 3)
    expect(result, {
        "status": "answered", "answer": "Five days.",
        "steps": [{"tool": "search", "args": {"term": "leave"}, "result": "text about leave"}],
    }, "run")


def check_budget(lab):
    """the loop stops at the step budget, and may still answer after the last step"""
    result = lab.run_agent(scripted(*(search(str(n)) for n in range(3))), make_tools([]), 2)
    expect((result["status"], len(result["steps"])), ("budget", 2), "status and number of steps")
    result = lab.run_agent(scripted(search("a"), search("b"), ANSWER), make_tools([]), 2)
    expect(result["status"], "answered", "status when answering after the last allowed step")


def check_repetition(lab):
    """an identical call ends the run instead of running twice"""
    result = lab.run_agent(scripted(search("a"), search("b"), search("a")), make_tools([]), 10)
    expect((result["status"], len(result["steps"])), ("repeated", 2), "status and number of steps")


def check_errors(lab):
    """unknown tools and exceptions become error steps the model can react to"""
    unknown = {"tool": "delete", "args": {}}
    result = lab.run_agent(scripted(unknown, search("boom"), ANSWER), make_tools([]), 5)
    expect(result["status"], "answered", "status")
    assert "error" in result["steps"][0], "an unknown tool should give an error step"
    expect(result["steps"][1].get("error"), "index offline", "error from the failing tool")


def check_approval(lab):
    """a tool that writes runs only after approval"""
    call = {"tool": "send", "args": {"to": "everyone"}}
    log = []
    result = lab.run_agent(scripted(call, ANSWER), make_tools(log), 5)
    expect(log, [], "messages sent without approval")
    assert "error" in result["steps"][0], "a refused call should give an error step"
    lab.run_agent(scripted(call, ANSWER), make_tools(log), 5, approve=lambda call: True)
    expect(log, ["everyone"], "messages sent with approval")
