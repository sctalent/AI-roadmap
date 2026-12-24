"""Lab 09: apply a LoRA adapter and check it for regressions.

A matrix is a list of rows. For a layer with n inputs and m outputs:
  base weight W is m x n, adapter B is m x rank, adapter A is rank x n.
The adapted weight is W + (alpha / rank) * B A.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py fine-tuning
"""


def matvec(matrix, vector):
    """Multiply a matrix by a vector. This one is done for you."""
    return [sum(m * v for m, v in zip(row, vector, strict=True)) for row in matrix]


def adapter_parameters(outputs, inputs, rank):
    """Return (adapter parameter count, that count as a fraction of the base matrix)."""
    raise NotImplementedError


def lora_forward(base, a, b, alpha, vector):
    """Return W x + (alpha / rank) * B (A x) without building the merged matrix."""
    raise NotImplementedError


def merge(base, a, b, alpha):
    """Return the merged weight W + (alpha / rank) * B A as a new matrix."""
    raise NotImplementedError


def regressions(base_scores, tuned_scores, tolerance):
    """Return the sorted categories where the tuned score fell by more than tolerance.

    Both arguments are {category: score}. A category missing from tuned_scores was never
    checked, so raise ValueError instead of ignoring it.
    """
    raise NotImplementedError
