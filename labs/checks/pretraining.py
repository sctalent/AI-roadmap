import math

from helpers import expect, expect_close

TRAIN = "the door opens the door closes the window opens".split()
VOCABULARY = sorted(set(TRAIN))


def check_pairs(lab):
    """targets are the inputs shifted by one"""
    expect(lab.make_pairs(["the", "door", "opens"]), [("the", "door"), ("door", "opens")], "pairs")


def check_probabilities(lab):
    """each row is a probability distribution built from smoothed counts"""
    model = lab.train_bigram(TRAIN, VOCABULARY)
    for previous in VOCABULARY:
        expect_close(sum(model[previous].values()), 1.0, f"row for {previous!r}")
    expect_close(model["the"]["door"], 3 / 8, "P(door | the)")
    expect_close(model["the"]["closes"], 1 / 8, "P(closes | the)")


def check_loss(lab):
    """cross-entropy averages the negative log probability"""
    model = {"a": {"a": 0.5, "b": 0.5}, "b": {"a": 0.1, "b": 0.9}}
    expect_close(lab.cross_entropy(model, ["a", "b", "a"]), -(math.log(0.5) + math.log(0.1)) / 2, "loss")


def check_baseline(lab):
    """the trained model beats a uniform guess on its training text"""
    trained = lab.cross_entropy(lab.train_bigram(TRAIN, VOCABULARY, 0.1), TRAIN)
    uniform = math.log(len(VOCABULARY))
    assert trained < uniform, f"trained loss {trained:.3f} should be below uniform loss {uniform:.3f}"


def check_attention(lab):
    """attention mixes values by softmax weight"""
    outputs = lab.causal_attention([[0.0, 0.0]] * 2, [[1.0, 0.0], [0.0, 1.0]], [[2.0], [4.0]])
    expect_close(outputs[0][0], 2.0, "first position can only see itself")
    expect_close(outputs[1][0], 3.0, "equal scores average the values")
    outputs = lab.causal_attention([[0.0, 0.0], [2.0, 0.0]], [[1.0, 0.0], [0.0, 1.0]], [[2.0], [4.0]])
    weight = math.exp(math.sqrt(2)) / (math.exp(math.sqrt(2)) + 1)
    expect_close(outputs[1][0], 2 * weight + 4 * (1 - weight), "scores are divided by sqrt(2) here")


def check_causality(lab):
    """changing a later token does not change an earlier output"""
    vectors = [[1.0, 0.0], [0.5, 0.5], [0.0, 1.0]]
    changed = [*vectors[:2], [9.0, -9.0]]
    before = lab.causal_attention(vectors, vectors, vectors)
    after = lab.causal_attention(changed, changed, changed)
    expect(after[:2], before[:2], "outputs at the first two positions")
    assert after[2] != before[2], "the last position should change"
