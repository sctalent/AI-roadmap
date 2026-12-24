from helpers import expect, expect_close

ITEMS = [{"id": n, "group": f"thread-{n // 3}"} for n in range(30)]


def check_no_leakage(lab):
    """no group appears on both sides and no item is lost"""
    for seed in range(5):
        development, test = lab.group_split(ITEMS, 0.2, seed)
        shared = {i["group"] for i in development} & {i["group"] for i in test}
        expect(shared, set(), f"shared groups with seed {seed}")
        expect(sorted(i["id"] for i in development + test), list(range(30)), "all item IDs")


def check_size(lab):
    """the test set reaches the requested fraction without overshooting by a whole group"""
    _, test = lab.group_split(ITEMS, 0.2)
    expect(len(test), 6, "test size for 30 items in groups of 3")


def check_reproducible(lab):
    """the same seed gives the same split, whatever order the items arrive in"""
    first = {i["id"] for i in lab.group_split(ITEMS, 0.2, 7)[1]}
    second = {i["id"] for i in lab.group_split(ITEMS[::-1], 0.2, 7)[1]}
    expect(second, first, "test IDs after reversing the input")
    splits = {frozenset(i["id"] for i in lab.group_split(ITEMS, 0.2, seed)[1]) for seed in range(8)}
    assert len(splits) > 1, "different seeds should give different splits"


def check_categories(lab):
    """accuracy is reported per category"""
    results = [{"category": "leave", "correct": c} for c in (True, True, False, True)]
    results.append({"category": "travel", "correct": False})
    expect(lab.accuracy_by_category(results), {
        "leave": {"n": 4, "accuracy": 0.75}, "travel": {"n": 1, "accuracy": 0.0},
    }, "report")


def check_interval(lab):
    """the interval matches known values and narrows with more data"""
    low, high = lab.wilson_interval(8, 10)
    expect_close(low, 0.490, "low end for 8/10", 0.001)
    expect_close(high, 0.943, "high end for 8/10", 0.001)
    low, high = lab.wilson_interval(80, 100)
    expect_close(low, 0.711, "low end for 80/100", 0.001)
    expect_close(high, 0.867, "high end for 80/100", 0.001)
