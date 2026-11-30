"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { streamTrialExecution } from "@/lib/api";
import { getStoredDraft, addRecentTrial } from "@/lib/storage";
import {
  StreamEventPayload,
  PlaintiffBrief,
  DefendantBrief,
  JudgeVerdict,
  TrialInput,
} from "@/lib/types";
import {
  Gavel,
  Shield,
  Scale,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Clock,
  Sparkles,
  RefreshCw,
  Terminal,
  Activity,
  Cpu,
  Volume2,
  VolumeX,
  FileText,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

type ActiveAgentType = "none" | "plaintiff" | "defendant" | "judge";

interface AgentThoughtState {
  currentThought: string;
  step: number;
  totalSteps: number;
  history: string[];
}

export default function LiveCourtroomPage() {
  const params = useParams();
  const router = useRouter();
  const trialId = params?.trialId as string;
  const [resolvedTrialId, setResolvedTrialId] = useState<string>(trialId);

  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<string>("trial_started");
  const [activeAgent, setActiveAgent] = useState<ActiveAgentType>("none");
  const [statusMessage, setStatusMessage] = useState<string>("Convening the multi-agent tribunal...");
  const [plaintiffBrief, setPlaintiffBrief] = useState<PlaintiffBrief | null>(null);
  const [defendantBrief, setDefendantBrief] = useState<DefendantBrief | null>(null);
  const [verdict, setVerdict] = useState<JudgeVerdict | null>(null);
  const [logMessages, setLogMessages] = useState<{ time: string; text: string; role?: string }[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [errorState, setErrorState] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<"all" | "plaintiff" | "defendant" | "judge">("all");

  // Agent thinking states
  const [agentThoughts, setAgentThoughts] = useState<Record<"plaintiff" | "defendant" | "judge", AgentThoughtState>>({
    plaintiff: { currentThought: "Examining complainant's grievance...", step: 1, totalSteps: 5, history: [] },
    defendant: { currentThought: "Standby awaiting Plaintiff Brief...", step: 0, totalSteps: 5, history: [] },
    judge: { currentThought: "Awaiting unified proceedings...", step: 0, totalSteps: 5, history: [] },
  });

  const logsContainerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Synthesize sound effects using Web Audio API
  const playGavelSound = () => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {
      // Audio autoplay policy fallback
    }
  };

  const playChimeSound = () => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {
      // Audio policy fallback
    }
  };

  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logMessages]);

  // Elapsed stopwatch timer
  useEffect(() => {
    if (!isCompleted && !errorState) {
      timerRef.current = setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isCompleted, errorState]);

  useEffect(() => {
    setMounted(true);
    const draft = getStoredDraft();
    if (!draft.plaintiff_name || !draft.defendant_name) {
      toast.error("No active trial draft found. Redirecting to case filing...");
      router.push("/trial/new/plaintiff");
      return;
    }

    addLog("Tribunal convened. Establishing secure agent connections...", "system");

    // Initiate real Server-Sent Events stream from backend
    let cleanupStream: (() => void) | null = null;

    const startStreaming = async () => {
      try {
        cleanupStream = await streamTrialExecution(
          draft,
          (eventName, payload) => {
            handleEvent(eventName, payload);
          },
          (err) => {
            console.error("Stream error:", err);
            setErrorState(err.message || "Execution encountered an unexpected network disruption.");
            setStatusMessage("Courtroom proceedings interrupted.");
            toast.error("Stream disconnected. Check system status or retry.");
          },
          () => {
            console.log("Stream completed.");
          }
        );
      } catch (err: any) {
        console.error("Failed to connect to trial stream:", err);
        setErrorState(err.message);
      }
    };

    startStreaming();

    return () => {
      if (cleanupStream) cleanupStream();
    };
  }, [trialId, router]);

  const addLog = (text: string, role: string = "system") => {
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setLogMessages((prev) => [...prev, { time, text, role }]);
  };

  const handleEvent = (eventName: string, payload: StreamEventPayload) => {
    setStage(eventName);
    if (payload.trial_id) {
      setResolvedTrialId(payload.trial_id);
    }

    if (eventName === "agent_thinking") {
      const key = payload.agent_key as "plaintiff" | "defendant" | "judge";
      const thoughtText = payload.thought || "";
      if (key && thoughtText) {
        setAgentThoughts((prev) => ({
          ...prev,
          [key]: {
            currentThought: thoughtText,
            step: payload.step || prev[key].step + 1,
            totalSteps: payload.total_steps || prev[key].totalSteps,
            history: [...prev[key].history, thoughtText],
          },
        }));
        setStatusMessage(`${payload.agent || "AI Agent"}: ${thoughtText}`);
        addLog(thoughtText, key);
        playChimeSound();
      }
    } else if (eventName === "trial_started") {
      setStatusMessage("Case filings submitted. Initializing immutable session state...");
      addLog("Trial record initialized with immutable Pydantic session state.", "system");
    } else if (eventName === "case_validated") {
      setStatusMessage("Intake verified. Transferring file to Plaintiff's Counsel...");
      addLog("Safety verification passed. No high-risk allegations identified.", "system");
    } else if (eventName === "plaintiff_started") {
      setActiveAgent("plaintiff");
      setStatusMessage(payload.message || "Plaintiff's Counsel is formulating arguments...");
      addLog("Plaintiff's Counsel (Agent 01 - Crimson) began brief examination.", "plaintiff");
      playGavelSound();
    } else if (eventName === "plaintiff_completed") {
      setActiveAgent("none");
      if (payload.data) {
        setPlaintiffBrief(payload.data as PlaintiffBrief);
      }
      addLog(`Plaintiff brief filed (${payload.duration_ms || 0}ms). Key claims registered.`, "plaintiff");
      playChimeSound();
    } else if (eventName === "defendant_started") {
      setActiveAgent("defendant");
      setStatusMessage(payload.message || "Defendant's Counsel is analyzing the complaint...");
      addLog("Defendant's Counsel (Agent 02 - Muted Blue) received Plaintiff Brief.", "defendant");
      playGavelSound();
    } else if (eventName === "defendant_completed") {
      setActiveAgent("none");
      if (payload.data) {
        setDefendantBrief(payload.data as DefendantBrief);
      }
      addLog(`Defendant counter-brief filed (${payload.duration_ms || 0}ms). Defense submitted.`, "defendant");
      playChimeSound();
    } else if (eventName === "judge_started") {
      setActiveAgent("judge");
      setStatusMessage(payload.message || "The Presiding Judge is reviewing the unified record...");
      addLog("The Presiding Judge (Agent 03 - Gold) reviewing unified proceedings.", "judge");
      playGavelSound();
    } else if (eventName === "judge_completed") {
      if (payload.data) {
        setVerdict(payload.data as JudgeVerdict);
      }
      addLog(`Simulated verdict rendered (${payload.duration_ms || 0}ms).`, "judge");
      playGavelSound();
    } else if (eventName === "verdict_validated") {
      setStatusMessage("Validating responsibility allocations and restorative schema...");
      addLog("Verdict percentage summation verified: Plaintiff + Defendant = 100%.", "system");
    } else if (eventName === "trial_archived" || eventName === "trial_completed") {
      setActiveAgent("none");
      setIsCompleted(true);
      setStatusMessage("Trial completed and archived successfully.");
      addLog("Case archived securely in database.", "system");

      const draft = getStoredDraft();
      const finalId = payload.trial_id || resolvedTrialId || trialId;
      addRecentTrial({
        trial_id: finalId,
        plaintiff_name: draft.plaintiff_name,
        defendant_name: draft.defendant_name,
        case_category: draft.preferences?.case_category,
        created_at: new Date().toISOString(),
        status: "COMPLETED",
        verdict: payload.data?.verdict || payload.verdict || payload.data,
      });

      toast.success("Verdict Rendered! Ready to view judicial opinion.");
    } else if (eventName === "trial_failed") {
      setErrorState(payload.message || payload.error || "Simulation terminated.");
      setStatusMessage("Simulation stopped.");
      addLog(`Execution stopped: ${payload.message || payload.error}`, "error");
      toast.error(payload.message || "Simulation halted.");
    }
  };

  const filteredLogs = logMessages.filter((log) => {
    if (selectedFilter === "all") return true;
    return log.role === selectedFilter;
  });

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (!mounted) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
      {/* Top Courtroom Banner */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-surface-subtle border border-surface-border text-amber-400 font-semibold">
              Live Simulation Chamber
            </span>
            <span className="text-xs text-slate-400 font-mono">Case #{resolvedTrialId}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 font-serif mt-1">
            The Digital Courtroom in Session
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Three independent AI minds examining claims, generating briefs, and rendering verdict in real time.
          </p>
        </div>

        {/* Stopwatch & Audio controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-surface-subtle px-3 py-2 rounded-xl border border-surface-border font-mono text-xs text-slate-200">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Elapsed: {formatTimer(elapsedSec)}</span>
          </div>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? "Mute audio cues" : "Enable audio cues"}
            className="p-2 rounded-xl bg-surface-subtle hover:bg-surface border border-surface-border text-slate-300 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          {/* Current status badge */}
          <div className="flex items-center gap-2 bg-surface-subtle px-3.5 py-2 rounded-xl border border-surface-border max-w-xs truncate">
            {!isCompleted && !errorState && (
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping shrink-0" />
            )}
            {isCompleted && (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            {errorState && (
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span className="text-xs font-medium text-slate-200 truncate">{statusMessage}</span>
          </div>
        </div>
      </div>

      {/* 5-Stage Visual Progress Bar */}
      <div className="bg-surface/80 border border-surface-border rounded-xl p-3 shadow-sm grid grid-cols-5 gap-2 text-center text-[11px] font-mono">
        <div className={`p-1.5 rounded-lg border transition-all ${stage === "trial_started" || stage === "case_validated" ? "bg-amber-500/10 border-amber-500/40 text-amber-300 font-bold" : "bg-surface-subtle/40 border-surface-border/40 text-slate-400"}`}>
          1. Intake Check
        </div>
        <div className={`p-1.5 rounded-lg border transition-all ${activeAgent === "plaintiff" ? "bg-plaintiff/20 border-plaintiff-light text-plaintiff-light font-bold animate-pulse" : plaintiffBrief ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400" : "bg-surface-subtle/40 border-surface-border/40 text-slate-400"}`}>
          2. Plaintiff Counsel
        </div>
        <div className={`p-1.5 rounded-lg border transition-all ${activeAgent === "defendant" ? "bg-defendant/20 border-defendant-light text-defendant-light font-bold animate-pulse" : defendantBrief ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400" : "bg-surface-subtle/40 border-surface-border/40 text-slate-400"}`}>
          3. Defendant Counsel
        </div>
        <div className={`p-1.5 rounded-lg border transition-all ${activeAgent === "judge" ? "bg-amber-500/20 border-amber-400 text-amber-300 font-bold animate-pulse" : verdict ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400" : "bg-surface-subtle/40 border-surface-border/40 text-slate-400"}`}>
          4. Judicial Opinion
        </div>
        <div className={`p-1.5 rounded-lg border transition-all ${isCompleted ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold" : "bg-surface-subtle/40 border-surface-border/40 text-slate-400"}`}>
          5. Final Decree
        </div>
      </div>

      {/* THREE AGENT PANELS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* AGENT 01: PLAINTIFF ADVOCATE */}
        <div
          className={`relative rounded-2xl border transition-all duration-300 p-6 flex flex-col justify-between ${
            activeAgent === "plaintiff"
              ? "bg-surface-elevated border-plaintiff-light shadow-xl ring-2 ring-plaintiff/40 glow-plaintiff"
              : plaintiffBrief
              ? "bg-surface border-surface-border"
              : "bg-surface-subtle/50 border-surface-border/60 opacity-80"
          }`}
        >
          {/* Active scanning line effect */}
          {activeAgent === "plaintiff" && (
            <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
              <div className="w-full h-1 bg-gradient-to-r from-transparent via-plaintiff-light to-transparent animate-scan" />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between pb-4 border-b border-surface-border mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    activeAgent === "plaintiff"
                      ? "bg-plaintiff text-slate-100 shadow-md animate-pulse"
                      : "bg-plaintiff-subtle text-plaintiff-light"
                  }`}
                >
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-plaintiff-light font-bold">
                    Agent 01 • Partisan
                  </div>
                  <h3 className="text-base font-bold text-slate-100">The Plaintiff's Counsel</h3>
                </div>
              </div>

              {/* Status pill */}
              <span
                className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded font-semibold ${
                  activeAgent === "plaintiff"
                    ? "bg-plaintiff/20 text-plaintiff-light border border-plaintiff/40 animate-pulse"
                    : plaintiffBrief
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                    : "bg-surface-subtle text-slate-400"
                }`}
              >
                {activeAgent === "plaintiff" ? `Thinking (${agentThoughts.plaintiff.step}/${agentThoughts.plaintiff.totalSteps})` : plaintiffBrief ? "Brief Filed" : "Standby"}
              </span>
            </div>

            {/* LIVE DELIBERATION STREAM */}
            {activeAgent === "plaintiff" && (
              <div className="my-4 space-y-3">
                <div className="p-3.5 rounded-xl bg-surface-subtle border border-plaintiff-light/30 shadow-inner space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-plaintiff-light">
                    <span className="flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 animate-spin" />
                      Live Reasoning Stream
                    </span>
                    <span>Step {agentThoughts.plaintiff.step} of {agentThoughts.plaintiff.totalSteps}</span>
                  </div>

                  {/* Thought progress bar */}
                  <div className="w-full h-1 bg-surface-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-plaintiff-light transition-all duration-300"
                      style={{ width: `${Math.min(100, (agentThoughts.plaintiff.step / agentThoughts.plaintiff.totalSteps) * 100)}%` }}
                    />
                  </div>

                  <p className="text-xs text-slate-100 font-mono leading-relaxed pt-1">
                    <span className="text-plaintiff-light font-bold mr-1">&gt;</span>
                    {agentThoughts.plaintiff.currentThought}
                    <span className="inline-block w-1.5 h-3.5 bg-plaintiff-light ml-1 animate-pulse align-middle" />
                  </p>
                </div>
              </div>
            )}

            {/* Completed brief view */}
            {plaintiffBrief && (
              <div className="space-y-3 text-xs mt-2">
                <p className="text-slate-200 line-clamp-3 leading-relaxed bg-surface-subtle p-3 rounded-lg border border-surface-border">
                  "{plaintiffBrief.case_summary}"
                </p>
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Key Arguments Filed:</span>
                  <ul className="mt-1 space-y-1">
                    {plaintiffBrief.key_arguments.slice(0, 2).map((arg, idx) => (
                      <li key={idx} className="text-slate-200 truncate flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-plaintiff-light shrink-0" />
                        {arg}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {!activeAgent && !plaintiffBrief && (
              <div className="py-8 text-center text-xs text-slate-400">
                Awaiting tribunal commencement signal...
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-surface-border text-[11px] text-slate-400 font-mono flex items-center justify-between">
            <span>Focus: Maximum Partisan Advocacy</span>
            <span className="text-slate-400">Groq • Qwen 27B</span>
          </div>
        </div>

        {/* AGENT 03: PRESIDING JUDGE (CENTER - BRASS / GOLD) */}
        <div
          className={`relative rounded-2xl border transition-all duration-300 p-6 flex flex-col justify-between ${
            activeAgent === "judge"
              ? "bg-surface-elevated border-judge-light shadow-xl ring-2 ring-judge/40 glow-judge"
              : verdict
              ? "bg-surface border-amber-500/40"
              : "bg-surface-subtle/50 border-surface-border/60 opacity-80"
          }`}
        >
          {/* Active scanning line effect */}
          {activeAgent === "judge" && (
            <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
              <div className="w-full h-1 bg-gradient-to-r from-transparent via-judge-light to-transparent animate-scan" />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between pb-4 border-b border-surface-border mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    activeAgent === "judge"
                      ? "bg-judge-light text-slate-950 shadow-md animate-pulse"
                      : "bg-judge-subtle text-amber-300"
                  }`}
                >
                  <Gavel className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                    Agent 03 • Neutral
                  </div>
                  <h3 className="text-base font-bold text-slate-100">The Presiding Judge</h3>
                </div>
              </div>

              {/* Status pill */}
              <span
                className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded font-semibold ${
                  activeAgent === "judge"
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse"
                    : verdict
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                    : "bg-surface-subtle text-slate-400"
                }`}
              >
                {activeAgent === "judge" ? `Adjudicating (${agentThoughts.judge.step}/${agentThoughts.judge.totalSteps})` : verdict ? "Verdict Signed" : "Standby"}
              </span>
            </div>

            {/* LIVE DELIBERATION STREAM */}
            {activeAgent === "judge" && (
              <div className="my-4 space-y-3">
                <div className="p-3.5 rounded-xl bg-surface-subtle border border-amber-500/30 shadow-inner space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-amber-300">
                    <span className="flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 animate-spin" />
                      Judicial Chambers Feed
                    </span>
                    <span>Step {agentThoughts.judge.step} of {agentThoughts.judge.totalSteps}</span>
                  </div>

                  {/* Thought progress bar */}
                  <div className="w-full h-1 bg-surface-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all duration-300"
                      style={{ width: `${Math.min(100, (agentThoughts.judge.step / agentThoughts.judge.totalSteps) * 100)}%` }}
                    />
                  </div>

                  <p className="text-xs text-slate-100 font-mono leading-relaxed pt-1">
                    <span className="text-amber-400 font-bold mr-1">&gt;</span>
                    {agentThoughts.judge.currentThought}
                    <span className="inline-block w-1.5 h-3.5 bg-amber-400 ml-1 animate-pulse align-middle" />
                  </p>
                </div>
              </div>
            )}

            {verdict && (
              <div className="space-y-4 text-xs mt-2">
                {/* Visual responsibility distribution */}
                <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-plaintiff-light">Plaintiff: {verdict.plaintiff_liability_pct}%</span>
                    <span className="text-defendant-light">Defendant: {verdict.defendant_liability_pct}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-surface-border overflow-hidden flex">
                    <div
                      className="bg-plaintiff-light transition-all duration-1000"
                      style={{ width: `${verdict.plaintiff_liability_pct}%` }}
                    />
                    <div
                      className="bg-defendant-light transition-all duration-1000"
                      style={{ width: `${verdict.defendant_liability_pct}%` }}
                    />
                  </div>
                </div>

                <p className="text-slate-200 line-clamp-3 leading-relaxed">
                  {verdict.formal_charges_rendered}
                </p>
              </div>
            )}

            {!activeAgent && !verdict && (
              <div className="py-8 text-center text-xs text-slate-400">
                Awaiting advocate arguments before adjudication...
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-surface-border text-[11px] text-slate-400 font-mono flex items-center justify-between">
            <span>Criteria: Facts & Proportionality</span>
            <span className="text-slate-400">OpenRouter • GPT-4o-mini</span>
          </div>
        </div>

        {/* AGENT 02: DEFENDANT ADVOCATE */}
        <div
          className={`relative rounded-2xl border transition-all duration-300 p-6 flex flex-col justify-between ${
            activeAgent === "defendant"
              ? "bg-surface-elevated border-defendant-light shadow-xl ring-2 ring-defendant/40 glow-defendant"
              : defendantBrief
              ? "bg-surface border-surface-border"
              : "bg-surface-subtle/50 border-surface-border/60 opacity-80"
          }`}
        >
          {/* Active scanning line effect */}
          {activeAgent === "defendant" && (
            <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
              <div className="w-full h-1 bg-gradient-to-r from-transparent via-defendant-light to-transparent animate-scan" />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between pb-4 border-b border-surface-border mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    activeAgent === "defendant"
                      ? "bg-defendant text-slate-100 shadow-md animate-pulse"
                      : "bg-defendant-subtle text-defendant-light"
                  }`}
                >
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-defendant-light font-bold">
                    Agent 02 • Defensive
                  </div>
                  <h3 className="text-base font-bold text-slate-100">The Defendant's Counsel</h3>
                </div>
              </div>

              {/* Status pill */}
              <span
                className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded font-semibold ${
                  activeAgent === "defendant"
                    ? "bg-defendant/20 text-defendant-light border border-defendant/40 animate-pulse"
                    : defendantBrief
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                    : "bg-surface-subtle text-slate-400"
                }`}
              >
                {activeAgent === "defendant" ? `Dismantling (${agentThoughts.defendant.step}/${agentThoughts.defendant.totalSteps})` : defendantBrief ? "Brief Filed" : "Standby"}
              </span>
            </div>

            {/* LIVE DELIBERATION STREAM */}
            {activeAgent === "defendant" && (
              <div className="my-4 space-y-3">
                <div className="p-3.5 rounded-xl bg-surface-subtle border border-defendant-light/30 shadow-inner space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-defendant-light">
                    <span className="flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 animate-spin" />
                      Live Rebuttal Stream
                    </span>
                    <span>Step {agentThoughts.defendant.step} of {agentThoughts.defendant.totalSteps}</span>
                  </div>

                  {/* Thought progress bar */}
                  <div className="w-full h-1 bg-surface-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-defendant-light transition-all duration-300"
                      style={{ width: `${Math.min(100, (agentThoughts.defendant.step / agentThoughts.defendant.totalSteps) * 100)}%` }}
                    />
                  </div>

                  <p className="text-xs text-slate-100 font-mono leading-relaxed pt-1">
                    <span className="text-defendant-light font-bold mr-1">&gt;</span>
                    {agentThoughts.defendant.currentThought}
                    <span className="inline-block w-1.5 h-3.5 bg-defendant-light ml-1 animate-pulse align-middle" />
                  </p>
                </div>
              </div>
            )}

            {defendantBrief && (
              <div className="space-y-3 text-xs mt-2">
                <p className="text-slate-200 line-clamp-3 leading-relaxed bg-surface-subtle p-3 rounded-lg border border-surface-border">
                  "{defendantBrief.defense_summary}"
                </p>
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Key Rebuttals Filed:</span>
                  <ul className="mt-1 space-y-1">
                    {defendantBrief.counter_arguments.slice(0, 2).map((arg, idx) => (
                      <li key={idx} className="text-slate-200 truncate flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-defendant-light shrink-0" />
                        {arg}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {!activeAgent && !defendantBrief && (
              <div className="py-8 text-center text-xs text-slate-400">
                Awaiting Plaintiff's Counsel submission before cross-examination...
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-surface-border text-[11px] text-slate-400 font-mono flex items-center justify-between">
            <span>Focus: Rebuttal & Alternative Interpretations</span>
            <span className="text-slate-400">Groq • GPT-OSS 120B</span>
          </div>
        </div>
      </div>

      {/* Live Proceedings Log & Completed CTA */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-slate-100">Live Courtroom Proceedings & Thought Telemetry</h3>
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-1 bg-surface-subtle p-1 rounded-xl border border-surface-border text-[11px] font-mono">
            <button
              onClick={() => setSelectedFilter("all")}
              className={`px-2.5 py-1 rounded-lg transition-colors ${selectedFilter === "all" ? "bg-amber-500/20 text-amber-300 font-bold" : "text-slate-400 hover:text-slate-200"}`}
            >
              All Logs
            </button>
            <button
              onClick={() => setSelectedFilter("plaintiff")}
              className={`px-2.5 py-1 rounded-lg transition-colors ${selectedFilter === "plaintiff" ? "bg-plaintiff/20 text-plaintiff-light font-bold" : "text-slate-400 hover:text-slate-200"}`}
            >
              Plaintiff
            </button>
            <button
              onClick={() => setSelectedFilter("defendant")}
              className={`px-2.5 py-1 rounded-lg transition-colors ${selectedFilter === "defendant" ? "bg-defendant/20 text-defendant-light font-bold" : "text-slate-400 hover:text-slate-200"}`}
            >
              Defendant
            </button>
            <button
              onClick={() => setSelectedFilter("judge")}
              className={`px-2.5 py-1 rounded-lg transition-colors ${selectedFilter === "judge" ? "bg-amber-500/20 text-amber-300 font-bold" : "text-slate-400 hover:text-slate-200"}`}
            >
              Judge
            </button>
          </div>
        </div>

        <div ref={logsContainerRef} className="bg-surface-subtle border border-surface-border rounded-xl p-4 max-h-56 overflow-y-auto font-mono text-xs space-y-2">
          {filteredLogs.map((log, idx) => (
            <div key={idx} className="flex items-start gap-2 leading-relaxed">
              <span className="text-slate-400 shrink-0">[{log.time}]</span>
              <span
                className={
                  log.role === "plaintiff"
                    ? "text-plaintiff-light font-medium"
                    : log.role === "defendant"
                    ? "text-defendant-light font-medium"
                    : log.role === "judge"
                    ? "text-amber-300 font-medium"
                    : log.role === "error"
                    ? "text-red-400 font-medium"
                    : "text-slate-300"
                }
              >
                {log.role && log.role !== "system" && log.role !== "error" && (
                  <span className="uppercase text-[10px] mr-1.5 px-1 py-0.2 rounded bg-surface border border-surface-border">
                    {log.role}
                  </span>
                )}
                {log.text}
              </span>
            </div>
          ))}
        </div>

        {/* Completion Bar */}
        {isCompleted && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-surface-border bg-emerald-500/5 -mx-6 -mb-6 p-6 rounded-b-2xl"
          >
            <div className="flex items-center gap-3 text-xs text-emerald-300 font-medium">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-slate-100 text-sm">Verdict Rendered in {elapsedSec}s</p>
                <p className="text-slate-400 text-xs">All three independent models have delivered their arguments and opinions.</p>
              </div>
            </div>

            <button
              onClick={() => router.push(`/trial/${resolvedTrialId}/verdict`)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-amber-500/20 active:scale-95 shrink-0"
            >
              Examine Final Judicial Opinion
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Error / Retry Bar */}
        {errorState && (
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-surface-border">
            <div className="flex items-center gap-2 text-xs text-red-400">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorState}</span>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-elevated border border-surface-border text-slate-200 text-xs font-semibold hover:bg-surface"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reconnect Stream
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
