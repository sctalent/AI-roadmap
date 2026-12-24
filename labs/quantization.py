"""Lab 11: quantize weights and see why the scale matters.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py quantization
"""


def quantize(values, bits):
    """Symmetric quantization. Return (integers, scale).

    limit = 2 ** (bits - 1) - 1, for example 7 for 4 bits.
    scale = largest absolute value / limit, or 1.0 if every value is zero.
    Each integer is round(value / scale).
    """
    raise NotImplementedError


def dequantize(integers, scale):
    """Return the approximate original values."""
    raise NotImplementedError


def quantize_groups(values, bits, group_size):
    """Quantize each run of group_size values with its own scale.

    Return a list of (integers, scale) pairs. The last group may be shorter.
    """
    raise NotImplementedError


def mean_squared_error(values, groups):
    """Compare the original values with a list of (integers, scale) groups."""
    raise NotImplementedError


def bits_per_weight(bits, group_size, scale_bits=16):
    """Return the storage cost per weight once each group's scale is included."""
    raise NotImplementedError
