"""Lab 13: write an agent loop that always stops and never exceeds its permissions.

decide(steps) stands in for the model. It sees the steps so far and returns either
  {"tool": name, "args": {...}}                 to call a tool, or
  {"answer": text, "sources": [ids]}            to finish.

tools maps a name to {"run": function, "writes": bool}.
A step is {"tool": name, "args": {...}, "result": value} or, when the call did not work,
{"tool": name, "args": {...}, "error": message}.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py agents
"""


def execute(call, tools, approve):
    """Run one tool call and return a step. Never raise.

    - An unknown tool gives an error step.
    - A tool with "writes": True runs only if approve(call) returns True. Otherwise return
      an error step. Read-only tools do not need approval.
    - An exception inside the tool gives an error step with the exception's message.
    Error steps let the model see what went wrong and choose something else.
    """
    raise NotImplementedError


def run_agent(decide, tools, max_steps, approve=lambda call: False):
    """Run the loop. Return {"status": str, "answer": str or None, "steps": [...]}.

    status is one of:
      "answered"   decide returned an answer
      "repeated"   decide asked for a call identical to an earlier one (do not run it again)
      "budget"     max_steps tool calls have run and decide still wants another
    """
    raise NotImplementedError
