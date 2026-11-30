"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { WizardProgress } from "@/components/intake/WizardProgress";
import { getStoredDraft, saveStoredDraft } from "@/lib/storage";
import { ArrowLeft, ArrowRight, Shield, AlertCircle, Info, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function DefendantStepPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [plaintiffName, setPlaintiffName] = useState("Plaintiff");
  const [defendantName, setDefendantName] = useState("Defendant");
  const [defendantResponse, setDefendantResponse] = useState("");
  const [disagreementPoints, setDisagreementPoints] = useState("");
  const [isSubmitterAccount, setIsSubmitterAccount] = useState(true);

  useEffect(() => {
    const draft = getStoredDraft();
    if (!draft.plaintiff_name || !draft.defendant_name) {
      router.push("/trial/new/plaintiff");
      return;
    }
    setPlaintiffName(draft.plaintiff_name);
    setDefendantName(draft.defendant_name);
    setDefendantResponse(draft.defendant_response || "");
    setMounted(true);
  }, [router]);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (defendantResponse.trim().length < 15) {
      toast.error("Please provide at least 15 characters for the Defendant's story.");
      return;
    }

    let finalResponse = defendantResponse.trim();
    if (disagreementPoints.trim()) {
      finalResponse += `\n\nSpecific Disagreements:\n${disagreementPoints.trim()}`;
    }

    saveStoredDraft({
      defendant_response: finalResponse,
    });

    router.push("/trial/new/evidence");
  };

  if (!mounted) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full">
      <WizardProgress currentStep={2} />

      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 shadow-xl">
        {/* Header */}
        <div className="pb-6 border-b border-surface-border">
          <div className="text-xs font-mono uppercase text-defendant-light font-semibold tracking-wider">
            Step 02 of 04 • Adversarial Balancing
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 font-serif mt-1">
            The Other Side's Story
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Every conflict has two perspectives. Present {defendantName}'s reasons, context, or counterarguments.
          </p>
        </div>

        {/* Disclaimer about submitter relaying opposing narrative */}
        <div className="mt-6 p-4 rounded-xl bg-surface-subtle border border-surface-border flex items-start gap-3">
          <Info className="w-5 h-5 text-defendant-light shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 space-y-1">
            <span className="font-semibold text-slate-100">Perspective Attribution Notice:</span>
            <p className="text-slate-400">
              Unless {defendantName} is personally typing this response, this section represents the opposing position as understood and articulated by the submitter ({plaintiffName}). Fairness in AI dispute simulation relies on giving the other party reasonable credit for their motivations.
            </p>
          </div>
        </div>

        <form onSubmit={handleNext} className="space-y-6 pt-6">
          {/* Defendant response narrative */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wide flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-defendant-light" />
                {defendantName}'s Position / Counter-Story *
              </label>
              <span className="text-xs text-slate-400 font-mono">{defendantResponse.length}/5000 chars</span>
            </div>
            <textarea
              value={defendantResponse}
              onChange={(e) => setDefendantResponse(e.target.value)}
              placeholder={`How would ${defendantName} describe what happened? What constraints, misunderstandings, or differing expectations existed?`}
              rows={6}
              maxLength={5000}
              required
              className="w-full bg-surface-subtle border border-surface-border focus:border-defendant-light/60 rounded-xl p-4 text-sm text-slate-100 placeholder:text-slate-400 outline-none leading-relaxed transition-colors font-sans resize-y"
            />
          </div>

          {/* Points of contention */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
              Key Points of Disagreement (Optional)
            </label>
            <textarea
              value={disagreementPoints}
              onChange={(e) => setDisagreementPoints(e.target.value)}
              placeholder={`What specific claims in ${plaintiffName}'s grievance does ${defendantName} refute? (e.g. disputes timeline, asserts prior consent was granted, denies malice)...`}
              rows={3}
              maxLength={2000}
              className="w-full bg-surface-subtle border border-surface-border focus:border-slate-500 rounded-xl p-3 text-sm text-slate-200 placeholder:text-slate-400 outline-none leading-relaxed"
            />
          </div>

          {/* Navigation CTA */}
          <div className="pt-6 border-t border-surface-border flex items-center justify-between">
            <Link
              href="/trial/new/plaintiff"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-surface-border hover:bg-surface-subtle text-slate-300 text-sm transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Plaintiff
            </Link>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-all shadow-md active:scale-95"
            >
              Continue to Evidence
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

