from helpers import expect, expect_close


def check_scores(lab):
    """BM25 scores match values worked out by hand"""
    documents = {"a": "leave leave form", "b": "travel", "c": "leave policy"}
    scores = lab.bm25_scores("leave policy", documents)
    expect(set(scores), {"a", "c"}, "documents with a score")
    # N = 3, average length 2. "leave" is in 2 documents and "policy" in 1.
    # idf(leave) = ln(1.6) = 0.470004 and idf(policy) = ln(2.6666...) = 0.980829.
    # In "a", tf is 2 and the length factor is 1.375. In "c", tf is 1 and it is 1.
    expect_close(scores["a"], 0.470004 * 2 * 2.5 / (2 + 1.5 * 1.375), "score of a", 1e-5)
    expect_close(scores["c"], 0.470004 + 0.980829, "score of c", 1e-5)


def check_search(lab):
    """BM25 ranks the best keyword match first"""
    for question, relevant in lab.QUESTIONS[:4]:
        ranking = lab.bm25_search(question, lab.HANDBOOK)
        assert ranking and ranking[0] in relevant, f"{question!r} should find {relevant} first, got {ranking}"


def check_rare_words(lab):
    """rare words count for more than common ones, and repeats add less each time"""
    documents = {"a": "leave leave leave leave", "b": "leave policy text parental", "c": "leave policy text notes"}
    expect(lab.bm25_search("parental leave", documents)[0], "b", "first result for a rare word")


def check_no_match(lab):
    """documents that share no words with the query are not returned"""
    expect(lab.bm25_search("quantum chromodynamics", lab.HANDBOOK), [], "results")


def check_metrics(lab):
    """recall and reciprocal rank measure different things"""
    ranking = ["H-05", "H-17", "H-02"]
    expect_close(lab.recall_at_k(ranking, {"H-17", "H-21"}, 3), 0.5, "recall at 3")
    expect_close(lab.recall_at_k(ranking, {"H-17"}, 1), 0.0, "recall at 1")
    expect_close(lab.reciprocal_rank(ranking, {"H-17", "H-02"}), 0.5, "reciprocal rank")
    expect_close(lab.reciprocal_rank(ranking, {"H-24"}), 0.0, "reciprocal rank without a hit")


def check_vocabulary_gap(lab):
    """keyword search misses "vacation" when the handbook says "annual leave", and fusion repairs it"""
    question, relevant = lab.QUESTIONS[4]
    keyword = lab.bm25_search(question, lab.HANDBOOK)
    expect_close(lab.recall_at_k(keyword, relevant, 3), 0.0, "keyword recall at 3")
    semantic = ["H-02", "H-17", "H-21"]  # what a vector search would plausibly return
    expect_close(lab.recall_at_k(lab.fuse([keyword, semantic]), relevant, 3), 1.0, "fused recall at 3")


def check_fusion(lab):
    """a document that ranks well in both lists beats one that wins a single list"""
    expect(lab.fuse([["a", "b", "c"], ["d", "b", "a"]]), ["a", "b", "d", "c"], "fused ranking")
    expect(lab.fuse([["a", "b", "c", "d"], ["d", "c", "b"]], k=0)[0], "d", "winner with k=0")
