"""Reference solution. Try labs/foundations.py yourself first.

Lab 07: train a model with gradient descent, using nothing but arithmetic.
"""

import math


def cosine_similarity(a, b):
    """Return dot(a, b) / (length of a * length of b) for two equal-length lists."""
    dot = sum(x * y for x, y in zip(a, b, strict=True))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))


def loss(weight, bias, data):
    """Mean squared error of the prediction weight * x + bias over (x, y) pairs."""
    return sum((weight * x + bias - y) ** 2 for x, y in data) / len(data)


def gradients(weight, bias, data):
    """Return (d loss / d weight, d loss / d bias).

    Apply the chain rule to one squared error: its slope is 2 * error times the slope of
    the prediction, which is x for the weight and 1 for the bias. Then average.
    """
    n = len(data)
    errors = [(weight * x + bias - y, x) for x, y in data]
    return sum(2 * error * x for error, x in errors) / n, sum(2 * error for error, _ in errors) / n


def train(data, learning_rate, steps):
    """Start from weight = bias = 0 and take gradient steps.

    Return (weight, bias, history), where history is the loss before each step.
    Compute both gradients before changing either parameter.
    """
    weight = bias = 0.0
    history = []
    for _ in range(steps):
        history.append(loss(weight, bias, data))
        weight_slope, bias_slope = gradients(weight, bias, data)
        weight -= learning_rate * weight_slope
        bias -= learning_rate * bias_slope
    return weight, bias, history
