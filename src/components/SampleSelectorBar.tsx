import React, { useRef, useState } from 'react';
import {
  AlertOctagon,
  FileText,
  Globe,
  Landmark,
  UploadCloud,
  Zap,
} from 'lucide-react';
import { LanguageCode, SampleDocument } from '../types';
import { LANGUAGES, UI_LABELS } from '../utils/i18n';

interface SampleSelectorBarProps {
  samples: SampleDocument[];
  activeDocId: string;
  language: LanguageCode;
  onSelectSample: (doc: SampleDocument) => void;
  onLanguageChange: (lang: LanguageCode) => void;
  onFileUpload: (file: File) => void;
  isUploading: boolean;
}

export const SampleSelectorBar: React.FC<SampleSelectorBarProps> = ({
  samples,
  activeDocId,
  language,
  onSelectSample,
  onLanguageChange,
  onFileUpload,
  isUploading,
}) => {
  const labels = UI_LABELS[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  const getSampleIcon = (kind: SampleDocument['kind']) => {
    switch (kind) {
      case 'electricity_bill':
        return <Zap className="w-4 h-4 text-amber-600" />;
      case 'kyc_scam':
        return <AlertOctagon className="w-4 h-4 text-red-600" />;
      case 'bank_penalty':
        return <Landmark className="w-4 h-4 text-sky-700" />;
      default:
        return <FileText className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <section className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Left: Load Sample Notice + 3 Sample Cards + Upload Zone */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#0F172A]" />
                {labels.loadSampleHeading}
              </span>

              {/* Mobile Language Switcher */}
              <div className="flex xl:hidden items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onLanguageChange(lang.code)}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all ${
                      language === lang.code
                        ? 'bg-[#0F172A] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lang.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {samples.map((doc) => {
                const isActive = doc.id === activeDocId;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => onSelectSample(doc)}
                    className={`text-left p-3 rounded-xl border-2 transition-all flex flex-col justify-between ${
                      isActive
                        ? 'border-[#0F172A] bg-slate-900 text-white shadow-md'
                        : 'border-slate-200 bg-slate-50/70 hover:border-slate-400 hover:bg-white text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md ${
                          isActive
                            ? 'bg-white/15 text-emerald-300'
                            : doc.kind === 'kyc_scam'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : doc.kind === 'electricity_bill'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-sky-50 text-sky-800 border border-sky-200'
                        }`}
                      >
                        {getSampleIcon(doc.kind)}
                        {doc.categoryBadge[language]}
                      </span>
                    </div>
                    <div className="font-bold text-sm leading-snug">
                      {doc.shortTitle[language]}
                    </div>
                    <div
                      className={`text-xs mt-1 truncate ${
                        isActive ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {doc.subtitle[language]}
                    </div>
                  </button>
                );
              })}

              {/* Drag-and-drop Upload Custom Notice Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`cursor-pointer p-3 rounded-xl border-2 border-dashed transition-all flex flex-col justify-center ${
                  isDragOver
                    ? 'border-emerald-600 bg-emerald-50/90 scale-[1.01]'
                    : 'border-slate-300 bg-slate-50 hover:border-[#0F172A] hover:bg-white'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onFileUpload(file);
                    e.target.value = '';
                  }}
                />
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-200/80 flex items-center justify-center shrink-0">
                    <UploadCloud className="w-5 h-5 text-[#0F172A]" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 truncate">
                      {isUploading ? 'Running Local OCR...' : labels.uploadTitle}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {labels.uploadSubtitle}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Desktop Language Selector */}
          <div className="hidden xl:flex flex-col items-end shrink-0">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#0F172A]" />
              Language / भाषा / ભાષા
            </span>
            <div className="inline-flex items-center gap-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
              {LANGUAGES.map((lang) => {
                const selected = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onLanguageChange(lang.code)}
                    className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                      selected
                        ? 'bg-[#0F172A] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    <span className="opacity-75">{lang.shortLabel}</span>
                    <span>{lang.nativeName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
