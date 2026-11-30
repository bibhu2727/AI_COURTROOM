import { TrialInput, TrialPreferences } from "./types";

const DRAFT_KEY = "ai_courtroom_trial_draft";
const TOKEN_KEY = "ai_courtroom_owner_token";
const RECENT_TRIALS_KEY = "ai_courtroom_recent_trials";

export const defaultPreferences: TrialPreferences = {
  case_category: "Roommate conflict",
  advocate_style: "Professional",
  judicial_style: "Detailed analysis",
  trial_depth: "Standard Trial",
  jurisdiction_mode: "Global",
  language: "English",
  evidence_options: "Include written evidence",
  output_preferences: "Full trial transcript",
};

export const defaultDraft: TrialInput = {
  plaintiff_name: "",
  defendant_name: "",
  plaintiff_grievance: "",
  defendant_response: "",
  evidence_text: "",
  approximate_date: "",
  desired_resolution: "",
  preferences: defaultPreferences,
  consent_confirmed: true,
  disclaimer_acknowledged: true,
  is_demo: false,
};

export function getStoredDraft(): TrialInput {
  if (typeof window === "undefined") return defaultDraft;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return defaultDraft;
    return { ...defaultDraft, ...JSON.parse(raw) };
  } catch {
    return defaultDraft;
  }
}

export function saveStoredDraft(data: Partial<TrialInput>): void {
  if (typeof window === "undefined") return;
  try {
    const current = getStoredDraft();
    const updated = { ...current, ...data };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Failed to save draft:", err);
  }
}

export function clearStoredDraft(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(DRAFT_KEY);
}

export function getStoredOwnerToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function saveStoredOwnerToken(token: string): void {
  if (typeof window === "undefined" || !token) return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function getRecentTrials(): any[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_TRIALS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addRecentTrial(trial: any): void {
  if (typeof window === "undefined" || !trial?.trial_id) return;
  try {
    const list = getRecentTrials();
    const filtered = list.filter((t: any) => t.trial_id !== trial.trial_id);
    filtered.unshift(trial);
    localStorage.setItem(RECENT_TRIALS_KEY, JSON.stringify(filtered.slice(0, 20)));
  } catch (err) {
    console.error("Failed to store recent trial:", err);
  }
}

