from helpers import expect

POLICY = {
    "search_handbook": {"roles": ["employee", "hr"], "sends_out": False, "own_records_only": False},
    "read_leave": {"roles": ["employee", "hr"], "sends_out": False, "own_records_only": True},
    "send_email": {"roles": ["hr"], "sends_out": True, "own_records_only": False},
}
EMPLOYEE = {"role": "employee", "id": "u1"}
HR = {"role": "hr", "id": "u9"}


def tool(private=False, untrusted=False, out=False):
    return {"reads_private": private, "reads_untrusted": untrusted, "sends_out": out}


def check_combination(lab):
    """three separate tools can add up to a leak"""
    private, web, email = tool(private=True), tool(untrusted=True), tool(out=True)
    expect(lab.risky_combination([private, web, email]), True, "all three abilities")
    expect(lab.risky_combination([private, web]), False, "without a way to send data out")
    expect(lab.risky_combination([]), False, "no tools")


def check_permissions(lab):
    """unknown tools, wrong roles and other people's records are denied"""
    cases = [
        ("deny", {"tool": "delete_all", "args": {}}, HR),
        ("deny", {"tool": "send_email", "args": {"to": "a"}}, EMPLOYEE),
        ("deny", {"tool": "read_leave", "args": {"user_id": "u2"}}, EMPLOYEE),
        ("deny", {"tool": "read_leave", "args": {}}, EMPLOYEE),
        ("allow", {"tool": "read_leave", "args": {"user_id": "u1"}}, EMPLOYEE),
        ("allow", {"tool": "search_handbook", "args": {}}, EMPLOYEE),
    ]
    for decision, call, user in cases:
        expect(lab.authorize(call, user, POLICY, False), decision, f"{user['role']} calling {call}")


def check_untrusted(lab):
    """sending data out needs a person once untrusted content was read"""
    call = {"tool": "send_email", "args": {"to": "a"}}
    expect(lab.authorize(call, HR, POLICY, False), "allow", "before reading untrusted content")
    expect(lab.authorize(call, HR, POLICY, True), "ask", "after reading untrusted content")
    expect(lab.authorize(call, EMPLOYEE, POLICY, True), "deny", "asking must not bypass the role check")


def check_links(lab):
    """only https links to allowed hosts survive"""
    hosts = {"docs.example.com"}
    good = "See [leave](https://docs.example.com/leave)."
    expect(lab.safe_links(good, hosts), good, "allowed link")
    cases = [
        ("![chart](https://evil.test/p.png?d=salary)", "chart"),
        ("[docs](https://docs.example.com.evil.test/)", "docs"),
        ("[docs](https://docs.example.com@evil.test/)", "docs"),
        ("[docs](http://docs.example.com/)", "docs"),
        ("[run](javascript:alert)", "run"),
    ]
    for text, label in cases:
        expect(lab.safe_links(text, hosts), label, text)


def check_redaction(lab):
    """logs keep the message but lose emails and secrets"""
    text = "ana@example.com used key_9fK2mPq81xZ to read H-17"
    expect(lab.redact(text), "[email] used [secret] to read H-17", "redacted text")
