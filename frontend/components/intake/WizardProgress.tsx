"use client";

import React from "react";
import Link from "next/link";
import { User, Users, FileText, CheckCircle2 } from "lucide-react";

interface WizardProgressProps {
  currentStep: 1 | 2 | 3 | 4;
}

const steps = [
  { step: 1, href: "/trial/new/plaintiff", title: "Plaintiff", desc: "Your Grievance", icon: User },
  { step: 2, href: "/trial/new/defendant", title: "Defendant", desc: "The Other Side", icon: Users },
  { step: 3, href: "/trial/new/evidence", title: "Evidence", desc: "Exhibits & Context", icon: FileText },
  { step: 4, href: "/trial/new/review", title: "Review", desc: "Trial Preferences", icon: CheckCircle2 },
];

export function WizardProgress({ currentStep }: WizardProgressProps) {
  return (
    <div className="w-full max-w-4xl mx-auto mb-8 px-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {steps.map((s) => {
          const isCompleted = s.step < currentStep;
          const isActive = s.step === currentStep;
          const Icon = s.icon;

          return (
            <Link
              key={s.step}
              href={s.href}
              className={`p-3 rounded-xl border transition-all flex items-center gap-3 ${
                isActive
                  ? "bg-surface-elevated border-amber-500/50 shadow-lg shadow-amber-500/5 ring-1 ring-amber-500/20"
                  : isCompleted
                  ? "bg-surface border-surface-border hover:border-slate-600 text-slate-300"
                  : "bg-surface-subtle/50 border-surface-border/50 text-slate-400 hover:text-slate-300 pointer-events-none"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                  isActive
                    ? "bg-amber-500 text-slate-950 font-mono"
                    : isCompleted
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "bg-surface-subtle text-slate-400"
                }`}
              >
                {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : s.step}
              </div>
              <div className="overflow-hidden">
                <div className={`text-xs font-semibold truncate ${isActive ? "text-amber-300" : isCompleted ? "text-slate-200" : "text-slate-400"}`}>
                  {s.title}
                </div>
                <div className="text-[11px] text-slate-400 truncate">{s.desc}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

