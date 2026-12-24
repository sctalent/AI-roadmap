def review(lab, patch):
    problems = lab.review_patch(patch)
    assert isinstance(problems, list), f"review_patch should return a list, got {problems!r}"
    return problems


def check_accepts_good_patches(lab):
    """correct patches pass, however they are written"""
    def with_reverse(results):
        return sorted(results, key=lambda r: r["score"], reverse=True)

    def with_loop(results):
        ranked = []
        for result in results:
            position = len(ranked)
            while position and ranked[position - 1]["score"] < result["score"]:
                position -= 1
            ranked.insert(position, result)
        return ranked

    for patch in (with_reverse, with_loop):
        problems = review(lab, patch)
        assert not problems, f"{patch.__name__} is correct but the review reported {problems}"


def rejects(lab, patch, reason):
    assert review(lab, patch), f"the review missed a patch that {reason}"


def check_wrong_direction(lab):
    """catches a patch that sorts in the wrong direction"""
    rejects(lab, lambda results: sorted(results, key=lambda r: r["score"]), "puts the lowest score first")


def check_title_tiebreak(lab):
    """catches a patch that breaks ties by title"""
    rejects(lab, lambda results: sorted(results, key=lambda r: (-r["score"], r["title"])),
            "sorts tied results by title. Use titles that are not already in alphabetical order")


def check_reversed_ties(lab):
    """catches a patch that reverses tied results"""
    rejects(lab, lambda results: sorted(results, key=lambda r: r["score"])[::-1], "reverses tied results")


def check_mutation(lab):
    """catches a patch that modifies its input"""
    def patch(results):
        results.sort(key=lambda r: -r["score"])
        return results
    rejects(lab, patch, "sorts the caller's list in place")


def check_lost_results(lab):
    """catches a patch that drops results with equal scores"""
    def patch(results):
        by_score = {r["score"]: r for r in results}
        return [by_score[score] for score in sorted(by_score, reverse=True)]
    rejects(lab, patch, "keeps only one result per score")


def check_empty_input(lab):
    """catches a patch that crashes on an empty list"""
    def patch(results):
        results[0]
        return sorted(results, key=lambda r: -r["score"])
    rejects(lab, patch, "raises IndexError for an empty list")


def check_empty_result(lab):
    """catches a patch that returns None for an empty list"""
    def patch(results):
        if results:
            return sorted(results, key=lambda r: -r["score"])
    rejects(lab, patch, "returns None instead of an empty list")
