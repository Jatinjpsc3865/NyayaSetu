import React, { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { LanguageCode, PiiScrubResult } from '../types';
import { UI_LABELS } from '../utils/i18n';

interface PrivacyShieldBarProps {
  scrubResult: PiiScrubResult;
  language: LanguageCode;
}

export const PrivacyShieldBar: React.FC<PrivacyShieldBarProps> = ({
  scrubResult,
  language,
}) => {
  const [showInspector, setShowInspector] = useState(false);
  const labels = UI_LABELS[language];

  // Deduplicate redaction pills by token
  const uniqueRedactions = Array.from(
    new Map(scrubResult.redactions.map((r) => [r.token, r])).values()
  );

  return (
    <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Privacy Shield Badge + Exact Redaction Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#059669] text-white font-bold text-xs sm:text-sm shadow-sm">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{labels.privacyShieldActive}</span>
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
              {uniqueRedactions.length} {labels.redactionsCount}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {uniqueRedactions.map((item) => (
              <span
                key={item.token}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-xs font-mono text-slate-800 shadow-xs"
              >
                <span className="line-through text-slate-400">
                  {item.originalValue}
                </span>
                <ArrowRight className="w-3 h-3 text-emerald-600" />
                <span className="font-bold text-emerald-700">{item.token}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Toggle Inspector Button */}
        <button
          type="button"
          onClick={() => setShowInspector((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-900 hover:text-white text-[#0F172A] border border-emerald-300 font-bold text-xs sm:text-sm transition-colors shrink-0 shadow-sm"
        >
          {showInspector ? (
            <>
              <EyeOff className="w-4 h-4" />
              {labels.hidePayloadBtn}
            </>
          ) : (
            <>
              <Eye className="w-4 h-4" />
              {labels.inspectPayloadBtn}
            </>
          )}
        </button>
      </div>

      {/* Expandable Diff View: Local Original vs. Scrubbed Cloud Payload */}
      {showInspector && (
        <div className="border-t border-emerald-200 bg-white p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                {labels.localOriginalTitle}
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                Browser Memory Only
              </span>
            </div>
            <pre className="text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed bg-white p-3 rounded-lg border border-amber-100 max-h-60 overflow-y-auto">
              {scrubResult.originalText}
            </pre>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                {labels.scrubbedCloudTitle}
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                PII-Free Sanitized Payload
              </span>
            </div>
            <pre className="text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed bg-white p-3 rounded-lg border border-emerald-100 max-h-60 overflow-y-auto">
              {scrubResult.scrubbedText}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
