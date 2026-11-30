"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { WizardProgress } from "@/components/intake/WizardProgress";
import { getStoredDraft, saveStoredDraft, addRecentTrial } from "@/lib/storage";
import { TrialInput, AdvocateStyle, JudicialStyle, TrialDepth, JurisdictionMode, TrialLanguage } from "@/lib/types";
import {
  Gavel,
  User,
  Users,
  FileText,
  Sliders,
  Check,
  ShieldCheck,
  AlertTriangle,
  Play,
  Edit2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

export default function ReviewStepPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [draft, setDraft] = useState<TrialInput | null>(null);
  const [advocateStyle, setAdvocateStyle] = useState<AdvocateStyle>("Professional");
  const [judicialStyle, setJudicialStyle] = useState<JudicialStyle>("Detailed analysis");
  const [trialDepth, setTrialDepth] = useState<TrialDepth>("Standard Trial");
  const [jurisdictionMode, setJurisdictionMode] = useState<JurisdictionMode>("Global");
  const [language, setLanguage] = useState<TrialLanguage>("English");
  const [consentChecked, setConsentChecked] = useState(false);
  const [disclaimerChecked, setDisclaimerChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const data = getStoredDraft();
    if (!data.plaintiff_name || !data.defendant_name || !data.plaintiff_grievance) {
      router.push("/trial/new/plaintiff");
      return;
    }
    setDraft(data);
    setAdvocateStyle(data.preferences?.advocate_style || "Professional");
    setJudicialStyle(data.preferences?.judicial_style || "Detailed analysis");
    setTrialDepth(data.preferences?.trial_depth || "Standard Trial");
    setJurisdictionMode(data.preferences?.jurisdiction_mode || "Global");
    setLanguage(data.preferences?.language || "English");
    setMounted(true);
  }, [router]);

  const handleCommence = async () => {
    if (!consentChecked) {
      toast.error("Please confirm authorization to submit this interpersonal case.");
      return;
    }
    if (!disclaimerChecked) {
      toast.error("Please acknowledge the simulated, non-binding legal disclaimer.");
      return;
    }
    if (!draft) return;

    // Update preferences in draft
    const updatedPreferences = {
      ...draft.preferences,
      advocate_style: advocateStyle,
      judicial_style: judicialStyle,
      trial_depth: trialDepth,
      jurisdiction_mode: jurisdictionMode,
      language: language,
    };
    saveStoredDraft({
      preferences: updatedPreferences,
      consent_confirmed: consentChecked,
      disclaimer_acknowledged: disclaimerChecked,
    });

    setIsSubmitting(true);
    // Generate a temporary trial id for the live stream courtroom session
    const trialId = `TR-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    router.push(`/trial/${trialId}/courtroom`);
  };

  if (!mounted || !draft) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full">
      <WizardProgress currentStep={4} />

      <div className="space-y-6">
        {/* Title */}
        <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="text-xs font-mono uppercase text-amber-400 font-semibold tracking-wider">
            Step 04 of 04 • Final Pre-Trial Briefing
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 font-serif mt-1">
            Review Before Trial
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Examine your case record, customize advocate and judicial deliberation preferences, and initiate the three-agent simulation.
          </p>
        </div>

        {/* Case Record Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Plaintiff Card */}
          <div className="bg-surface border border-plaintiff-border/40 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-plaintiff-subtle text-plaintiff-light flex items-center justify-center font-bold text-xs">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-plaintiff-light uppercase tracking-wider">Plaintiff</div>
                  <div className="text-sm font-bold text-slate-100">{draft.plaintiff_name}</div>
                </div>
              </div>
              <Link href="/trial/new/plaintiff" className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1">
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </Link>
            </div>
            <div className="text-xs text-slate-300">
              <span className="text-slate-400 block text-[11px] uppercase mb-1">Grievance:</span>
              <p className="line-clamp-4 leading-relaxed bg-surface-subtle p-3 rounded-lg border border-surface-border">
                {draft.plaintiff_grievance}
              </p>
            </div>
          </div>

          {/* Defendant Card */}
          <div className="bg-surface border border-defendant-border/40 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-defendant-subtle text-defendant-light flex items-center justify-center font-bold text-xs">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-defendant-light uppercase tracking-wider">Defendant</div>
                  <div className="text-sm font-bold text-slate-100">{draft.defendant_name}</div>
                </div>
              </div>
              <Link href="/trial/new/defendant" className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1">
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </Link>
            </div>
            <div className="text-xs text-slate-300">
              <span className="text-slate-400 block text-[11px] uppercase mb-1">Opposing Position:</span>
              <p className="line-clamp-4 leading-relaxed bg-surface-subtle p-3 rounded-lg border border-surface-border">
                {draft.defendant_response}
              </p>
            </div>
          </div>
        </div>

        {/* Evidence Summary Card */}
        <div className="bg-surface border border-surface-border rounded-2xl p-5">
          <div className="flex items-center justify-between pb-3 border-b border-surface-border mb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-semibold text-slate-200 uppercase tracking-wider">Submitted Exhibits & Evidence</span>
            </div>
            <Link href="/trial/new/evidence" className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1">
              <Edit2 className="w-3.5 h-3.5" /> Edit
            </Link>
          </div>
          <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed font-mono bg-surface-subtle p-3 rounded-lg border border-surface-border">
            {draft.evidence_text?.trim() ? draft.evidence_text : "No documentary exhibits submitted. Proceeding on direct testimony."}
          </p>
        </div>

        {/* User Preferences Section */}
        <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-surface-border">
            <Sliders className="w-4 h-4 text-amber-400" />
            <h2 className="text-base font-bold text-slate-100">Trial Deliberation Preferences</h2>
          </div>

          {/* Advocate Style */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
              Advocate Presentation Style
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(["Professional", "Assertive", "Dramatic courtroom", "Concise"] as AdvocateStyle[]).map((style) => (
                <button
                  type="button"
                  key={style}
                  onClick={() => setAdvocateStyle(style)}
                  className={`p-3 rounded-xl border text-left text-xs font-medium transition-all ${
                    advocateStyle === style
                      ? "bg-amber-500/10 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/30"
                      : "bg-surface-subtle border-surface-border text-slate-300 hover:border-slate-600"
                  }`}
                >
                  <div className="font-semibold">{style}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {style === "Professional" && "Balanced & decorous"}
                    {style === "Assertive" && "Sharp & vigorous"}
                    {style === "Dramatic courtroom" && "Cinematic trial flair"}
                    {style === "Concise" && "Rapid bullet briefing"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Judicial Style */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
              Judicial Opinion Style
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(["Simple English", "Detailed analysis", "Formal courtroom language", "Quick summary"] as JudicialStyle[]).map((jStyle) => (
                <button
                  type="button"
                  key={jStyle}
                  onClick={() => setJudicialStyle(jStyle)}
                  className={`p-3 rounded-xl border text-left text-xs font-medium transition-all ${
                    judicialStyle === jStyle
                      ? "bg-amber-500/10 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/30"
                      : "bg-surface-subtle border-surface-border text-slate-300 hover:border-slate-600"
                  }`}
                >
                  <div className="font-semibold">{jStyle}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {jStyle === "Simple English" && "Accessible language"}
                    {jStyle === "Detailed analysis" && "Rigorous review"}
                    {jStyle === "Formal courtroom language" && "Judicial jurisprudence"}
                    {jStyle === "Quick summary" && "Decisive factors"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Trial Depth */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
              Trial Examination Depth
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(["Quick Review", "Standard Trial", "Detailed Examination"] as TrialDepth[]).map((depth) => (
                <button
                  type="button"
                  key={depth}
                  onClick={() => setTrialDepth(depth)}
                  className={`p-3 rounded-xl border text-left text-xs font-medium transition-all ${
                    trialDepth === depth
                      ? "bg-amber-500/10 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/30"
                      : "bg-surface-subtle border-surface-border text-slate-300 hover:border-slate-600"
                  }`}
                >
                  <div className="font-semibold">{depth}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {depth === "Quick Review" && "Fast simulated resolution"}
                    {depth === "Standard Trial" && "Balanced advocacy and opinion"}
                    {depth === "Detailed Examination" && "In-depth fallacies & restorative plan"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Region & Language (Optional India Mode) */}
          <div className="pt-2 border-t border-surface-border grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
                Courtroom Region Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["Global", "India"] as JurisdictionMode[]).map((mode) => (
                  <button
                    type="button"
                    key={mode}
                    onClick={() => {
                      setJurisdictionMode(mode);
                      if (mode === "Global") setLanguage("English");
                    }}
                    className={`p-3 rounded-xl border text-left text-xs font-medium transition-all ${
                      jurisdictionMode === mode
                        ? "bg-amber-500/10 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/30"
                        : "bg-surface-subtle border-surface-border text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <div className="font-semibold">{mode === "India" ? "🇮🇳 India Mode" : "🌐 Global Mode"}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {mode === "India" ? "INR ₹, UPI & Indian context" : "Standard international"}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
                Hearing & Verdict Language
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["English", "Hindi", "Hinglish"] as TrialLanguage[]).map((lang) => (
                  <button
                    type="button"
                    key={lang}
                    onClick={() => {
                      setLanguage(lang);
                      if (lang !== "English") setJurisdictionMode("India");
                    }}
                    className={`p-3 rounded-xl border text-center text-xs font-medium transition-all ${
                      language === lang
                        ? "bg-amber-500/10 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/30"
                        : "bg-surface-subtle border-surface-border text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <div className="font-semibold">{lang === "Hindi" ? "हिन्दी" : lang}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mandatory Disclaimers & Consents */}
        <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="consent"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-surface-border bg-surface-subtle text-amber-500 focus:ring-amber-500 focus:ring-offset-surface cursor-pointer"
            />
            <label htmlFor="consent" className="text-xs text-slate-300 cursor-pointer select-none">
              <strong className="text-slate-100">Consent & Lawful Submission:</strong> I confirm that I have an appropriate basis to describe this interpersonal dispute and that I am not submitting sensitive private data, passwords, trade secrets, or third-party privileged information.
            </label>
          </div>

          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="disclaimer"
              checked={disclaimerChecked}
              onChange={(e) => setDisclaimerChecked(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-surface-border bg-surface-subtle text-amber-500 focus:ring-amber-500 focus:ring-offset-surface cursor-pointer"
            />
            <label htmlFor="disclaimer" className="text-xs text-slate-300 cursor-pointer select-none">
              <strong className="text-amber-300">Mandatory Simulation Disclaimer:</strong> I acknowledge that AI COURTROOM is a simulated entertainment and educational exploration. It is <strong className="text-slate-100">NOT</strong> a court, law firm, legal authority, or formal legal advice. All responsibility percentages and recommendations are non-binding.
            </label>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/trial/new/evidence"
            className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            ← Back to Evidence
          </Link>

          <button
            onClick={handleCommence}
            disabled={isSubmitting || !consentChecked || !disclaimerChecked}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm tracking-wide uppercase transition-all shadow-xl shadow-amber-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Gavel className="w-5 h-5 fill-slate-950" />
            COMMENCE THE TRIAL
          </button>
        </div>
      </div>
    </div>
  );
}

