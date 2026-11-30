"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { WizardProgress } from "@/components/intake/WizardProgress";
import { getStoredDraft, saveStoredDraft } from "@/lib/storage";
import { ArrowLeft, ArrowRight, FileText, Upload, Trash2, ShieldAlert, Check, FileCheck } from "lucide-react";
import { toast } from "sonner";

export default function EvidenceStepPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);
  const [evidenceText, setEvidenceText] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: number }[]>([]);

  useEffect(() => {
    const draft = getStoredDraft();
    if (!draft.plaintiff_name || !draft.defendant_name) {
      router.push("/trial/new/plaintiff");
      return;
    }
    setEvidenceText(draft.evidence_text || "");
    setMounted(true);
  }, [router]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    // Check file size (max 1MB)
    if (file.size > 1024 * 1024) {
      toast.error("File exceeds 1MB limit. Please upload a smaller plain text or markdown file.");
      return;
    }

    // Check file extension
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "txt" && ext !== "md" && ext !== "csv") {
      toast.error("Only .txt, .md, and .csv text files are supported for safe sandboxed extraction.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const appended = evidenceText
          ? `${evidenceText}\n\n--- ATTACHED FILE: ${file.name} ---\n${content}`
          : `--- ATTACHED FILE: ${file.name} ---\n${content}`;
        setEvidenceText(appended);
        setUploadedFiles((prev) => [...prev, { name: file.name, size: file.size }]);
        toast.success(`Safely extracted text from ${file.name}`);
      }
    };
    reader.onerror = () => {
      toast.error("Failed to read text file.");
    };
    reader.readAsText(file);
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
    toast.info("Removed uploaded file reference.");
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredDraft({
      evidence_text: evidenceText.trim(),
    });
    router.push("/trial/new/review");
  };

  if (!mounted) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full">
      <WizardProgress currentStep={3} />

      <div className="bg-surface border border-surface-border rounded-2xl p-6 sm:p-8 shadow-xl">
        {/* Header */}
        <div className="pb-6 border-b border-surface-border">
          <div className="text-xs font-mono uppercase text-amber-400 font-semibold tracking-wider">
            Step 03 of 04 • Corroboration
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 font-serif mt-1">
            Present Your Evidence
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Add supporting receipts, text excerpts, timelines, agreements, or notes. Both advocates and the Presiding Judge will inspect this record.
          </p>
        </div>

        {/* Security / Privacy Warning */}
        <div className="mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 space-y-1">
            <span className="font-semibold text-amber-300">Privacy & Untrusted Data Warning:</span>
            <p className="text-slate-400 leading-relaxed">
              Do <strong className="text-slate-200">NOT</strong> submit confidential legal documents, bank passwords, government IDs, medical records, or sensitive privileged communications. Uploaded texts are treated as untrusted data and strictly evaluated without executable privileges.
            </p>
          </div>
        </div>

        <form onSubmit={handleNext} className="space-y-6 pt-6">
          {/* File Upload Box */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
              Attach Exhibits (.txt or .md)
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-surface-border hover:border-amber-500/50 bg-surface-subtle/50 hover:bg-surface-subtle rounded-xl p-6 text-center cursor-pointer transition-all group"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Upload className="w-8 h-8 text-slate-400 group-hover:text-amber-400 mx-auto mb-2 transition-colors" />
              <div className="text-sm font-semibold text-slate-200">
                Click to upload text exhibit
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Plain text (.txt), Markdown (.md), or CSV up to 1MB. Content will be safely appended below.
              </div>
            </div>

            {/* Uploaded File Badges */}
            {uploadedFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                {uploadedFiles.map((f, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-surface-subtle border border-surface-border text-xs"
                  >
                    <div className="flex items-center gap-2 text-slate-200 font-mono">
                      <FileCheck className="w-4 h-4 text-emerald-400" />
                      <span>{f.name}</span>
                      <span className="text-slate-400 text-[10px]">({(f.size / 1024).toFixed(1)} KB)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(idx)}
                      className="text-slate-400 hover:text-red-400 transition-colors p-1"
                      title="Remove file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Text editor for evidence */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wide flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                Evidence Record & Transcripts
              </label>
              <span className="text-xs text-slate-400 font-mono">{evidenceText.length}/25000 chars</span>
            </div>
            <textarea
              value={evidenceText}
              onChange={(e) => setEvidenceText(e.target.value)}
              placeholder="Paste relevant chat snippets, timeline checkpoints, receipts, or leave blank if relying entirely on direct testimony..."
              rows={8}
              maxLength={25000}
              className="w-full bg-surface-subtle border border-surface-border focus:border-amber-500/60 rounded-xl p-4 text-sm text-slate-100 placeholder:text-slate-400 outline-none leading-relaxed transition-colors font-mono text-xs resize-y"
            />
          </div>

          {/* Navigation CTA */}
          <div className="pt-6 border-t border-surface-border flex items-center justify-between">
            <Link
              href="/trial/new/defendant"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-surface-border hover:bg-surface-subtle text-slate-300 text-sm transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Defendant
            </Link>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-all shadow-md active:scale-95"
            >
              Review Before Trial
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

