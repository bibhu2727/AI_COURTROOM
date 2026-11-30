"use client";

import React from "react";
import Link from "next/link";
import { Cpu, Scale, Shield, Gavel, GitFork, CheckCircle2, Lock, ArrowRight, Sparkles } from "lucide-react";

export default function HowItWorksPage() {
  const stateGraph = [
    { step: "CASE_SUBMITTED", desc: "Intake record received and initialized with immutable Pydantic session state." },
    { step: "CASE_VALIDATION", desc: "Text sanitization, length boundaries, and high-risk safety screening." },
    { step: "PLAINTIFF_ADVOCATE_STARTED", desc: "Agent 01 examines grievance, evidence, and frames partisan claims." },
    { step: "PLAINTIFF_ADVOCATE_COMPLETED", desc: "Plaintiff brief, key arguments, and closing argument validated." },
    { step: "DEFENDANT_ADVOCATE_STARTED", desc: "Agent 02 receives full Plaintiff brief and constructs counterarguments." },
    { step: "DEFENDANT_ADVOCATE_COMPLETED", desc: "Defendant counter-brief and alternative interpretations registered." },
    { step: "JUDGE_STARTED", desc: "Agent 03 receives complete unified record and begins independent deliberation." },
    { step: "JUDGE_COMPLETED", desc: "Simulated responsibility percentages and judicial opinion drafted." },
    { step: "VERDICT_VALIDATION", desc: "Pydantic v2 verifies exact 6 fields and percentage sum = 100%." },
    { step: "DATABASE_ARCHIVING", desc: "Encrypted transactional persistence with owner-token authorization scope." },
    { step: "TRIAL_COMPLETED", desc: "Structured verdict delivered to client via SSE streaming." },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-12">
      {/* Title */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
          <Cpu className="w-3.5 h-3.5" />
          System Architecture & Agent Orchestration
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold text-slate-100 font-serif">
          How AI COURTROOM Works
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
          A deep dive into the multi-agent orchestration engine, immutable state transitions, independent model separation, and structured judicial evaluation.
        </p>
      </div>

      {/* 3 AI Minds Section */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
        <h2 className="text-xl font-bold text-slate-100 font-serif flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          The Three-Agent Separation Principle
        </h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          Standard consumer dispute bots typically merge opposing perspectives into a single prompt, causing "compromise collapse" where the model averages out facts prematurely. AI COURTROOM strictly enforces separate agent execution boundaries:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-surface-subtle border border-plaintiff-border/40 text-xs space-y-2">
            <span className="text-[10px] uppercase font-mono text-plaintiff-light font-bold">Agent 01</span>
            <div className="font-bold text-slate-100">Plaintiff Advocate</div>
            <p className="text-slate-400">
              Assigned partisan advocacy. Maximizes the plaintiff's merits and exposes inconsistencies in the defense.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-surface-subtle border border-defendant-border/40 text-xs space-y-2">
            <span className="text-[10px] uppercase font-mono text-defendant-light font-bold">Agent 02</span>
            <div className="font-bold text-slate-100">Defendant Advocate</div>
            <p className="text-slate-400">
              Cross-examines the Plaintiff's brief, offering alternative explanations and identifying unproven assumptions.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-surface-subtle border border-amber-500/40 text-xs space-y-2">
            <span className="text-[10px] uppercase font-mono text-amber-400 font-bold">Agent 03</span>
            <div className="font-bold text-slate-100">The Presiding Judge</div>
            <p className="text-slate-400">
              Neutral arbiter. Assesses objective evidence, identifies fallacies, and apportions simulated responsibility.
            </p>
          </div>
        </div>
      </div>

      {/* Immutable State Machine Flow */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
        <h2 className="text-xl font-bold text-slate-100 font-serif flex items-center gap-2">
          <GitFork className="w-5 h-5 text-amber-400" />
          Immutable State Graph Execution
        </h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          Session states use Pydantic v2 with <code>ConfigDict(frozen=True, extra="forbid")</code>. States cannot mutate in place; each transition generates a verified next state in an immutable directed sequence:
        </p>

        <div className="relative pl-6 border-l border-surface-border space-y-6 pt-2 font-mono text-xs">
          {stateGraph.map((st, i) => (
            <div key={st.step} className="relative space-y-1">
              <span className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-amber-400 ring-4 ring-background" />
              <div className="text-slate-200 font-bold text-xs">{st.step}</div>
              <p className="text-[11px] text-slate-400 font-sans">{st.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Model Context Protocol (MCP) Section */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 space-y-4 shadow-xl">
        <h2 className="text-xl font-bold text-slate-100 font-serif flex items-center gap-2">
          <Cpu className="w-5 h-5 text-purple-400" />
          Model Context Protocol (MCP) Integration
        </h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          AI COURTROOM exposes its multi-agent trial engine via an official MCP Server (<code>backend/mcp_server.py</code>). External LLMs and developer IDEs (such as Claude Desktop and Cursor) can invoke the trial simulation tool and read archived verdict resources:
        </p>

        <div className="bg-surface-subtle p-4 rounded-xl border border-surface-border font-mono text-xs text-slate-300 space-y-2">
          <div className="text-amber-400 font-bold"># MCP Tool: execute_trial</div>
          <div className="text-[11px] text-slate-400">Inputs: plaintiff_name, defendant_name, grievance, response, evidence_text</div>
          <div className="text-amber-400 font-bold pt-2"># MCP Resource: courtroom://verdicts/&#123;trial_id&#125;</div>
          <div className="text-[11px] text-slate-400">Returns structured JSON verdict matching the 6-field schema</div>
        </div>
      </div>

      {/* Ready CTA */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 text-center space-y-4">
        <h3 className="text-xl font-bold text-slate-100 font-serif">
          Ready to experience the multi-agent tribunal?
        </h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Start a real trial or experiment with the framing of sample disputes in the Prompt Lab.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/trial/new/plaintiff"
            className="px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
          >
            Commence Trial
          </Link>
          <Link
            href="/prompt-lab"
            className="px-5 py-2.5 rounded-xl bg-surface border border-surface-border text-slate-200 text-xs font-semibold"
          >
            Open Prompt Lab
          </Link>
        </div>
      </div>
    </div>
  );
}

