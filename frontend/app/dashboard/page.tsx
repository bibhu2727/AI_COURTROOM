"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getUserHistory, deleteTrial } from "@/lib/api";
import { getRecentTrials, saveStoredDraft, defaultPreferences } from "@/lib/storage";
import { DEMO_SCENARIOS, ALL_DEMO_SCENARIOS } from "@/lib/demo-data";
import {
  Scale,
  Gavel,
  History,
  FlaskConical,
  Plus,
  Play,
  ArrowRight,
  Trash2,
  Calendar,
  CheckCircle2,
  Users,
  Shield,
  Activity,
} from "lucide-react";
import { toast } from "sonner";

export default function DashboardPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [historyTrials, setHistoryTrials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    const fetchHistory = async () => {
      try {
        const trials = await getUserHistory();
        if (trials.length > 0) {
          setHistoryTrials(trials);
        } else {
          // Fallback to locally tracked trials
          setHistoryTrials(getRecentTrials());
        }
      } catch (err) {
        setHistoryTrials(getRecentTrials());
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const handleDelete = async (trialId: string) => {
    try {
      await deleteTrial(trialId);
      setHistoryTrials((prev) => prev.filter((t) => t.trial_id !== trialId));
      toast.success("Trial record deleted.");
    } catch {
      setHistoryTrials((prev) => prev.filter((t) => t.trial_id !== trialId));
      toast.success("Removed trial from local history.");
    }
  };

  const launchDemo = (scenarioId: string) => {
    const sc = ALL_DEMO_SCENARIOS.find((s) => s.id === scenarioId) || DEMO_SCENARIOS[0];
    saveStoredDraft({
      ...sc.data,
      preferences: {
        ...defaultPreferences,
        ...sc.data.preferences,
        jurisdiction_mode: sc.data.preferences?.jurisdiction_mode || (sc.region === "India" ? "India" : "Global"),
        language: sc.data.preferences?.language || "English",
      },
      consent_confirmed: true,
      disclaimer_acknowledged: true,
      is_demo: false,
    });
    router.push("/trial/demo-launch/courtroom");
  };

  if (!mounted) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
      {/* Welcome Banner */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono uppercase text-slate-400 font-medium">Session Active</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 font-serif mt-1">
            Courtroom Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Manage your dispute simulations, access archived judicial opinions, or run prompt quality experiments.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Link
            href="/trial/new/plaintiff"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all shadow-md active:scale-95"
          >
            <Plus className="w-4 h-4 fill-slate-950" />
            File New Case
          </Link>

          <Link
            href="/prompt-lab"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-subtle hover:bg-surface border border-surface-border text-slate-200 font-medium text-xs transition-all"
          >
            <FlaskConical className="w-3.5 h-3.5 text-purple-400" />
            Prompt Lab
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface border border-surface-border rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Archived Trials</span>
            <History className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 font-mono">
            {historyTrials.length}
          </div>
          <div className="text-[11px] text-slate-400">Total simulated verdicts on record</div>
        </div>

        <div className="bg-surface border border-surface-border rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Independent Models</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 font-mono">
            3 Active
          </div>
          <div className="text-[11px] text-slate-400">Plaintiff Counsel, Defendant Counsel, Judge</div>
        </div>

        <div className="bg-surface border border-surface-border rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Mediation Resolution</span>
            <CheckCircle2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 font-mono">
            100% Balanced
          </div>
          <div className="text-[11px] text-slate-400">Pydantic percentage validation guaranteed</div>
        </div>
      </div>

      {/* 1-Click Demo Launcher */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 font-serif">
              <Play className="w-4 h-4 text-emerald-400" />
              1-Click Fictional Demo Trials
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Instantly experience the full three-agent courtroom without configuring API credentials.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {DEMO_SCENARIOS.slice(0, 3).map((demo) => (
            <div
              key={demo.id}
              className="p-4 rounded-xl bg-surface-subtle border border-surface-border hover:border-slate-600 transition-all flex flex-col justify-between space-y-3"
            >
              <div>
                <span className="text-[10px] uppercase font-mono text-amber-400 font-semibold block">
                  {demo.category}
                </span>
                <h4 className="text-xs font-bold text-slate-200 mt-1">{demo.title}</h4>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{demo.tagline}</p>
              </div>
              <button
                onClick={() => launchDemo(demo.id)}
                className="w-full py-1.5 rounded-lg bg-surface-elevated hover:bg-surface border border-surface-border text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <Play className="w-3 h-3 text-emerald-400" /> Launch Demo Trial
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Trials Table */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-slate-100">Your Recent Cases</h3>
          </div>
          <Link href="/history" className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1">
            View All in History <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {historyTrials.length > 0 ? (
          <div className="space-y-3">
            {historyTrials.slice(0, 5).map((trial) => {
              const v = trial.verdict;
              return (
                <div
                  key={trial.trial_id}
                  className="p-4 rounded-xl bg-surface-subtle border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400 text-[10px]">#{trial.trial_id}</span>
                      <span className="font-semibold text-slate-200">{trial.case_category || "Interpersonal Dispute"}</span>
                      {trial.is_demo && (
                        <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
                          Demo
                        </span>
                      )}
                    </div>
                    <div className="text-slate-300 flex items-center gap-2">
                      <span className="text-plaintiff-light font-medium">{trial.plaintiff_name}</span>
                      <span className="text-slate-400">vs</span>
                      <span className="text-defendant-light font-medium">{trial.defendant_name}</span>
                    </div>
                  </div>

                  {v && (
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-[11px] font-mono text-slate-200">
                          {v.plaintiff_liability_pct}% / {v.defendant_liability_pct}%
                        </div>
                        <div className="text-[10px] text-amber-400 font-semibold">
                          {v.status_stamp || "SHARED RESPONSIBILITY"}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/trial/${trial.trial_id}/verdict`}
                          className="px-3 py-1.5 rounded-lg bg-surface-elevated hover:bg-surface border border-surface-border text-slate-200 text-xs font-medium"
                        >
                          View Opinion
                        </Link>
                        <button
                          onClick={() => handleDelete(trial.trial_id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                          title="Delete case"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-slate-400 space-y-3">
            <History className="w-8 h-8 mx-auto text-slate-400" />
            <p>No trials recorded yet. File your first case or explore with a 1-click demo!</p>
            <Link
              href="/trial/new/plaintiff"
              className="inline-block px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
            >
              Start First Trial
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

