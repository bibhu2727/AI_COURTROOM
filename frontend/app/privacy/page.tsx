"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, Lock, Trash2, KeyRound } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
      <div>
        <Link href="/" className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 mb-2">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-100 font-serif">
          Privacy Policy & Data Retention
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          How case records, anonymous tokens, and AI model interactions are processed.
        </p>
      </div>

      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 space-y-6 text-slate-300 text-sm leading-relaxed">
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-slate-100 font-serif flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            1. Cryptographic Ownership Tokens
          </h2>
          <p className="text-xs text-slate-300">
            AI COURTROOM does not require traditional account registration. When you initiate a trial, a secure cryptographic ownership token is generated in your browser. Historical trials are queried exclusively through this hashed token, preventing public indexing or unauthorized viewing.
          </p>
        </div>

        <div className="space-y-3 pt-4 border-t border-surface-border">
          <h2 className="text-lg font-bold text-slate-100 font-serif flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-400" />
            2. Third-Party AI Providers
          </h2>
          <p className="text-xs text-slate-300">
            Case texts, grievances, and attached exhibits are transmitted securely to configured model providers (such as OpenAI, Anthropic, or Google Gemini) solely for real-time inference. API credentials reside strictly on the backend and are never sent to the browser.
          </p>
        </div>

        <div className="space-y-3 pt-4 border-t border-surface-border">
          <h2 className="text-lg font-bold text-slate-100 font-serif flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-red-400" />
            3. Right to Permanent Deletion
          </h2>
          <p className="text-xs text-slate-300">
            Users retain full control over their archived cases. By clicking "Delete" in the Trial History dashboard, the trial entity, briefs, and associated verdict records are permanently purged from the database in a cascading transaction.
          </p>
        </div>

        <div className="space-y-3 pt-4 border-t border-surface-border">
          <h2 className="text-lg font-bold text-slate-100 font-serif">
            4. Encouraged Use of Pseudonyms
          </h2>
          <p className="text-xs text-slate-300">
            Because AI COURTROOM is a simulated educational tool, we strongly recommend using pseudonyms or first names rather than full legal identities. Never submit personal financial account numbers, passwords, medical records, or trade secrets.
          </p>
        </div>
      </div>
    </div>
  );
}

