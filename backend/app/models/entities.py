"""SQLAlchemy 2.x async ORM entities for trials, agents, verdicts, and preferences."""

from datetime import datetime
from typing import Optional, List
import json
from sqlalchemy import (
    String,
    Text,
    Integer,
    Boolean,
    DateTime,
    ForeignKey,
    Index,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class TrialEntity(Base):
    __tablename__ = "trials"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, index=True)
    owner_token_hash: Mapped[Optional[str]] = mapped_column(String(128), index=True, nullable=True)
    plaintiff_name: Mapped[str] = mapped_column(String(128))
    defendant_name: Mapped[str] = mapped_column(String(128))
    plaintiff_grievance: Mapped[str] = mapped_column(Text)
    defendant_response: Mapped[str] = mapped_column(Text)
    evidence_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True, default="")
    case_category: Mapped[str] = mapped_column(String(128), default="Roommate conflict")
    approximate_date: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    desired_resolution: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(64), default="COMPLETED")
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    # Relationships
    executions: Mapped[List["AgentExecutionEntity"]] = relationship(
        "AgentExecutionEntity", back_populates="trial", cascade="all, delete-orphan"
    )
    verdict: Mapped[Optional["VerdictEntity"]] = relationship(
        "VerdictEntity", back_populates="trial", uselist=False, cascade="all, delete-orphan"
    )
    preference: Mapped[Optional["PreferenceEntity"]] = relationship(
        "PreferenceEntity", back_populates="trial", uselist=False, cascade="all, delete-orphan"
    )


class AgentExecutionEntity(Base):
    __tablename__ = "agent_executions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    trial_id: Mapped[str] = mapped_column(String(64), ForeignKey("trials.id", ondelete="CASCADE"), index=True)
    agent_role: Mapped[str] = mapped_column(String(64))  # plaintiff_advocate, defendant_advocate, presiding_judge
    provider_name: Mapped[str] = mapped_column(String(64))
    model_name: Mapped[str] = mapped_column(String(128))
    brief_data: Mapped[str] = mapped_column(Text)  # Serialized JSON
    duration_ms: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    trial: Mapped["TrialEntity"] = relationship("TrialEntity", back_populates="executions")


class VerdictEntity(Base):
    __tablename__ = "trial_verdicts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    trial_id: Mapped[str] = mapped_column(String(64), ForeignKey("trials.id", ondelete="CASCADE"), unique=True, index=True)
    plaintiff_liability_pct: Mapped[int] = mapped_column(Integer)
    defendant_liability_pct: Mapped[int] = mapped_column(Integer)
    identified_fallacies_json: Mapped[str] = mapped_column(Text)  # JSON array
    formal_charges_rendered: Mapped[str] = mapped_column(Text)
    judicial_opinion_markdown: Mapped[str] = mapped_column(Text)
    sentencing_and_restitution_json: Mapped[str] = mapped_column(Text)  # JSON array
    status_stamp: Mapped[str] = mapped_column(String(64), default="SHARED RESPONSIBILITY")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    trial: Mapped["TrialEntity"] = relationship("TrialEntity", back_populates="verdict")


class PreferenceEntity(Base):
    __tablename__ = "trial_preferences"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    trial_id: Mapped[str] = mapped_column(String(64), ForeignKey("trials.id", ondelete="CASCADE"), unique=True, index=True)
    case_category: Mapped[str] = mapped_column(String(128))
    advocate_style: Mapped[str] = mapped_column(String(64))
    judicial_style: Mapped[str] = mapped_column(String(64))
    trial_depth: Mapped[str] = mapped_column(String(64))
    evidence_options: Mapped[str] = mapped_column(String(128))
    output_preferences: Mapped[str] = mapped_column(String(128))

    trial: Mapped["TrialEntity"] = relationship("TrialEntity", back_populates="preference")

