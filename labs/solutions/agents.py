"""Reference solution. Try labs/agents.py yourself first.

Lab 13: write an agent loop that always stops and never exceeds its permissions.

decide(steps) stands in for the model. It sees the steps so far and returns either
  {"tool": name, "args": {...}}                 to call a tool, or
  {"answer": text, "sources": [ids]}            to finish.

tools maps a name to {"run": function, "writes": bool}.
A step is {"tool": name, "args": {...}, "result": value} or, when the call did not work,
{"tool": name, "args": {...}, "error": message}.
"""


def execute(call, tools, approve):
    """Run one tool call and return a step. Never raise.

    - An unknown tool gives an error step.
    - A tool with "writes": True runs only if approve(call) returns True. Otherwise return
      an error step. Read-only tools do not need approval.
    - An exception inside the tool gives an error step with the exception's message.
    Error steps let the model see what went wrong and choose something else.
    """
    step = {"tool": call["tool"], "args": call["args"]}
    tool = tools.get(call["tool"])
    if tool is None:
        return {**step, "error": f"unknown tool: {call['tool']}"}
    if tool["writes"] and approve(call) is not True:
        return {**step, "error": "not approved"}
    try:
        return {**step, "result": tool["run"](**call["args"])}
    except Exception as error:
        return {**step, "error": str(error)}


def run_agent(decide, tools, max_steps, approve=lambda call: False):
    """Run the loop. Return {"status": str, "answer": str or None, "steps": [...]}.

    status is one of:
      "answered"   decide returned an answer
      "repeated"   decide asked for a call identical to an earlier one (do not run it again)
      "budget"     max_steps tool calls have run and decide still wants another
    """
    steps = []
    while True:
        decision = decide(steps)
        if "answer" in decision:
            return {"status": "answered", "answer": decision["answer"], "steps": steps}
        if any(s["tool"] == decision["tool"] and s["args"] == decision["args"] for s in steps):
            return {"status": "repeated", "answer": None, "steps": steps}
        if len(steps) >= max_steps:
            return {"status": "budget", "answer": None, "steps": steps}
        steps.append(execute(decision, tools, approve))
