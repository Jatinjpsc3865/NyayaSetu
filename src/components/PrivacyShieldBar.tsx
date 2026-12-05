import React, { useEffect, useState } from 'react';
import { ArrowRight, Lock, ShieldCheck, X } from 'lucide-react';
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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const labels = UI_LABELS[language];

  const uniqueRedactions = Array.from(
    new Map(scrubResult.redactions.map((r) => [r.token, r])).values()
  );

  useEffect(() => {
    if (!drawerOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [drawerOpen]);

  return (
    <>
      {/* Thin Privacy Status Line */}
      <div
        className="px-4 py-2 rounded-xl border flex items-center justify-between gap-3 text-[13px]"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--success)' }}
            aria-hidden="true"
          />
          <span
            className="font-medium truncate"
            style={{ color: 'var(--text-secondary)' }}
          >
            <strong style={{ color: 'var(--text-primary)' }}>
              {uniqueRedactions.length}
            </strong>{' '}
            {labels.redactionsCount}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="text-[13px] font-semibold underline underline-offset-4 shrink-0 transition-opacity hover:opacity-80"
          style={{ color: 'var(--brand-text)' }}
        >
          {labels.inspectLink}
        </button>
      </div>

      {/* Side Drawer: PII Masking & Payload Diff Inspector */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={labels.privacyShieldActive}
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />

          <aside
            className="relative z-10 w-full max-w-2xl h-full overflow-y-auto border-l p-5 sm:p-6 space-y-5 animate-tab-enter"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-elevated)',
            }}
          >
            <div
              className="flex items-center justify-between pb-4 border-b"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck
                  className="w-5 h-5"
                  style={{ color: 'var(--success)' }}
                  aria-hidden="true"
                />
                <h2
                  className="text-[20px] font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {labels.privacyShieldActive}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={labels.closeBtn}
                className="p-2 rounded-xl border transition-colors"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Masked Token List */}
            <div className="space-y-2">
              <div
                className="text-[13px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                {uniqueRedactions.length} {labels.redactionsCount}
              </div>
              <div className="flex flex-wrap gap-2">
                {uniqueRedactions.map((item) => (
                  <span
                    key={item.token}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[13px] font-mono"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span className="line-through opacity-60">
                      {item.originalValue}
                    </span>
                    <ArrowRight
                      className="w-3.5 h-3.5"
                      style={{ color: 'var(--success)' }}
                      aria-hidden="true"
                    />
                    <span
                      className="font-bold"
                      style={{ color: 'var(--success-text)' }}
                    >
                      {item.token}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            {/* Side-by-Side Original vs Scrubbed Payload */}
            <div className="grid grid-cols-1 gap-4">
              <div
                className="rounded-xl border p-4 space-y-2"
                style={{
                  backgroundColor: 'var(--warning-soft)',
                  borderColor: 'var(--warning-border)',
                }}
              >
                <div
                  className="text-[13px] font-semibold flex items-center gap-1.5"
                  style={{ color: 'var(--warning-text)' }}
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>{labels.localOriginalTitle}</span>
                </div>
                <pre
                  className="text-[13px] font-mono whitespace-pre-wrap leading-relaxed p-3 rounded-lg border max-h-60 overflow-y-auto"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {scrubResult.originalText}
                </pre>
              </div>

              <div
                className="rounded-xl border p-4 space-y-2"
                style={{
                  backgroundColor: 'var(--success-soft)',
                  borderColor: 'var(--success-border)',
                }}
              >
                <div
                  className="text-[13px] font-semibold flex items-center gap-1.5"
                  style={{ color: 'var(--success-text)' }}
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{labels.scrubbedCloudTitle}</span>
                </div>
                <pre
                  className="text-[13px] font-mono whitespace-pre-wrap leading-relaxed p-3 rounded-lg border max-h-60 overflow-y-auto"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {scrubResult.scrubbedText}
                </pre>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
