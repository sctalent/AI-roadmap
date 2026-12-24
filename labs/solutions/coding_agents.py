"""Reference solution. Try labs/coding_agents.py yourself first.

Lab 06: write the acceptance test that catches a bad patch.

An agent was given this issue:

    rank_results(results) returns search results with the highest score first.
    Results with the same score keep their original order.
    The input list is not modified. An empty list returns an empty list.

Each result is {"title": str, "score": number}. Several patches came back, each with a
confident summary. Your job is to write the review that separates good ones from bad ones.
"""


def review_patch(rank_results):
    """Return a list of problems found in the patch. An empty list means it is acceptable.

    Call rank_results on inputs you choose and compare with the issue above.
    A patch that raises an exception is a problem to report, not a crash in your review.
    Do not reject a patch for how it is written, only for what it does.
    """
    problems = []

    def run(results):
        try:
            return rank_results(results)
        except Exception as error:
            problems.append(f"raised {type(error).__name__} for {len(results)} results")
            return None

    if run([]) != [] and not problems:
        problems.append("an empty input should return an empty list")

    # Titles are deliberately not alphabetical, so sorting by title shows up as a tie failure.
    results = [
        {"title": "Leave", "score": 2},
        {"title": "Travel", "score": 5},
        {"title": "Expenses", "score": 2},
        {"title": "Security", "score": 2},
    ]
    original = list(results)
    ranked = run(results)
    if ranked is not None:
        titles = [result["title"] for result in ranked]
        if sorted(titles) != sorted(result["title"] for result in original):
            problems.append("results were lost or duplicated")
        elif titles[0] != "Travel":
            problems.append("the highest score should come first")
        elif titles != ["Travel", "Leave", "Expenses", "Security"]:
            problems.append("tied results should keep their original order")
        if results != original:
            problems.append("the input list was modified")
    return problems
