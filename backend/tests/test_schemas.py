"""Tests for Pydantic v2 schemas and validation rules."""

import pytest
from pydantic import ValidationError
from app.models.schemas import (
    PlaintiffBrief,
    DefendantBrief,
    JudgeVerdict,
    TrialPreferences,
)
from app.utils.validation import repair_verdict_percentages, extract_json_from_llm_text


def test_plaintiff_brief_valid():
    brief = PlaintiffBrief(
        case_summary="Plaintiff summary of broken agreement",
        key_arguments=["Clear breach of verbal commitment"],
        evidence_support=["Text messages confirm timeline"],
        defendant_weaknesses=["Defendant deflected responsibility"],
        closing_argument="We ask for fair restitution.",
    )
    assert brief.case_summary.startswith("Plaintiff")
    assert len(brief.key_arguments) == 1


def test_plaintiff_brief_extra_field_forbidden():
    with pytest.raises(ValidationError):
        PlaintiffBrief(
            case_summary="Summary",
            key_arguments=["Arg"],
            evidence_support=["Ev"],
            defendant_weaknesses=["Wk"],
            closing_argument="Close",
            unauthorized_field="illegal",
        )


def test_judge_verdict_percentages_must_sum_to_100():
    # Valid sum = 100
    v = JudgeVerdict(
        plaintiff_liability_pct=40,
        defendant_liability_pct=60,
        identified_fallacies=["False cause"],
        formal_charges_rendered="Informal agreement breach",
        judicial_opinion_markdown="### Judicial Opinion",
        sentencing_and_restitution=["Write apology"],
    )
    assert v.plaintiff_liability_pct + v.defendant_liability_pct == 100

    # Invalid sum != 100 raises ValidationError
    with pytest.raises(ValidationError, match="must sum to exactly 100%"):
        JudgeVerdict(
            plaintiff_liability_pct=40,
            defendant_liability_pct=70,  # Sum = 110
            identified_fallacies=["False cause"],
            formal_charges_rendered="Informal agreement breach",
            judicial_opinion_markdown="### Judicial Opinion",
            sentencing_and_restitution=["Write apology"],
        )


def test_repair_verdict_percentages():
    data = {"plaintiff_liability_pct": 35.4, "defendant_liability_pct": 60.1}
    repaired = repair_verdict_percentages(data)
    assert repaired["plaintiff_liability_pct"] + repaired["defendant_liability_pct"] == 100


def test_extract_json_from_llm_text():
    # From markdown fenced block
    fenced = "```json\n{\"test\": 123}\n```"
    assert extract_json_from_llm_text(fenced) == {"test": 123}

    # With prefix commentary
    with_preamble = "Here is the verdict:\n{\"test\": 456}\nI hope this helps."
    assert extract_json_from_llm_text(with_preamble) == {"test": 456}

