"use client";

import React from "react";
import Link from "next/link";
import { Scale, ShieldCheck, AlertCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-surface-border bg-surface-subtle text-slate-400 text-sm mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Col 1: Brand & Tagline */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2 text-slate-100 font-bold text-base">
              <Scale className="w-5 h-5 text-amber-400" />
              AI COURTROOM
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Three AI Minds. Two Sides. One Verdict. An independent multi-agent dispute simulation exploring interpersonal perspectives through structured AI advocacy and neutral adjudication.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-slate-300 font-mono">Engine Online • 3 Agents Ready</span>
            </div>
          </div>

          {/* Col 2: Courtroom Navigation */}
          <div>
            <h4 className="text-slate-200 font-semibold text-xs uppercase tracking-wider mb-3">Courtroom</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/dashboard" className="hover:text-slate-100 transition-colors">Dashboard</Link></li>
              <li><Link href="/trial/new/plaintiff" className="hover:text-slate-100 transition-colors">File New Case</Link></li>
              <li><Link href="/prompt-lab" className="hover:text-slate-100 transition-colors">The Prompt Lab</Link></li>
              <li><Link href="/history" className="hover:text-slate-100 transition-colors">Archived Trials</Link></li>
              <li><Link href="/how-it-works" className="hover:text-slate-100 transition-colors">How It Works</Link></li>
            </ul>
          </div>

          {/* Col 3: Architecture & System */}
          <div>
            <h4 className="text-slate-200 font-semibold text-xs uppercase tracking-wider mb-3">Architecture</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/settings" className="hover:text-slate-100 transition-colors">System Status & Models</Link></li>
              <li><a href="http://127.0.0.1:8000/docs" target="_blank" rel="noreferrer" className="hover:text-slate-100 transition-colors">FastAPI Swagger Docs</a></li>
              <li><span className="text-slate-400">Model Context Protocol (MCP)</span></li>
              <li><span className="text-slate-400">Pydantic v2 Immutable State</span></li>
            </ul>
          </div>

          {/* Col 4: Legal & Policy */}
          <div>
            <h4 className="text-slate-200 font-semibold text-xs uppercase tracking-wider mb-3">Legal & Safety</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/disclaimer" className="hover:text-amber-300 text-amber-400/90 font-medium transition-colors">Important Legal Disclaimer</Link></li>
              <li><Link href="/privacy" className="hover:text-slate-100 transition-colors">Privacy & Data Retention</Link></li>
              <li><Link href="/terms" className="hover:text-slate-100 transition-colors">Terms of Simulation</Link></li>
            </ul>
          </div>
        </div>

        {/* Mandatory Legal Disclosure Box */}
        <div className="border border-surface-border bg-surface p-4 rounded-xl text-xs text-slate-400 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-semibold text-[11px] uppercase tracking-wider">
            <AlertCircle className="w-4 h-4 shrink-0" />
            Mandatory Disclaimer & Safety Notice
          </div>
          <p className="leading-relaxed text-[11px] text-slate-400">
            AI COURTROOM is an artificial intelligence-powered simulation engineered for educational, interpersonal mediation exploration, and entertainment purposes only. It is not a court of law, judicial authority, legal practice, or licensed dispute resolution service. All responsibility percentages, mock charges, advocate arguments, and restorative recommendations are generated dynamically by independent AI agents and are non-binding. No attorney-client relationship is created. In the event of emergency, domestic violence, criminal allegations, or acute crisis, contact your local emergency authorities immediately.
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-surface-border flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <div>© {new Date().getFullYear()} AI COURTROOM. Multi-Agent AI Simulation Platform. All rights reserved.</div>
          <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
            <span>FastAPI</span> • <span>Next.js 14</span> • <span>MCP 2.x</span> • <span>PostgreSQL / SQLite</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

