import React, { useEffect, useState } from 'react';
import { Check, Copy, Lock, Printer, ShieldCheck, X } from 'lucide-react';
import { LanguageCode, SampleDocument } from '../types';
import { UI_LABELS } from '../utils/i18n';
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
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLetterLang(
        language === doc.letterTemplates.regional.languageCode ? 'regional' : 'en'
      );
      setCopied(false);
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

  const fullLetterText = `Date: 05 Dec 2026\n\nTo,\n${recipient}\n\nSubject: ${subject}\n\n${body}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullLetterText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = fullLetterText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={labels.modalTitle}
    >
      <div
        className="rounded-2xl border w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-tab-enter"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        {/* Modal Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div>
            <h2
              className="text-[20px] font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {labels.modalTitle}
            </h2>
            <p
              className="text-[13px] mt-0.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              {labels.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.closeBtn}
            className="p-2 rounded-xl border transition-colors"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Local Re-hydration Notice & Language Toggle */}
        <div
          className="px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--success-soft)',
            borderColor: 'var(--success-border)',
          }}
        >
          <div
            className="inline-flex items-center gap-2 text-[13px] font-semibold"
            style={{ color: 'var(--success-text)' }}
          >
            <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{labels.rehydratedBanner}</span>
          </div>

          <div
            className="inline-flex items-center rounded-xl p-1 border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={() => setLetterLang('en')}
              className="px-3 py-1 rounded-lg text-[13px] font-semibold transition-colors"
              style={
                letterLang === 'en'
                  ? { backgroundColor: 'var(--brand-primary)', color: '#FFFFFF' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLetterLang('regional')}
              className="px-3 py-1 rounded-lg text-[13px] font-semibold transition-colors"
              style={
                letterLang === 'regional'
                  ? { backgroundColor: 'var(--brand-primary)', color: '#FFFFFF' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              {doc.letterTemplates.regional.languageName}
            </button>
          </div>
        </div>

        {/* Printable Formal Letter Document */}
        <div
          className="p-5 overflow-y-auto flex-1"
          style={{ backgroundColor: 'var(--bg-app)' }}
        >
          <div
            id="printable-dispute-letter"
            className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm text-slate-900 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="text-[13px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                NyayaSetu Citizen Grievance Draft
              </div>
              <div className="text-[13px] font-mono text-slate-600">
                Date: 05 Dec 2026
              </div>
            </div>

            <div className="text-[15px] leading-relaxed whitespace-pre-line font-semibold text-slate-800">
              To,{'\n'}
              {recipient}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-[15px] font-bold text-slate-900">
              Subject: {subject}
            </div>

            <div className="text-[15px] leading-relaxed whitespace-pre-line text-slate-800">
              {body}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div
          className="px-5 py-3.5 border-t flex flex-wrap items-center justify-end gap-2.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[14px] font-semibold border transition-colors"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" style={{ color: 'var(--success)' }} />
                {labels.copiedLabel}
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                {labels.copyLetterBtn}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[14px] font-semibold text-white shadow-sm transition-colors"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <Printer className="w-4 h-4" />
            {labels.printLetterBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
