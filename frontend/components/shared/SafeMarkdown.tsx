"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface SafeMarkdownProps {
  content: string;
  className?: string;
}

export function SafeMarkdown({ content, className = "" }: SafeMarkdownProps) {
  if (!content) return null;

  return (
    <div className={`prose prose-invert max-w-none text-slate-200 text-sm leading-relaxed ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ node, ...props }) => <h1 className="text-xl font-bold text-amber-300 border-b border-surface-border pb-2 mt-6 mb-3 font-serif" {...props} />,
          h2: ({ node, ...props }) => <h2 className="text-lg font-semibold text-amber-200/90 mt-5 mb-2 font-serif" {...props} />,
          h3: ({ node, ...props }) => <h3 className="text-base font-medium text-slate-100 mt-4 mb-2 font-serif" {...props} />,
          h4: ({ node, ...props }) => <h4 className="text-sm font-semibold text-amber-400/80 mt-3 mb-1" {...props} />,
          p: ({ node, ...props }) => <p className="mb-3 text-slate-300 leading-relaxed" {...props} />,
          ul: ({ node, ...props }) => <ul className="list-disc list-outside pl-5 mb-3 space-y-1 text-slate-300" {...props} />,
          ol: ({ node, ...props }) => <ol className="list-decimal list-outside pl-5 mb-3 space-y-1 text-slate-300" {...props} />,
          li: ({ node, ...props }) => <li className="pl-1" {...props} />,
          blockquote: ({ node, ...props }) => (
            <blockquote className="border-l-2 border-amber-500/50 bg-surface-subtle/60 pl-4 py-2 italic text-slate-300 my-3 rounded-r" {...props} />
          ),
          code: ({ node, inline, ...props }: any) =>
            inline ? (
              <code className="bg-surface-elevated text-amber-300 px-1.5 py-0.5 rounded text-xs font-mono" {...props} />
            ) : (
              <pre className="bg-surface-subtle border border-surface-border p-3 rounded-lg overflow-x-auto text-xs font-mono text-slate-200 my-3">
                <code {...props} />
              </pre>
            ),
          strong: ({ node, ...props }) => <strong className="font-semibold text-slate-100" {...props} />,
          em: ({ node, ...props }) => <em className="italic text-slate-200" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

