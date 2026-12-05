import React, { useRef } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  BadgeIndianRupee,
  BookOpen,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  Eye,
  FileSearch,
  Scale,
} from 'lucide-react';
import { AuditResult, LanguageCode, SampleDocument } from '../types';
import { computeDeadlineCountdown } from '../utils/auditEngine';
import { UI_LABELS } from '../utils/i18n';

export type AnalysisTabId =
  | 'summary'
  | 'amounts'
  | 'deadline'
  | 'nextSteps'
  | 'legalBasis';

interface VernacularBreakdownProps {
  doc: SampleDocument;
  audit: AuditResult;
  language: LanguageCode;
  activeTab: AnalysisTabId;
  onTabChange: (tab: AnalysisTabId) => void;
  checkedSteps: Record<number, boolean>;
  onToggleStep: (stepIndex: number) => void;
  onViewInDocument: (bboxIds: string[]) => void;
}

export const VernacularBreakdown: React.FC<VernacularBreakdownProps> = ({
  doc,
  audit,
  language,
  activeTab,
  onTabChange,
  checkedSteps,
  onToggleStep,
  onViewInDocument,
}) => {
  const labels = UI_LABELS[language];
  const { vernacular } = doc;
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const tabs: {
    id: AnalysisTabId;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'summary',
      label: labels.tabSummary,
      icon: <FileSearch className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'amounts',
      label: labels.tabAmounts,
      icon: <BadgeIndianRupee className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'deadline',
      label: labels.tabDeadline,
      icon: <Clock className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'nextSteps',
      label: labels.tabNextSteps,
      icon: <CheckSquare className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'legalBasis',
      label: labels.tabLegalBasis,
      icon: <Scale className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = tabs[(idx + 1) % tabs.length];
      onTabChange(next.id);
      tabRefs.current[next.id]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
      onTabChange(prev.id);
      tabRefs.current[prev.id]?.focus();
    }
  };

  const countdown = computeDeadlineCountdown(doc.entities.dueDate);

  const ViewInDocButton: React.FC<{ bboxIds: string[] }> = ({ bboxIds }) => {
    if (!bboxIds.length) return null;
    return (
      <button
        type="button"
        onClick={() => onViewInDocument(bboxIds)}
        className="inline-flex items-center gap-1.5 text-[13px] font-semibold transition-opacity hover:opacity-80"
        style={{ color: 'var(--brand-text)' }}
      >
        <Eye className="w-4 h-4" aria-hidden="true" />
        <span>{labels.viewInDocument}</span>
      </button>
    );
  };

  return (
    <section
      aria-label="Decoded notice analysis"
      className="rounded-2xl border overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Clean 5-Tab Bar */}
      <div
        role="tablist"
        aria-label="Analysis sections"
        className="flex items-center overflow-x-auto border-b px-2 sm:px-4 pt-2 gap-1"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-subtle)',
        }}
      >
        {tabs.map((tab, idx) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              type="button"
              onClick={() => onTabChange(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-[14px] font-semibold whitespace-nowrap rounded-t-xl border-b-2 transition-colors duration-150"
              style={
                isSelected
                  ? {
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--brand-text)',
                      borderBottomColor: 'var(--brand-primary)',
                    }
                  : {
                      backgroundColor: 'transparent',
                      color: 'var(--text-secondary)',
                      borderBottomColor: 'transparent',
                    }
              }
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Single Active Tab Panel */}
      <div className="p-5 sm:p-6">
        {activeTab === 'summary' && (
          <div
            key="summary"
            role="tabpanel"
            id="panel-summary"
            aria-labelledby="tab-summary"
            className="space-y-4 animate-tab-enter"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="text-[20px] font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {vernacular.whatIsThis.title[language]}
              </h2>
              <ViewInDocButton bboxIds={vernacular.whatIsThis.bboxIds} />
            </div>

            <div
              className="rounded-xl p-4 border space-y-1.5"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div
                className="text-[16px] font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {vernacular.whatIsThis.docType[language]}
              </div>
              <div
                className="text-[14px]"
                style={{ color: 'var(--text-secondary)' }}
              >
                {vernacular.whatIsThis.issuer[language]}
              </div>
            </div>

            <p
              className="text-[16px] leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              {vernacular.whatIsThis.summary[language]}
            </p>
          </div>
        )}

        {activeTab === 'amounts' && (
          <div
            key="amounts"
            role="tabpanel"
            id="panel-amounts"
            aria-labelledby="tab-amounts"
            className="space-y-5 animate-tab-enter"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="text-[20px] font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {vernacular.amountAndAudit.title[language]}
              </h2>
              <ViewInDocButton bboxIds={vernacular.amountAndAudit.bboxIds} />
            </div>

            <p
              className="text-[16px] leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              {vernacular.amountAndAudit.summary[language]}
            </p>

            {/* Forensic Findings (each with View in document link) */}
            <div className="space-y-3 pt-1">
              <h3
                className="text-[13px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                {labels.redFlagsHeading}
              </h3>

              {audit.redFlags.map((flag) => {
                const icon =
                  flag.severity === 'critical' ? (
                    <AlertOctagon
                      className="w-5 h-5 shrink-0 mt-0.5"
                      style={{ color: 'var(--danger)' }}
                    />
                  ) : flag.severity === 'warning' ? (
                    <AlertTriangle
                      className="w-5 h-5 shrink-0 mt-0.5"
                      style={{ color: 'var(--warning)' }}
                    />
                  ) : (
                    <CheckCircle2
                      className="w-5 h-5 shrink-0 mt-0.5"
                      style={{ color: 'var(--success)' }}
                    />
                  );

                return (
                  <div
                    key={flag.id}
                    className="rounded-xl border p-4 space-y-2 transition-colors duration-150"
                    style={{
                      backgroundColor: 'var(--bg-app)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-start gap-3">
                      {icon}
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="text-[15px] font-semibold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {flag.title[language]}
                          </span>
                          {flag.verified === false && (
                            <span
                              className="px-2 py-0.5 rounded-full text-[13px] font-semibold border"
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
                          className="text-[14px] leading-relaxed"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {flag.detail[language]}
                        </p>
                      </div>
                    </div>

                    {flag.bboxId && (
                      <div className="pl-8">
                        <ViewInDocButton bboxIds={[flag.bboxId]} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'deadline' && (
          <div
            key="deadline"
            role="tabpanel"
            id="panel-deadline"
            aria-labelledby="tab-deadline"
            className="space-y-4 animate-tab-enter"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="text-[20px] font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {vernacular.deadlineAndGrace.title[language]}
              </h2>
              <ViewInDocButton bboxIds={vernacular.deadlineAndGrace.bboxIds} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                className="rounded-xl border p-4 space-y-1"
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
                  className="text-[16px] font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {vernacular.deadlineAndGrace.hardDeadline[language]}
                </div>
              </div>

              <div
                className="rounded-xl border p-4 space-y-1"
                style={{
                  backgroundColor: 'var(--success-soft)',
                  borderColor: 'var(--success-border)',
                }}
              >
                <div
                  className="text-[13px] font-semibold"
                  style={{ color: 'var(--success-text)' }}
                >
                  {labels.graceWindowLabel}
                </div>
                <div
                  className="text-[16px] font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {vernacular.deadlineAndGrace.graceWindow[language]}
                </div>
              </div>
            </div>

            <p
              className="text-[16px] leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              {vernacular.deadlineAndGrace.summary[language]}
            </p>
          </div>
        )}

        {activeTab === 'nextSteps' && (
          <div
            key="nextSteps"
            role="tabpanel"
            id="panel-nextSteps"
            aria-labelledby="tab-nextSteps"
            className="space-y-4 animate-tab-enter"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="text-[20px] font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {vernacular.exactNextAction.title[language]}
              </h2>
              <ViewInDocButton bboxIds={vernacular.exactNextAction.bboxIds} />
            </div>

            {/* Visible Deadline Countdown */}
            <div
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-[14px] font-semibold"
              style={{
                backgroundColor: 'var(--warning-soft)',
                borderColor: 'var(--warning-border)',
                color: 'var(--warning-text)',
              }}
            >
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {countdown.shortDate
                  ? `${labels.dueLabel} ${countdown.shortDate}${
                      countdown.daysLeft !== null
                        ? ` · ${countdown.daysLeft} ${labels.daysLeftLabel}`
                        : ''
                    }`
                  : `${labels.dueLabel}: Not specified in document`}
              </span>
            </div>

            <p
              className="text-[15px] font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              {vernacular.exactNextAction.summary[language]}
            </p>

            {/* Numbered Checklist with Interactive Checkboxes */}
            <ol className="space-y-3">
              {vernacular.exactNextAction.steps[language].map((step, idx) => {
                const isDone = Boolean(checkedSteps[idx]);
                return (
                  <li key={idx}>
                    <label
                      className="flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-colors duration-150"
                      style={{
                        backgroundColor: isDone
                          ? 'var(--success-soft)'
                          : 'var(--bg-app)',
                        borderColor: isDone
                          ? 'var(--success-border)'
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
                        className="w-6 h-6 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-150"
                        style={
                          isDone
                            ? {
                                backgroundColor: 'var(--success)',
                                borderColor: 'var(--success)',
                                color: '#FFFFFF',
                              }
                            : {
                                backgroundColor: 'var(--bg-surface)',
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
                        className={`text-[15px] leading-relaxed ${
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
          </div>
        )}

        {activeTab === 'legalBasis' && (
          <div
            key="legalBasis"
            role="tabpanel"
            id="panel-legalBasis"
            aria-labelledby="tab-legalBasis"
            className="space-y-4 animate-tab-enter"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="text-[20px] font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {labels.citationsHeading}
              </h2>
              <ViewInDocButton bboxIds={vernacular.exactNextAction.bboxIds} />
            </div>

            <div
              className="rounded-xl border p-4 flex items-start gap-3"
              style={{
                backgroundColor: 'var(--success-soft)',
                borderColor: 'var(--success-border)',
              }}
            >
              <Scale
                className="w-5 h-5 shrink-0 mt-0.5"
                style={{ color: 'var(--success)' }}
                aria-hidden="true"
              />
              <div>
                <div
                  className="text-[13px] font-semibold"
                  style={{ color: 'var(--success-text)' }}
                >
                  {labels.statutoryBasis}
                </div>
                <div
                  className="text-[15px] font-semibold mt-0.5"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {vernacular.exactNextAction.statutoryNote[language]}
                </div>
              </div>
            </div>

            <ul className="space-y-3">
              {audit.statutoryCitations.map((citation, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border p-4 flex items-start gap-3"
                  style={{
                    backgroundColor: 'var(--bg-app)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <BookOpen
                    className="w-5 h-5 shrink-0 mt-0.5"
                    style={{ color: 'var(--brand-text)' }}
                    aria-hidden="true"
                  />
                  <span
                    className="text-[15px] leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {citation[language]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};
