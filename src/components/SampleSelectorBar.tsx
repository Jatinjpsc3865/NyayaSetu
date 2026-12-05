import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  AlertOctagon,
  ChevronDown,
  FileText,
  Landmark,
  UploadCloud,
  X,
  Zap,
} from 'lucide-react';
import { LanguageCode, SampleDocument } from '../types';
import { UI_LABELS } from '../utils/i18n';

interface SampleSelectorBarProps {
  samples: SampleDocument[];
  activeDoc: SampleDocument | null;
  language: LanguageCode;
  isExpanded: boolean;
  onToggleExpand: (expanded: boolean) => void;
  onSelectSample: (doc: SampleDocument) => void;
  onClearNotice: () => void;
  onFileUpload: (file: File) => void;
  isUploading: boolean;
  uploadError: string | null;
}

export const SampleSelectorBar: React.FC<SampleSelectorBarProps> = ({
  samples,
  activeDoc,
  language,
  isExpanded,
  onToggleExpand,
  onSelectSample,
  onClearNotice,
  onFileUpload,
  isUploading,
  uploadError,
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
        return <Zap className="w-4 h-4 shrink-0" style={{ color: 'var(--warning)' }} />;
      case 'kyc_scam':
        return <AlertOctagon className="w-4 h-4 shrink-0" style={{ color: 'var(--danger)' }} />;
      case 'bank_penalty':
        return <Landmark className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-text)' }} />;
      default:
        return <FileText className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} />;
    }
  };

  // Collapsed compact bar when a notice is loaded and user isn't changing it
  if (activeDoc && !isExpanded) {
    return (
      <section
        aria-label="Active notice"
        className="rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 transition-all duration-150"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            {getSampleIcon(activeDoc.kind)}
          </div>
          <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span
              className="text-[15px] font-semibold truncate"
              style={{ color: 'var(--text-primary)' }}
            >
              {activeDoc.shortTitle[language]}
            </span>
            <span
              className="text-[13px] hidden sm:inline truncate"
              style={{ color: 'var(--text-muted)' }}
            >
              · {activeDoc.entities.issuerName ?? activeDoc.customFileName ?? 'Uploaded document'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleExpand(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[14px] font-semibold transition-colors duration-150 shrink-0"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            color: 'var(--brand-text)',
          }}
        >
          <span>{labels.changeNotice}</span>
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label={labels.uploadMainTitle}
      className="rounded-2xl border p-5 sm:p-6 space-y-5 animate-tab-enter"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Top close bar if collapsing back to already-loaded notice */}
      {activeDoc && (
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[13px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-muted)' }}
          >
            {labels.loadSampleHeading}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClearNotice}
              className="text-[13px] font-medium px-2.5 py-1 rounded-lg transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              {labels.clearNotice}
            </button>
            <button
              type="button"
              onClick={() => onToggleExpand(false)}
              aria-label={labels.closeBtn}
              className="p-1.5 rounded-lg transition-colors"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Drag-and-Drop Dropzone */}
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
        aria-label={labels.uploadMainTitle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className="cursor-pointer rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-all duration-150"
        style={{
          borderColor: isDragOver ? 'var(--brand-primary)' : 'var(--border-strong)',
          backgroundColor: isDragOver ? 'var(--brand-soft)' : 'var(--bg-subtle)',
        }}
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
        <div
          className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--brand-text)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <UploadCloud className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2
          className="text-[20px] font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          {isUploading ? 'Decoding notice locally…' : labels.uploadMainTitle}
        </h2>
        <p
          className="text-[14px] mt-1 max-w-lg mx-auto"
          style={{ color: 'var(--text-secondary)' }}
        >
          {labels.uploadSubtitle}
        </p>
      </div>

      {/* Upload Error State */}
      {uploadError && (
        <div
          role="alert"
          className="rounded-xl border px-4 py-3 flex items-center gap-2.5 text-[14px]"
          style={{
            backgroundColor: 'var(--danger-soft)',
            borderColor: 'var(--danger-border)',
            color: 'var(--danger-text)',
          }}
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Or try a sample (3 clean selectable chips/cards) */}
      <div className="space-y-2.5">
        <div
          className="text-[13px] font-semibold"
          style={{ color: 'var(--text-muted)' }}
        >
          {labels.orTrySample}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {samples.map((doc) => {
            const isSelected = activeDoc?.id === doc.id;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => onSelectSample(doc)}
                className="text-left p-3.5 rounded-xl border transition-all duration-150 flex items-start gap-3"
                style={{
                  backgroundColor: isSelected
                    ? 'var(--brand-soft)'
                    : 'var(--bg-app)',
                  borderColor: isSelected
                    ? 'var(--brand-primary)'
                    : 'var(--border-subtle)',
                }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  {getSampleIcon(doc.kind)}
                </div>
                <div className="min-w-0">
                  <div
                    className="text-[15px] font-semibold leading-snug"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {doc.shortTitle[language]}
                  </div>
                  <div
                    className="text-[13px] mt-0.5 truncate"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {doc.subtitle[language]}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
