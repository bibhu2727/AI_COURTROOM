"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getUserHistory, deleteTrial } from "@/lib/api";
import { getRecentTrials } from "@/lib/storage";
import {
  History,
  Scale,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Search,
  Filter,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";

export default function HistoryPage() {
  const [mounted, setMounted] = useState(false);
  const [trials, setTrials] = useState<any[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    const fetchHistory = async () => {
      try {
        const data = await getUserHistory();
        if (data.length > 0) {
          setTrials(data);
        } else {
          setTrials(getRecentTrials());
        }
      } catch {
        setTrials(getRecentTrials());
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const handleDelete = async (trialId: string) => {
    try {
      await deleteTrial(trialId);
      setTrials((prev) => prev.filter((t) => t.trial_id !== trialId));
      toast.success("Case permanently deleted.");
    } catch {
      setTrials((prev) => prev.filter((t) => t.trial_id !== trialId));
      toast.info("Removed case from local history.");
    }
  };

  const filtered = trials.filter((t) => {
    const matchesCat = filterCategory === "All" || t.case_category === filterCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      t.trial_id?.toLowerCase().includes(q) ||
      t.plaintiff_name?.toLowerCase().includes(q) ||
      t.defendant_name?.toLowerCase().includes(q) ||
      t.case_category?.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  if (!mounted) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
      {/* Header */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-mono uppercase text-slate-400 font-semibold">Archives</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 font-serif mt-1">
              Trial History & Case Records
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Inspect past multi-agent deliberations, review restorative checklists, or permanently remove cases from the database.
            </p>
          </div>

          <Link
            href="/trial/new/plaintiff"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all shadow-md"
          >
            Start New Trial
          </Link>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border flex items-start gap-3 text-xs text-slate-400">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <span>
          <strong>Private Authorization Scope:</strong> Archived records are bound to your secure browser owner token. They are not publicly indexed or accessible by unauthorized parties. You may delete your records at any time.
        </span>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-surface border border-surface-border rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search parties, ID, or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-subtle border border-surface-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-400 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          {["All", "Roommate conflict", "Borrowed property", "Shared expenses", "Group project disagreement"].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs whitespace-nowrap transition-colors ${
                filterCategory === cat
                  ? "bg-amber-500/15 border border-amber-500/30 text-amber-300 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Cases List */}
      <div className="space-y-3">
        {filtered.length > 0 ? (
          filtered.map((trial) => {
            const v = trial.verdict;
            return (
              <div
                key={trial.trial_id}
                className="p-5 rounded-2xl bg-surface border border-surface-border hover:border-slate-600 transition-all shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-400 text-[10px]">#{trial.trial_id}</span>
                    <span className="font-bold text-slate-100 text-sm">{trial.case_category || "Interpersonal Dispute"}</span>
                    {trial.is_demo && (
                      <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
                        Demo
                      </span>
                    )}
                  </div>
                  <div className="text-slate-300 flex items-center gap-2 text-xs">
                    <span className="text-plaintiff-light font-medium">{trial.plaintiff_name}</span>
                    <span className="text-slate-400 font-sans">versus</span>
                    <span className="text-defendant-light font-medium">{trial.defendant_name}</span>
                  </div>
                </div>

                {v && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="text-left sm:text-right space-y-1">
                      <div className="text-xs font-mono font-bold text-slate-200">
                        <span className="text-plaintiff-light">{v.plaintiff_liability_pct}%</span>
                        <span className="text-slate-400 mx-1">/</span>
                        <span className="text-defendant-light">{v.defendant_liability_pct}%</span>
                      </div>
                      <div className="text-[10px] uppercase font-mono font-semibold text-amber-400">
                        {v.status_stamp || "SHARED RESPONSIBILITY"}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/trial/${trial.trial_id}/verdict`}
                        className="px-3.5 py-1.5 rounded-lg bg-surface-elevated hover:bg-surface border border-surface-border text-slate-200 font-medium text-xs flex items-center gap-1 transition-colors"
                      >
                        <Scale className="w-3.5 h-3.5 text-amber-400" />
                        Verdict
                      </Link>

                      <Link
                        href={`/trial/${trial.trial_id}/arguments`}
                        className="px-3.5 py-1.5 rounded-lg bg-surface-elevated hover:bg-surface border border-surface-border text-slate-200 font-medium text-xs flex items-center gap-1 transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                        Arguments
                      </Link>

                      <button
                        onClick={() => handleDelete(trial.trial_id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                        title="Delete from records"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="py-16 text-center text-xs text-slate-400 bg-surface border border-surface-border rounded-2xl space-y-3">
            <History className="w-10 h-10 mx-auto text-slate-400" />
            <p>No archived trials match your search filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}

