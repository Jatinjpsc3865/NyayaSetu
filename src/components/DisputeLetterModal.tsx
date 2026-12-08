import React, { useEffect, useState } from 'react';
import { Check, Copy, Loader2, X } from 'lucide-react';
import { LanguageCode, SampleDocument } from '../types';
import { UI_LABELS } from '../utils/i18n';
import { useMagneticButton, useMorphingIndicator } from '../utils/motion';
import { rehydrateTemplate } from '../utils/piiScrubber';

interface DisputeLetterModalProps {
  doc: SampleDocument;
  language: LanguageCode;
  isOpen: boolean;
  onClose: () => void;
}

export const DisputeLetterModal: React.FC<DisputeLetterModalProps> = ({
  doc,
  language,
  isOpen,
  onClose,
}) => {
  const labels = UI_LABELS[language];
  const [letterLang, setLetterLang] = useState<'en' | 'regional'>('en');
  const [copyState, setCopyState] = useState<'idle' | 'copying' | 'copied'>('idle');
  const [copyError, setCopyError] = useState<string | null>(null);
  const langMorph = useMorphingIndicator(letterLang);
  const printMagnetic = useMagneticButton<HTMLButtonElement>(4);

  useEffect(() => {
    if (isOpen) {
      setLetterLang(
        language === doc.letterTemplates.regional.languageCode ? 'regional' : 'en'
      );
      setCopyState('idle');
      setCopyError(null);
    }
  }, [isOpen, language, doc.letterTemplates.regional.languageCode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeTemplate =
    letterLang === 'en'
      ? doc.letterTemplates.en
      : doc.letterTemplates.regional.template;

  const replacements: Record<string, string | undefined> = {
    CONSUMER_NAME: doc.entities.consumerName ?? 'Citizen Applicant',
    CONSUMER_1: doc.entities.consumerId ?? 'Not specified in document',
    ACCT_1: doc.entities.accountNumber ?? 'Not specified in document',
    PAN_1: doc.entities.panNumber ?? 'Not specified in document',
    PHONE_1: doc.entities.phoneNumber ?? 'Not specified in document',
    REF_NO: doc.entities.referenceNumber ?? 'Not specified in document',
  };

  const recipient = rehydrateTemplate(activeTemplate.recipient, replacements);
  const subject = rehydrateTemplate(activeTemplate.subject, replacements);
  const body = rehydrateTemplate(activeTemplate.body, replacements);

  const fullLetterText = `Date: ${doc.entities.issueDate ?? 'Not specified in document'}\n\nTo,\n${recipient}\n\nSubject: ${subject}\n\n${body}`;

  const handleCopy = async () => {
    setCopyError(null);
    setCopyState('copying');
    try {
      await navigator.clipboard.writeText(fullLetterText);
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 1500);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = fullLetterText;
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) {
          setCopyState('copied');
          setTimeout(() => setCopyState('idle'), 1500);
        } else {
          setCopyState('idle');
          setCopyError(
            'Could not copy automatically. Select the letter text above and press Ctrl+C.'
          );
        }
      } catch {
        setCopyState('idle');
        setCopyError(
          'Could not copy automatically. Select the letter text above and press Ctrl+C.'
        );
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/60 flex items-center justify-center p-3 sm:p-6 modal-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-label={labels.modalTitle}
    >
      <div className="civic-card-elevated w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden paper-unfurl-enter">
        {/* Flat Dark Modal Header */}
        <div className="px-5 sm:px-6 py-4 forest-header text-white border-b flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[20px] font-bold tracking-[-0.02em] text-white truncate">
              {labels.modalTitle}
            </h2>
            <p className="text-[13px] text-zinc-300 mt-1 truncate">
              {labels.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.closeBtn}
            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 ui-transition active:scale-[0.98] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Local Re-hydration Notice & Language Toggle */}
        <div
          className="px-5 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span
            className="text-[13px] font-semibold min-w-0 flex-1 break-words"
            style={{ color: 'var(--text-primary)' }}
          >
            {labels.rehydratedBanner}
          </span>

          <div
            ref={langMorph.containerRef}
            className="relative grid grid-cols-2 items-center h-9 rounded-lg p-1 border shrink-0"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div
              aria-hidden="true"
              className="absolute top-1 bottom-1 left-0 w-full rounded pointer-events-none"
              style={{
                backgroundColor: 'var(--brand)',
                transformOrigin: 'left center',
                transform: langMorph.pillStyle.ready
                  ? `translateX(${langMorph.pillStyle.x}px) scaleX(${langMorph.pillStyle.scaleX})`
                  : 'translateX(4px) scaleX(0.46)',
                transition: 'transform 240ms var(--ease-spring)',
              }}
            />
            <button
              ref={langMorph.registerItem('en')}
              type="button"
              onClick={() => setLetterLang('en')}
              aria-pressed={letterLang === 'en'}
              className={`relative z-10 h-7 px-3 rounded text-[13px] font-semibold ui-transition active:scale-[0.98] ${
                letterLang === 'en'
                  ? 'text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              English
            </button>
            <button
              ref={langMorph.registerItem('regional')}
              type="button"
              onClick={() => setLetterLang('regional')}
              aria-pressed={letterLang === 'regional'}
              className={`relative z-10 h-7 px-3 rounded text-[13px] font-semibold ui-transition active:scale-[0.98] whitespace-nowrap ${
                letterLang === 'regional'
                  ? 'text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {doc.letterTemplates.regional.languageName}
            </button>
          </div>
        </div>

        {/* Printable Formal Letter Sheet */}
        <div
          className="p-5 sm:p-6 overflow-y-auto flex-1"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          <div
            key={letterLang}
            id="printable-dispute-letter"
            className="relative bg-white rounded-xl border border-zinc-200 p-6 sm:p-8 text-zinc-900 space-y-4 overflow-hidden tab-panel-crossfade"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3">
              <div className="text-[13px] font-semibold uppercase tracking-wider text-zinc-500">
                NyayaSetu Citizen Grievance Draft
              </div>
              <div className="flex items-center gap-3">
                <span className="stamp-reveal px-2.5 py-0.5 rounded border border-[#0F766E] bg-[#F0FDFA] text-[#0F766E] text-[12px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Source Verified
                </span>
                <span className="text-[13px] tabular-mono text-zinc-600">
                  Date: {doc.entities.issueDate ?? 'Not specified in document'}
                </span>
              </div>
            </div>

            <div className="text-[15px] leading-[1.65] whitespace-pre-line break-words max-w-[65ch] font-semibold text-zinc-800">
              To,{'\n'}
              {recipient}
            </div>

            <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-4 text-[15px] font-bold text-zinc-900 max-w-[65ch] break-words">
              Subject: {subject}
            </div>

            <div className="text-[15px] leading-[1.65] whitespace-pre-line break-words max-w-[65ch] text-zinc-800">
              {body}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div
          className="px-5 sm:px-6 py-4 border-t flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="min-w-0 flex-1">
            {copyError ? (
              <p
                role="alert"
                className="text-[13px] font-medium"
                style={{ color: 'var(--danger-text)' }}
              >
                {copyError}
              </p>
            ) : (
              <p
                className="text-[12px] max-w-[65ch]"
                style={{ color: 'var(--text-muted)' }}
              >
                Informational draft only — verify all figures against your original notice before submission. Not formal legal advice.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={copyState === 'copying'}
              onClick={handleCopy}
              className={`inline-flex items-center gap-2 h-10 px-4 rounded-lg text-[14px] font-semibold border ui-transition ui-btn-hover active:scale-[0.98] ${
                copyState === 'copied'
                  ? 'bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--brand-text)]'
                  : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)]'
              }`}
            >
              {copyState === 'copied' ? (
                <>
                  <Check className="w-4 h-4 check-pop-spring shrink-0" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : copyState === 'copying' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Copying…</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{labels.copyLetterBtn}</span>
                </>
              )}
            </button>

            <button
              ref={printMagnetic.ref}
              onMouseMove={printMagnetic.onMouseMove}
              onMouseLeave={printMagnetic.onMouseLeave}
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center h-10 px-5 rounded-lg border border-transparent bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-[var(--brand-on)] text-[14px] font-bold ui-transition ui-btn-hover btn-specular active:scale-[0.97]"
            >
              {labels.printLetterBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
