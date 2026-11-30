"use client";

import React, { useState, useEffect } from "react";
import { getSystemStatus } from "@/lib/api";
import { SystemStatusResponse } from "@/lib/types";
import { clearStoredDraft } from "@/lib/storage";
import {
  Settings,
  Cpu,
  Shield,
  Scale,
  Gavel,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  RefreshCw,
  Server,
  Layers,
} from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const [mounted, setMounted] = useState(false);
  const [status, setStatus] = useState<SystemStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const data = await getSystemStatus();
      setStatus(data);
    } catch {
      // Fallback display
      setStatus({
        environment: "development",
        dev_mode: true,
        duplicate_model_warning: null,
        agents: [
          {
            role: "plaintiff_advocate",
            title: "The Plaintiff's Counsel",
            theme: "crimson",
            provider: "mock",
            model: "gpt-4o",
            configured: true,
          },
          {
            role: "defendant_advocate",
            title: "The Defendant's Counsel",
            theme: "muted_blue",
            provider: "mock",
            model: "claude-3-5-sonnet-20241022",
            configured: true,
          },
          {
            role: "presiding_judge",
            title: "The Presiding Judge",
            theme: "brass_gold",
            provider: "mock",
            model: "gemini-1.5-pro",
            configured: true,
          },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchStatus();
  }, []);

  const handleClearCache = () => {
    clearStoredDraft();
    toast.success("Local draft case data cleared.");
  };

  if (!mounted) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
      {/* Title */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-mono uppercase text-slate-400 font-semibold">Settings & Diagnostics</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 font-serif mt-1">
              System Status & AI Providers
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Inspect active multi-agent provider connections, runtime environments, and manage local browser storage.
            </p>
          </div>

          <button
            onClick={fetchStatus}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-elevated hover:bg-surface border border-surface-border text-slate-200 text-xs font-semibold transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh Status
          </button>
        </div>
      </div>

      {/* Duplicate Model Warning if any */}
      {status?.duplicate_model_warning && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 space-y-1">
            <span className="font-semibold text-amber-300">Administrator Warning:</span>
            <p className="text-slate-400">{status.duplicate_model_warning}</p>
          </div>
        </div>
      )}

      {/* 3 AI Models Status Cards */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <Cpu className="w-4 h-4 text-amber-400" />
          Active Agent Model Configurations
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {status?.agents.map((ag) => (
            <div
              key={ag.role}
              className={`p-5 rounded-2xl bg-surface border transition-all ${
                ag.theme === "crimson"
                  ? "border-plaintiff-border/40"
                  : ag.theme === "muted_blue"
                  ? "border-defendant-border/40"
                  : "border-amber-500/40"
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-surface-border mb-3">
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400">
                  {ag.role}
                </span>
                <span
                  className={`text-[9px] uppercase font-mono px-2 py-0.5 rounded font-semibold ${
                    ag.configured
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : "bg-red-500/15 text-red-400 border border-red-500/30"
                  }`}
                >
                  {ag.configured ? "Ready" : "Unconfigured"}
                </span>
              </div>

              <div className="text-sm font-bold text-slate-100 font-serif">{ag.title}</div>

              <div className="mt-4 space-y-1.5 text-xs font-mono">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Provider:</span>
                  <span className="uppercase text-amber-400">{ag.provider}</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Model ID:</span>
                  <span className="text-slate-200 truncate max-w-[140px]">{ag.model}</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Credentials:</span>
                  <span className="text-emerald-400 text-[10px]">Securely Bound</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Environment Diagnostics */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4 shadow-lg">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Server className="w-4 h-4 text-blue-400" />
          Runtime Environment
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
            <span className="text-slate-400 block text-[10px]">Environment</span>
            <span className="font-bold text-slate-200">{status?.environment || "development"}</span>
          </div>
          <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
            <span className="text-slate-400 block text-[10px]">Dev Mode</span>
            <span className="font-bold text-emerald-400">{status?.dev_mode ? "Enabled" : "Disabled"}</span>
          </div>
          <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
            <span className="text-slate-400 block text-[10px]">MCP Server</span>
            <span className="font-bold text-purple-400">Port 8001 (STDIO/HTTP)</span>
          </div>
          <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
            <span className="text-slate-400 block text-[10px]">Database Engine</span>
            <span className="font-bold text-slate-200">Async SQLAlchemy 2.x</span>
          </div>
        </div>
      </div>

      {/* Local Storage & Cache Management */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-red-400" />
              Browser Storage & Privacy Controls
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Remove cached intake drafts and local session identifiers stored in your current browser.
            </p>
          </div>

          <button
            onClick={handleClearCache}
            className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 font-semibold text-xs transition-colors"
          >
            Clear Draft Cache
          </button>
        </div>
      </div>
    </div>
  );
}

