import React, { useRef, useState } from 'react';
import { AlertCircle, Loader2, UploadCloud } from 'lucide-react';
import { LanguageCode, SampleDocument } from '../types';
import { UI_LABELS } from '../utils/i18n';

interface SampleSelectorBarProps {
  samples: SampleDocument[];
  activeDoc: SampleDocument | null;
  language: LanguageCode;
  onSelectSample: (doc: SampleDocument) => void;
  onFileUpload: (file: File) => void;
  isUploading: boolean;
  uploadError: string | null;
}

export const SampleSelectorBar: React.FC<SampleSelectorBarProps> = ({
  samples,
  activeDoc,
  language,
  onSelectSample,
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
    if (isUploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  const getSampleMeta = (kind: SampleDocument['kind']) => {
    switch (kind) {
      case 'electricity_bill':
        return {
          tagBg: 'var(--warning-soft)',
          tagText: 'var(--warning-text)',
          tagBorder: 'var(--warning-border)',
          fallbackTitle: 'DGVCL Electricity Overcharge',
        };
      case 'kyc_scam':
        return {
          tagBg: 'var(--danger-soft)',
          tagText: 'var(--danger-text)',
          tagBorder: 'var(--danger-border)',
          fallbackTitle: 'Fake Bank KYC Scam',
        };
      case 'bank_penalty':
        return {
          tagBg: 'var(--bg-surface)',
          tagText: 'var(--text-secondary)',
          tagBorder: 'var(--border-subtle)',
          fallbackTitle: 'Bank Hidden Penalty',
        };
      default:
        return {
          tagBg: 'var(--bg-surface)',
          tagText: 'var(--text-secondary)',
          tagBorder: 'var(--border-subtle)',
          fallbackTitle: 'Uploaded PDF Notice',
        };
    }
  };

  return (
    <section
      aria-label={labels.loadSampleHeading}
      className="space-y-3 curtain-reveal"
      style={{ animationDelay: '60ms' } as React.CSSProperties}
    >
      {/* Compact Horizontal Document Switcher Strip + Inline Dropzone (replaces card grid) */}
      <div className="civic-card p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          <span
            className="text-[13px] font-bold uppercase tracking-wider mr-1 shrink-0"
            style={{ color: 'var(--text-muted)' }}
          >
            {labels.loadSampleHeading}:
          </span>

          {samples.length === 0 ? (
            <span
              className="text-[14px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              No sample notices available. Upload a PDF or image to begin.
            </span>
          ) : (
            samples.map((doc, idx) => {
              const isSelected = activeDoc?.id === doc.id;
              const meta = getSampleMeta(doc.kind);
              const displayTitle =
                language === 'en' && doc.kind !== 'custom_upload'
                  ? meta.fallbackTitle
                  : doc.shortTitle[language];

              return (
                <button
                  key={doc.id}
                  type="button"
                  disabled={isUploading}
                  aria-pressed={isSelected}
                  title={displayTitle}
                  onClick={() => onSelectSample(doc)}
                  style={{ '--stagger-idx': idx } as React.CSSProperties}
                  className={`ui-card-cascade min-h-[40px] min-w-0 max-w-full sm:max-w-[280px] text-left px-3 py-2 rounded-lg border text-[14px] font-semibold ui-transition ui-btn-hover hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center gap-2 ${
                    isSelected
                      ? 'bg-[var(--bg-card)] border-[var(--text-primary)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span
                    className="px-2 py-0.5 rounded text-[12px] font-bold border shrink-0 whitespace-nowrap"
                    style={{
                      backgroundColor: meta.tagBg,
                      color: meta.tagText,
                      borderColor: meta.tagBorder,
                    }}
                  >
                    {doc.categoryBadge[language]}
                  </span>
                  <span className="truncate min-w-0">{displayTitle}</span>
                </button>
              );
            })
          )}
        </div>

        {/* Inline Drag-and-Drop PDF Upload Trigger */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!isUploading) setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => {
            if (!isUploading) fileInputRef.current?.click();
          }}
          role="button"
          tabIndex={isUploading ? -1 : 0}
          aria-disabled={isUploading}
          aria-busy={isUploading}
          aria-label="Upload Custom PDF"
          onKeyDown={(e) => {
            if (!isUploading && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`min-h-[40px] px-4 py-2 rounded-lg border border-dashed flex items-center justify-center gap-2 text-[14px] font-semibold ui-input-transition shrink-0 ${
            isUploading
              ? 'cursor-wait opacity-70 bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--text-secondary)]'
              : isDragOver
                ? 'cursor-pointer bg-[var(--brand-soft)] border-[var(--brand-primary)] text-[var(--brand-text)]'
                : 'cursor-pointer bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] hover:border-[var(--text-primary)] active:scale-[0.98]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            disabled={isUploading}
            accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileUpload(file);
              e.target.value = '';
            }}
          />
          {isUploading ? (
            <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
          ) : (
            <UploadCloud className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span className="whitespace-nowrap">
            {isUploading ? 'Decoding PDF…' : 'Upload PDF / Image'}
          </span>
        </div>
      </div>

      {uploadError && (
        <div
          role="alert"
          className="rounded-lg border px-4 py-3 flex items-start gap-2 text-[14px] font-medium break-words"
          style={{
            backgroundColor: 'var(--danger-soft)',
            borderColor: 'var(--danger-border)',
            color: 'var(--danger-text)',
          }}
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="min-w-0 flex-1">{uploadError}</span>
        </div>
      )}
    </section>
  );
};
