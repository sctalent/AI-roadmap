"""Lab 06: write the acceptance test that catches a bad patch.

An agent was given this issue:

    rank_results(results) returns search results with the highest score first.
    Results with the same score keep their original order.
    The input list is not modified. An empty list returns an empty list.

Each result is {"title": str, "score": number}. Several patches came back, each with a
confident summary. Your job is to write the review that separates good ones from bad ones.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py coding-agents
"""


def review_patch(rank_results):
    """Return a list of problems found in the patch. An empty list means it is acceptable.

    Call rank_results on inputs you choose and compare with the issue above.
    A patch that raises an exception is a problem to report, not a crash in your review.
    Do not reject a patch for how it is written, only for what it does.
    """
    raise NotImplementedError
