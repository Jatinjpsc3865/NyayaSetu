import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  FileCheck2,
  Pause,
  Play,
  ShieldAlert,
  Square,
  Volume2,
} from 'lucide-react';
import { AuditResult, LanguageCode } from '../types';
import { formatINR } from '../utils/auditEngine';
import { UI_LABELS } from '../utils/i18n';

interface AuditVerdictBannerProps {
  audit: AuditResult;
  language: LanguageCode;
  speechState: 'idle' | 'playing' | 'paused';
  speechSupported: boolean;
  onToggleSpeech: () => void;
  onStopSpeech: () => void;
  onOpenDisputeLetter: () => void;
}

export const AuditVerdictBanner: React.FC<AuditVerdictBannerProps> = ({
  audit,
  language,
  speechState,
  speechSupported,
  onToggleSpeech,
  onStopSpeech,
  onOpenDisputeLetter,
}) => {
  const labels = UI_LABELS[language];
  const isScam = audit.verdict === 'HIGH_RISK_SCAM';
  const isOvercharge = audit.verdict === 'OVERCHARGE_DETECTED';

  // Fixed semantic status token mapping:
  // Red = violations / scam; Amber = deadlines / action required
  const statusStyles = isScam
    ? {
        bg: 'var(--danger-soft)',
        border: 'var(--danger-border)',
        text: 'var(--danger-text)',
        icon: <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />,
      }
    : isOvercharge
      ? {
          bg: 'var(--danger-soft)',
          border: 'var(--danger-border)',
          text: 'var(--danger-text)',
          icon: <AlertOctagon className="w-4 h-4 shrink-0" aria-hidden="true" />,
        }
      : {
          bg: 'var(--warning-soft)',
          border: 'var(--warning-border)',
          text: 'var(--warning-text)',
          icon: <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />,
        };

  return (
    <section
      aria-label={audit.badgeText[language]}
      className="rounded-2xl border p-5 sm:p-7 transition-colors duration-150"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--shadow-elevated)',
      }}
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        {/* Left: Single Status Badge + H1 Verdict + One-line Summary + 3 Big Numbers */}
        <div className="space-y-5 flex-1 min-w-0">
          <div className="space-y-2.5">
            <span
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[13px] font-semibold border"
              style={{
                backgroundColor: statusStyles.bg,
                borderColor: statusStyles.border,
                color: statusStyles.text,
              }}
            >
              {statusStyles.icon}
              <span>{audit.badgeText[language]}</span>
            </span>

            <h1
              className="text-[24px] sm:text-[28px] font-bold leading-tight tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {audit.headline[language]}
            </h1>

            <p
              className="text-[15px] sm:text-[16px] leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              {audit.subheadline[language]}
            </p>
          </div>

          {/* 3 Big Numbers in a Row */}
          <div
            className="grid grid-cols-3 gap-4 sm:gap-8 pt-2 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <div
                className="text-[13px] font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                {labels.billedLabel}
              </div>
              <div
                className="text-[22px] sm:text-[28px] font-bold font-mono tracking-tight mt-0.5"
                style={{ color: 'var(--text-primary)' }}
              >
                {formatINR(audit.billedAmount)}
              </div>
            </div>

            <div>
              <div
                className="text-[13px] font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                {labels.expectedLabel}
              </div>
              <div
                className="text-[22px] sm:text-[28px] font-bold font-mono tracking-tight mt-0.5"
                style={{ color: 'var(--success)' }}
              >
                {formatINR(audit.expectedAmount)}
              </div>
            </div>

            <div>
              <div
                className="text-[13px] font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                {labels.discrepancyLabel}
              </div>
              <div
                className="text-[22px] sm:text-[28px] font-bold font-mono tracking-tight mt-0.5"
                style={{ color: 'var(--danger)' }}
              >
                {formatINR(audit.overchargeAmount)}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Two Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row lg:flex-col gap-3 lg:w-64 shrink-0">
          <button
            type="button"
            onClick={onOpenDisputeLetter}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-[15px] font-semibold text-white transition-colors duration-150 shadow-sm"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <FileCheck2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{labels.generateLetterBtn}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!speechSupported}
              onClick={onToggleSpeech}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-[15px] font-semibold border transition-colors duration-150 disabled:opacity-50"
              style={{
                backgroundColor:
                  speechState === 'playing'
                    ? 'var(--brand-soft)'
                    : 'var(--bg-surface)',
                borderColor:
                  speechState === 'playing'
                    ? 'var(--brand-primary)'
                    : 'var(--border-strong)',
                color:
                  speechState === 'playing'
                    ? 'var(--brand-text)'
                    : 'var(--text-primary)',
              }}
            >
              {speechState === 'playing' ? (
                <>
                  <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{labels.pauseBtn}</span>
                </>
              ) : speechState === 'paused' ? (
                <>
                  <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{labels.listenBtn}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{labels.listenBtn}</span>
                </>
              )}
            </button>

            {speechState !== 'idle' && (
              <button
                type="button"
                onClick={onStopSpeech}
                aria-label={labels.stopBtn}
                title={labels.stopBtn}
                className="inline-flex items-center justify-center w-11 h-11 rounded-xl border transition-colors duration-150"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <Square className="w-4 h-4 fill-current" aria-hidden="true" />
              </button>
            )}
          </div>

          {speechState !== 'idle' && (
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-xl border text-[13px] font-medium"
              style={{
                backgroundColor: 'var(--success-soft)',
                borderColor: 'var(--success-border)',
                color: 'var(--success-text)',
              }}
            >
              <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
                {[0, 1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    style={{
                      animationDelay: `${bar * 120}ms`,
                      animationPlayState:
                        speechState === 'playing' ? 'running' : 'paused',
                      backgroundColor: 'var(--success)',
                    }}
                    className="w-1 h-3.5 rounded-full voice-bar"
                  />
                ))}
              </div>
              <span className="truncate">{labels.speakingStatus}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
