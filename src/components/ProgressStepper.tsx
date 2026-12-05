import React from 'react';
import { Check } from 'lucide-react';
import { LanguageCode } from '../types';
import { UI_LABELS } from '../utils/i18n';

interface ProgressStepperProps {
  currentStep: 1 | 2 | 3;
  language: LanguageCode;
  onStepClick?: (step: 1 | 2 | 3) => void;
}

export const ProgressStepper: React.FC<ProgressStepperProps> = ({
  currentStep,
  language,
  onStepClick,
}) => {
  const labels = UI_LABELS[language];

  const steps: { id: 1 | 2 | 3; label: string }[] = [
    { id: 1, label: labels.stepUpload },
    { id: 2, label: labels.stepDecode },
    { id: 3, label: labels.stepAct },
  ];

  return (
    <nav aria-label="Progress" className="flex items-center justify-center sm:justify-start">
      <ol className="flex items-center gap-2 sm:gap-3">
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
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full transition-colors duration-150"
                  style={{
                    backgroundColor: isCurrent
                      ? 'var(--brand-soft)'
                      : 'transparent',
                  }}
                >
                  <span
                    className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[13px] font-bold transition-colors duration-150"
                    style={
                      isCompleted
                        ? {
                            backgroundColor: 'var(--success)',
                            color: '#FFFFFF',
                          }
                        : isCurrent
                          ? {
                              backgroundColor: 'var(--brand-primary)',
                              color: '#FFFFFF',
                            }
                          : {
                              backgroundColor: 'var(--bg-subtle)',
                              color: 'var(--text-muted)',
                            }
                    }
                  >
                    {isCompleted ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      step.id
                    )}
                  </span>
                  <span
                    className="text-[14px] font-semibold"
                    style={{
                      color: isCurrent
                        ? 'var(--brand-text)'
                        : isCompleted
                          ? 'var(--text-primary)'
                          : 'var(--text-muted)',
                    }}
                  >
                    {step.label}
                  </span>
                </button>
              </li>
              {idx < steps.length - 1 && (
                <li
                  aria-hidden="true"
                  className="w-6 sm:w-10 h-px"
                  style={{
                    backgroundColor:
                      currentStep > step.id
                        ? 'var(--success)'
                        : 'var(--border-strong)',
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};
