"""Lab 08: train a bigram language model and build causal attention by hand.

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py pretraining
"""

import math


def make_pairs(tokens):
    """Return (previous, next) training pairs. ["the", "door", "opens"] gives two pairs."""
    raise NotImplementedError


def train_bigram(tokens, vocabulary, smoothing=1.0):
    """Return model[previous][next] = probability for every pair of vocabulary words.

    Count each pair, add smoothing to every count, and divide by the row total.
    Smoothing keeps unseen pairs above zero so their loss stays finite.
    """
    raise NotImplementedError


def cross_entropy(model, tokens):
    """Return the average of -ln(probability assigned to the observed next token)."""
    raise NotImplementedError


def causal_attention(queries, keys, values):
    """Single-head attention where position i can only use positions 0 to i.

    Each argument is a list of vectors, one per position.
    score(i, j) = dot(query_i, key_j) / sqrt(length of a key vector)
    Softmax the allowed scores for position i, then return the weighted sum of the values.
    """
    raise NotImplementedError
