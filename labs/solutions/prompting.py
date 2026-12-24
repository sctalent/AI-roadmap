"""Reference solution. Try labs/prompting.py yourself first.

Lab 04: build a prompt with a checkable result, grade outputs, compare two prompts.

Citations look like [H-17].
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
    blocks = "\n".join(
        '<passage id="{}">{}</passage>'.format(passage["id"], passage["text"].replace("<", "&lt;"))
        for passage in passages
    )
    return (
        "Answer the employee's question using only the passages below. "
        "Use two sentences or fewer and cite the source ID for each claim, like [H-17]. "
        f"If the passages do not answer the question, reply exactly: {ABSTAIN}\n\n"
        f"{blocks}\n\nQuestion: {question}"
    )


def grade(output, allowed_ids):
    """Return {"concise": bool, "grounded": bool}.

    concise: two sentences or fewer.
    grounded: the output contains ABSTAIN, or it has a citation and every cited ID is allowed.
    """
    cited = CITATION.findall(output)
    grounded = ABSTAIN in output or (bool(cited) and all(source in allowed_ids for source in cited))
    return {"concise": count_sentences(output) <= 2, "grounded": grounded}


def compare(before, after):
    """Compare two runs of the same cases. Each run is {case_id: passed}.

    Return {"improved": [ids], "regressed": [ids]} with sorted IDs.
    Raise ValueError if the runs do not cover the same cases.
    """
    if before.keys() != after.keys():
        raise ValueError("both runs must cover the same cases")
    return {
        "improved": sorted(case for case in before if after[case] and not before[case]),
        "regressed": sorted(case for case in before if before[case] and not after[case]),
    }
