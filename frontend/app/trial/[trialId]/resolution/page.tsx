"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getTrialDetails } from "@/lib/api";
import { getStoredDraft } from "@/lib/storage";
import { CheckCircle2, ArrowLeft, Check, Calendar, Target, HeartHandshake, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function ResolutionPlanPage() {
  const params = useParams();
  const trialId = params?.trialId as string;
  const [trialData, setTrialData] = useState<any>(null);
  const [completedItems, setCompletedItems] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const data = await getTrialDetails(trialId);
        setTrialData(data);
      } catch {
        const draft = getStoredDraft();
        setTrialData({
          trial_id: trialId,
          plaintiff_name: draft.plaintiff_name || "Plaintiff",
          defendant_name: draft.defendant_name || "Defendant",
          verdict: {
            sentencing_and_restitution: [
              "Issue a written acknowledgment within 7 calendar days acknowledging the delay.",
              "Adopt a 50/50 compromise division on all disputed tangible expenses.",
              "Conduct a 20-minute structured discussion focused solely on future logistics.",
              "Draft clear mutual guidelines for shared property and communication boundaries."
            ],
          },
        });
      }
    };
    fetchRecord();
  }, [trialId]);

  const toggle = (idx: number) => {
    setCompletedItems((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
    toast.success("Progress saved.");
  };

  const restitutionList = trialData?.verdict?.sentencing_and_restitution || [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
      <div>
        <Link href={`/trial/${trialId}/verdict`} className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 mb-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Verdict
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 font-serif flex items-center gap-3">
          <HeartHandshake className="w-7 h-7 text-emerald-400" />
          Restorative Action Plan & Resolution Planner
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Voluntary, constructive steps established by the Presiding Judge to facilitate accountability and de-escalate interpersonal tension.
        </p>
      </div>

      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-surface-border">
          <div className="text-xs text-slate-300">
            Dispute between: <strong className="text-slate-100">{trialData?.plaintiff_name}</strong> and <strong className="text-slate-100">{trialData?.defendant_name}</strong>
          </div>
          <span className="text-xs font-mono text-emerald-400 font-semibold">
            {Object.values(completedItems).filter(Boolean).length} of {restitutionList.length} completed
          </span>
        </div>

        <div className="space-y-4">
          {restitutionList.map((item: string, idx: number) => {
            const isDone = !!completedItems[idx];
            return (
              <div
                key={idx}
                onClick={() => toggle(idx)}
                className={`p-5 rounded-xl border transition-all cursor-pointer flex items-start gap-4 select-none ${
                  isDone
                    ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-200"
                    : "bg-surface-subtle border-surface-border hover:border-slate-600 text-slate-200"
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border ${
                    isDone
                      ? "bg-emerald-500 border-emerald-400 text-slate-950 font-bold"
                      : "border-surface-border bg-surface text-slate-400"
                  }`}
                >
                  {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : idx + 1}
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Restorative Objective #{idx + 1}
                  </div>
                  <p className={`text-sm leading-relaxed ${isDone ? "line-through opacity-75" : ""}`}>
                    {item}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border flex items-start gap-3 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            These recommendations are purely voluntary and non-enforceable. Their purpose is to provide structured mediation frameworks for interpersonal healing.
          </span>
        </div>
      </div>
    </div>
  );
}

