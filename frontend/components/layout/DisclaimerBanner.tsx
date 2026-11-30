"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ChevronRight, X } from "lucide-react";

export function DisclaimerBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-surface-subtle/95 border-b border-surface-border text-xs text-slate-300 py-2 px-4 sticky top-0 z-50 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 overflow-hidden text-ellipsis whitespace-nowrap">
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-semibold tracking-wide uppercase text-[10px] shrink-0">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            Simulated Legal Fiction
          </span>
          <p className="truncate text-slate-300">
            AI COURTROOM is an AI-powered simulation for interpersonal exploration and entertainment. It is{" "}
            <span className="text-slate-100 font-semibold">NOT</span> a court, law firm, or legal advice. Findings are non-binding.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/disclaimer"
            className="text-amber-400 hover:text-amber-300 underline underline-offset-2 flex items-center gap-0.5 transition-colors"
          >
            Full Disclosure <ChevronRight className="w-3 h-3" />
          </Link>
          <button
            onClick={() => setDismissed(true)}
            className="text-slate-400 hover:text-slate-200 transition-colors"
            title="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

