import React, { useEffect, useRef, useState } from 'react';
import { Moon, Scale, Sun, WifiOff, X } from 'lucide-react';
import { LanguageCode } from '../types';
import { LANGUAGES, UI_LABELS } from '../utils/i18n';
import { useMorphingIndicator } from '../utils/motion';

interface HeaderProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  isDark: boolean;
  onToggleDark: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageChange,
  isDark,
  onToggleDark,
}) => {
  const labels = UI_LABELS[language];
  const [popoverOpen, setPopoverOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const langMorph = useMorphingIndicator(language);

  useEffect(() => {
    if (!popoverOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setPopoverOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopoverOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [popoverOpen]);

  return (
    <header className="sticky top-0 z-40 forest-header text-white border-b curtain-reveal">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Logo & Title */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0 text-zinc-100">
            <Scale className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display text-[20px] font-bold tracking-[-0.02em] text-white leading-none shrink-0">
                NyayaSetu
              </span>
              <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[12px] font-medium border border-zinc-700 truncate">
                Bill &amp; Notice Forensics
              </span>
            </div>
            <span className="hidden sm:block text-[13px] text-zinc-400 mt-1 truncate">
              {labels.tagline}
            </span>
          </div>
        </div>

        {/* Right: Privacy Pill (sm+), Language Switcher, Icon-Only Utilities */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="relative hidden sm:block" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setPopoverOpen((prev) => !prev)}
              aria-expanded={popoverOpen}
              aria-haspopup="dialog"
              title={labels.privacyPopoverTitle}
              className="inline-flex items-center gap-2 h-9 px-3 rounded-full text-[13px] font-semibold bg-emerald-950/60 hover:bg-emerald-900/70 text-emerald-300 border border-emerald-500/40 ui-transition ui-btn-hover active:scale-[0.97]"
              style={{ boxShadow: '0 0 14px rgba(16, 185, 129, 0.2)' }}
            >
              <span
                className="w-2 h-2 rounded-full bg-[#10B981] ui-live-pulse shrink-0"
                style={{ boxShadow: '0 0 8px #10B981' }}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{labels.privacyFirstChip}</span>
            </button>

            {popoverOpen && (
              <div
                role="dialog"
                aria-label={labels.privacyPopoverTitle}
                className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] civic-card-elevated p-4 z-50"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3
                    className="text-[15px] font-bold truncate"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {labels.privacyPopoverTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setPopoverOpen(false)}
                    aria-label={labels.closeBtn}
                    className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] ui-transition active:scale-[0.98] shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <ul
                  className="space-y-2 text-[14px] list-disc pl-4"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <li>{labels.pillPii}</li>
                  <li>{labels.pillGrounding}</li>
                  <li>{labels.pillOffline}</li>
                </ul>
              </div>
            )}
          </div>

          {/* Language Switcher with Layout-Morphing Pill */}
          <div
            ref={langMorph.containerRef}
            role="group"
            aria-label="Language selector"
            className="relative grid grid-cols-4 h-9 p-1 rounded-lg bg-zinc-800 border border-zinc-700"
          >
            <div
              aria-hidden="true"
              className="absolute top-1 bottom-1 left-0 w-full rounded-md bg-white pointer-events-none"
              style={{
                transformOrigin: 'left center',
                transform: langMorph.pillStyle.ready
                  ? `translateX(${langMorph.pillStyle.x}px) scaleX(${langMorph.pillStyle.scaleX})`
                  : 'translateX(4px) scaleX(0.24)',
                transition: 'transform 220ms var(--ease-spring)',
              }}
            />
            {LANGUAGES.map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  ref={langMorph.registerItem(lang.code)}
                  type="button"
                  onClick={() => onLanguageChange(lang.code)}
                  aria-pressed={active}
                  title={lang.nativeName}
                  className={`relative z-10 px-2.5 xl:px-3 rounded-md text-[13px] font-semibold ui-transition whitespace-nowrap text-center flex items-center justify-center active:scale-[0.98] ${
                    active
                      ? 'text-zinc-900'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-700/60'
                  }`}
                >
                  <span className="xl:hidden">{lang.shortLabel}</span>
                  <span className="hidden xl:inline">{lang.nativeName}</span>
                </button>
              );
            })}
          </div>

          {/* Icon-only Offline Ready Indicator */}
          <span
            title={labels.offlineReadyTooltip}
            aria-label={labels.offlineReadyTooltip}
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 ui-live-pulse"
          >
            <WifiOff className="w-4 h-4" aria-hidden="true" />
          </span>

          {/* Icon-only Dark Mode Toggle */}
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-700 ui-transition ui-btn-hover active:scale-[0.98]"
          >
            {isDark ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
