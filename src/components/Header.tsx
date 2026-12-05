import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Moon,
  Scale,
  ShieldCheck,
  Sun,
  WifiOff,
  X,
} from 'lucide-react';
import { LanguageCode } from '../types';
import { LANGUAGES, UI_LABELS } from '../utils/i18n';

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
    <header
      className="sticky top-0 z-40 border-b transition-colors duration-150 backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left: Logo + Brand Name */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white shadow-sm"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <Scale className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span
              className="text-[20px] font-bold tracking-tight block leading-none"
              style={{ color: 'var(--text-primary)' }}
            >
              NyayaSetu
            </span>
            <span
              className="hidden sm:block text-[13px] mt-1 truncate"
              style={{ color: 'var(--text-muted)' }}
            >
              {labels.tagline}
            </span>
          </div>
        </div>

        {/* Right: Privacy-first popover chip, Language segmented control, Offline icon, Dark mode */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Single Privacy-first chip with Popover */}
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setPopoverOpen((prev) => !prev)}
              aria-expanded={popoverOpen}
              aria-haspopup="dialog"
              title={labels.privacyPopoverTitle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-semibold border transition-colors duration-150"
              style={{
                backgroundColor: 'var(--success-soft)',
                borderColor: 'var(--success-border)',
                color: 'var(--success-text)',
              }}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">{labels.privacyFirstChip}</span>
            </button>

            {popoverOpen && (
              <div
                role="dialog"
                aria-label={labels.privacyPopoverTitle}
                className="absolute right-0 mt-2 w-80 rounded-2xl border p-4 z-50 animate-tab-enter"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  boxShadow: 'var(--shadow-elevated)',
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3
                    className="text-[14px] font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {labels.privacyPopoverTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setPopoverOpen(false)}
                    aria-label={labels.closeBtn}
                    className="p-1 rounded-lg hover:opacity-80"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <ul className="space-y-2.5 text-[13px]">
                  <li className="flex items-start gap-2.5">
                    <Lock
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: 'var(--success)' }}
                    />
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {labels.pillPii}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: 'var(--success)' }}
                    />
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {labels.pillGrounding}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <WifiOff
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: 'var(--success)' }}
                    />
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {labels.pillOffline}
                    </span>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Language Segmented Control */}
          <div
            role="group"
            aria-label="Language selector"
            className="inline-flex items-center p-1 rounded-xl border"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {LANGUAGES.map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onLanguageChange(lang.code)}
                  aria-pressed={active}
                  title={lang.nativeName}
                  className="px-2.5 py-1 rounded-lg text-[13px] font-semibold transition-all duration-150"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-primary)',
                          boxShadow: 'var(--shadow-card)',
                        }
                      : {
                          color: 'var(--text-muted)',
                        }
                  }
                >
                  {lang.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Offline Ready Icon Indicator */}
          <span
            title={labels.offlineReadyTooltip}
            aria-label={labels.offlineReadyTooltip}
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-xl border"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--success)',
            }}
          >
            <WifiOff className="w-4 h-4" aria-hidden="true" />
          </span>

          {/* Dark Mode Toggle */}
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-colors duration-150"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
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
