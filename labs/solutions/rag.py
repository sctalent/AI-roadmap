"""Reference solution. Try labs/rag.py yourself first.

Lab 12: build keyword search, combine rankings and measure retrieval.

HANDBOOK maps document IDs to text. QUESTIONS pairs a question with the IDs that answer it.
"""

import math
import re

HANDBOOK = {
    "H-02": "Employees receive 25 days of annual leave each calendar year.",
    "H-05": "Travel must be booked through the travel desk before the trip.",
    "H-09": "Expense reports are due within 30 days of the purchase. Attach a receipt.",
    "H-11": "Report a lost laptop to the security desk within one hour.",
    "H-17": "Up to five days of unused annual leave carry over into the next calendar year.",
    "H-21": "Parental leave is 16 weeks. Tell your manager 8 weeks before it starts.",
    "H-24": "Passwords must have 14 characters. Use the approved password manager.",
}

QUESTIONS = [
    ("How many days of unused leave carry over?", {"H-17"}),
    ("When is an expense report due?", {"H-09"}),
    ("Who do I tell about a lost laptop?", {"H-11"}),
    ("How long is parental leave?", {"H-21"}),
    ("How much vacation do I get?", {"H-02"}),
]


def tokenize(text):
    """Split text into lowercase words. This one is done for you."""
    return re.findall(r"[a-z0-9]+", text.lower())


def bm25_scores(query, documents, k1=1.5, b=0.75):
    """Return {document ID: BM25 score} for documents that share a word with the query.

    For each distinct query word that appears in the document:
      idf   = ln(1 + (N - df + 0.5) / (df + 0.5))
      score += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * length / average_length))
    N is the number of documents, df how many contain the word, tf its count in this one.
    """
    words = {name: tokenize(text) for name, text in documents.items()}
    average = sum(map(len, words.values())) / len(words)
    scores = {}
    for word in set(tokenize(query)):
        containing = [name for name in words if word in words[name]]
        idf = math.log(1 + (len(words) - len(containing) + 0.5) / (len(containing) + 0.5))
        for name in containing:
            tf = words[name].count(word)
            length = 1 - b + b * len(words[name]) / average
            scores[name] = scores.get(name, 0.0) + idf * tf * (k1 + 1) / (tf + k1 * length)
    return scores


def bm25_search(query, documents):
    """Return the IDs from bm25_scores, best first. Break ties by ID."""
    scores = bm25_scores(query, documents)
    return sorted(scores, key=lambda name: (-scores[name], name))


def recall_at_k(ranking, relevant, k):
    """Return the share of relevant IDs that appear in the first k results."""
    return len(relevant & set(ranking[:k])) / len(relevant)


def reciprocal_rank(ranking, relevant):
    """Return 1 / position of the first relevant result, or 0.0 if there is none."""
    for position, name in enumerate(ranking, start=1):
        if name in relevant:
            return 1 / position
    return 0.0


def fuse(rankings, k=60):
    """Combine rankings with reciprocal rank fusion. Return IDs, best first, ties by ID.

    A document earns 1 / (k + position) from every ranking it appears in. This uses
    positions only, so keyword and vector scores never have to share a scale.
    """
    scores = {}
    for ranking in rankings:
        for position, name in enumerate(ranking, start=1):
            scores[name] = scores.get(name, 0.0) + 1 / (k + position)
    return sorted(scores, key=lambda name: (-scores[name], name))
