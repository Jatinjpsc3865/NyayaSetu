import React, { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { LanguageCode, PiiScrubResult } from '../types';
import { UI_LABELS } from '../utils/i18n';

interface PrivacyShieldBarProps {
  docId: string;
  scrubResult: PiiScrubResult;
  language: LanguageCode;
}

export const PrivacyShieldBar: React.FC<PrivacyShieldBarProps> = ({
  docId,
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
      <div
        className="civic-card px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px] ui-entrance-up"
        style={{ '--entrance-delay': '120ms' } as React.CSSProperties}
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className="inline-flex items-center px-3 py-1 rounded-full text-[13px] font-semibold border shrink-0 whitespace-nowrap ui-live-pulse"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {labels.privacyShieldActive}
          </span>

          <span
            className="font-medium tabular-mono"
            style={{ color: 'var(--text-secondary)' }}
          >
            <strong style={{ color: 'var(--text-primary)' }}>
              {uniqueRedactions.length}
            </strong>{' '}
            {labels.redactionsCount}
          </span>

          {uniqueRedactions.length > 0 && (
            <div
              key={docId}
              className="hidden md:flex flex-wrap items-center gap-2 min-w-0"
            >
              {uniqueRedactions.map((item, idx) => (
                <span
                  key={item.token}
                  title={item.token}
                  style={
                    {
                      '--flip-delay': `${idx * 35}ms`,
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    } as React.CSSProperties
                  }
                  className="pii-flip-3d inline-flex items-center px-2.5 py-0.5 rounded-md border text-[12px] tabular-mono font-bold max-w-[180px] truncate"
                >
                  {item.token}
                </span>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="px-2 py-1 rounded-md text-[13px] font-semibold underline underline-offset-4 shrink-0 text-[var(--text-primary)] hover:bg-[var(--bg-hover)] ui-transition active:scale-[0.98]"
        >
          {labels.inspectPayloadBtn}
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
            className="fixed inset-0 bg-zinc-950/55 modal-backdrop-enter"
            onClick={() => setDrawerOpen(false)}
          />

          <aside
            className="relative z-10 w-full max-w-2xl h-full overflow-y-auto border-l p-5 sm:p-6 space-y-5 drawer-slide-enter"
            style={{
              backgroundColor: 'var(--bg-surface-solid)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div
              className="flex items-center justify-between gap-3 pb-4 border-b"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <h2
                className="text-[20px] font-bold truncate min-w-0"
                style={{ color: 'var(--text-primary)' }}
              >
                {labels.privacyShieldActive}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={labels.closeBtn}
                className="p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] ui-transition ui-btn-hover active:scale-[0.98] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div
                className="text-[13px] font-bold uppercase tracking-wider tabular-mono"
                style={{ color: 'var(--text-muted)' }}
              >
                {uniqueRedactions.length} {labels.redactionsCount}
              </div>
              {uniqueRedactions.length === 0 ? (
                <div
                  className="rounded-lg border p-4 text-[14px] leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  No personal identifiers (phone numbers, PAN, consumer IDs, or bank account numbers) were detected in this document.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {uniqueRedactions.map((item, idx) => (
                    <span
                      key={item.token}
                      style={
                        {
                          '--flip-delay': `${idx * 35}ms`,
                          backgroundColor: 'var(--bg-subtle)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        } as React.CSSProperties
                      }
                      className="pii-flip-3d inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[13px] tabular-mono max-w-full"
                    >
                      <span
                        title={item.originalValue}
                        className="line-through opacity-60 truncate max-w-[180px] sm:max-w-[260px]"
                      >
                        {item.originalValue}
                      </span>
                      <ArrowRight
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: 'var(--text-muted)' }}
                        aria-hidden="true"
                      />
                      <span
                        title={item.token}
                        className="font-bold truncate max-w-[140px]"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.token}
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div
                className="rounded-lg border p-4 space-y-2"
                style={{
                  backgroundColor: 'var(--warning-soft)',
                  borderColor: 'var(--warning-border)',
                }}
              >
                <div
                  className="text-[13px] font-semibold"
                  style={{ color: 'var(--warning-text)' }}
                >
                  {labels.localOriginalTitle}
                </div>
                <pre
                  className="text-[13px] tabular-mono whitespace-pre-wrap break-words leading-relaxed p-4 rounded border max-h-60 overflow-y-auto"
                  style={{
                    backgroundColor: 'var(--bg-surface-solid)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {scrubResult.originalText.trim() ||
                    'No readable text was extracted from this document.'}
                </pre>
              </div>

              <div
                className="rounded-lg border p-4 space-y-2"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div
                  className="text-[13px] font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {labels.scrubbedCloudTitle}
                </div>
                <pre
                  className="text-[13px] tabular-mono whitespace-pre-wrap break-words leading-relaxed p-4 rounded border max-h-60 overflow-y-auto"
                  style={{
                    backgroundColor: 'var(--bg-surface-solid)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {scrubResult.scrubbedText.trim() ||
                    'No scrubbed text is available yet.'}
                </pre>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
