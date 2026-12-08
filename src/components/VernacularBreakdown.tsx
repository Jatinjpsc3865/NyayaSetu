import React from 'react';
import { Check } from 'lucide-react';
import { AuditResult, LanguageCode, SampleDocument } from '../types';
import { computeDeadlineCountdown } from '../utils/auditEngine';
import { UI_LABELS } from '../utils/i18n';
import {
  useCardTilt,
  useGridSpotlight,
  useMorphingIndicator,
  useScrollReveal,
} from '../utils/motion';

export type AuditSectionFilterId =
  | 'all'
  | 'summary'
  | 'amounts'
  | 'deadline'
  | 'nextSteps'
  | 'legalBasis';

interface VernacularBreakdownProps {
  doc: SampleDocument;
  audit: AuditResult;
  language: LanguageCode;
  activeFilter: AuditSectionFilterId;
  onFilterChange: (filter: AuditSectionFilterId) => void;
  activeBboxIds: string[];
  checkedSteps: Record<number, boolean>;
  onToggleStep: (stepIndex: number) => void;
  onViewInDocument: (
    bboxIds: string[],
    autoScroll?: boolean,
    sourceEl?: HTMLElement | null
  ) => void;
}

const FILTER_LABELS: Record<
  LanguageCode,
  Record<AuditSectionFilterId, string>
> = {
  en: {
    all: 'All Insights',
    summary: 'Summary',
    amounts: 'Amounts & Math',
    deadline: 'Deadline',
    nextSteps: 'Next Steps',
    legalBasis: 'Legal Basis',
  },
  hi: {
    all: 'सभी निष्कर्ष',
    summary: 'सारांश',
    amounts: 'राशि और गणित',
    deadline: 'अंतिम तिथि',
    nextSteps: 'अगले कदम',
    legalBasis: 'कानूनी आधार',
  },
  gu: {
    all: 'બધા તારણો',
    summary: 'સારાંશ',
    amounts: 'રકમ અને ગણિત',
    deadline: 'અંતિમ તારીખ',
    nextSteps: 'આગળનાં પગલાં',
    legalBasis: 'કાયદાકીય આધાર',
  },
  mr: {
    all: 'सर्व निष्कर्ष',
    summary: 'सारांश',
    amounts: 'रक्कम व गणित',
    deadline: 'अंतिम मुदत',
    nextSteps: 'पुढील पावले',
    legalBasis: 'कायदेशीर आधार',
  },
};

