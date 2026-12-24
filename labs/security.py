"""Lab 15: enforce permissions in code, where injected text cannot change them.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py security
"""

import re
from urllib.parse import urlsplit

LINK = re.compile(r"!?\[([^\]]*)\]\(([^)\s]+)\)")
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]*\w")
SECRET = re.compile(r"\b(?:sk|key|token)[-_][A-Za-z0-9_-]{8,}")


def risky_combination(tools):
    """Return True if one session has all three ingredients of a data leak.

    Each tool has "reads_private", "reads_untrusted" and "sends_out" booleans. The three
    abilities may be spread over different tools.
    """
    raise NotImplementedError


def authorize(call, user, policy, saw_untrusted):
    """Decide whether a tool call may run. Return "allow", "ask" or "deny".

    call is {"tool": str, "args": {...}}. user is {"role": str, "id": str}.
    policy[tool] is {"roles": [...], "sends_out": bool, "own_records_only": bool}.

    Deny a tool that is not in the policy, or whose roles do not include the user's role.
    Deny an own_records_only tool unless args["user_id"] equals the user's id.
    Ask a person when a tool sends data out and the session has read untrusted content.
    Allow everything else.
    """
    raise NotImplementedError


def safe_links(markdown, allowed_hosts):
    """Replace each Markdown link or image with its label unless it is https to an allowed host.

    Rendering an attacker's image URL can send data out without a click. Compare the parsed
    hostname exactly: "docs.example.com.evil.test" is not "docs.example.com".
    """
    raise NotImplementedError


def redact(text):
    """Return text that is safer to log: EMAIL matches become [email], SECRET matches [secret]."""
    raise NotImplementedError
