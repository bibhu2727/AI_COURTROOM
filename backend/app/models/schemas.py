"""Pydantic v2 schemas for agents, verdicts, preferences, and API contracts."""

from typing import List, Optional, Literal
from pydantic import BaseModel, Field, ConfigDict, model_validator


# ==========================================
# AGENT SCHEMAS (Strict extra="forbid")
# ==========================================

class PlaintiffBrief(BaseModel):
    """Output schema for Agent 01 - Plaintiff Advocate."""
    model_config = ConfigDict(extra="forbid")

    case_summary: str = Field(
        ...,
        description="Comprehensive summary of the case constructed strictly from the plaintiff's point of view.",
    )
    key_arguments: List[str] = Field(
        ...,
        min_length=1,
        description="Strongest arguments supporting the plaintiff's grievance.",
    )
    evidence_support: List[str] = Field(
        ...,
        description="Specific citations or observations from the submitted record that corroborate the plaintiff.",
    )
    defendant_weaknesses: List[str] = Field(
        ...,
        min_length=1,
        description="Inconsistencies, omissions, or weak assertions identified in the defendant's response.",
    )
    closing_argument: str = Field(
        ...,
        description="Persuasive final mock-advocate closing statement advocating for the plaintiff.",
    )


class DefendantBrief(BaseModel):
    """Output schema for Agent 02 - Defendant Advocate."""
    model_config = ConfigDict(extra="forbid")

    defense_summary: str = Field(
        ...,
        description="Comprehensive defense summary presenting the opposing party's context and narrative.",
    )
    counter_arguments: List[str] = Field(
        ...,
        min_length=1,
        description="Direct counterarguments rebutting the claims made in the plaintiff's brief.",
    )
    plaintiff_weaknesses: List[str] = Field(
        ...,
        min_length=1,
        description="Overstatements, uncorroborated allegations, or assumptions in the plaintiff's brief.",
    )
    alternative_interpretations: List[str] = Field(
        ...,
        description="Plausible alternative explanations for the events in question.",
    )
    closing_argument: str = Field(
        ...,
        description="Persuasive final mock-advocate closing statement advocating for the defendant.",
    )


class JudgeVerdict(BaseModel):
    """
    Mandatory verdict schema for Agent 03 - Presiding Judge.
    Must have exactly these six fields.
    """
    model_config = ConfigDict(extra="forbid")

    plaintiff_liability_pct: int = Field(
        ...,
        ge=0,
        le=100,
        description="Simulated percentage of responsibility allocated to the plaintiff (0-100).",
    )
    defendant_liability_pct: int = Field(
        ...,
        ge=0,
        le=100,
        description="Simulated percentage of responsibility allocated to the defendant (0-100).",
    )
    identified_fallacies: List[str] = Field(
        ...,
        description="List of logical fallacies or rhetorical distortions identified in either argument.",
    )
    formal_charges_rendered: str = Field(
        ...,
        description="Simulated mock-formal findings summarizing the core dispute and interpersonal obligations.",
    )
    judicial_opinion_markdown: str = Field(
        ...,
        description="Neutral, rigorous judicial opinion written in readable Markdown.",
    )
    sentencing_and_restitution: List[str] = Field(
        ...,
        description="List of constructive, voluntary restorative actions to facilitate mutual resolution.",
    )

    @model_validator(mode="after")
    def validate_percentages_sum_to_100(self) -> "JudgeVerdict":
        total = self.plaintiff_liability_pct + self.defendant_liability_pct
        if total != 100:
            raise ValueError(
                f"Simulated responsibility percentages must sum to exactly 100%. "
                f"Got plaintiff: {self.plaintiff_liability_pct}%, defendant: {self.defendant_liability_pct}% (sum={total}%)."
            )
        return self


# ==========================================
# USER PREFERENCES & OPTIONS
# ==========================================

CaseCategoryType = Literal[
    "Friendship disagreement",
    "Roommate conflict",
    "Shared expenses",
    "Borrowed property",
    "Workplace misunderstanding",
    "Group project disagreement",
    "Neighbor dispute",
    "Personal communication issue",
    "Other low-risk interpersonal disagreement",
]

