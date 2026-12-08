import React from 'react';
import { ChevronRight } from 'lucide-react';
import { LanguageCode } from '../types';

export type WorkflowStepId = 1 | 2 | 3 | 4;

interface ProgressStepperProps {
  currentStep: WorkflowStepId;
  language: LanguageCode;
  onStepClick?: (step: WorkflowStepId) => void;
}

const STEP_LABELS: Record<
  LanguageCode,
  [string, string, string, string]
> = {
  en: [
    'Choose / Upload Notice',
    'Privacy Shield (PII Masked)',
    'Overcharge & Trap Audit',
    'Action & Dispute Letter',
  ],
  hi: [
    'नोटिस चुनें / अपलोड करें',
    'प्राइवेसी शील्ड (PII मास्क्ड)',
    'अतिरिक्त शुल्क एवं जाल ऑडिट',
    'कार्रवाई एवं विवाद पत्र',
  ],
  gu: [
    'નોટિસ પસંદ / અપલોડ કરો',
    'પ્રાઇવસી શીલ્ડ (PII માસ્ક્ડ)',
    'વધારાનું બિલ અને છેતરપિંડી ઓડિટ',
    'કાર્યવાહી અને તકરાર પત્ર',
  ],
  mr: [
    'नोटीस निवडा / अपलोड करा',
    'प्रायव्हसी शील्ड (PII मास्क्ड)',
    'जादा बिल व सापळा ऑडिट',
    'कृती आणि तक्रार पत्र',
  ],
};

export const ProgressStepper: React.FC<ProgressStepperProps> = ({
  currentStep,
  language,
  onStepClick,
}) => {
  const labels = STEP_LABELS[language];

  const steps: { id: WorkflowStepId; num: string; label: string }[] = [
    { id: 1, num: '01', label: labels[0] },
    { id: 2, num: '02', label: labels[1] },
    { id: 3, num: '03', label: labels[2] },
    { id: 4, num: '04', label: labels[3] },
  ];

  return (
    <nav
      aria-label="Workflow quick-jump stepper"
      className="civic-card px-3 sm:px-4 py-2 overflow-x-auto"
    >
      <ol className="flex items-center justify-between gap-2 min-w-max">
        {steps.map((step, idx) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;

          return (
            <React.Fragment key={step.id}>
              <li>
                <button
                  type="button"
                  onClick={() => onStepClick?.(step.id)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border text-[13px] sm:text-[14px] font-semibold transition-colors duration-150 whitespace-nowrap active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${
                    isCurrent
                      ? 'bg-[var(--action-primary)] border-transparent text-[var(--bg-surface)] hover:bg-[var(--action-hover)]'
                      : isCompleted
                        ? 'bg-[var(--brand-soft)] border-[var(--brand-border)] text-[var(--brand-text)] hover:border-[var(--brand-primary)]'
                        : 'bg-[var(--bg-subtle)] border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="tabular-mono font-bold">{step.num}.</span>
                  <span>{step.label}</span>
                </button>
              </li>

              {idx < steps.length - 1 && (
                <li aria-hidden="true" className="shrink-0">
                  <ChevronRight
                    className="w-4 h-4"
                    style={{
                      color: isCompleted
                        ? 'var(--brand-primary)'
                        : 'var(--text-muted)',
                    }}
                  />
                </li>
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};
