from helpers import expect


def make_nodes(log, fail=False):
    def retrieve(state):
        log.append("retrieve")
        return {"passages": ["H-17"]}, "generate"

    def generate(state):
        log.append("generate")
        if fail:
            raise TimeoutError("model timed out")
        return {"answer": f"see {state['passages'][0]}"}, "validate"

    def validate(state):
        log.append("validate")
        return {"valid": True}, None

    return {"retrieve": retrieve, "generate": generate, "validate": validate}


def check_graph(lab):
    """nodes run in order and pass state along"""
    state = {"question": "q"}
    result = lab.run_graph(make_nodes([]), "retrieve", state)
    expect(result, {"question": "q", "passages": ["H-17"], "answer": "see H-17", "valid": True}, "final state")
    expect(state, {"question": "q"}, "the original state")


def check_checkpoints(lab):
    """each checkpoint is an independent snapshot"""
    saved = []
    lab.run_graph(make_nodes([]), "retrieve", {"question": "q"}, saved.append)
    expect([checkpoint["next"] for checkpoint in saved], ["generate", "validate", None], "next nodes")
    expect(saved[0]["state"], {"question": "q", "passages": ["H-17"]}, "state after the first node")


def check_resume(lab):
    """a run that crashed continues without repeating finished work"""
    saved, log = [], []
    try:
        lab.run_graph(make_nodes(log, fail=True), "retrieve", {"question": "q"}, saved.append)
    except TimeoutError:
        pass
    result = lab.resume_graph(make_nodes(log), saved[-1])
    expect(log, ["retrieve", "generate", "generate", "validate"], "nodes that ran")
    expect(result["answer"], "see H-17", "answer")


def search_policy(query):
    if not query:
        raise ValueError("query must not be empty")
    return f"H-17 matches {query}"


SCHEMA = {"type": "object", "properties": {"query": {"type": "string"}}, "required": ["query"]}
TOOLS = {"search_policy": {"description": "Search the handbook", "inputSchema": SCHEMA, "run": search_policy}}


def call(lab, method, **params):
    response = lab.handle_request({"jsonrpc": "2.0", "id": 7, "method": method, "params": params}, TOOLS)
    expect((response.get("jsonrpc"), response.get("id")), ("2.0", 7), "jsonrpc and id")
    return response


def check_list(lab):
    """tools/list describes each tool without exposing the function"""
    expect(call(lab, "tools/list")["result"], {"tools": [
        {"name": "search_policy", "description": "Search the handbook", "inputSchema": SCHEMA},
    ]}, "result")


def check_call(lab):
    """tools/call returns text, and a failing tool is a result the model can read"""
    result = call(lab, "tools/call", name="search_policy", arguments={"query": "leave"})["result"]
    expect(result, {"content": [{"type": "text", "text": "H-17 matches leave"}], "isError": False}, "result")
    result = call(lab, "tools/call", name="search_policy", arguments={"query": ""})["result"]
    expect(result["isError"], True, "isError for an empty query")
    expect(result["content"][0]["text"], "query must not be empty", "error text")


def check_protocol_errors(lab):
    """unknown methods and tools are protocol errors"""
    expect(call(lab, "tools/remove")["error"]["code"], -32601, "code for an unknown method")
    expect(call(lab, "tools/call", name="drop", arguments={})["error"]["code"], -32602, "code for an unknown tool")
