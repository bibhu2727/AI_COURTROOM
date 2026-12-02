"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { WizardProgress } from "@/components/intake/WizardProgress";
import { getStoredDraft, saveStoredDraft, clearStoredDraft, defaultPreferences } from "@/lib/storage";
import { CaseCategory, JurisdictionMode, TrialLanguage } from "@/lib/types";
import { DEMO_SCENARIOS, INDIA_DEMO_SCENARIOS, ALL_DEMO_SCENARIOS } from "@/lib/demo-data";
import { ArrowRight, Sparkles, User, Users, Calendar, Target, HelpCircle, Globe, Languages } from "lucide-react";
import { toast } from "sonner";

const categories: { label: CaseCategory; desc: string }[] = [
  { label: "Friendship disagreement", desc: "Broken promises, communication breakdown, social friction" },
  { label: "Roommate conflict", desc: "Shared rent, utility splits, chores, cleanliness, guests" },
  { label: "Shared expenses", desc: "Group trips, dinner checks, subscriptions, event tickets" },
  { label: "Borrowed property", desc: "Lent electronics, clothing, vehicles, damage or non-return" },
  { label: "Workplace misunderstanding", desc: "Freelance scope, credit allocation, team collaboration" },
  { label: "Group project disagreement", desc: "Unequal academic workload, peer reviews, missed deadlines" },
  { label: "Neighbor dispute", desc: "Noise, boundary issues, shared spaces, pet behavior" },
  { label: "Personal communication issue", desc: "Misunderstandings, unstated expectations, tone conflicts" },
  { label: "Other low-risk interpersonal disagreement", desc: "Any non-violent personal dispute" },
];

