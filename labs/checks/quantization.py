from helpers import expect, expect_close

SMALL = [0.10, -0.07, 0.03, 0.09, -0.02, 0.05, -0.10, 0.01]
WITH_OUTLIER = [*SMALL, 7.0, 0.04, -0.06, 0.08, 0.02, -0.09, 0.07, -0.03]


def check_integers(lab):
    """values map to integers inside the range for the bit width"""
    integers, scale = lab.quantize([0.7, -0.7, 0.1, 0.0], 4)
    expect(integers, [7, -7, 1, 0], "4-bit integers")
    expect_close(scale, 0.1, "scale")
    expect(max(map(abs, lab.quantize(SMALL, 8)[0])), 127, "largest 8-bit integer")


def check_error_bound(lab):
    """rounding error is at most half the scale"""
    integers, scale = lab.quantize(SMALL, 4)
    for value, restored in zip(SMALL, lab.dequantize(integers, scale), strict=True):
        assert abs(value - restored) <= scale / 2 + 1e-12, f"{value} became {restored:.4f}, scale {scale:.4f}"


def check_zeros(lab):
    """a group of zeros does not divide by zero"""
    integers, _ = lab.quantize([0.0, 0.0], 4)
    expect(integers, [0, 0], "integers")


def check_groups(lab):
    """an outlier only damages its own group"""
    expect([len(integers) for integers, _ in lab.quantize_groups(list(range(10)), 4, 4)], [4, 4, 2], "group sizes")
    whole = lab.mean_squared_error(WITH_OUTLIER, lab.quantize_groups(WITH_OUTLIER, 4, 16))
    grouped = lab.mean_squared_error(WITH_OUTLIER, lab.quantize_groups(WITH_OUTLIER, 4, 8))
    assert grouped < whole, f"error with groups of 8 ({grouped:.5f}) should be below one scale ({whole:.5f})"


def check_mean_error(lab):
    """the error is averaged over every value in every group"""
    expect_close(lab.mean_squared_error([1.0, 2.0, 5.0, 6.0], [([1, 1], 1.0), ([2, 4], 2.0)]), 1.5, "error")


def check_storage(lab):
    """smaller groups cost more storage"""
    expect_close(lab.bits_per_weight(4, 32), 4.5, "bits per weight for groups of 32")
    expect_close(lab.bits_per_weight(4, 128), 4.125, "bits per weight for groups of 128")
