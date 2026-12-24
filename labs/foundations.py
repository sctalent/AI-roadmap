"""Lab 07: train a model with gradient descent, using nothing but arithmetic.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py foundations
"""

import math


def cosine_similarity(a, b):
    """Return dot(a, b) / (length of a * length of b) for two equal-length lists."""
    raise NotImplementedError


def loss(weight, bias, data):
    """Mean squared error of the prediction weight * x + bias over (x, y) pairs."""
    raise NotImplementedError


def gradients(weight, bias, data):
    """Return (d loss / d weight, d loss / d bias).

    Apply the chain rule to one squared error: its slope is 2 * error times the slope of
    the prediction, which is x for the weight and 1 for the bias. Then average.
    """
    raise NotImplementedError


def train(data, learning_rate, steps):
    """Start from weight = bias = 0 and take gradient steps.

    Return (weight, bias, history), where history is the loss before each step.
    Compute both gradients before changing either parameter.
    """
    raise NotImplementedError