export default function PlaintiffStepPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [plaintiffName, setPlaintiffName] = useState("");
  const [defendantName, setDefendantName] = useState("");
  const [caseCategory, setCaseCategory] = useState<CaseCategory>("Roommate conflict");
  const [grievance, setGrievance] = useState("");
  const [approxDate, setApproxDate] = useState("");
  const [desiredResolution, setDesiredResolution] = useState("");
  const [jurisdictionMode, setJurisdictionMode] = useState<JurisdictionMode>("Global");
  const [language, setLanguage] = useState<TrialLanguage>("English");
  const [selectedPreset, setSelectedPreset] = useState<string>("");

  useEffect(() => {
    const draft = getStoredDraft();
    setPlaintiffName(draft.plaintiff_name || "");
    setDefendantName(draft.defendant_name || "");
    setCaseCategory(draft.preferences?.case_category || "Roommate conflict");
    setGrievance(draft.plaintiff_grievance || "");
    setApproxDate(draft.approximate_date || "");
    setDesiredResolution(draft.desired_resolution || "");
    setJurisdictionMode(draft.preferences?.jurisdiction_mode || "Global");
    setLanguage(draft.preferences?.language || "English");
    setMounted(true);
  }, []);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plaintiffName.trim()) {
      toast.error("Please enter a name or pseudonym for the Plaintiff.");
      return;
    }
    if (!defendantName.trim()) {
      toast.error("Please enter a name or pseudonym for the Defendant.");
      return;
    }
    if (grievance.trim().length < 15) {
      toast.error("Please provide at least 15 characters describing the grievance.");
      return;
    }

    saveStoredDraft({
      plaintiff_name: plaintiffName.trim(),
      defendant_name: defendantName.trim(),
      plaintiff_grievance: grievance.trim(),
      approximate_date: approxDate.trim(),
      desired_resolution: desiredResolution.trim(),
      is_demo: false,
      preferences: {
        ...defaultPreferences,
        ...getStoredDraft().preferences,
        case_category: caseCategory,
        jurisdiction_mode: jurisdictionMode,
        language: language,
      },
    });

    router.push("/trial/new/defendant");
  };

  const loadPreset = (scenarioId: string) => {
    const scenario = ALL_DEMO_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;
    setSelectedPreset(scenarioId);
    const nextMode = scenario.data.preferences?.jurisdiction_mode || (scenario.region === "India" ? "India" : "Global");
    const nextLang = scenario.data.preferences?.language || "English";
    setPlaintiffName(scenario.data.plaintiff_name || "");
    setDefendantName(scenario.data.defendant_name || "");
    setCaseCategory((scenario.data.preferences?.case_category as CaseCategory) || "Roommate conflict");
    setGrievance(scenario.data.plaintiff_grievance || "");
    setDesiredResolution(scenario.data.desired_resolution || "");
    setJurisdictionMode(nextMode);
    setLanguage(nextLang);
    saveStoredDraft({
      plaintiff_name: scenario.data.plaintiff_name || "",
      defendant_name: scenario.data.defendant_name || "",
      plaintiff_grievance: scenario.data.plaintiff_grievance || "",
      defendant_response: scenario.data.defendant_response || "",
      evidence_text: scenario.data.evidence_text || "",
      desired_resolution: scenario.data.desired_resolution || "",
      is_demo: false,
      preferences: {
        ...defaultPreferences,
        ...scenario.data.preferences,
        jurisdiction_mode: nextMode,
        language: nextLang,
      },
    });
    toast.success(`Loaded preset: "${scenario.title}"`);
  };

  const handleClearForm = () => {
    clearStoredDraft();
    setSelectedPreset("");
    setPlaintiffName("");
    setDefendantName("");
    setCaseCategory("Roommate conflict");
    setGrievance("");
    setApproxDate("");
    setDesiredResolution("");
    toast.info("Cleared form for a new case.");
  };

  const handleModeSwitch = (mode: JurisdictionMode) => {
    setJurisdictionMode(mode);
    const nextLang: TrialLanguage = mode === "Global" ? "English" : language;
    if (mode === "Global") setLanguage("English");

    // If the currently filled names match a sample preset from the other region, clear or switch cleanly
    const matchesOtherRegion = (mode === "Global" ? INDIA_DEMO_SCENARIOS : DEMO_SCENARIOS).some(
      (s) => s.data.plaintiff_name === plaintiffName && s.data.defendant_name === defendantName
    );
    if (matchesOtherRegion) {
      setSelectedPreset("");
      setPlaintiffName("");
      setDefendantName("");
      setGrievance("");
      setDesiredResolution("");
      clearStoredDraft();
    }

    saveStoredDraft({
      is_demo: false,
      preferences: {
        ...defaultPreferences,
        ...getStoredDraft().preferences,
        jurisdiction_mode: mode,
        language: nextLang,
      },
    });
  };

  if (!mounted) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full">
      <WizardProgress currentStep={1} />

      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 shadow-xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-surface-border">
          <div>
            <div className="text-xs font-mono uppercase text-plaintiff-light font-semibold tracking-wider">
              Step 01 of 04 • Intake
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 font-serif mt-1">
              File Your Case
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Provide the foundational narrative from your perspective. Pseudonyms are encouraged.
            </p>
          </div>

          {/* Quick preset loader */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">Try an example:</span>
            <select
              value={selectedPreset}
              onChange={(e) => loadPreset(e.target.value)}
              className="bg-surface-subtle border border-surface-border text-slate-200 text-xs rounded-lg px-3 py-2 outline-none focus:border-amber-500 max-w-[260px]"
            >
              <option value="" disabled>Select a sample dispute...</option>
              <optgroup label="🇮🇳 Indian Disputes (India Mode)">
                {INDIA_DEMO_SCENARIOS.map((s) => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </optgroup>
              <optgroup label="🌐 Global Disputes">
                {DEMO_SCENARIOS.map((s) => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </optgroup>
            </select>
            {(plaintiffName || grievance) && (
              <button
                type="button"
                onClick={handleClearForm}
                className="px-2.5 py-2 rounded-lg bg-surface-subtle hover:bg-surface border border-surface-border text-xs text-slate-400 hover:text-slate-200 transition-colors"
                title="Clear form"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Optional India Mode & Language Bar */}
        <div className="mt-5 p-3.5 rounded-xl bg-surface-subtle/70 border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Globe className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-300">Courtroom Mode:</span>
            <div className="flex items-center gap-1 bg-surface p-0.5 rounded-lg border border-surface-border">
              <button
                type="button"
                onClick={() => handleModeSwitch("Global")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  jurisdictionMode === "Global"
                    ? "bg-amber-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                🌐 Standard
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch("India")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  jurisdictionMode === "India"
                    ? "bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                🇮🇳 India Mode
              </button>
            </div>
          </div>

          {jurisdictionMode === "India" && (
            <div className="flex items-center gap-2 flex-wrap">
              <Languages className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-xs text-slate-300 font-medium">Language:</span>
              <div className="flex items-center gap-1 bg-surface p-0.5 rounded-lg border border-surface-border">
                {(["English", "Hindi", "Hinglish"] as TrialLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                      language === lang
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {lang === "Hindi" ? "हिन्दी" : lang}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleNext} className="space-y-6 pt-6">
          {/* Party Names */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-plaintiff-light" />
                Plaintiff Identity (You / Submitter) *
              </label>
              <input
                type="text"
                value={plaintiffName}
                onChange={(e) => setPlaintiffName(e.target.value)}
                placeholder="e.g. Alex (or pseudonym)"
                maxLength={80}
                required
                className="w-full bg-surface-subtle border border-surface-border focus:border-plaintiff-light/60 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-400 outline-none transition-colors"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                The Plaintiff Advocate model will partisanly defend this party.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-defendant-light" />
                Defendant Identity (Opposing Party) *
              </label>
              <input
                type="text"
                value={defendantName}
                onChange={(e) => setDefendantName(e.target.value)}
                placeholder="e.g. Marcus (or pseudonym)"
                maxLength={80}
                required
                className="w-full bg-surface-subtle border border-surface-border focus:border-defendant-light/60 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-400 outline-none transition-colors"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                The Defendant Advocate model will advocate for this party.
              </span>
            </div>
          </div>

          {/* Category selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
              Case Category *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {categories.map((c) => {
                const selected = caseCategory === c.label;
                return (
                  <button
                    type="button"
                    key={c.label}
                    onClick={() => setCaseCategory(c.label)}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      selected
                        ? "bg-amber-500/10 border-amber-500/50 text-slate-100 ring-1 ring-amber-500/30"
                        : "bg-surface-subtle/70 border-surface-border text-slate-300 hover:border-slate-600 hover:bg-surface-subtle"
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-200">{c.label}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{c.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grievance statement */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Detailed Grievance *
              </label>
              <span className="text-xs text-slate-400 font-mono">{grievance.length}/5000 chars</span>
            </div>
            <textarea
              value={grievance}
              onChange={(e) => setGrievance(e.target.value)}
              placeholder="State what occurred, the mutual understanding, the specific failure or disruption, and how you were impacted..."
              rows={6}
              maxLength={5000}
              required
              className="w-full bg-surface-subtle border border-surface-border focus:border-amber-500/60 rounded-xl p-4 text-sm text-slate-100 placeholder:text-slate-400 outline-none leading-relaxed transition-colors font-sans resize-y"
            />
            <div className="bg-surface-subtle/50 border border-surface-border/60 rounded-lg p-3 mt-2 flex items-start gap-2 text-xs text-slate-400">
              <HelpCircle className="w-4 h-4 text-amber-400/80 shrink-0 mt-0.5" />
              <span>
                <strong>Advocacy Tip:</strong> Mentioning verifiable dates, agreed expectations, and concrete actions will result in significantly more persuasive arguments from Plaintiff Counsel.
              </span>
            </div>
          </div>

          {/* Optional fields: date & desired resolution */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Approximate Date of Dispute (Optional)
              </label>
              <input
                type="text"
                value={approxDate}
                onChange={(e) => setApproxDate(e.target.value)}
                placeholder="e.g. Summer 2026, or Last month"
                className="w-full bg-surface-subtle border border-surface-border focus:border-slate-500 rounded-xl px-4 py-2 text-sm text-slate-200 placeholder:text-slate-400 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-slate-400" />
                Desired Resolution (Optional)
              </label>
              <input
                type="text"
                value={desiredResolution}
                onChange={(e) => setDesiredResolution(e.target.value)}
                placeholder="e.g. 50/50 cost reimbursement, or written apology"
                className="w-full bg-surface-subtle border border-surface-border focus:border-slate-500 rounded-xl px-4 py-2 text-sm text-slate-200 placeholder:text-slate-400 outline-none"
              />
            </div>
          </div>

          {/* Navigation CTA */}
          <div className="pt-6 border-t border-surface-border flex items-center justify-between">
            <span className="text-xs text-slate-400">Next: Present the Defendant's side</span>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-all shadow-md active:scale-95"
            >
              Continue to Step 2
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

