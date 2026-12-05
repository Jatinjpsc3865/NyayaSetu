import React, { useEffect, useRef } from 'react';
import { CheckCircle2, Crosshair, ScanSearch } from 'lucide-react';
import { BoundingBox, BoxSeverity, LanguageCode, SampleDocument } from '../types';
import { UI_LABELS } from '../utils/i18n';
import { FacsimileDocument } from './FacsimileDocument';

interface DocumentViewerProps {
  doc: SampleDocument;
  language: LanguageCode;
  activeBboxIds: string[];
  shouldAutoScroll?: boolean;
  onSelectBbox: (bboxId: string | null) => void;
}

const SEVERITY_COLORS: Record<
  BoxSeverity,
  { stroke: string; fill: string; badgeBg: string; pill: string }
> = {
  critical: {
    stroke: '#DC2626',
    fill: 'rgba(220, 38, 38, 0.14)',
    badgeBg: 'bg-[#DC2626] text-white',
    pill: 'border-red-300 bg-red-50 text-red-800',
  },
  warning: {
    stroke: '#D97706',
    fill: 'rgba(217, 119, 6, 0.14)',
    badgeBg: 'bg-[#D97706] text-white',
    pill: 'border-amber-300 bg-amber-50 text-amber-900',
  },
  verified: {
    stroke: '#059669',
    fill: 'rgba(5, 150, 105, 0.12)',
    badgeBg: 'bg-[#059669] text-white',
    pill: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  },
  info: {
    stroke: '#0284C7',
    fill: 'rgba(2, 132, 199, 0.12)',
    badgeBg: 'bg-sky-600 text-white',
    pill: 'border-sky-300 bg-sky-50 text-sky-900',
  },
};

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  doc,
  language,
  activeBboxIds,
  shouldAutoScroll = false,
  onSelectBbox,
}) => {
  const labels = UI_LABELS[language];
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const boxRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Only scroll inside the document container when triggered from the right-hand cards/flags
  useEffect(() => {
    if (!shouldAutoScroll || activeBboxIds.length === 0) return;
    const primaryId = activeBboxIds[0];
    const el = boxRefs.current[primaryId];
    const container = scrollContainerRef.current;
    if (!el || !container) return;

    const containerRect = container.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const isVisible =
      elRect.top >= containerRect.top + 32 &&
      elRect.bottom <= containerRect.bottom - 16;

    if (!isVisible) {
      const targetTop =
        container.scrollTop + (elRect.top - containerRect.top) - 44;
      container.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth',
      });
    }
  }, [activeBboxIds, shouldAutoScroll]);

  const activeBoxes = doc.boundingBoxes.filter((b) =>
    activeBboxIds.includes(b.id)
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      {/* Viewer Top Bar */}
      <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ScanSearch className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-bold tracking-wide">
            {labels.documentFacsimileTitle}
          </h2>
        </div>
        <span className="text-[11px] text-slate-300 flex items-center gap-1.5">
          <Crosshair className="w-3.5 h-3.5 text-sky-400" />
          {labels.hoverHint}
        </span>
      </div>

      {/* Bounding Box Quick Filter Chips */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-1.5">
        {doc.boundingBoxes.map((box: BoundingBox) => {
          const isHighlighted = activeBboxIds.includes(box.id);
          const style = SEVERITY_COLORS[box.severity];
          return (
            <button
              key={box.id}
              type="button"
              onClick={() => onSelectBbox(isHighlighted ? null : box.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                isHighlighted
                  ? `${style.badgeBg} border-transparent shadow-sm`
                  : `${style.pill} hover:opacity-90`
              }`}
            >
              {box.label}
            </button>
          );
        })}
      </div>

      {/* Facsimile Canvas + Exact Coordinate Bounding-Box Overlays */}
      <div
        ref={scrollContainerRef}
        className="p-3 sm:p-4 bg-slate-100/80 overflow-y-auto max-h-[820px]"
      >
        <div className="relative w-full max-w-[740px] mx-auto rounded-xl overflow-hidden shadow-md border border-slate-300 bg-white">
          <FacsimileDocument doc={doc} />

          {/* Interactive Overlay Layer aligned to 800x1060 coordinate space */}
          <div className="absolute inset-0 pointer-events-none">
            {doc.boundingBoxes.map((box) => {
              const isHighlighted = activeBboxIds.includes(box.id);
              const style = SEVERITY_COLORS[box.severity];

              const leftPct = `${(box.x / 800) * 100}%`;
              const topPct = `${(box.y / 1060) * 100}%`;
              const widthPct = `${(box.width / 800) * 100}%`;
              const heightPct = `${(box.height / 1060) * 100}%`;

              return (
                <div
                  key={box.id}
                  ref={(el) => {
                    boxRefs.current[box.id] = el;
                  }}
                  onClick={() => onSelectBbox(isHighlighted ? null : box.id)}
                  style={{
                    left: leftPct,
                    top: topPct,
                    width: widthPct,
                    height: heightPct,
                    borderColor: style.stroke,
                    backgroundColor: isHighlighted
                      ? style.fill
                      : 'rgba(255,255,255,0.01)',
                  }}
                  className={`absolute pointer-events-auto cursor-pointer rounded-md border-2 transition-colors duration-150 ${
                    isHighlighted
                      ? 'ring-2 ring-amber-400/70 z-20'
                      : 'border-dashed opacity-70 hover:opacity-100 z-10'
                  }`}
                >
                  {/* Connecting Badge: Source Line Verified */}
                  {isHighlighted && (
                    <div
                      className={`absolute -top-7 left-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-md whitespace-nowrap ${style.badgeBg}`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{labels.sourceLineVerified}</span>
                      <span className="opacity-85 font-mono text-[10px]">
                        [{box.x},{box.y},{box.width},{box.height}]
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Grounding Footer Bar (fixed height prevents layout shift) */}
      <div className="px-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 flex items-center justify-between gap-2 h-[44px] overflow-hidden">
        {activeBoxes.length > 0 ? (
          <div className="flex items-center gap-2 font-medium text-slate-800 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate">
              <strong className="text-[#0F172A]">{activeBoxes[0].label}:</strong>{' '}
              {activeBoxes[0].sourceLine}
            </span>
          </div>
        ) : (
          <span className="truncate">
            {doc.boundingBoxes.length} forensic source zones indexed • Zero-hallucination coordinate lock
          </span>
        )}
      </div>
    </div>
  );
};
