from helpers import expect, expect_close, expect_raises

BASE = [[1.0, 2.0, 0.0], [0.0, 1.0, -1.0]]
A = [[1.0, 0.0, 2.0], [0.0, 1.0, 1.0]]
B = [[0.5, 0.0], [1.0, -1.0]]
VECTOR = [1.0, 2.0, 3.0]


def check_parameters(lab):
    """a rank-8 adapter for a 1,024 by 1,024 matrix has 16,384 parameters"""
    count, fraction = lab.adapter_parameters(1024, 1024, 8)
    expect(count, 16384, "parameter count")
    expect_close(fraction, 0.015625, "fraction of the base matrix")
    expect(lab.adapter_parameters(2, 3, 2)[0], 10, "count for a 2 by 3 matrix at rank 2")


def check_zero_adapter(lab):
    """an adapter with B = 0 leaves the base model unchanged, which is how training starts"""
    expect(lab.lora_forward(BASE, A, [[0.0, 0.0], [0.0, 0.0]], 4, VECTOR), [5.0, -1.0], "output")


def check_forward(lab):
    """the update is scaled by alpha / rank"""
    for actual, wanted in zip(lab.lora_forward(BASE, A, B, 4, VECTOR), [12.0, 3.0], strict=True):
        expect_close(actual, wanted, "output with alpha 4 and rank 2")


def check_merge(lab):
    """the merged weight gives the same output and leaves the base weight alone"""
    before = [row[:] for row in BASE]
    merged = lab.merge(BASE, A, B, 4)
    expect(BASE, before, "base weight after merging")
    separate = lab.lora_forward(BASE, A, B, 4, VECTOR)
    for actual, wanted in zip(lab.matvec(merged, VECTOR), separate, strict=True):
        expect_close(actual, wanted, "merged output")


def check_regressions(lab):
    """regressions names the categories that got worse and refuses missing ones"""
    base = {"format": 0.60, "math": 0.80, "summary": 0.75}
    tuned = {"format": 0.95, "math": 0.70, "summary": 0.74}
    expect(lab.regressions(base, tuned, 0.02), ["math"], "regressions")
    expect(lab.regressions({"math": 0.75}, {"math": 0.5}, 0.25), [], "a drop equal to the tolerance")
    expect_raises(ValueError, lambda: lab.regressions(base, {"format": 0.95}, 0.02), "missing categories")
