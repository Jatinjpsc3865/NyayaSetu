import React from 'react';
import { Square } from 'lucide-react';
import { AuditResult, LanguageCode } from '../types';
import { formatINR } from '../utils/auditEngine';
import { UI_LABELS } from '../utils/i18n';
import { useCardTilt, useCountUp, useMagneticButton } from '../utils/motion';

interface AuditVerdictBannerProps {
  docId: string;
  audit: AuditResult;
  language: LanguageCode;
  speechState: 'idle' | 'playing' | 'paused';
  speechSupported: boolean;
  onToggleSpeech: () => void;
  onStopSpeech: () => void;
  onOpenDisputeLetter: () => void;
}

export const AuditVerdictBanner: React.FC<AuditVerdictBannerProps> = ({
  docId,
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

  const animatedBilled = useCountUp(audit.billedAmount, 600, docId);
  const animatedExpected = useCountUp(audit.expectedAmount, 600, docId);
  const animatedOvercharge = useCountUp(audit.overchargeAmount, 600, docId);
  const tilt = useCardTilt<HTMLElement>(2);
  const magneticCta = useMagneticButton<HTMLButtonElement>(4);

  const statusStyles =
    isScam || isOvercharge
      ? {
          bg: 'var(--danger-soft)',
          border: 'var(--danger-border)',
          text: 'var(--danger-text)',
        }
      : {
          bg: 'var(--warning-soft)',
          border: 'var(--warning-border)',
          text: 'var(--warning-text)',
        };

  return (
    <section
      key={docId}
      ref={tilt.ref}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      aria-label={audit.badgeText[language]}
      className="civic-card-elevated card-spotlight border-beam-card p-5 sm:p-6"
    >
      <div key={language} className="space-y-5 ui-tab-fade">
        {/* Status Pill + Headline */}
        <div className="space-y-3">
          <div
            className="flex flex-wrap items-center gap-2 hero-stagger-rise"
            style={{ '--hero-step': 0 } as React.CSSProperties}
          >
            <span
              className="inline-flex items-center px-3 py-1 rounded-full text-[13px] font-bold border whitespace-nowrap ui-live-pulse"
              style={{
                backgroundColor: statusStyles.bg,
                borderColor: statusStyles.border,
                color: statusStyles.text,
              }}
            >
              {audit.badgeText[language]}
            </span>

            {audit.overchargeAmount !== null && audit.overchargeAmount > 0 && (
              <span
                className="inline-flex items-center px-3 py-1 rounded-full text-[13px] font-bold tabular-mono border whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  borderColor: 'var(--danger-border)',
                  color: 'var(--danger-text)',
                }}
              >
                +{formatINR(audit.overchargeAmount)}{' '}
                {isScam ? 'Scam Risk' : 'Overcharge'}
              </span>
            )}

            {audit.spikeMultiplier && (
              <span
                className="inline-flex items-center px-3 py-1 rounded-full text-[13px] font-bold tabular-mono border whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--warning-soft)',
                  borderColor: 'var(--warning-border)',
                  color: 'var(--warning-text)',
                }}
              >
                {audit.spikeMultiplier}x Spike
              </span>
            )}
          </div>

          <h1
            className="font-display text-[22px] sm:text-[26px] font-bold leading-snug tracking-[-0.02em] break-words [font-variant-numeric:tabular-nums] overflow-hidden"
            style={{ color: 'var(--text-primary)' }}
          >
            <span className="line-mask-reveal">{audit.headline[language]}</span>
          </h1>

          <p
            className="text-[15px] sm:text-[16px] leading-[1.65] max-w-[65ch] break-words [font-variant-numeric:tabular-nums] hero-stagger-rise"
            style={
              {
                '--hero-step': 1,
                color: 'var(--text-secondary)',
              } as React.CSSProperties
            }
          >
            {audit.subheadline[language]}
          </p>
        </div>

        {/* Clean Horizontal Accounting Ledger Strip */}
        <dl
          className="flex flex-col sm:flex-row sm:items-stretch justify-between gap-4 sm:gap-0 py-4 px-4 rounded-lg border divide-y sm:divide-y-0 sm:divide-x hero-stagger-rise"
          style={
            {
              '--hero-step': 2,
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
            } as React.CSSProperties
          }
        >
          <div className="sm:pr-6 pt-1 sm:pt-0 min-w-0 flex-1">
            <dt
              title={labels.billedLabel}
              className="text-[13px] font-semibold truncate"
              style={{ color: 'var(--text-muted)' }}
            >
              {labels.billedLabel}
            </dt>
            <dd
              className="mt-1 break-words"
              style={{ color: 'var(--text-primary)' }}
            >
              {audit.billedAmount === null ? (
                <span
                  className="text-[14px] font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Not specified in document
                </span>
              ) : (
                <span className="text-[22px] font-bold tabular-mono tracking-tight">
                  {formatINR(animatedBilled)}
                </span>
              )}
            </dd>
          </div>

          <div className="sm:px-6 pt-3 sm:pt-0 min-w-0 flex-1">
            <dt
              title={labels.expectedLabel}
              className="text-[13px] font-semibold truncate"
              style={{ color: 'var(--text-muted)' }}
            >
              {labels.expectedLabel}
            </dt>
            <dd
              className="mt-1 break-words"
              style={{ color: 'var(--text-primary)' }}
            >
              {audit.expectedAmount === null ? (
                <span
                  className="text-[14px] font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Not specified in document
                </span>
              ) : (
                <span className="text-[22px] font-bold tabular-mono tracking-tight">
                  {formatINR(animatedExpected)}
                </span>
              )}
            </dd>
          </div>

          <div className="sm:pl-6 pt-3 sm:pt-0 min-w-0 flex-1">
            <dt
              title={labels.discrepancyLabel}
              className="text-[13px] font-semibold truncate"
              style={{ color: 'var(--danger-text)' }}
            >
              {labels.discrepancyLabel}
            </dt>
            <dd
              className="mt-1 break-words"
              style={{ color: 'var(--danger)' }}
            >
              {audit.overchargeAmount === null ? (
                <span
                  className="text-[14px] font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Not specified in document
                </span>
              ) : (
                <span className="text-[22px] font-bold tabular-mono tracking-tight">
                  {formatINR(animatedOvercharge)}
                </span>
              )}
            </dd>
          </div>
        </dl>

        {/* Primary Action Buttons (Brand #166534 reserved for primary action + focus) */}
        <div
          className="flex flex-wrap items-center gap-3 pt-1 hero-stagger-rise"
          style={{ '--hero-step': 3 } as React.CSSProperties}
        >
          <button
            ref={magneticCta.ref}
            onMouseMove={magneticCta.onMouseMove}
            onMouseLeave={magneticCta.onMouseLeave}
            type="button"
            onClick={onOpenDisputeLetter}
            className="inline-flex items-center justify-center h-11 px-5 rounded-lg border border-transparent bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-[var(--brand-on)] text-[15px] font-bold ui-transition ui-btn-hover btn-specular active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {labels.generateLetterBtn}
          </button>

          <button
            type="button"
            disabled={!speechSupported}
            title={
              !speechSupported
                ? 'Voice readout is not supported in this browser'
                : undefined
            }
            onClick={onToggleSpeech}
            className={`inline-flex items-center justify-center h-11 px-4 rounded-lg text-[15px] font-semibold border ui-transition ui-btn-hover active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${
              speechState === 'playing'
                ? 'bg-[var(--ink)] border-transparent text-[var(--bg-card)]'
                : 'bg-[var(--bg-subtle)] border-[var(--border-strong)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)]'
            }`}
          >
            {speechState === 'playing' ? labels.pauseBtn : labels.listenBtn}
          </button>

          {speechState !== 'idle' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onStopSpeech}
                aria-label={labels.stopBtn}
                title={labels.stopBtn}
                className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] ui-transition ui-btn-hover active:scale-[0.98]"
              >
                <Square className="w-4 h-4 fill-current" aria-hidden="true" />
              </button>

              <div
                role="status"
                className="inline-flex items-center gap-2.5 h-11 px-3 rounded-lg border text-[13px] font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <div className="flex items-end gap-[3px] h-4" aria-hidden="true">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((bar) => (
                    <span
                      key={bar}
                      style={{
                        animationDelay: `${bar * 60}ms`,
                        animationPlayState:
                          speechState === 'playing' ? 'running' : 'paused',
                        backgroundColor: '#10B981',
                      }}
                      className="w-0.5 h-4 rounded-full voice-bar"
                    />
                  ))}
                </div>
                <span>
                  {speechState === 'paused' ? labels.listenBtn : labels.speakingStatus}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
