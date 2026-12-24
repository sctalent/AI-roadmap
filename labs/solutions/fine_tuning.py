"""Reference solution. Try labs/fine_tuning.py yourself first.

Lab 09: apply a LoRA adapter and check it for regressions.

A matrix is a list of rows. For a layer with n inputs and m outputs:
  base weight W is m x n, adapter B is m x rank, adapter A is rank x n.
The adapted weight is W + (alpha / rank) * B A.
"""


def matvec(matrix, vector):
    """Multiply a matrix by a vector. This one is done for you."""
    return [sum(m * v for m, v in zip(row, vector, strict=True)) for row in matrix]


def adapter_parameters(outputs, inputs, rank):
    """Return (adapter parameter count, that count as a fraction of the base matrix)."""
    count = outputs * rank + rank * inputs
    return count, count / (outputs * inputs)


def lora_forward(base, a, b, alpha, vector):
    """Return W x + (alpha / rank) * B (A x) without building the merged matrix."""
    scale = alpha / len(a)
    update = matvec(b, matvec(a, vector))
    return [y + scale * delta for y, delta in zip(matvec(base, vector), update)]


def merge(base, a, b, alpha):
    """Return the merged weight W + (alpha / rank) * B A as a new matrix."""
    rank = len(a)
    scale = alpha / rank
    return [
        [weight + scale * sum(b[i][r] * a[r][j] for r in range(rank)) for j, weight in enumerate(row)]
        for i, row in enumerate(base)
    ]


def regressions(base_scores, tuned_scores, tolerance):
    """Return the sorted categories where the tuned score fell by more than tolerance.

    Both arguments are {category: score}. A category missing from tuned_scores was never
    checked, so raise ValueError instead of ignoring it.
    """
    missing = base_scores.keys() - tuned_scores.keys()
    if missing:
        raise ValueError(f"not evaluated: {sorted(missing)}")
    return sorted(name for name, score in base_scores.items() if score - tuned_scores[name] > tolerance)
