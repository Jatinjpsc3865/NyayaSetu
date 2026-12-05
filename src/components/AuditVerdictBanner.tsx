import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { AuditResult, LanguageCode } from '../types';
import { formatINR } from '../utils/auditEngine';
import { UI_LABELS } from '../utils/i18n';

interface AuditVerdictBannerProps {
  audit: AuditResult;
  language: LanguageCode;
  onHighlightBbox: (bboxIds: string[]) => void;
}

export const AuditVerdictBanner: React.FC<AuditVerdictBannerProps> = ({
  audit,
  language,
  onHighlightBbox,
}) => {
  const labels = UI_LABELS[language];

  const isScam = audit.verdict === 'HIGH_RISK_SCAM';
  const isOvercharge = audit.verdict === 'OVERCHARGE_DETECTED';

  const bannerTheme = isScam
    ? {
        wrapper: 'bg-red-50 border-red-300',
        headerBg: 'bg-[#DC2626] text-white',
        icon: <ShieldAlert className="w-6 h-6 text-white shrink-0" />,
        textAccent: 'text-red-900',
        subAccent: 'text-red-800',
      }
    : isOvercharge
      ? {
          wrapper: 'bg-red-50/80 border-red-300',
          headerBg: 'bg-[#DC2626] text-white',
          icon: <AlertOctagon className="w-6 h-6 text-white shrink-0" />,
          textAccent: 'text-red-950',
          subAccent: 'text-red-800',
        }
      : {
          wrapper: 'bg-amber-50/80 border-amber-300',
          headerBg: 'bg-gradient-to-r from-[#059669] to-[#D97706] text-white',
          icon: <AlertTriangle className="w-6 h-6 text-white shrink-0" />,
          textAccent: 'text-slate-900',
          subAccent: 'text-amber-900',
        };

  return (
    <div
      className={`rounded-2xl border-2 shadow-sm overflow-hidden ${bannerTheme.wrapper}`}
    >
      {/* Top Verdict Strip */}
      <div
        className={`px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${bannerTheme.headerBg}`}
      >
        <div className="flex items-center gap-2.5">
          {bannerTheme.icon}
          <span className="text-sm sm:text-base font-extrabold tracking-wide uppercase">
            {audit.badgeText[language]}
          </span>
        </div>
        {audit.spikeMultiplier && (
          <span className="px-2.5 py-1 rounded-full bg-white/20 text-white text-xs font-extrabold">
            {audit.spikeMultiplier}x Consumption Spike
          </span>
        )}
      </div>

      {/* Headline & Exact Rupee Discrepancy Breakdown */}
      <div className="p-4 space-y-3.5">
        <div>
          <h3 className={`text-base sm:text-lg font-extrabold ${bannerTheme.textAccent}`}>
            {audit.headline[language]}
          </h3>
          <p className={`text-xs sm:text-sm font-semibold mt-0.5 ${bannerTheme.subAccent}`}>
            {audit.subheadline[language]}
          </p>
        </div>

        {/* 3-Metric Rupee Comparison Strip */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-white rounded-xl p-2.5 border border-slate-200">
            <div className="text-[11px] font-bold uppercase text-slate-500">
              {labels.billedLabel}
            </div>
            <div className="text-base sm:text-xl font-extrabold text-slate-900 font-mono mt-0.5">
              {formatINR(audit.billedAmount)}
            </div>
          </div>

          <div className="bg-white rounded-xl p-2.5 border border-emerald-200">
            <div className="text-[11px] font-bold uppercase text-emerald-700">
              {labels.expectedLabel}
            </div>
            <div className="text-base sm:text-xl font-extrabold text-[#059669] font-mono mt-0.5">
              {formatINR(audit.expectedAmount)}
            </div>
          </div>

          <div className="bg-white rounded-xl p-2.5 border border-red-200">
            <div className="text-[11px] font-bold uppercase text-red-700">
              {labels.discrepancyLabel}
            </div>
            <div className="text-base sm:text-xl font-extrabold text-[#DC2626] font-mono mt-0.5">
              {formatINR(audit.overchargeAmount)}
            </div>
          </div>
        </div>

        {/* Red-Flag Checklist (Interactive Grounding Sync) */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
            {labels.redFlagsHeading}
          </div>
          {audit.redFlags.map((flag) => (
            <button
              key={flag.id}
              type="button"
              onMouseEnter={() =>
                flag.bboxId ? onHighlightBbox([flag.bboxId]) : undefined
              }
              onMouseLeave={() => onHighlightBbox([])}
              onClick={() =>
                flag.bboxId ? onHighlightBbox([flag.bboxId]) : undefined
              }
              className="w-full text-left bg-white hover:bg-slate-50 rounded-xl p-3 border border-slate-200 hover:border-slate-400 transition-all flex items-start gap-2.5 shadow-xs"
            >
              {flag.severity === 'critical' ? (
                <AlertOctagon className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
              ) : flag.severity === 'warning' ? (
                <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-slate-900">
                  {flag.title[language]}
                </div>
                <div className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  {flag.detail[language]}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Statutory Citations */}
        <div className="bg-white/80 rounded-xl p-3 border border-slate-200">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-1.5">
            <BookOpen className="w-3.5 h-3.5 text-[#0F172A]" />
            {labels.citationsHeading}
          </div>
          <ul className="space-y-1">
            {audit.statutoryCitations.map((citation, idx) => (
              <li key={idx} className="text-xs text-slate-700 leading-snug flex gap-1.5">
                <span className="font-bold text-emerald-700">•</span>
                <span>{citation[language]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
