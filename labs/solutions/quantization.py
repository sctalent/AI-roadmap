"""Reference solution. Try labs/quantization.py yourself first.

Lab 11: quantize weights and see why the scale matters.
"""


def quantize(values, bits):
    """Symmetric quantization. Return (integers, scale).

    limit = 2 ** (bits - 1) - 1, for example 7 for 4 bits.
    scale = largest absolute value / limit, or 1.0 if every value is zero.
    Each integer is round(value / scale).
    """
    limit = 2 ** (bits - 1) - 1
    scale = max(abs(value) for value in values) / limit or 1.0
    return [round(value / scale) for value in values], scale


def dequantize(integers, scale):
    """Return the approximate original values."""
    return [integer * scale for integer in integers]


def quantize_groups(values, bits, group_size):
    """Quantize each run of group_size values with its own scale.

    Return a list of (integers, scale) pairs. The last group may be shorter.
    """
    return [quantize(values[i:i + group_size], bits) for i in range(0, len(values), group_size)]


def mean_squared_error(values, groups):
    """Compare the original values with a list of (integers, scale) groups."""
    restored = [value for integers, scale in groups for value in dequantize(integers, scale)]
    return sum((a - b) ** 2 for a, b in zip(values, restored, strict=True)) / len(values)


def bits_per_weight(bits, group_size, scale_bits=16):
    """Return the storage cost per weight once each group's scale is included."""
    return bits + scale_bits / group_size
