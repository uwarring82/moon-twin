"""One interpretation of per-claim human review metadata across Moon Twin."""

from collections import Counter
from datetime import date
import re


PENDING = "human-review-pending"
REVIEWED = "human-reviewed"
UNKNOWN = "not-recorded"


def validate_status(claim):
    """Use one state, reviewer and calendar date for any reviewable item."""
    status = claim["review_status"]
    state, reviewer, day = status["state"], status["reviewer"], status["date"]
    if state not in (PENDING, REVIEWED, UNKNOWN):
        raise ValueError("Unknown review status for " + claim["id"])
    if state == REVIEWED:
        if not reviewer or not reviewer.strip() or not day or date.fromisoformat(day).isoformat() != day:
            raise ValueError("Human review requires a reviewer and calendar date for " + claim["id"])
    elif reviewer is not None or day is not None:
        raise ValueError("Unexpected reviewer or date for " + claim["id"])


def editorial_note(item):
    validate_status(item)
    return ("Language models drafted this text. " if item["review_status"]["state"] == PENDING else "") + note(item)


def validate_review(claim, scope):
    """Keep provenance separate from time applicability and source revisions."""
    validate_status(claim)
    if claim["review_status"]["state"] == UNKNOWN and claim["applicability"]["site"] != "apollo11":
        raise ValueError("Only legacy Apollo 11 claims may lack a recorded review status")
    # The old claims asserted review in two prose fields. Generate these
    # descriptions instead, even for sites with a mixture of review states.
    prose = [scope, claim["applicability"]["note"], claim["title"], claim["statement"],
             *claim["limitations"], claim["uncertainty"]["note"]]
    if re.search(r"(?<!peer-)\breviewed\b|\bhuman review (?:is )?(?:complete|pending)", " ".join(prose), re.I):
        raise ValueError("Describe review in review_status only for " + claim["id"])


def note(claim):
    status = claim["review_status"]
    if status["state"] == PENDING:
        return "Independent human review is pending."
    if status["state"] == UNKNOWN:
        return "Human review status was not recorded."
    if status["state"] == REVIEWED:
        return f'Human review by {status["reviewer"]} on {status["date"]}.'
    raise ValueError("Unknown review status for " + claim["id"])


def summary(claims):
    counts = Counter(claim["review_status"]["state"] for claim in claims)
    if set(counts) == {PENDING}:
        return "Language models drafted and cross-checked these summaries. Independent human review is pending."
    if set(counts) == {UNKNOWN}:
        return "Human review status was not recorded."
    if set(counts) == {REVIEWED}:
        return "Independent human review is complete. Individual claims identify the reviewer and date."
    return (f'Independent human review is pending for {counts[PENDING]} claims and complete for '
            f'{counts[REVIEWED]}. Review status was not recorded for {counts[UNKNOWN]}.')