AdvocateStyleType = Literal[
    "Professional",
    "Assertive",
    "Dramatic courtroom",
    "Concise",
]

JudicialStyleType = Literal[
    "Simple English",
    "Detailed analysis",
    "Formal courtroom language",
    "Quick summary",
]

TrialDepthType = Literal[
    "Quick Review",
    "Standard Trial",
    "Detailed Examination",
]

JurisdictionModeType = Literal[
    "Global",
    "India",
]

LanguageType = Literal[
    "English",
    "Hindi",
    "Hinglish",
]


class TrialPreferences(BaseModel):
    """User-facing configurable options for trial execution."""
    model_config = ConfigDict(extra="ignore")

    case_category: CaseCategoryType = "Roommate conflict"
    advocate_style: AdvocateStyleType = "Professional"
    judicial_style: JudicialStyleType = "Detailed analysis"
    trial_depth: TrialDepthType = "Standard Trial"
    jurisdiction_mode: JurisdictionModeType = "Global"
    language: LanguageType = "English"
    evidence_options: str = "Include written evidence"
    output_preferences: str = "Full trial transcript"


# ==========================================
# TRIAL INPUT & EXECUTION CONTRACTS
# ==========================================

class TrialInput(BaseModel):
    """Input payload to initiate an AI Courtroom dispute resolution."""
    model_config = ConfigDict(extra="ignore")

    plaintiff_name: str = Field(..., min_length=1, max_length=100)
    defendant_name: str = Field(..., min_length=1, max_length=100)
    plaintiff_grievance: str = Field(..., min_length=10, max_length=10000)
    defendant_response: str = Field(..., min_length=10, max_length=10000)
    evidence_text: Optional[str] = Field(default="", max_length=30000)
    approximate_date: Optional[str] = None
    desired_resolution: Optional[str] = None
    preferences: TrialPreferences = Field(default_factory=TrialPreferences)
    consent_confirmed: bool = Field(default=True)
    disclaimer_acknowledged: bool = Field(default=True)
    is_demo: bool = Field(default=False)


class TrialExecuteResponse(BaseModel):
    """Response returned upon completion of trial execution."""
    trial_id: str
    status: str = "COMPLETED"
    created_at: str
    completed_at: str
    plaintiff_name: str
    defendant_name: str
    plaintiff_grievance: str
    defendant_response: str
    evidence_text: Optional[str] = ""
    preferences: TrialPreferences
    plaintiff_brief: PlaintiffBrief
    defendant_brief: DefendantBrief
    verdict: JudgeVerdict
    models_used: dict
    owner_token: Optional[str] = None
    disclaimer: str
    is_demo: bool = False


# ==========================================
# PROMPT LAB SCHEMAS
# ==========================================

class PromptAnalysisRequest(BaseModel):
    grievance: str = Field(..., min_length=5)
    response: str = Field(..., min_length=5)
    evidence: Optional[str] = ""


class PromptQualityMetric(BaseModel):
    score: int = Field(..., ge=0, le=100)
    label: str
    feedback: str


class PromptAnalysisResponse(BaseModel):
    overall_score: int
    clarity: PromptQualityMetric
    specificity: PromptQualityMetric
    fact_vs_opinion: PromptQualityMetric
    evidence_completeness: PromptQualityMetric
    bilateral_balance: PromptQualityMetric
    recommendations: List[str]


class CaseImprovementRequest(BaseModel):
    original_text: str = Field(..., min_length=5)
    party_role: Literal["plaintiff", "defendant"] = "plaintiff"


class CaseImprovementResponse(BaseModel):
    original_text: str
    improved_text: str
    key_changes: List[str]
    rationale: str


class WhatIfSimulationRequest(BaseModel):
    original_trial_id: Optional[str] = None
    original_input: TrialInput
    modified_field: Literal["grievance", "response", "evidence", "category"]
    modified_value: str

