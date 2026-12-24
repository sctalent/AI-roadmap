"""Reference solution. Try labs/pretraining.py yourself first.

Lab 08: train a bigram language model and build causal attention by hand.
"""

import math


def make_pairs(tokens):
    """Return (previous, next) training pairs. ["the", "door", "opens"] gives two pairs."""
    return list(zip(tokens, tokens[1:]))


def train_bigram(tokens, vocabulary, smoothing=1.0):
    """Return model[previous][next] = probability for every pair of vocabulary words.

    Count each pair, add smoothing to every count, and divide by the row total.
    Smoothing keeps unseen pairs above zero so their loss stays finite.
    """
    counts = {previous: {word: smoothing for word in vocabulary} for previous in vocabulary}
    for previous, following in make_pairs(tokens):
        counts[previous][following] += 1
    model = {}
    for previous, row in counts.items():
        total = sum(row.values())
        model[previous] = {word: count / total for word, count in row.items()}
    return model


def cross_entropy(model, tokens):
    """Return the average of -ln(probability assigned to the observed next token)."""
    pairs = make_pairs(tokens)
    return -sum(math.log(model[previous][following]) for previous, following in pairs) / len(pairs)


def causal_attention(queries, keys, values):
    """Single-head attention where position i can only use positions 0 to i.

    Each argument is a list of vectors, one per position.
    score(i, j) = dot(query_i, key_j) / sqrt(length of a key vector)
    Softmax the allowed scores for position i, then return the weighted sum of the values.
    """
    scale = math.sqrt(len(keys[0]))
    outputs = []
    for i, query in enumerate(queries):
        scores = [sum(q * k for q, k in zip(query, keys[j])) / scale for j in range(i + 1)]
        largest = max(scores)
        weights = [math.exp(score - largest) for score in scores]
        total = sum(weights)
        outputs.append([
            sum(weights[j] / total * values[j][d] for j in range(i + 1)) for d in range(len(values[0]))
        ])
    return outputs
