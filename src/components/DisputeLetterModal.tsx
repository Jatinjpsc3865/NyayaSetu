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

  // Default to regional letter tab when user is currently viewing in Gujarati/Hindi
  useEffect(() => {
    if (isOpen) {
      setLetterLang(
        language === doc.letterTemplates.regional.languageCode ? 'regional' : 'en'
      );
      setCopied(false);
    }
  }, [isOpen, language, doc.letterTemplates.regional.languageCode]);

  if (!isOpen) return null;

  const activeTemplate =
    letterLang === 'en'
      ? doc.letterTemplates.en
      : doc.letterTemplates.regional.template;

  // Locally re-hydrate masked PII tokens back into real citizen details
  const replacements: Record<string, string | undefined> = {
    CONSUMER_NAME: doc.entities.consumerName,
    CONSUMER_1: doc.entities.consumerId ?? 'N/A',
    ACCT_1: doc.entities.accountNumber ?? 'N/A',
    PAN_1: doc.entities.panNumber ?? 'N/A',
    PHONE_1: doc.entities.phoneNumber ?? 'N/A',
    REF_NO: doc.entities.referenceNumber,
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
      // Fallback copy via textarea if clipboard permission is restricted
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
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={labels.modalTitle}
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="bg-[#0F172A] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold">
              {labels.modalTitle}
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">{labels.modalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.closeBtn}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Local Re-hydration Notice & Language Toggle */}
        <div className="px-5 py-3 bg-emerald-50 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-800">
            <Lock className="w-3.5 h-3.5 text-[#059669]" />
            <span>{labels.rehydratedBanner}</span>
          </div>

          <div className="inline-flex items-center bg-white rounded-lg p-1 border border-emerald-200">
            <button
              type="button"
              onClick={() => setLetterLang('en')}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                letterLang === 'en'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLetterLang('regional')}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                letterLang === 'regional'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {doc.letterTemplates.regional.languageName}
            </button>
          </div>
        </div>

        {/* Printable Formal Letter Document */}
        <div className="p-5 overflow-y-auto bg-slate-100 flex-1">
          <div
            id="printable-dispute-letter"
            className="bg-white rounded-xl border border-slate-300 p-6 sm:p-8 shadow-sm text-slate-900 space-y-4 font-sans"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#059669]" />
                NyayaSetu Citizen Grievance Draft
              </div>
              <div className="text-xs font-mono text-slate-600">
                Date: 05 Dec 2026
              </div>
            </div>

            <div className="text-sm leading-relaxed whitespace-pre-line font-semibold text-slate-800">
              To,{'\n'}
              {recipient}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm font-bold text-[#0F172A]">
              Subject: {subject}
            </div>

            <div className="text-sm leading-relaxed whitespace-pre-line text-slate-800">
              {body}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-xs sm:text-sm transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#059669]" />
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-sm transition-colors"
          >
            <Printer className="w-4 h-4" />
            {labels.printLetterBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
