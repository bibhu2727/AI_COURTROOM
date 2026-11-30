"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Gavel,
  Scale,
  Shield,
  ArrowRight,
  FlaskConical,
  Sparkles,
  CheckCircle2,
  FileText,
  Play,
  Cpu,
  HelpCircle,
  ChevronDown,
  Layers,
  Lock,
  Globe,
  Languages,
} from "lucide-react";
import { DEMO_SCENARIOS, INDIA_DEMO_SCENARIOS } from "@/lib/demo-data";
import { getStoredDraft, saveStoredDraft } from "@/lib/storage";
import { JurisdictionMode, TrialLanguage } from "@/lib/types";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [jurisdictionMode, setJurisdictionMode] = useState<JurisdictionMode>("Global");
  const [language, setLanguage] = useState<TrialLanguage>("English");

  const handleModeChange = (mode: JurisdictionMode) => {
    setJurisdictionMode(mode);
    const nextLang: TrialLanguage = mode === "Global" ? "English" : language;
    if (mode === "Global") setLanguage("English");
    const current = getStoredDraft();
    saveStoredDraft({
      preferences: {
        ...current.preferences,
        jurisdiction_mode: mode,
        language: nextLang,
      },
    });
  };

  const handleLanguageChange = (lang: TrialLanguage) => {
    setLanguage(lang);
    const current = getStoredDraft();
    saveStoredDraft({
      preferences: {
        ...current.preferences,
        jurisdiction_mode: jurisdictionMode,
        language: lang,
      },
    });
  };

  const handleStartTrial = () => {
    const current = getStoredDraft();
    saveStoredDraft({
      preferences: {
        ...current.preferences,
        jurisdiction_mode: jurisdictionMode,
        language: language,
      },
    });
    router.push("/trial/new/plaintiff");
  };

  const startDemoTrial = (scenarioId: string) => {
    const allScenarios = [...DEMO_SCENARIOS, ...INDIA_DEMO_SCENARIOS];
    const sc = allScenarios.find((s) => s.id === scenarioId) || DEMO_SCENARIOS[0];
    const current = getStoredDraft();
    saveStoredDraft({
      ...sc.data,
      preferences: {
        ...current.preferences,
        ...sc.data.preferences,
        jurisdiction_mode: sc.data.preferences?.jurisdiction_mode || jurisdictionMode,
        language: sc.data.preferences?.language || language,
      },
      consent_confirmed: true,
      disclaimer_acknowledged: true,
      is_demo: false,
    });
    router.push("/trial/demo-courtroom-preview/courtroom");
  };

  const faqs = [
    {
      q: "Is AI COURTROOM a real court or legally binding service?",
      a: "No. AI COURTROOM is strictly an artificial intelligence simulation designed for educational, interpersonal mediation exploration, and entertainment purposes. It is not a judicial institution, law firm, or professional mediation service. All responsibility allocations, opinions, and restorative recommendations are non-binding.",
    },
    {
      q: "How does the three-agent architecture work?",
      a: "The platform orchestrates three independent model configurations. Agent 01 (Plaintiff's Counsel) constructs a partisan case for the complainant. Agent 02 (Defendant's Counsel) receives the Plaintiff's brief and presents a defensive counterargument. Agent 03 (The Presiding Judge) independently analyzes the complete record to render a balanced 100% split responsibility opinion.",
    },
    {
      q: "Can I use different AI model providers for the three agents?",
      a: "Yes. The backend architecture features a clean provider abstraction supporting OpenAI (e.g. GPT-4o), Anthropic (e.g. Claude 3.5 Sonnet), Google Gemini (e.g. Gemini 1.5 Pro), and OpenAI-compatible endpoints like Groq or OpenRouter. The system detects and warns if the same model is configured for all three.",
    },
    {
      q: "What types of disputes are suitable for this platform?",
      a: "Low-risk interpersonal disagreements: roommate utility splits, borrowed property disputes, friendship miscommunications, group project contribution friction, freelance scope questions, or neighbor noise conflicts. High-risk situations involving violence, abuse, crime, or emergency must not be submitted and are blocked by safety filters.",
    },
    {
      q: "How is my data handled and protected?",
      a: "Trials are isolated with cryptographically generated ownership tokens. You can delete your records at any time. We strongly encourage pseudonyms and request that users never submit passwords, financial credentials, or third-party private information.",
    },
  ];

  return (
    <div className="flex flex-col w-full overflow-hidden">
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative min-h-[85vh] flex items-center justify-center pt-16 pb-20 px-4 sm:px-6 lg:px-8 border-b border-surface-border">
        {/* Subtle background ambient lights */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[450px] bg-gradient-to-tr from-amber-500/10 via-red-500/5 to-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center space-y-8 relative z-10">
          {/* Tagline Pill */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-subtle border border-surface-border text-xs text-amber-300 font-medium"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Interactive Multi-Agent Dispute Resolution</span>
            <span className="w-1 h-1 rounded-full bg-surface-border" />
            <span className="font-mono text-slate-400">Three Independent AI Minds</span>
          </motion.div>

          {/* Main Title */}
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-100 font-serif leading-[1.1]"
          >
            THREE AI MINDS. <br />
            TWO SIDES. <br />
            <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 bg-clip-text text-transparent">
              ONE VERDICT.
            </span>
          </motion.h1>

          {/* Supporting Text */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed font-sans"
          >
            Every disagreement has two sides. Let three independent AI models examine the evidence, challenge the arguments, and deliver a structured simulated verdict.
          </motion.p>

          {/* Optional India Mode & Language Selector */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="max-w-2xl mx-auto bg-surface/80 backdrop-blur border border-surface-border rounded-2xl p-4 shadow-lg space-y-3"
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                <Globe className="w-4 h-4 text-amber-400" />
                <span>Courtroom Region:</span>
              </div>

              <div className="flex items-center gap-2 bg-surface-subtle p-1 rounded-xl border border-surface-border">
                <button
                  type="button"
                  onClick={() => handleModeChange("Global")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    jurisdictionMode === "Global"
                      ? "bg-amber-500 text-slate-950 shadow-sm"
                      : "text-slate-300 hover:text-slate-100"
                  }`}
                >
                  🌐 Standard (Global)
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange("India")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    jurisdictionMode === "India"
                      ? "bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-500 text-slate-950 shadow-sm font-bold"
                      : "text-slate-300 hover:text-slate-100"
                  }`}
                >
                  🇮🇳 India Mode (भारत)
                </button>
              </div>
            </div>

            {jurisdictionMode === "India" && (
              <div className="pt-3 border-t border-surface-border/70 space-y-3 text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-amber-300 font-medium">
                    <Languages className="w-4 h-4" />
                    <span>Hearing Language (सुनवाई की भाषा):</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-surface-subtle p-1 rounded-xl border border-surface-border">
                    {(["English", "Hindi", "Hinglish"] as TrialLanguage[]).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => handleLanguageChange(lang)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                          language === lang
                            ? "bg-amber-500/25 text-amber-300 border border-amber-500/40"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {lang === "Hindi" ? "हिन्दी (Hindi)" : lang}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {INDIA_DEMO_SCENARIOS.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => startDemoTrial(sc.id)}
                      className="text-left p-2.5 rounded-xl bg-surface-subtle hover:bg-surface-elevated border border-surface-border hover:border-amber-500/40 transition-all group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-200 group-hover:text-amber-300 line-clamp-1">
                          {sc.title}
                        </span>
                        <Play className="w-3 h-3 text-emerald-400 shrink-0" />
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{sc.tagline}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2"
          >
            <button
              type="button"
              onClick={handleStartTrial}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm tracking-wide transition-all shadow-xl shadow-amber-500/20 active:scale-95"
            >
              <Gavel className="w-4 h-4 fill-slate-950" />
              {jurisdictionMode === "India"
                ? language === "Hindi"
                  ? "मुकदमा शुरू करें (START TRIAL)"
                  : "START INDIA TRIAL"
                : "START A TRIAL"}
            </button>

            <Link
              href="/prompt-lab"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-surface-elevated hover:bg-surface border border-surface-border text-slate-200 font-semibold text-sm transition-all"
            >
              <FlaskConical className="w-4 h-4 text-purple-400" />
              ENTER THE PROMPT LAB
            </Link>

            <button
              onClick={() =>
                startDemoTrial(
                  jurisdictionMode === "India"
                    ? language === "Hindi"
                      ? "india-hindi-rent"
                      : "india-pg-deposit"
                    : "unpaid-rent"
                )
              }
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-surface-subtle hover:bg-surface border border-surface-border text-slate-300 font-medium text-sm transition-all"
            >
              <Play className="w-4 h-4 text-emerald-400" />
              {jurisdictionMode === "India" ? "1-Click India Demo" : "1-Click Demo"}
            </button>
          </motion.div>
        </div>
      </section>

      {/* 2. THE THREE AGENT IDENTITIES SHOWCASE */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center space-y-3 mb-16">
          <div className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Separation of Concerns
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-100 font-serif">
            Three Independent Deliberative Roles
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Not a single multi-personality prompt. Each agent runs on a distinct model configuration with strict sequential boundaries.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Agent 1 */}
          <div className="p-6 rounded-2xl bg-surface border border-plaintiff-border/40 space-y-4 hover:border-plaintiff-light/60 transition-all glow-plaintiff">
            <div className="w-12 h-12 rounded-xl bg-plaintiff-subtle text-plaintiff-light flex items-center justify-center font-bold">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-mono text-plaintiff-light uppercase font-bold tracking-wider">
                AI 01 • Crimson
              </div>
              <h3 className="text-lg font-bold text-slate-100 font-serif mt-1">
                The Plaintiff's Counsel
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Aggressive, strategic, and genuinely partisan. Evaluates the grievance, tests evidence for corroboration, and builds the strongest plausible brief for the complainant.
            </p>
            <div className="pt-3 border-t border-surface-border text-[11px] text-slate-400 font-mono space-y-1">
              <div>Output: <code>case_summary</code>, <code>key_arguments</code></div>
              <div>Constraint: No fact fabrication</div>
            </div>
          </div>

          {/* Agent 3 (Center) */}
          <div className="p-6 rounded-2xl bg-surface border border-amber-500/40 space-y-4 hover:border-amber-400 transition-all glow-judge">
            <div className="w-12 h-12 rounded-xl bg-judge-subtle text-amber-400 flex items-center justify-center font-bold">
              <Gavel className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-mono text-amber-400 uppercase font-bold tracking-wider">
                AI 03 • Brass / Gold
              </div>
              <h3 className="text-lg font-bold text-slate-100 font-serif mt-1">
                The Presiding Judge
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Impartial, analytical, and evidence-grounded. Receives the unified trial record, detects fallacies, and delivers a structured 100% split responsibility opinion.
            </p>
            <div className="pt-3 border-t border-surface-border text-[11px] text-slate-400 font-mono space-y-1">
              <div>Schema: Exact 6 fields, sum=100%</div>
              <div>Includes: Restorative action plan</div>
            </div>
          </div>

          {/* Agent 2 */}
          <div className="p-6 rounded-2xl bg-surface border border-defendant-border/40 space-y-4 hover:border-defendant-light/60 transition-all glow-defendant">
            <div className="w-12 h-12 rounded-xl bg-defendant-subtle text-defendant-light flex items-center justify-center font-bold">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-mono text-defendant-light uppercase font-bold tracking-wider">
                AI 02 • Muted Blue
              </div>
              <h3 className="text-lg font-bold text-slate-100 font-serif mt-1">
                The Defendant's Counsel
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Analytical, staunch, and protective. Receives the Plaintiff's formal brief and systematically exposes assumptions, gaps in evidence, and extenuating context.
            </p>
            <div className="pt-3 border-t border-surface-border text-[11px] text-slate-400 font-mono space-y-1">
              <div>Output: <code>defense_summary</code>, <code>counter_arguments</code></div>
              <div>Requirement: Sequential cross-examination</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS TIMELINE */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-surface-subtle/60 border-y border-surface-border">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
              The Adjudication Lifecycle
            </div>
            <h2 className="text-3xl font-bold text-slate-100 font-serif">
              From Filing to Judicial Opinion
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-5 rounded-xl bg-surface border border-surface-border space-y-3">
              <div className="w-8 h-8 rounded-lg bg-surface-subtle text-amber-400 font-mono font-bold flex items-center justify-center text-xs">
                01
              </div>
              <h3 className="text-sm font-bold text-slate-100">Intake & Framing</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Submit both perspectives, upload supporting text exhibits, and customize advocate depth.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-surface border border-surface-border space-y-3">
              <div className="w-8 h-8 rounded-lg bg-surface-subtle text-plaintiff-light font-mono font-bold flex items-center justify-center text-xs">
                02
              </div>
              <h3 className="text-sm font-bold text-slate-100">Plaintiff Counsel</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Agent 01 analyzes the record and files the opening brief and closing statement.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-surface border border-surface-border space-y-3">
              <div className="w-8 h-8 rounded-lg bg-surface-subtle text-defendant-light font-mono font-bold flex items-center justify-center text-xs">
                03
              </div>
              <h3 className="text-sm font-bold text-slate-100">Defendant Rebuttal</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Agent 02 cross-examines the Plaintiff's brief, identifying omissions and alternative motives.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-surface border border-surface-border space-y-3">
              <div className="w-8 h-8 rounded-lg bg-surface-subtle text-amber-400 font-mono font-bold flex items-center justify-center text-xs">
                04
              </div>
              <h3 className="text-sm font-bold text-slate-100">Judge's Verdict</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Agent 03 renders simulated responsibility percentages and a voluntary restorative action plan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. EXAMPLE VERDICT PREVIEW */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-border">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                Real Simulation Sample
              </span>
              <h3 className="text-xl font-bold text-slate-100 font-serif mt-1">
                Roommate Utility Dispute Verdict
              </h3>
            </div>
            <div className="verdict-stamp border-amber-500/70 text-amber-400 bg-amber-500/10 text-xs">
              PRIMARY RESPONSIBILITY (DEFENDANT)
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono font-bold">
              <span className="text-plaintiff-light">Alex (Plaintiff): 35%</span>
              <span className="text-defendant-light">Marcus (Defendant): 65%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-surface-border overflow-hidden flex">
              <div className="bg-plaintiff-light w-[35%]" />
              <div className="bg-defendant-light w-[65%]" />
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed bg-surface-subtle p-4 rounded-xl border border-surface-border font-serif">
            "While extenuating travel schedules create understandable cost sensitivity, interpersonal fairness dictates that modifications to shared baseline agreements must be negotiated proactively, not withheld retrospectively. The Defendant is allocated 65% responsibility for non-notification, while the Plaintiff bears 35% for rigid retrospective escalation."
          </p>

          <div className="flex items-center justify-end">
            <Link
              href="/trial/new/plaintiff"
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
            >
              Run Your Own Trial <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. TECH ARCHITECTURE BADGES */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-surface-border max-w-6xl mx-auto w-full">
        <div className="text-center space-y-2 mb-8">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            Built for Technical Scrutiny
          </h3>
          <p className="text-xs text-slate-400">
            A production-oriented full-stack stack engineered with immutable typing, clean abstractions, and tool protocols.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-4 rounded-xl bg-surface border border-surface-border text-xs">
            <div className="font-bold text-slate-100 font-mono">FastAPI + uv</div>
            <div className="text-slate-400 text-[11px] mt-1">Async SSE Streaming</div>
          </div>
          <div className="p-4 rounded-xl bg-surface border border-surface-border text-xs">
            <div className="font-bold text-slate-100 font-mono">Pydantic v2</div>
            <div className="text-slate-400 text-[11px] mt-1">Immutable Session State</div>
          </div>
          <div className="p-4 rounded-xl bg-surface border border-surface-border text-xs">
            <div className="font-bold text-slate-100 font-mono">Model Context Protocol</div>
            <div className="text-slate-400 text-[11px] mt-1">STDIO + HTTP Server</div>
          </div>
          <div className="p-4 rounded-xl bg-surface border border-surface-border text-xs">
            <div className="font-bold text-slate-100 font-mono">Next.js 14 App Router</div>
            <div className="text-slate-400 text-[11px] mt-1">Tailwind + Framer Motion</div>
          </div>
        </div>
      </section>

      {/* 6. FAQ SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 font-serif">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-slate-400">Everything you need to know about the simulation engine.</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="border border-surface-border rounded-xl bg-surface overflow-hidden">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full text-left p-4 flex items-center justify-between text-xs font-semibold text-slate-200 hover:text-slate-100 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? "rotate-180 text-amber-400" : ""}`} />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-slate-300 leading-relaxed border-t border-surface-border/50 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