export const VernacularBreakdown: React.FC<VernacularBreakdownProps> = ({
  doc,
  audit,
  language,
  activeFilter,
  onFilterChange,
  activeBboxIds,
  checkedSteps,
  onToggleStep,
  onViewInDocument,
}) => {
  const labels = UI_LABELS[language];
  const filterText = FILTER_LABELS[language];
  const { vernacular } = doc;
  const countdown = computeDeadlineCountdown(doc.entities.dueDate);
  const legalReveal = useScrollReveal<HTMLElement>();
  const summaryTilt = useCardTilt<HTMLElement>(2);
  const amountTilt = useCardTilt<HTMLElement>(2);
  const filterMorph = useMorphingIndicator(activeFilter);
  const gridSpotlight = useGridSpotlight<HTMLDivElement>();

  const filterTabs: { id: AuditSectionFilterId; label: string }[] = [
    { id: 'all', label: filterText.all },
    { id: 'summary', label: filterText.summary },
    { id: 'amounts', label: filterText.amounts },
    { id: 'deadline', label: filterText.deadline },
    { id: 'nextSteps', label: filterText.nextSteps },
    { id: 'legalBasis', label: filterText.legalBasis },
  ];

  const isCardActive = (bboxIds: string[]) =>
    bboxIds.some((id) => activeBboxIds.includes(id));

  const showSummary = activeFilter === 'all' || activeFilter === 'summary';
  const showAmounts = activeFilter === 'all' || activeFilter === 'amounts';
  const showDeadline = activeFilter === 'all' || activeFilter === 'deadline';
  const showNextSteps = activeFilter === 'all' || activeFilter === 'nextSteps';
  const showLegalBasis =
    activeFilter === 'all' || activeFilter === 'legalBasis';

  const ViewInDocButton: React.FC<{ bboxIds: string[] }> = ({ bboxIds }) => {
    if (!bboxIds.length) return null;
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onViewInDocument(bboxIds, true, e.currentTarget);
        }}
        className="inline-flex items-center h-8 px-3 rounded-md text-[13px] font-semibold border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] ui-transition ui-btn-hover active:scale-[0.98] shrink-0 whitespace-nowrap"
      >
        {labels.viewInDocument}
      </button>
    );
  };

  return (
    <section
      key={doc.id}
      aria-label="Vernacular forensic breakdown"
      className="space-y-4"
    >
      {/* Sticky Section Filter Tabs (Layout-morphing pill via translateX + scaleX) */}
      <div className="sticky top-20 z-20 civic-card p-1 overflow-x-auto">
        <div
          ref={filterMorph.containerRef}
          role="tablist"
          aria-label="Filter audit insights"
          className="relative grid grid-cols-6 min-w-[600px]"
        >
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-0 w-full rounded-lg pointer-events-none"
            style={{
              backgroundColor: 'var(--brand)',
              transformOrigin: 'left center',
              transform: filterMorph.pillStyle.ready
                ? `translateX(${filterMorph.pillStyle.x}px) scaleX(${filterMorph.pillStyle.scaleX})`
                : 'translateX(0px) scaleX(0.1667)',
              transition: 'transform 240ms var(--ease-spring)',
            }}
          />
          {filterTabs.map((tab) => {
            const selected = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                ref={filterMorph.registerItem(tab.id)}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => onFilterChange(tab.id)}
                className={`relative z-10 h-9 px-3 rounded-lg text-[13px] font-bold text-center whitespace-nowrap truncate ui-transition active:scale-[0.98] ${
                  selected
                    ? 'text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtered Cards Stream with Grid Radial Spotlight */}
      <div
        ref={gridSpotlight.ref}
        onMouseMove={gridSpotlight.onMouseMove}
        onMouseLeave={gridSpotlight.onMouseLeave}
        key={`${doc.id}-${language}-${activeFilter}`}
        className="space-y-4 tab-panel-crossfade"
      >
        {/* Card 1: What This Document Is */}
        {showSummary && (
          <article
            ref={summaryTilt.ref}
            onMouseMove={summaryTilt.onMouseMove}
            onMouseLeave={summaryTilt.onMouseLeave}
            onClick={(e) =>
              vernacular.whatIsThis.bboxIds.length &&
              onViewInDocument(
                vernacular.whatIsThis.bboxIds,
                true,
                e.currentTarget
              )
            }
            style={
              {
                '--stagger-idx': 0,
                borderColor: isCardActive(vernacular.whatIsThis.bboxIds)
                  ? 'var(--brand)'
                  : 'var(--border-subtle)',
              } as React.CSSProperties
            }
            className={`civic-card civic-card-interactive card-spotlight ui-card-cascade p-5 sm:p-6 space-y-3 ${
              vernacular.whatIsThis.bboxIds.length ? 'cursor-pointer' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="font-display text-[18px] sm:text-[20px] font-bold leading-snug min-w-0 flex-1 break-words [font-variant-numeric:tabular-nums]"
                style={{ color: 'var(--text-primary)' }}
              >
                01. {vernacular.whatIsThis.title[language]}
              </h2>
              <ViewInDocButton bboxIds={vernacular.whatIsThis.bboxIds} />
            </div>

            <div
              className="rounded-lg p-4 border space-y-1"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div
                className="text-[15px] font-bold leading-snug break-words"
                style={{ color: 'var(--text-primary)' }}
              >
                {vernacular.whatIsThis.docType[language]}
              </div>
              <div
                className="text-[14px] leading-relaxed break-words max-w-[65ch]"
                style={{ color: 'var(--text-secondary)' }}
              >
                {vernacular.whatIsThis.issuer[language]}
              </div>
            </div>

            <p
              className="text-[15px] sm:text-[16px] leading-[1.65] max-w-[65ch] break-words"
              style={{ color: 'var(--text-secondary)' }}
            >
              {vernacular.whatIsThis.summary[language]}
            </p>
          </article>
        )}

        {/* Card 2: Amount & Audit Breakdown */}
        {showAmounts && (
          <article
            ref={amountTilt.ref}
            onMouseMove={amountTilt.onMouseMove}
            onMouseLeave={amountTilt.onMouseLeave}
            onClick={(e) =>
              vernacular.amountAndAudit.bboxIds.length &&
              onViewInDocument(
                vernacular.amountAndAudit.bboxIds,
                true,
                e.currentTarget
              )
            }
            style={
              {
                '--stagger-idx': 1,
                borderColor: isCardActive(vernacular.amountAndAudit.bboxIds)
                  ? 'var(--danger)'
                  : 'var(--border-subtle)',
              } as React.CSSProperties
            }
            className={`civic-card civic-card-interactive card-spotlight ui-card-cascade p-5 sm:p-6 space-y-4 ${
              vernacular.amountAndAudit.bboxIds.length ? 'cursor-pointer' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="font-display text-[18px] sm:text-[20px] font-bold leading-snug min-w-0 flex-1 break-words [font-variant-numeric:tabular-nums]"
                style={{ color: 'var(--text-primary)' }}
              >
                02. {vernacular.amountAndAudit.title[language]}
              </h2>
              <ViewInDocButton bboxIds={vernacular.amountAndAudit.bboxIds} />
            </div>

            <div className="flex flex-wrap gap-2">
              <span
                className="px-3 py-1 rounded-full text-[13px] font-semibold tabular-mono border"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {vernacular.amountAndAudit.billedLabel[language]}
              </span>
              <span
                className="px-3 py-1 rounded-full text-[13px] font-semibold tabular-mono border"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                {vernacular.amountAndAudit.expectedLabel[language]}
              </span>
              <span
                className="px-3 py-1 rounded-full text-[13px] font-semibold tabular-mono border"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  borderColor: 'var(--danger-border)',
                  color: 'var(--danger-text)',
                }}
              >
                {vernacular.amountAndAudit.discrepancyLabel[language]}
              </span>
            </div>

            <p
              className="text-[15px] sm:text-[16px] leading-[1.65] max-w-[65ch] break-words"
              style={{ color: 'var(--text-secondary)' }}
            >
              {vernacular.amountAndAudit.summary[language]}
            </p>

            <div className="space-y-3 pt-1">
              <h3
                className="text-[13px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                {labels.redFlagsHeading}
              </h3>
              {audit.redFlags.length === 0 ? (
                <div
                  className="rounded-lg border p-4 text-[14px] leading-relaxed max-w-[65ch]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  No billing discrepancies or scam patterns were found in this document.
                </div>
              ) : (
                audit.redFlags.map((flag, flagIdx) => {
                  const accentColor =
                    flag.severity === 'critical'
                      ? 'var(--danger)'
                      : flag.severity === 'warning'
                        ? 'var(--warning)'
                        : 'var(--ink)';

                  return (
                    <div
                      key={flag.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (flag.bboxId) {
                          onViewInDocument([flag.bboxId], true, e.currentTarget);
                        }
                      }}
                      className={`rounded-lg border p-4 space-y-2 ui-transition ui-card-cascade ${
                        flag.bboxId
                          ? 'cursor-pointer hover:bg-[var(--bg-hover)]'
                          : ''
                      }`}
                      style={
                        {
                          '--stagger-idx': flagIdx,
                          backgroundColor: 'var(--bg-subtle)',
                          borderColor:
                            flag.bboxId && activeBboxIds.includes(flag.bboxId)
                              ? accentColor
                              : 'var(--border-subtle)',
                          borderLeftWidth: '3px',
                          borderLeftColor: accentColor,
                        } as React.CSSProperties
                      }
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="text-[15px] font-bold leading-snug break-words"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {flag.title[language]}
                        </span>
                        {flag.verified === false && (
                          <span
                            className="px-2.5 py-0.5 rounded-full text-[12px] font-semibold border whitespace-nowrap"
                            style={{
                              backgroundColor: 'var(--warning-soft)',
                              borderColor: 'var(--warning-border)',
                              color: 'var(--warning-text)',
                            }}
                          >
                            Unverified
                          </span>
                        )}
                      </div>
                      <p
                        className="text-[14px] leading-[1.65] max-w-[65ch] break-words"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {flag.detail[language]}
                      </p>
                      {flag.bboxId && (
                        <div>
                          <ViewInDocButton bboxIds={[flag.bboxId]} />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </article>
        )}

        {/* Card 3: Hard Deadline & Grace Window */}
        {showDeadline && (
          <article
            onClick={(e) =>
              vernacular.deadlineAndGrace.bboxIds.length &&
              onViewInDocument(
                vernacular.deadlineAndGrace.bboxIds,
                true,
                e.currentTarget
              )
            }
            style={
              {
                '--stagger-idx': 2,
                borderColor: isCardActive(vernacular.deadlineAndGrace.bboxIds)
                  ? 'var(--warning)'
                  : 'var(--border-subtle)',
              } as React.CSSProperties
            }
            className={`civic-card civic-card-interactive card-spotlight ui-card-cascade p-5 sm:p-6 space-y-4 ${
              vernacular.deadlineAndGrace.bboxIds.length ? 'cursor-pointer' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="font-display text-[18px] sm:text-[20px] font-bold leading-snug min-w-0 flex-1 break-words [font-variant-numeric:tabular-nums]"
                style={{ color: 'var(--text-primary)' }}
              >
                03. {vernacular.deadlineAndGrace.title[language]}
              </h2>
              <ViewInDocButton bboxIds={vernacular.deadlineAndGrace.bboxIds} />
            </div>

            <div
              className="inline-flex items-center px-3 py-1.5 rounded-full border text-[13px] font-bold tabular-mono max-w-full leading-[1.65] break-words"
              style={{
                backgroundColor: 'var(--warning-soft)',
                borderColor: 'var(--warning-border)',
                color: 'var(--warning-text)',
              }}
            >
              {countdown.shortDate
                ? `${labels.dueLabel} ${countdown.shortDate}${
                    countdown.daysLeft !== null
                      ? ` · ${countdown.daysLeft} ${labels.daysLeftLabel}`
                      : ''
                  }`
                : `${labels.dueLabel}: Not specified in document`}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                className="rounded-lg border p-4 space-y-1 min-w-0"
                style={{
                  backgroundColor: 'var(--warning-soft)',
                  borderColor: 'var(--warning-border)',
                }}
              >
                <div
                  className="text-[13px] font-semibold"
                  style={{ color: 'var(--warning-text)' }}
                >
                  {labels.hardDeadlineLabel}
                </div>
                <div
                  className="text-[15px] font-bold tabular-mono leading-snug break-words"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {vernacular.deadlineAndGrace.hardDeadline[language]}
                </div>
              </div>

              <div
                className="rounded-lg border p-4 space-y-1 min-w-0"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div
                  className="text-[13px] font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {labels.graceWindowLabel}
                </div>
                <div
                  className="text-[15px] font-bold leading-snug break-words"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {vernacular.deadlineAndGrace.graceWindow[language]}
                </div>
              </div>
            </div>

            <p
              className="text-[15px] sm:text-[16px] leading-[1.65] max-w-[65ch] break-words"
              style={{ color: 'var(--text-secondary)' }}
            >
              {vernacular.deadlineAndGrace.summary[language]}
            </p>
          </article>
        )}

        {/* Card 4: Exact Next Action */}
        {showNextSteps && (
          <article
            onClick={(e) =>
              vernacular.exactNextAction.bboxIds.length &&
              onViewInDocument(
                vernacular.exactNextAction.bboxIds,
                true,
                e.currentTarget
              )
            }
            style={
              {
                '--stagger-idx': 3,
                borderColor: isCardActive(vernacular.exactNextAction.bboxIds)
                  ? 'var(--brand)'
                  : 'var(--border-subtle)',
              } as React.CSSProperties
            }
            className={`civic-card civic-card-interactive card-spotlight ui-card-cascade p-5 sm:p-6 space-y-4 ${
              vernacular.exactNextAction.bboxIds.length ? 'cursor-pointer' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="font-display text-[18px] sm:text-[20px] font-bold leading-snug min-w-0 flex-1 break-words [font-variant-numeric:tabular-nums]"
                style={{ color: 'var(--text-primary)' }}
              >
                04. {vernacular.exactNextAction.title[language]}
              </h2>
              <ViewInDocButton bboxIds={vernacular.exactNextAction.bboxIds} />
            </div>

            <p
              className="text-[15px] font-semibold leading-[1.65] max-w-[65ch] break-words"
              style={{ color: 'var(--text-secondary)' }}
            >
              {vernacular.exactNextAction.summary[language]}
            </p>

            {vernacular.exactNextAction.steps[language].length === 0 ? (
              <div
                className="rounded-lg border p-4 text-[14px] leading-relaxed max-w-[65ch]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                No follow-up action steps are required right now.
              </div>
            ) : (
              <ol className="space-y-3">
                {vernacular.exactNextAction.steps[language].map((step, idx) => {
                  const isDone = Boolean(checkedSteps[idx]);
                  return (
                    <li key={idx} onClick={(e) => e.stopPropagation()}>
                      <label
                        className="flex items-start gap-3 p-4 rounded-lg border cursor-pointer ui-input-transition hover:border-[var(--border-strong)] focus-within:ring-2 focus-within:ring-[var(--focus-ring)] focus-within:ring-offset-2"
                        style={{
                          backgroundColor: isDone
                            ? 'var(--bg-card)'
                            : 'var(--bg-subtle)',
                          borderColor: isDone
                            ? 'var(--ink)'
                            : 'var(--border-subtle)',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => onToggleStep(idx)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className="w-6 h-6 rounded border flex items-center justify-center shrink-0 mt-0.5 ui-input-transition tabular-mono"
                          style={
                            isDone
                              ? {
                                  backgroundColor: 'var(--ink)',
                                  borderColor: 'var(--ink)',
                                  color: 'var(--bg-card)',
                                }
                              : {
                                  backgroundColor: 'var(--bg-card)',
                                  borderColor: 'var(--border-strong)',
                                  color: 'var(--text-muted)',
                                }
                          }
                        >
                          {isDone ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <span className="text-[13px] font-bold">
                              {idx + 1}
                            </span>
                          )}
                        </span>
                        <span
                          className={`text-[15px] leading-[1.65] min-w-0 flex-1 max-w-[65ch] break-words ${
                            isDone ? 'line-through opacity-75' : ''
                          }`}
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {step}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ol>
            )}
          </article>
        )}

        {/* Legal Basis Section */}
        {showLegalBasis && (
          <article
            ref={legalReveal.ref}
            style={{ '--stagger-idx': 4 } as React.CSSProperties}
            className={`civic-card card-spotlight ui-card-cascade ui-scroll-reveal p-5 sm:p-6 space-y-4 ${
              legalReveal.revealed ? 'is-revealed' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="font-display text-[18px] sm:text-[20px] font-bold leading-snug min-w-0 flex-1 break-words"
                style={{ color: 'var(--text-primary)' }}
              >
                {labels.citationsHeading}
              </h2>
              <ViewInDocButton bboxIds={vernacular.exactNextAction.bboxIds} />
            </div>

            <div
              className="rounded-lg border p-4 space-y-2"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div
                className="text-[13px] font-bold max-w-[65ch] break-words"
                style={{ color: 'var(--text-primary)' }}
              >
                {labels.statutoryBasis}:{' '}
                {vernacular.exactNextAction.statutoryNote[language]}
              </div>
              {audit.statutoryCitations.length === 0 ? (
                <p
                  className="text-[14px] leading-relaxed max-w-[65ch]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  No specific statutory citations matched this notice.
                </p>
              ) : (
                <ul className="space-y-2 max-w-[65ch]">
                  {audit.statutoryCitations.map((citation, idx) => (
                    <li
                      key={idx}
                      className="text-[14px] leading-[1.65] flex gap-2 min-w-0"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <span
                        className="shrink-0"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        •
                      </span>
                      <span className="min-w-0 flex-1 break-words">
                        {citation[language]}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        )}
      </div>
    </section>
  );
};
