"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, FileText, CheckCircle2 } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
      <div>
        <Link href="/" className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 mb-2">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-100 font-serif">
          Terms of Simulation
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Rules governing the use of the AI COURTROOM simulation platform.
        </p>
      </div>

      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 space-y-6 text-slate-300 text-sm leading-relaxed">
        <div className="space-y-2">
          <h2 className="text-base font-bold text-slate-100 font-serif">1. Acceptance of Non-Binding Simulation</h2>
          <p className="text-xs text-slate-300">
            By accessing or using AI COURTROOM, you acknowledge and agree that the platform is an artificial intelligence simulation. Outputs do not constitute binding legal arbitration, professional legal counsel, or enforceable orders.
          </p>
        </div>

        <div className="space-y-2 pt-4 border-t border-surface-border">
          <h2 className="text-base font-bold text-slate-100 font-serif">2. Permitted Use Cases</h2>
          <p className="text-xs text-slate-300">
            The platform is engineered exclusively for low-risk interpersonal disagreements (e.g. roommate disputes, shared trip expenses, borrowed items, academic group project contributions).
          </p>
        </div>

        <div className="space-y-2 pt-4 border-t border-surface-border">
          <h2 className="text-base font-bold text-slate-100 font-serif">3. Prohibited Content & Automated Refusal</h2>
          <p className="text-xs text-slate-300">
            You agree not to submit allegations involving emergencies, physical violence, domestic abuse, sexual harassment, self-harm, child welfare, or felony crimes. Such submissions will be automatically rejected by internal safety filters.
          </p>
        </div>

        <div className="space-y-2 pt-4 border-t border-surface-border">
          <h2 className="text-base font-bold text-slate-100 font-serif">4. Limitation of Liability</h2>
          <p className="text-xs text-slate-300">
            AI COURTROOM and its developers shall not be liable for any direct, indirect, incidental, or consequential damages arising out of or related to your use of the simulated opinions, advocate briefs, or restorative recommendations.
          </p>
        </div>
      </div>
    </div>
  );
}

