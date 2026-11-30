import {
  TrialInput,
  TrialExecuteResponse,
  SystemStatusResponse,
  PromptAnalysisResponse,
  CaseImprovementResponse,
  StreamEventPayload,
} from "./types";
import { getStoredOwnerToken, saveStoredOwnerToken } from "./storage";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = getStoredOwnerToken();
  if (token) {
    headers["X-Trial-Owner-Token"] = token;
  }
  return headers;
}

export async function executeTrialSync(input: TrialInput): Promise<TrialExecuteResponse> {
  const res = await fetch(`${API_BASE}/trial/execute`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail?.message || errorData.detail || `Server error (${res.status})`);
  }

  const data: TrialExecuteResponse = await res.json();
  if (data.owner_token) {
    saveStoredOwnerToken(data.owner_token);
  }
  return data;
}

export async function streamTrialExecution(
  input: TrialInput,
  onEvent: (event: string, payload: StreamEventPayload) => void,
  onError: (err: any) => void,
  onComplete: () => void
): Promise<() => void> {
  const controller = new AbortController();

  (async () => {
    try {
      const response = await fetch(`${API_BASE}/trials/stream`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(input),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail?.message || errorData.detail || `Stream error: HTTP ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Unable to read streaming response from server.");
      }

      const decoder = new TextDecoder();
      let buffer = "";

      const processBlock = (block: string): boolean => {
        if (!block.trim()) return false;
        let eventType = "message";
        const dataLines: string[] = [];

        for (const line of block.split("\n")) {
          if (line.startsWith("event:")) {
            eventType = line.slice(6).trim();
          } else if (line.startsWith("data:")) {
            dataLines.push(line.slice(5).trim());
          }
        }

        const dataText = dataLines.join("\n");
        if (dataText) {
          try {
            const parsed = JSON.parse(dataText);
            if (parsed.owner_token) {
              saveStoredOwnerToken(parsed.owner_token);
            }
            onEvent(eventType, parsed);
            if (eventType === "trial_completed" || eventType === "trial_failed") {
              onComplete();
              return true;
            }
          } catch (jsonErr) {
            console.warn("Failed to parse SSE JSON chunk:", dataText);
          }
        }
        return false;
      };

      while (true) {
        const { value, done } = await reader.read();
        if (value) {
          buffer += decoder.decode(value, { stream: !done });
          buffer = buffer.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
        }

        const blocks = buffer.split("\n\n");
        buffer = done ? "" : (blocks.pop() || "");

        for (const block of blocks) {
          if (processBlock(block)) {
            return;
          }
        }

        if (done) {
          if (buffer.trim() && processBlock(buffer)) {
            return;
          }
          break;
        }
      }
      onComplete();
    } catch (err: any) {
      if (err.name !== "AbortError") {
        onError(err);
      }
    }
  })();

  return () => {
    controller.abort();
  };
}

export async function getTrialDetails(trialId: string): Promise<any> {
  const res = await fetch(`${API_BASE}/trials/${trialId}`, {
    headers: getHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Failed to load trial ${trialId}: ${res.statusText}`);
  }
  return res.json();
}

export async function getTrialVerdict(trialId: string): Promise<any> {
  const res = await fetch(`${API_BASE}/trials/${trialId}/verdict`, {
    headers: getHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Failed to load verdict: ${res.statusText}`);
  }
  return res.json();
}

export async function getUserHistory(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/history`, {
    headers: getHeaders(),
  });
  if (!res.ok) {
    return [];
  }
  const data = await res.json();
  return data.trials || [];
}

export async function deleteTrial(trialId: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/trials/${trialId}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  return res.ok;
}

export async function getSystemStatus(): Promise<SystemStatusResponse> {
  const res = await fetch(`${API_BASE}/system/status`);
  if (!res.ok) {
    throw new Error("Unable to fetch system status.");
  }
  return res.json();
}

export async function analyzePrompt(grievance: string, response: string, evidence?: string): Promise<PromptAnalysisResponse> {
  const res = await fetch(`${API_BASE}/prompt-lab/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ grievance, response, evidence }),
  });
  if (!res.ok) {
    throw new Error("Prompt quality analysis failed.");
  }
  return res.json();
}

export async function improveCase(original_text: string, party_role: "plaintiff" | "defendant"): Promise<CaseImprovementResponse> {
  const res = await fetch(`${API_BASE}/prompt-lab/improve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ original_text, party_role }),
  });
  if (!res.ok) {
    throw new Error("Case improvement failed.");
  }
  return res.json();
}

export async function previewPrompts(input: TrialInput): Promise<any> {
  const res = await fetch(`${API_BASE}/prompt-lab/preview`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error("Prompt preview failed.");
  }
  return res.json();
}

