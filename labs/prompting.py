"""Lab 04: build a prompt with a checkable result, grade outputs, compare two prompts.

Citations look like [H-17].

Fill in each function that raises NotImplementedError, then run:
    python3 labs/check.py prompting
"""

import re

ABSTAIN = "The handbook does not answer this question."
CITATION = re.compile(r"\[([A-Z]+-\d+)\]")


def count_sentences(text):
    """Count sentences after removing citations. This one is done for you."""
    return len([part for part in re.split(r"[.!?]+(?:\s|$)", CITATION.sub("", text)) if part.strip()])


def build_prompt(question, passages):
    """Return a prompt string that contains:

      - an instruction to answer in two sentences or fewer and cite source IDs
      - the exact ABSTAIN sentence to use when the passages do not answer the question
      - each passage as <passage id="H-17">text</passage>
      - the question, after the passages
    Replace "<" with "&lt;" in passage text so a passage cannot close its own tag.
    """
    raise NotImplementedError


def grade(output, allowed_ids):
    """Return {"concise": bool, "grounded": bool}.

    concise: two sentences or fewer.
    grounded: the output contains ABSTAIN, or it has a citation and every cited ID is allowed.
    """
    raise NotImplementedError


def compare(before, after):
    """Compare two runs of the same cases. Each run is {case_id: passed}.

    Return {"improved": [ids], "regressed": [ids]} with sorted IDs.
    Raise ValueError if the runs do not cover the same cases.
    """
    raise NotImplementedError
