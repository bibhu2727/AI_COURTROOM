export type CaseCategory =
  | "Friendship disagreement"
  | "Roommate conflict"
  | "Shared expenses"
  | "Borrowed property"
  | "Workplace misunderstanding"
  | "Group project disagreement"
  | "Neighbor dispute"
  | "Personal communication issue"
  | "Other low-risk interpersonal disagreement";

export type AdvocateStyle =
  | "Professional"
  | "Assertive"
  | "Dramatic courtroom"
  | "Concise";

export type JudicialStyle =
  | "Simple English"
  | "Detailed analysis"
  | "Formal courtroom language"
  | "Quick summary";

export type TrialDepth =
  | "Quick Review"
  | "Standard Trial"
  | "Detailed Examination";

export type JurisdictionMode = "Global" | "India";

export type TrialLanguage = "English" | "Hindi" | "Hinglish";

export interface TrialPreferences {
  case_category: CaseCategory;
  advocate_style: AdvocateStyle;
  judicial_style: JudicialStyle;
  trial_depth: TrialDepth;
  jurisdiction_mode?: JurisdictionMode;
  language?: TrialLanguage;
  evidence_options?: string;
  output_preferences?: string;
}

export interface PlaintiffBrief {
  case_summary: string;
  key_arguments: string[];
  evidence_support: string[];
  defendant_weaknesses: string[];
  closing_argument: string;
}

export interface DefendantBrief {
  defense_summary: string;
  counter_arguments: string[];
  plaintiff_weaknesses: string[];
  alternative_interpretations: string[];
  closing_argument: string;
}

export interface JudgeVerdict {
  plaintiff_liability_pct: number;
  defendant_liability_pct: number;
  identified_fallacies: string[];
  formal_charges_rendered: string;
  judicial_opinion_markdown: string;
  sentencing_and_restitution: string[];
  status_stamp?: string;
}

export interface TrialInput {
  plaintiff_name: string;
  defendant_name: string;
  plaintiff_grievance: string;
  defendant_response: string;
  evidence_text?: string;
  approximate_date?: string;
  desired_resolution?: string;
  preferences: TrialPreferences;
  consent_confirmed: boolean;
  disclaimer_acknowledged: boolean;
  is_demo?: boolean;
}

export interface TrialExecuteResponse {
  trial_id: string;
  status: string;
  created_at: string;
  completed_at: string;
  plaintiff_name: string;
  defendant_name: string;
  plaintiff_grievance: string;
  defendant_response: string;
  evidence_text: string;
  preferences: TrialPreferences;
  plaintiff_brief: PlaintiffBrief;
  defendant_brief: DefendantBrief;
  verdict: JudgeVerdict;
  models_used: Record<string, { provider: string; model: string }>;
  owner_token?: string;
  disclaimer: string;
  is_demo?: boolean;
}

export interface StreamEventPayload {
  trial_id?: string;
  stage?: string;
  message?: string;
  agent?: string;
  agent_key?: "plaintiff" | "defendant" | "judge" | string;
  thought?: string;
  step?: number;
  total_steps?: number;
  data?: any;
  verdict?: any;
  duration_ms?: number;
  timestamp?: string;
  plaintiff_liability_pct?: number;
  defendant_liability_pct?: number;
  error?: string;
}

export interface AgentSystemStatus {
  role: string;
  title: string;
  theme: string;
  provider: string;
  model: string;
  configured: boolean;
  base_url?: string;
}

export interface SystemStatusResponse {
  environment: string;
  dev_mode: boolean;
  duplicate_model_warning?: string | null;
  agents: AgentSystemStatus[];
}

export interface PromptQualityMetric {
  score: number;
  label: string;
  feedback: string;
}

export interface PromptAnalysisResponse {
  overall_score: number;
  clarity: PromptQualityMetric;
  specificity: PromptQualityMetric;
  fact_vs_opinion: PromptQualityMetric;
  evidence_completeness: PromptQualityMetric;
  bilateral_balance: PromptQualityMetric;
  recommendations: string[];
}

export interface CaseImprovementResponse {
  original_text: string;
  improved_text: string;
  key_changes: string[];
  rationale: string;
}

