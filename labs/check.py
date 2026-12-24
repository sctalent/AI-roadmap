"""Check your lab work.

    python3 labs/check.py                    list the labs and how far you are
    python3 labs/check.py rag                check labs/rag.py
    python3 labs/check.py rag --solution     run the same checks on the reference solution
    python3 labs/check.py --all --solution   check every reference solution

The labs use only the Python standard library (3.10 or later).
"""

import argparse
import importlib.util
import inspect
import sys
import traceback
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.append(str(HERE / "checks"))  # for helpers.py
sys.dont_write_bytecode = True

# Stage order, matching the learning path.
LABS = [
    "architecture", "inference", "data-evaluation", "prompting", "context", "coding-agents",
    "foundations", "pretraining", "fine-tuning", "gpus", "quantization",
    "rag", "agents", "frameworks", "security", "reliability",
]


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def run_lab(slug, solution=False):
    """Return a list of (outcome, description, detail) for one lab."""
    filename = slug.replace("-", "_") + ".py"
    path = HERE / "solutions" / filename if solution else HERE / filename
    checks = load(HERE / "checks" / filename, "checks_" + filename[:-3])
    try:
        lab = load(path, "lab_" + filename[:-3])
    except Exception as error:
        return [("FAIL", f"{path.name} could not be loaded", f"{type(error).__name__}: {error}")]

    results = []
    functions = [f for name, f in inspect.getmembers(checks, inspect.isfunction) if name.startswith("check_")]
    for function in sorted(functions, key=lambda f: f.__code__.co_firstlineno):
        description = inspect.getdoc(function)
        try:
            function(lab)
        except NotImplementedError:
            results.append(("TODO", description, ""))
        except AssertionError as error:
            results.append(("FAIL", description, str(error)))
        except Exception as error:
            frame = traceback.extract_tb(error.__traceback__)[-1]
            where = f"{Path(frame.filename).name}:{frame.lineno}"
            results.append(("FAIL", description, f"{type(error).__name__} at {where}: {error}"))
        else:
            results.append(("PASS", description, ""))
    return results


def main():
    parser = argparse.ArgumentParser(description="Check your lab work.")
    parser.add_argument("lab", nargs="?", help="lab name, for example rag")
    parser.add_argument("--all", action="store_true", help="show every check in every lab")
    parser.add_argument("--solution", action="store_true", help="check the reference solution instead of your file")
    options = parser.parse_args()

    if options.lab:
        slug = options.lab.removesuffix(".py").replace("_", "-")
        if slug not in LABS:
            parser.error(f"unknown lab {options.lab!r}. Choose from: {', '.join(LABS)}")
        selected = [slug]
    else:
        selected = LABS

    failed = False
    for slug in selected:
        results = run_lab(slug, options.solution)
        passed = sum(outcome == "PASS" for outcome, _, _ in results)
        failed = failed or passed < len(results)
        print(f"{slug:16} {passed}/{len(results)} checks pass")
        if options.lab or options.all:
            for outcome, description, detail in results:
                print(f"  {outcome}  {description}")
                if detail:
                    print(f"        {detail}")
    if not options.lab and not options.all:
        print("\nOpen labs/<name>.py, fill in the functions, then run: python3 labs/check.py <name>")
        return 0
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
