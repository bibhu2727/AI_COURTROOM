"use client";

import React, { useState, useEffect } from "react";
import { DEMO_SCENARIOS, DemoScenario } from "@/lib/demo-data";
import { analyzePrompt, improveCase, previewPrompts, executeTrialSync } from "@/lib/api";
import {
  TrialInput,
  AdvocateStyle,
  JudicialStyle,
  TrialDepth,
  PromptAnalysisResponse,
  JudgeVerdict,
} from "@/lib/types";
import {
  FlaskConical,
  Sparkles,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Copy,
  RotateCcw,
  ArrowRight,
  TrendingUp,
  Scale,
  Shield,
  Gavel,
  HelpCircle,
  Play,
  FileText,
  Split,
  Eye,
} from "lucide-react";
import { toast } from "sonner";

export default function PromptLabPage() {
  const [mounted, setMounted] = useState(false);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("unpaid-rent");

  // Inputs
  const [plaintiffName, setPlaintiffName] = useState("Alex Rivera");
  const [defendantName, setDefendantName] = useState("Marcus Vance");
  const [category, setCategory] = useState("Roommate conflict");
  const [grievance, setGrievance] = useState("");
  const [defendantResponse, setDefendantResponse] = useState("");
  const [evidenceText, setEvidenceText] = useState("");
  const [desiredResolution, setDesiredResolution] = useState("");

  // Controls
  const [advocateStyle, setAdvocateStyle] = useState<AdvocateStyle>("Professional");
  const [judicialStyle, setJudicialStyle] = useState<JudicialStyle>("Detailed analysis");
  const [trialDepth, setTrialDepth] = useState<TrialDepth>("Standard Trial");

  // State
  const [activeTab, setActiveTab] = useState<"analysis" | "preview" | "whatif" | "simulation">("analysis");
  const [analysisData, setAnalysisData] = useState<PromptAnalysisResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [promptPreview, setPromptPreview] = useState<any>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simVerdict, setSimVerdict] = useState<JudgeVerdict | null>(null);

  // Rewriting helper
  const [improvingParty, setImprovingParty] = useState<"plaintiff" | "defendant">("plaintiff");
  const [improvedResult, setImprovedResult] = useState<{ original: string; improved: string; rationale: string } | null>(null);
  const [isImproving, setIsImproving] = useState(false);

  // What-If Simulation
  const [whatIfFact, setWhatIfFact] = useState("What if Marcus had texted Alex two weeks in advance to agree on a travel utility discount?");
  const [whatIfVerdict, setWhatIfVerdict] = useState<JudgeVerdict | null>(null);
  const [isWhatIfRunning, setIsWhatIfRunning] = useState(false);

  useEffect(() => {
    setMounted(true);
    loadScenario("unpaid-rent");
  }, []);

  const loadScenario = (id: string) => {
    const sc = DEMO_SCENARIOS.find((s) => s.id === id);
    if (!sc) return;
    setSelectedScenarioId(id);
    setPlaintiffName(sc.data.plaintiff_name || "");
    setDefendantName(sc.data.defendant_name || "");
    setCategory(sc.data.preferences?.case_category || "Roommate conflict");
    setGrievance(sc.data.plaintiff_grievance || "");
    setDefendantResponse(sc.data.defendant_response || "");
    setEvidenceText(sc.data.evidence_text || "");
    setDesiredResolution(sc.data.desired_resolution || "");
    setImprovedResult(null);
    setSimVerdict(null);
    setWhatIfVerdict(null);
  };

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const res = await analyzePrompt(grievance, defendantResponse, evidenceText);
      setAnalysisData(res);
      setActiveTab("analysis");
      toast.success("Quality analysis completed.");
    } catch (err: any) {
      toast.error(err.message || "Analysis failed.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGeneratePreview = async () => {
    const input: TrialInput = {
      plaintiff_name: plaintiffName,
      defendant_name: defendantName,
      plaintiff_grievance: grievance,
      defendant_response: defendantResponse,
      evidence_text: evidenceText,
      preferences: {
        case_category: category as any,
        advocate_style: advocateStyle,
        judicial_style: judicialStyle,
        trial_depth: trialDepth,
      },
      consent_confirmed: true,
      disclaimer_acknowledged: true,
    };

    try {
      const res = await previewPrompts(input);
      setPromptPreview(res);
      setActiveTab("preview");
      toast.success("Prompt preview generated.");
    } catch (err: any) {
      toast.error("Unable to generate preview.");
    }
  };

  const handleImproveText = async (role: "plaintiff" | "defendant") => {
    const textToImprove = role === "plaintiff" ? grievance : defendantResponse;
    if (!textToImprove.trim()) {
      toast.error("Please enter a statement first.");
      return;
    }
    setIsImproving(true);
    setImprovingParty(role);
    try {
      const res = await improveCase(textToImprove, role);
      setImprovedResult({
        original: res.original_text,
        improved: res.improved_text,
        rationale: res.rationale,
      });
      toast.success("Case description rewritten with neutral factual framing.");
    } catch (err: any) {
      toast.error(err.message || "Rewrite failed.");
    } finally {
      setIsImproving(false);
    }
  };

  const applyImprovedText = () => {
    if (!improvedResult) return;
    if (improvingParty === "plaintiff") {
      setGrievance(improvedResult.improved);
    } else {
      setDefendantResponse(improvedResult.improved);
    }
    setImprovedResult(null);
    toast.success("Applied improved description to case!");
  };

  const handleRunSimulation = async (demoMode: boolean = true) => {
    setIsSimulating(true);
    setActiveTab("simulation");
    try {
      const input: TrialInput = {
        plaintiff_name: plaintiffName,
        defendant_name: defendantName,
        plaintiff_grievance: grievance,
        defendant_response: defendantResponse,
        evidence_text: evidenceText,
        preferences: {
          case_category: category as any,
          advocate_style: advocateStyle,
          judicial_style: judicialStyle,
          trial_depth: trialDepth,
        },
        consent_confirmed: true,
        disclaimer_acknowledged: true,
        is_demo: demoMode,
      };

      const res = await executeTrialSync(input);
      setSimVerdict(res.verdict);
      toast.success("Experiment simulation finished!");
    } catch (err: any) {
      toast.error(err.message || "Simulation failed.");
    } finally {
      setIsSimulating(false);
    }
  };

  const handleRunWhatIf = async () => {
    setIsWhatIfRunning(true);
    setActiveTab("whatif");
    try {
      const modifiedEvidence = `${evidenceText}\n\n[HYPOTHETICAL FACT ADDED IN WHAT-IF EXPERIMENT]: ${whatIfFact}`;
      const input: TrialInput = {
        plaintiff_name: plaintiffName,
        defendant_name: defendantName,
        plaintiff_grievance: grievance,
        defendant_response: `${defendantResponse}\n(Note: In this what-if scenario: ${whatIfFact})`,
        evidence_text: modifiedEvidence,
        preferences: {
          case_category: category as any,
          advocate_style: advocateStyle,
          judicial_style: judicialStyle,
          trial_depth: trialDepth,
        },
        consent_confirmed: true,
        disclaimer_acknowledged: true,
        is_demo: true,
      };

      const res = await executeTrialSync(input);
      setWhatIfVerdict(res.verdict);
      toast.success("What-If simulation completed!");
    } catch (err: any) {
      toast.error(err.message || "What-if simulation failed.");
    } finally {
      setIsWhatIfRunning(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
      {/* Top Header */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase px-2.5 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300 font-bold flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5" />
                The Prompt Lab
              </span>
              <span className="text-xs text-slate-400 font-mono">Sandbox Environment</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 font-serif mt-2">
              Experiment with Dispute Framing
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Discover how the factual precision, emotional tone, and corroboration of statements influence the arguments constructed by AI Counsel and the Presiding Judge.
            </p>
          </div>

          {/* Quick Scenario Selector */}
          <div className="flex items-center gap-2 bg-surface-subtle p-2 rounded-xl border border-surface-border">
            <span className="text-xs text-slate-400 font-medium px-2">Sample Scenario:</span>
            <select
              value={selectedScenarioId}
              onChange={(e) => loadScenario(e.target.value)}
              className="bg-surface border border-surface-border text-slate-200 text-xs rounded-lg px-3 py-1.5 outline-none focus:border-amber-500"
            >
              {DEMO_SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>{s.title}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* TWO-COLUMN LAB WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT PANEL: CASE INPUTS & CONTROLS (7 cols) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-5 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                Experimental Case Inputs
              </h2>
              <button
                onClick={() => loadScenario(selectedScenarioId)}
                className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
                title="Reset to scenario default"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Parties */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-plaintiff-light uppercase tracking-wider block mb-1">
                  Plaintiff Name
                </label>
                <input
                  type="text"
                  value={plaintiffName}
                  onChange={(e) => setPlaintiffName(e.target.value)}
                  className="w-full bg-surface-subtle border border-surface-border rounded-lg px-3 py-2 text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-defendant-light uppercase tracking-wider block mb-1">
                  Defendant Name
                </label>
                <input
                  type="text"
                  value={defendantName}
                  onChange={(e) => setDefendantName(e.target.value)}
                  className="w-full bg-surface-subtle border border-surface-border rounded-lg px-3 py-2 text-xs text-slate-100"
                />
              </div>
            </div>

            {/* Plaintiff Statement */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                  Plaintiff Narrative
                </label>
                <button
                  type="button"
                  onClick={() => handleImproveText("plaintiff")}
                  disabled={isImproving}
                  className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 font-medium"
                >
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  {isImproving && improvingParty === "plaintiff" ? "Rewriting..." : "Improve Text"}
                </button>
              </div>
              <textarea
                value={grievance}
                onChange={(e) => setGrievance(e.target.value)}
                rows={4}
                className="w-full bg-surface-subtle border border-surface-border focus:border-amber-500/60 rounded-xl p-3 text-xs text-slate-100 outline-none resize-y leading-relaxed"
              />
            </div>

            {/* Defendant Statement */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                  Defendant Narrative
                </label>
                <button
                  type="button"
                  onClick={() => handleImproveText("defendant")}
                  disabled={isImproving}
                  className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium"
                >
                  <Sparkles className="w-3 h-3 text-blue-400" />
                  {isImproving && improvingParty === "defendant" ? "Rewriting..." : "Improve Text"}
                </button>
              </div>
              <textarea
                value={defendantResponse}
                onChange={(e) => setDefendantResponse(e.target.value)}
                rows={4}
                className="w-full bg-surface-subtle border border-surface-border focus:border-amber-500/60 rounded-xl p-3 text-xs text-slate-100 outline-none resize-y leading-relaxed"
              />
            </div>

            {/* Evidence */}
            <div>
              <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mb-1">
                Documentary Exhibits / Notes
              </label>
              <textarea
                value={evidenceText}
                onChange={(e) => setEvidenceText(e.target.value)}
                rows={3}
                placeholder="Exhibits, receipts, message excerpts..."
                className="w-full bg-surface-subtle border border-surface-border focus:border-amber-500/60 rounded-xl p-3 text-xs text-slate-100 outline-none font-mono text-[11px] resize-y"
              />
            </div>

            {/* Trial Controls */}
            <div className="pt-3 border-t border-surface-border space-y-3">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider block">
                Trial Deliberation Modifiers
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Advocate Style</label>
                  <select
                    value={advocateStyle}
                    onChange={(e) => setAdvocateStyle(e.target.value as AdvocateStyle)}
                    className="w-full bg-surface-subtle border border-surface-border rounded-lg p-2 text-xs text-slate-200 outline-none"
                  >
                    <option value="Professional">Professional</option>
                    <option value="Assertive">Assertive</option>
                    <option value="Dramatic courtroom">Dramatic</option>
                    <option value="Concise">Concise</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Judicial Style</label>
                  <select
                    value={judicialStyle}
                    onChange={(e) => setJudicialStyle(e.target.value as JudicialStyle)}
                    className="w-full bg-surface-subtle border border-surface-border rounded-lg p-2 text-xs text-slate-200 outline-none"
                  >
                    <option value="Detailed analysis">Detailed</option>
                    <option value="Simple English">Simple</option>
                    <option value="Formal courtroom language">Formal</option>
                    <option value="Quick summary">Summary</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Depth</label>
                  <select
                    value={trialDepth}
                    onChange={(e) => setTrialDepth(e.target.value as TrialDepth)}
                    className="w-full bg-surface-subtle border border-surface-border rounded-lg p-2 text-xs text-slate-200 outline-none"
                  >
                    <option value="Standard Trial">Standard</option>
                    <option value="Quick Review">Quick</option>
                    <option value="Detailed Examination">Detailed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Control Buttons */}
            <div className="pt-4 border-t border-surface-border flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRunAnalysis}
                disabled={isAnalyzing}
                className="px-4 py-2 rounded-xl bg-surface-elevated hover:bg-surface border border-surface-border text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                {isAnalyzing ? "Analyzing..." : "Analyze Quality"}
              </button>

              <button
                type="button"
                onClick={handleGeneratePreview}
                className="px-4 py-2 rounded-xl bg-surface-elevated hover:bg-surface border border-surface-border text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Eye className="w-3.5 h-3.5 text-blue-400" />
                Prompt Preview
              </button>

              <button
                type="button"
                onClick={() => handleRunSimulation(true)}
                disabled={isSimulating}
                className="ml-auto px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-slate-950" />
                {isSimulating ? "Simulating..." : "Run Experiment"}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: PREVIEW, QUALITY ANALYSIS, REWRITES, WHAT-IF (5 cols) */}
        <div className="lg:col-span-6 space-y-6">
          {/* Tab Navigation */}
          <div className="bg-surface border border-surface-border rounded-2xl p-2 flex items-center gap-1">
            <button
              onClick={() => setActiveTab("analysis")}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === "analysis"
                  ? "bg-surface-elevated text-amber-300 border border-amber-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Quality Analysis
            </button>
            <button
              onClick={() => setActiveTab("preview")}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === "preview"
                  ? "bg-surface-elevated text-amber-300 border border-amber-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Prompt Preview
            </button>
            <button
              onClick={() => setActiveTab("whatif")}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === "whatif"
                  ? "bg-surface-elevated text-amber-300 border border-amber-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              What-If Simulator
            </button>
            <button
              onClick={() => setActiveTab("simulation")}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === "simulation"
                  ? "bg-surface-elevated text-amber-300 border border-amber-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Outcome Split
            </button>
          </div>

          {/* TAB 1: QUALITY ANALYSIS */}
          {activeTab === "analysis" && (
            <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-5 shadow-lg">
              <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                  Prompt Quality Analyzer
                </h3>
                <span className="text-[10px] text-slate-400 font-mono">Writing Suggestions</span>
              </div>

              {analysisData ? (
                <div className="space-y-4">
                  {/* Overall Score */}
                  <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border flex items-center justify-between">
                    <div>
                      <div className="text-xs text-slate-400 uppercase font-semibold">Overall Quality Index</div>
                      <div className="text-xs text-slate-300 mt-0.5">Based on 5 factual heuristic dimensions</div>
                    </div>
                    <div className="text-3xl font-extrabold text-amber-400 font-mono">
                      {analysisData.overall_score}/100
                    </div>
                  </div>

                  {/* 5 Dimensions */}
                  <div className="space-y-2.5">
                    {[
                      analysisData.clarity,
                      analysisData.specificity,
                      analysisData.fact_vs_opinion,
                      analysisData.evidence_completeness,
                      analysisData.bilateral_balance,
                    ].map((metric) => (
                      <div key={metric.label} className="p-3 rounded-lg bg-surface-subtle border border-surface-border text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-slate-200">{metric.label}</span>
                          <span className="font-mono text-amber-400 font-bold">{metric.score}%</span>
                        </div>
                        <p className="text-[11px] text-slate-400">{metric.feedback}</p>
                      </div>
                    ))}
                  </div>

                  {/* Recommendations */}
                  <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border space-y-2">
                    <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide block">
                      Recommendations to Strengthen Simulation:
                    </span>
                    <ul className="text-xs text-slate-300 space-y-1">
                      {analysisData.recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center space-y-3 text-slate-400 text-xs">
                  <TrendingUp className="w-8 h-8 mx-auto text-slate-400" />
                  <p>Click "Analyze Quality" to evaluate clarity, specificity, and evidence balance.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PROMPT PREVIEW */}
          {activeTab === "preview" && (
            <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4 shadow-lg">
              <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-blue-400" />
                  Live Prompt Preview
                </h3>
                <span className="text-[10px] text-slate-400 font-mono">User Context Passed to Agents</span>
              </div>

              {promptPreview ? (
                <div className="space-y-3 font-mono text-xs">
                  <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border max-h-96 overflow-y-auto whitespace-pre-wrap text-slate-300 text-[11px] leading-relaxed">
                    {promptPreview.plaintiff_advocate_prompt}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    System rules and API credentials are kept private and never exposed.
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center space-y-3 text-slate-400 text-xs">
                  <FileText className="w-8 h-8 mx-auto text-slate-400" />
                  <p>Click "Prompt Preview" to view the exact text constructed for the agents.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: WHAT-IF SIMULATOR */}
          {activeTab === "whatif" && (
            <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-5 shadow-lg">
              <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <Split className="w-4 h-4 text-purple-400" />
                    What-If Counterfactual Simulator
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Modify a hypothetical fact and observe how the responsibility distribution shifts.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wide block">
                  Introduce a Counterfactual Fact:
                </label>
                <textarea
                  value={whatIfFact}
                  onChange={(e) => setWhatIfFact(e.target.value)}
                  rows={2}
                  className="w-full bg-surface-subtle border border-surface-border rounded-xl p-3 text-xs text-slate-100 outline-none"
                />

                <button
                  onClick={handleRunWhatIf}
                  disabled={isWhatIfRunning}
                  className="w-full py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold text-xs transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  {isWhatIfRunning ? "Calculating Counterfactual..." : "Run What-If Simulation"}
                </button>
              </div>

              {whatIfVerdict && (
                <div className="pt-4 border-t border-surface-border space-y-3">
                  <div className="text-xs font-semibold text-slate-200">
                    Counterfactual Outcome Comparison:
                  </div>

                  <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono font-bold">
                      <span className="text-plaintiff-light">Plaintiff: {whatIfVerdict.plaintiff_liability_pct}%</span>
                      <span className="text-defendant-light">Defendant: {whatIfVerdict.defendant_liability_pct}%</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-surface-border overflow-hidden flex">
                      <div className="bg-plaintiff-light" style={{ width: `${whatIfVerdict.plaintiff_liability_pct}%` }} />
                      <div className="bg-defendant-light" style={{ width: `${whatIfVerdict.defendant_liability_pct}%` }} />
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 bg-surface-subtle p-3 rounded-lg border border-surface-border leading-relaxed">
                    "{whatIfVerdict.formal_charges_rendered}"
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SIMULATION OUTCOME */}
          {activeTab === "simulation" && (
            <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-5 shadow-lg">
              <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-amber-400" />
                  Experimental Verdict Outcome
                </h3>
                <span className="text-[10px] text-amber-400 font-mono uppercase px-2 py-0.5 rounded bg-amber-500/10">
                  Demo Sandbox
                </span>
              </div>

              {simVerdict ? (
                <div className="space-y-4 text-xs">
                  <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border space-y-2">
                    <div className="flex items-center justify-between font-mono font-bold text-xs">
                      <span className="text-plaintiff-light">{plaintiffName}: {simVerdict.plaintiff_liability_pct}%</span>
                      <span className="text-defendant-light">{defendantName}: {simVerdict.defendant_liability_pct}%</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-surface-border overflow-hidden flex">
                      <div className="bg-plaintiff-light" style={{ width: `${simVerdict.plaintiff_liability_pct}%` }} />
                      <div className="bg-defendant-light" style={{ width: `${simVerdict.defendant_liability_pct}%` }} />
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-400 uppercase tracking-wide block mb-1">
                      Finding:
                    </span>
                    <p className="text-slate-200 leading-relaxed bg-surface-subtle p-3 rounded-lg border border-surface-border">
                      {simVerdict.formal_charges_rendered}
                    </p>
                  </div>

                  {simVerdict.identified_fallacies && simVerdict.identified_fallacies.length > 0 && (
                    <div>
                      <span className="font-semibold text-slate-400 uppercase tracking-wide block mb-1">
                        Fallacies Identified:
                      </span>
                      <ul className="space-y-1">
                        {simVerdict.identified_fallacies.map((f, i) => (
                          <li key={i} className="text-slate-300 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-12 text-center space-y-3 text-slate-400 text-xs">
                  <Play className="w-8 h-8 mx-auto text-slate-400" />
                  <p>Click "Run Experiment" to execute the three-agent pipeline on your sandbox inputs.</p>
                </div>
              )}
            </div>
          )}

          {/* CASE IMPROVER DIFF POPUP */}
          {improvedResult && (
            <div className="bg-surface-elevated border border-amber-500/40 rounded-2xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                <h4 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Case Description Refinement
                </h4>
                <button
                  onClick={() => setImprovedResult(null)}
                  className="text-slate-400 hover:text-slate-200 text-xs"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold mb-1">Proposed Rewrite:</span>
                  <div className="p-3 rounded-lg bg-surface-subtle border border-surface-border text-slate-100 leading-relaxed">
                    {improvedResult.improved}
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200/90 leading-relaxed">
                  <strong>Why this improves the case:</strong> {improvedResult.rationale}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setImprovedResult(null)}
                  className="px-3 py-1.5 rounded-lg border border-surface-border text-slate-300 text-xs"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={applyImprovedText}
                  className="px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs"
                >
                  Apply Rewrite to Case
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

