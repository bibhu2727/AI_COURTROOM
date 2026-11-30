"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getTrialDetails } from "@/lib/api";
import { getStoredDraft } from "@/lib/storage";
import { PlaintiffBrief, DefendantBrief } from "@/lib/types";
import { Scale, Shield, Swords, ArrowLeft, ArrowRight, Gavel, CheckCircle2 } from "lucide-react";

export default function ArgumentsBattlePage() {
  const params = useParams();
  const trialId = params?.trialId as string;
  const [trialData, setTrialData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArgs = async () => {
      try {
        const data = await getTrialDetails(trialId);
        setTrialData(data);
      } catch {
        const draft = getStoredDraft();
        setTrialData({
          trial_id: trialId,
          plaintiff_name: draft.plaintiff_name || "Plaintiff",
          defendant_name: draft.defendant_name || "Defendant",
          plaintiff_brief: {
            case_summary: "The Plaintiff established that an understanding existed and was broken without warning.",
            key_arguments: ["Clear initial verbal agreement", "Failure to notify in advance", "Unequal burden placed on Plaintiff"],
            evidence_support: ["Contemporaneous message logs confirm notice"],
            defendant_weaknesses: ["Relies on post-hoc justification rather than upfront consent"],
            closing_argument: "Justice requires acknowledging the unilateral breach and establishing full restitution.",
          },
          defendant_brief: {
            defense_summary: "The Defendant was faced with extenuating constraints and ambiguous informal guidelines.",
            counter_arguments: ["The understanding was never formalized as a rigid mandate", "Extenuating personal constraints occurred", "Counter-proposals were summarily rejected"],
            plaintiff_weaknesses: ["Plaintiff assumes deliberate bad faith rather than honest miscommunication"],
            alternative_interpretations: ["Silence was an attempt to de-escalate rather than evade"],
            closing_argument: "A proportional, mediated outcome is fair; unilateral culpability is unjustified.",
          },
        });
      } finally {
        setLoading(false);
      }
    };
    fetchArgs();
  }, [trialId]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center text-slate-300">
        Loading Argument Comparison...
      </div>
    );
  }

  const pBrief: PlaintiffBrief = trialData?.plaintiff_brief;
  const dBrief: DefendantBrief = trialData?.defendant_brief;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <Link href={`/trial/${trialId}/verdict`} className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Verdict
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 font-serif flex items-center gap-3">
            <Swords className="w-6 h-6 text-amber-400" />
            The Argument Battle
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Direct side-by-side examination of briefs filed by Plaintiff's Counsel and Defendant's Counsel.
          </p>
        </div>

        <Link
          href={`/trial/${trialId}/verdict`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface border border-surface-border text-xs text-slate-200 hover:bg-surface-elevated"
        >
          <Gavel className="w-3.5 h-3.5 text-amber-400" />
          View Judge's Opinion
        </Link>
      </div>

      {/* Side-by-Side Dual Column */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* PLAINTIFF ADVOCATE COLUMN (CRIMSON) */}
        <div className="bg-surface border border-plaintiff-border/40 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 pb-3 border-b border-surface-border">
            <div className="w-9 h-9 rounded-xl bg-plaintiff-subtle text-plaintiff-light flex items-center justify-center font-bold">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase text-plaintiff-light font-bold">Plaintiff's Counsel</div>
              <h2 className="text-base font-bold text-slate-100">Advocacy for {trialData.plaintiff_name}</h2>
            </div>
          </div>

          {/* Narrative */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Case Narrative</h3>
            <p className="text-xs text-slate-300 leading-relaxed bg-surface-subtle p-3.5 rounded-xl border border-surface-border">
              {pBrief?.case_summary}
            </p>
          </div>

          {/* Key arguments */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Key Core Arguments</h3>
            <div className="space-y-2">
              {pBrief?.key_arguments.map((arg, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-surface-subtle border border-surface-border text-xs text-slate-200 flex items-start gap-2">
                  <span className="w-5 h-5 rounded bg-plaintiff-subtle text-plaintiff-light font-mono font-bold flex items-center justify-center text-[10px] shrink-0">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{arg}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Weaknesses in defense */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Alleged Flaws in Defense</h3>
            <div className="space-y-2">
              {pBrief?.defendant_weaknesses.map((w, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-red-500/5 border border-red-500/20 text-xs text-red-200/90 leading-relaxed">
                  • {w}
                </div>
              ))}
            </div>
          </div>

          {/* Closing Statement */}
          <div className="pt-2 border-t border-surface-border">
            <h3 className="text-xs font-semibold text-plaintiff-light uppercase tracking-wide mb-1.5">Advocate Closing Speech</h3>
            <blockquote className="italic text-xs text-slate-300 bg-surface-subtle p-3.5 rounded-xl border-l-2 border-plaintiff-light">
              "{pBrief?.closing_argument}"
            </blockquote>
          </div>
        </div>

        {/* DEFENDANT ADVOCATE COLUMN (MUTED BLUE) */}
        <div className="bg-surface border border-defendant-border/40 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 pb-3 border-b border-surface-border">
            <div className="w-9 h-9 rounded-xl bg-defendant-subtle text-defendant-light flex items-center justify-center font-bold">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase text-defendant-light font-bold">Defendant's Counsel</div>
              <h2 className="text-base font-bold text-slate-100">Advocacy for {trialData.defendant_name}</h2>
            </div>
          </div>

          {/* Defense Narrative */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Defense Summary</h3>
            <p className="text-xs text-slate-300 leading-relaxed bg-surface-subtle p-3.5 rounded-xl border border-surface-border">
              {dBrief?.defense_summary}
            </p>
          </div>

          {/* Counter-arguments */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Direct Counter-Rebuttals</h3>
            <div className="space-y-2">
              {dBrief?.counter_arguments.map((arg, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-surface-subtle border border-surface-border text-xs text-slate-200 flex items-start gap-2">
                  <span className="w-5 h-5 rounded bg-defendant-subtle text-defendant-light font-mono font-bold flex items-center justify-center text-[10px] shrink-0">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{arg}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Alternative interpretations */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Alternative Interpretations</h3>
            <div className="space-y-2">
              {dBrief?.alternative_interpretations.map((alt, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-blue-500/5 border border-blue-500/20 text-xs text-blue-200/90 leading-relaxed">
                  • {alt}
                </div>
              ))}
            </div>
          </div>

          {/* Closing Statement */}
          <div className="pt-2 border-t border-surface-border">
            <h3 className="text-xs font-semibold text-defendant-light uppercase tracking-wide mb-1.5">Advocate Closing Speech</h3>
            <blockquote className="italic text-xs text-slate-300 bg-surface-subtle p-3.5 rounded-xl border-l-2 border-defendant-light">
              "{dBrief?.closing_argument}"
            </blockquote>
          </div>
        </div>
      </div>
    </div>
  );
}

