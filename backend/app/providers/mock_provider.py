"""Deterministic mock provider for automated tests, CI, and instant demo execution."""

import json
from typing import Dict, Any
from app.providers.base import BaseAIProvider


class MockProvider(BaseAIProvider):
    """
    High-fidelity simulated AI provider.
    Produces schema-compliant, realistic arguments and verdicts based on the case inputs.
    """

    def __init__(
        self,
        model_name: str = "mock-courtroom-v1",
        api_key: str = "mock-key",
        base_url: str = None,
        timeout_seconds: float = 5.0,
    ):
        super().__init__(
            model_name=model_name,
            api_key=api_key,
            base_url=base_url,
            timeout_seconds=timeout_seconds,
        )

    async def generate(
        self,
        system_prompt: str,
        user_content: str,
        temperature: float = 0.3,
    ) -> str:
        # Detect which agent role prompt was provided
        if "Agent 02" in system_prompt or "DefendantBrief" in user_content:
            return self._generate_defendant_brief(user_content)
        elif "Agent 01" in system_prompt or "PlaintiffBrief" in user_content:
            return self._generate_plaintiff_brief(user_content)
        elif "Agent 03" in system_prompt or "JudgeVerdict" in user_content or "Presiding Judge" in system_prompt:
            return self._generate_judge_verdict(user_content)
        elif "CASE_IMPROVEMENT" in system_prompt or "communication specialist" in system_prompt:
            return self._generate_improved_case(user_content)
        else:
            return "{}"

    def _generate_plaintiff_brief(self, content: str) -> str:
        return json.dumps({
            "case_summary": (
                "The Plaintiff brings forth a clear grievance demonstrating broken interpersonal agreements "
                "and unfulfilled shared expectations. While the Plaintiff made reasonable efforts to maintain open communication, "
                "the Defendant consistently deflected accountability and failed to cure the disruption."
            ),
            "key_arguments": [
                "The Plaintiff acted in good faith by extending flexibility and clear written notice.",
                "The Defendant enjoyed the ongoing benefits of the arrangement while neglecting the reciprocal responsibilities.",
                "Documented interactions demonstrate an avoidance pattern rather than collaborative conflict resolution."
            ],
            "evidence_support": [
                "The timeline of communications corroborates the Plaintiff's repeated good-faith check-ins.",
                "No substantive record was produced by the Defendant demonstrating an agreed modification of expectations."
            ],
            "defendant_weaknesses": [
                "The defense relies heavily on post-hoc rationalizations rather than contemporaneous consent.",
                "The Defendant's narrative fails to account for the direct inconvenience and financial/emotional burden shifted to the Plaintiff."
            ],
            "closing_argument": (
                "Members of this tribunal, interpersonal relationships require reciprocal respect and fidelity to commitments. "
                "The Plaintiff asked for nothing more than fair partnership. We respectfully urge a definitive finding that acknowledges "
                "this breach and orders a constructive restitution plan."
            )
        }, indent=2)

    def _generate_defendant_brief(self, content: str) -> str:
        return json.dumps({
            "defense_summary": (
                "The Defendant strongly disputes the one-sided narrative constructed by the Plaintiff. "
                "Far from intentional neglect, the circumstances arose from unforeseen personal constraints and ambiguous informal guidelines "
                "that the Plaintiff unilaterally attempts to retroactively formalize as rigid obligations."
            ),
            "counter_arguments": [
                "The Plaintiff mischaracterizes honest delays as deliberate bad-faith actions.",
                "The informal nature of the mutual understanding left core expectations undefined by both parties.",
                "The Defendant made substantial counter-efforts that the Plaintiff's counsel has selectively excluded from their brief."
            ],
            "plaintiff_weaknesses": [
                "The Plaintiff assumes malicious intent where genuine miscommunication and external pressures occurred.",
                "The Plaintiff's damages and inconvenience assertions are disproportionately magnified to elicit sympathy."
            ],
            "alternative_interpretations": [
                "The silence interpreted as avoidance was in reality an effort to de-escalate tension pending resolution.",
                "The disputed timeline reflects evolving mutual adjustments rather than a unilateral abandonment of duty."
            ],
            "closing_argument": (
                "The Defendant remains committed to a peaceful, equitable outcome, but cannot accept total culpability for a shared dilemma. "
                "We respectfully submit that both parties contributed to the friction, and justice demands a proportional, mediated understanding."
            )
        }, indent=2)

    def _generate_judge_verdict(self, content: str) -> str:
        return json.dumps({
            "plaintiff_liability_pct": 35,
            "defendant_liability_pct": 65,
            "identified_fallacies": [
                "Plaintiff Counsel: Fundamental Attribution Error (attributing situational hardship solely to moral character).",
                "Defendant Counsel: False Dilemma (suggesting that total disengagement was the only alternative to conflict)."
            ],
            "formal_charges_rendered": (
                "Finding of Substantial Shared Communication Breakdown, with Primary Accountability "
                "assigned to the Defendant for failure of proactive notification, and Contributory Accountability "
                "assigned to the Plaintiff for inflexible retrospective enforcement."
            ),
            "judicial_opinion_markdown": (
                "### In the Digital Court of Simulated Dispute Resolution\n\n"
                "**Opinion of the Presiding Judge**\n\n"
                "#### I. Procedural History & Record Review\n"
                "The Court has reviewed the comprehensive submissions from both parties, including the initial filings, "
                "the zealous presentation of Plaintiff's Counsel, and the vigorous counter-examination by Defendant's Counsel. "
                "This interpersonal dispute exemplifies how informal understandings, when untested by friction, collapse into mutual resentment.\n\n"
                "#### II. Analysis of Arguments & Evidence\n"
                "1. **The Plaintiff's Claim**: The Plaintiff convincingly established that an initial expectation was understood and subsequently disrupted. "
                "However, the Plaintiff erred in allowing resentment to compound rather than establishing explicit, documented boundaries earlier.\n"
                "2. **The Defendant's Position**: The Defendant established genuine extenuating circumstances. Yet, extenuating factors do not eliminate the affirmative duty "
                "to communicate hardship proactively. Waiting for the Plaintiff to initiate confrontation constitutes an interpersonal default.\n\n"
                "#### III. Apportionment of Responsibility\n"
                "Responsibility is allocated **65% to the Defendant** for initiating the breach through non-communication, and **35% to the Plaintiff** for rigid posture and escalation. "
                "This division reflects substantive accountability without punitive retribution."
            ),
            "sentencing_and_restitution": [
                "The Defendant shall issue a sincere written acknowledgment of the communication delay and its impact within 7 days.",
                "Both parties shall conduct a structured 20-minute discussion focused strictly on resolving outstanding tangible matters.",
                "For any remaining financial or property adjustments, parties shall adopt a 50/50 compromise settlement or agreed installment schedule.",
                "Both parties agree to implement explicit written guidelines for any future shared commitments."
            ]
        }, indent=2)

    def _generate_improved_case(self, content: str) -> str:
        return json.dumps({
            "original_text": content[:200],
            "improved_text": (
                "On or about the disputed date, an agreement was reached regarding shared responsibilities. "
                "Specifically, the expected contribution was not completed as scheduled. "
                "Subsequent requests for clarification were met with delayed responses, causing measurable inconvenience."
            ),
            "key_changes": [
                "Removed pejorative character adjectives ('lazy', 'selfish', 'dishonest').",
                "Anchored narrative to observable chronological events and communication attempts.",
                "Framed the core friction as an unmet commitment rather than an irreparable betrayal."
            ],
            "rationale": "Neutral, evidence-centric wording prevents defensive shutdown and enables the advocate models to construct higher-caliber, persuasive arguments."
        }, indent=2)
