"""Lab 14: build the core of an orchestrator and of a tool server.

Writing small versions shows what a graph framework and MCP do for you, and what they
leave to your application.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py frameworks
"""

import copy


def run_graph(nodes, start, state, save=lambda checkpoint: None):
    """Run named nodes until one returns None as the next node. Return the final state.

    nodes[name](state) returns (updates, next_name). Merge updates into the state.
    After each node, call save({"next": next_name, "state": <deep copy of the state>}).
    Do not modify the state that was passed in.
    """
    raise NotImplementedError


def resume_graph(nodes, checkpoint, save=lambda checkpoint: None):
    """Continue from a saved checkpoint without repeating finished nodes."""
    raise NotImplementedError


def handle_request(request, tools):
    """Answer a simplified MCP-style JSON-RPC request.

    tools maps a name to {"description": str, "inputSchema": dict, "run": function}.
    Every response has "jsonrpc": "2.0" and the request's "id".

    tools/list   result: {"tools": [{"name", "description", "inputSchema"}, ...]}, by name
    tools/call   params: {"name", "arguments"}
                 result: {"content": [{"type": "text", "text": str}], "isError": bool}

    An unknown method is a protocol error: {"code": -32601, "message": ...} under "error".
    An unknown tool is a protocol error with code -32602.
    An exception inside a tool is a normal result with isError True and the exception's
    message as text, so the model can read it and try again.
    """
    raise NotImplementedError
