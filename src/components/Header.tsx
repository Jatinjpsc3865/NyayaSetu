import React from 'react';
import { Lock, Scale, ShieldCheck, WifiOff } from 'lucide-react';
import { LanguageCode } from '../types';
import { UI_LABELS } from '../utils/i18n';

interface HeaderProps {
  language: LanguageCode;
}

export const Header: React.FC<HeaderProps> = ({ language }) => {
  const labels = UI_LABELS[language];

  return (
    <header className="bg-[#0F172A] text-white border-b border-slate-800 shadow-lg">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Brand Logo + Tagline */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md ring-1 ring-emerald-400/40 shrink-0">
            <Scale className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                NyayaSetu
              </h1>
              <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-800 text-emerald-300 border border-emerald-500/30">
                Bill &amp; Notice Decoder
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              {labels.tagline}
            </p>
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            {labels.pillPii}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-800/90 text-sky-200 border border-sky-500/35">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
            {labels.pillGrounding}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-800/90 text-amber-200 border border-amber-500/35">
            <WifiOff className="w-3.5 h-3.5 text-amber-400" />
            {labels.pillOffline}
          </span>
        </div>
      </div>
    </header>
  );
};
