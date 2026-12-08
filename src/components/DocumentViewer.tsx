import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BoxSeverity,
  LanguageCode,
  RenderedPdfPage,
  SampleDocument,
} from '../types';
import { UI_LABELS } from '../utils/i18n';
import { FacsimileDocument } from './FacsimileDocument';
import { LaserScanOverlay } from './LaserScanOverlay';

interface DocumentViewerProps {
  doc: SampleDocument;
  scrubbedText: string;
  language: LanguageCode;
  activeBboxIds: string[];
  shouldAutoScroll?: boolean;
  onSelectBbox: (bboxId: string | null) => void;
  onRegisterBoxRef?: (bboxId: string, el: HTMLElement | null) => void;
  mobileExpanded: boolean;
  onToggleMobileExpand: (open: boolean) => void;
}

const SEVERITY_COLORS: Record<
  BoxSeverity,
  { stroke: string; fill: string; badgeBg: string }
> = {
  critical: {
    stroke: '#B91C1C',
    fill: 'rgba(185, 28, 28, 0.12)',
    badgeBg: '#B91C1C',
  },
  warning: {
    stroke: '#B45309',
    fill: 'rgba(180, 83, 9, 0.12)',
    badgeBg: '#B45309',
  },
  verified: {
    stroke: '#0F766E',
    fill: 'rgba(15, 118, 110, 0.12)',
    badgeBg: '#0F766E',
  },
  info: {
    stroke: '#0B1F1D',
    fill: 'rgba(11, 31, 29, 0.08)',
    badgeBg: '#0B1F1D',
  },
};

const ScannerReticle: React.FC<{ color: string }> = ({ color }) => (
  <div
    aria-hidden="true"
    className="absolute inset-0 pointer-events-none scanner-reticle-active"
  >
    <span
      className="absolute -inset-1 rounded border reticle-pulse-ring"
      style={{ borderColor: color }}
    />
    <span
      className="absolute -top-1 -left-1 w-3.5 h-3.5 border-t-[3px] border-l-[3px] rounded-tl-sm"
      style={{ borderColor: color }}
    />
    <span
      className="absolute -top-1 -right-1 w-3.5 h-3.5 border-t-[3px] border-r-[3px] rounded-tr-sm"
      style={{ borderColor: color }}
    />
    <span
      className="absolute -bottom-1 -left-1 w-3.5 h-3.5 border-b-[3px] border-l-[3px] rounded-bl-sm"
      style={{ borderColor: color }}
    />
    <span
      className="absolute -bottom-1 -right-1 w-3.5 h-3.5 border-b-[3px] border-r-[3px] rounded-br-sm"
      style={{ borderColor: color }}
    />
  </div>
);

const PdfPageCanvas: React.FC<{ page: RenderedPdfPage }> = ({ page }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(
    'loading'
  );

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setStatus('error');
      return;
    }

    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      canvas.width = page.width;
      canvas.height = page.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      setStatus('loaded');
    };
    img.onerror = () => {
      if (!cancelled) setStatus('error');
    };
    img.src = page.imageUrl;

    return () => {
      cancelled = true;
    };
  }, [page]);

  if (status === 'error') {
    return (
      <div
        role="alert"
        className="w-full min-h-[240px] flex flex-col items-center justify-center p-6 text-center bg-zinc-50 text-zinc-700 gap-2"
      >
        <p className="text-[14px] font-semibold">
          Could not render page <span className="tabular-mono">{page.pageNumber}</span> preview.
        </p>
        <p className="text-[13px] text-zinc-500 max-w-sm">
          Extracted text and audit findings remain available in the panel on the right.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full bg-white">
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-zinc-100"
        />
      )}
      <canvas
        ref={canvasRef}
        width={page.width}
        height={page.height}
        aria-label={`Uploaded document page ${page.pageNumber}`}
        className="w-full h-auto block bg-white"
      />
    </div>
  );
};

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  doc,
  scrubbedText,
  language,
  activeBboxIds,
  shouldAutoScroll = false,
  onSelectBbox,
  onRegisterBoxRef,
  mobileExpanded,
  onToggleMobileExpand,
}) => {
  const labels = UI_LABELS[language];
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const boxRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [zoomPct, setZoomPct] = useState<number>(100);
  const [maskPii, setMaskPii] = useState<boolean>(false);

  useEffect(() => {
    if (!shouldAutoScroll || activeBboxIds.length === 0) return;
    const primaryId = activeBboxIds[0];

    const scrollToTarget = () => {
      const el = boxRefs.current[primaryId];
      const container = scrollContainerRef.current;
      if (!el || !container) return;

      const containerRect = container.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      if (elRect.height === 0) return;

      const isVisible =
        elRect.top >= containerRect.top + 36 &&
        elRect.bottom <= containerRect.bottom - 16;

      if (!isVisible) {
        const targetTop =
          container.scrollTop + (elRect.top - containerRect.top) - 48;
        container.scrollTo({
          top: Math.max(0, targetTop),
          behavior: 'smooth',
        });
      }
    };

    scrollToTarget();
    const timer = window.setTimeout(scrollToTarget, 270);
    return () => window.clearTimeout(timer);
  }, [activeBboxIds, shouldAutoScroll, mobileExpanded]);

  const activeBoxes = doc.boundingBoxes.filter((b) =>
    activeBboxIds.includes(b.id)
  );

  const handleZoomOut = () => setZoomPct((z) => Math.max(75, z - 15));
  const handleZoomIn = () => setZoomPct((z) => Math.min(145, z + 15));
  const handleFitWidth = () => setZoomPct(100);

  const engineBadge =
    doc.extractionEngine === 'client_ocr'
      ? {
          text: 'Client OCR Fallback Verified',
          bg: '#FFFBEB',
          border: '#FDE68A',
          color: '#92400E',
        }
      : doc.extractionEngine === 'vector_pdf' ||
          doc.extractionEngine === 'mixed_pdf_ocr'
        ? {
            text:
              doc.extractionEngine === 'mixed_pdf_ocr'
                ? 'Vector + Client OCR Verified'
                : 'Vector PDF Layer Verified',
            bg: '#F0FDFA',
            border: '#99F6E4',
            color: '#0F766E',
          }
        : null;

  const hasRenderedPdfPages = Boolean(doc.pdfPages && doc.pdfPages.length > 0);
  const isEmptyDocument =
    doc.kind === 'custom_upload' &&
    !hasRenderedPdfPages &&
    !doc.customImageUrl &&
    !doc.rawText.trim();

  const setRef = (id: string, el: HTMLDivElement | null) => {
    boxRefs.current[id] = el;
    onRegisterBoxRef?.(id, el);
  };

  return (
    <div className="civic-card border-beam-card overflow-hidden flex flex-col lg:h-[calc(100vh-140px)]">
      {/* Mobile Collapsible Header (< lg) */}
      <button
        type="button"
        onClick={() => onToggleMobileExpand(!mobileExpanded)}
        aria-expanded={mobileExpanded}
        className="lg:hidden w-full px-4 py-4 flex items-center justify-between gap-2 text-left forest-header hover:bg-zinc-800 active:bg-zinc-700 text-white ui-transition"
      >
        <span className="text-[15px] font-semibold truncate min-w-0">
          {labels.viewOriginalNoticeMobile}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-zinc-300 shrink-0 transition-transform duration-200 ${
            mobileExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Main Viewer Body (grid-template-rows: 0fr -> 1fr on mobile, always open on lg) */}
      <div
        className={`accordion-grid ${
          mobileExpanded ? 'is-open' : ''
        } lg:!grid-rows-[1fr] flex-1 min-h-0`}
      >
        <div className="accordion-grid-inner flex flex-col flex-1 min-h-0">
        {/* Flat Dark Document Frame Header */}
        <div className="px-4 sm:px-5 py-3 forest-header text-white border-b flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="font-display text-[15px] font-bold tracking-[-0.015em] text-white truncate">
              {labels.documentFacsimileTitle}
            </span>
            {engineBadge && (
              <span
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-semibold border whitespace-nowrap"
                style={{
                  backgroundColor: engineBadge.bg,
                  borderColor: engineBadge.border,
                  color: engineBadge.color,
                }}
              >
                {engineBadge.text}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Icon-only Zoom Controls */}
            <div className="inline-flex items-center h-9 rounded-lg bg-zinc-800 border border-zinc-700 p-1">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoomPct <= 75}
                aria-label="Zoom out"
                title="Zoom out"
                className="w-7 h-7 inline-flex items-center justify-center rounded text-zinc-300 hover:text-white hover:bg-zinc-700 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-zinc-300 ui-transition"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="w-12 text-center text-[13px] tabular-mono font-semibold text-white select-none">
                {zoomPct}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoomPct >= 145}
                aria-label="Zoom in"
                title="Zoom in"
                className="w-7 h-7 inline-flex items-center justify-center rounded text-zinc-300 hover:text-white hover:bg-zinc-700 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-zinc-300 ui-transition"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleFitWidth}
                disabled={zoomPct === 100}
                aria-label={labels.fitWidth}
                title={labels.fitWidth}
                className="w-7 h-7 ml-1 pl-1 inline-flex items-center justify-center rounded text-zinc-300 hover:text-white hover:bg-zinc-700 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-zinc-300 ui-transition border-l border-zinc-700"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Text-only Original vs. Masked (PII Protected) Toggle Pills */}
            <div
              role="group"
              aria-label="Document PII display mode"
              className="inline-flex items-center h-9 rounded-lg bg-zinc-800 border border-zinc-700 p-1 gap-1"
            >
              <button
                type="button"
                onClick={() => setMaskPii(false)}
                aria-pressed={!maskPii}
                className={`h-7 px-3 rounded text-[13px] font-semibold inline-flex items-center ui-transition active:scale-[0.98] ${
                  !maskPii
                    ? 'bg-white text-zinc-900'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-700/70'
                }`}
              >
                {labels.originalMode}
              </button>
              <button
                type="button"
                onClick={() => setMaskPii(true)}
                aria-pressed={maskPii}
                className={`h-7 px-3 rounded text-[13px] font-semibold inline-flex items-center ui-transition active:scale-[0.98] whitespace-nowrap ${
                  maskPii
                    ? 'bg-white text-zinc-900'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-700/70'
                }`}
              >
                {labels.maskedMode} (PII Protected)
              </button>
            </div>
          </div>
        </div>

        {/* Document Canvas Container */}
        <div
          ref={scrollContainerRef}
          className="relative p-4 sm:p-5 overflow-auto flex-1 min-h-0"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          {isEmptyDocument ? (
            <div className="h-full min-h-[280px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 flex flex-col items-center justify-center text-center gap-2">
              <p
                className="text-[15px] font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                No previewable text or pages found
              </p>
              <p
                className="text-[14px] max-w-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                This file did not contain readable text or rendered pages. Try uploading a clearer PDF or image.
              </p>
            </div>
          ) : hasRenderedPdfPages ? (
            <div
              key={doc.id}
              style={{
                width: `${zoomPct}%`,
                maxWidth: zoomPct === 100 ? '100%' : 'none',
              }}
              className="relative mx-auto space-y-4"
            >
              <LaserScanOverlay triggerKey={doc.id} />

              {doc.pdfPages!.map((page) => {
                const pageBoxes = doc.boundingBoxes.filter(
                  (b) => (b.pageNumber ?? 1) === page.pageNumber && b.percentBbox
                );
                const pageMasks = (doc.pdfPiiMasks ?? []).filter(
                  (m) => (m.pageNumber ?? 1) === page.pageNumber && m.percentBbox
                );

                return (
                  <div
                    key={page.pageNumber}
                    className="relative rounded-lg overflow-hidden border bg-white"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    <PdfPageCanvas page={page} />

                    <div className="absolute inset-0 pointer-events-none">
                      {maskPii &&
                        pageMasks.map((mask, idx) => (
                          <div
                            key={mask.id}
                            style={
                              {
                                '--flip-delay': `${idx * 35}ms`,
                                left: `${mask.percentBbox!.x}%`,
                                top: `${mask.percentBbox!.y}%`,
                                width: `${Math.min(mask.percentBbox!.width, 40)}%`,
                                height: `${Math.max(mask.percentBbox!.height, 2.4)}%`,
                                backgroundColor: '#0B1F1D',
                              } as React.CSSProperties
                            }
                            className="pii-flip-3d absolute rounded px-2 flex items-center text-white tabular-mono text-[13px] font-bold z-30 overflow-hidden whitespace-nowrap truncate"
                          >
                            {mask.token ?? '[MASKED]'}
                          </div>
                        ))}

                      {pageBoxes.map((box) => {
                        const isHighlighted = activeBboxIds.includes(box.id);
                        const style = SEVERITY_COLORS[box.severity];
                        const pb = box.percentBbox!;
                        const badgeBelow = pb.y < 8;
                        const badgeRight = pb.x > 65;

                        return (
                          <div
                            key={box.id}
                            ref={(el) => setRef(box.id, el)}
                            role="button"
                            tabIndex={0}
                            aria-label={box.label}
                            aria-pressed={isHighlighted}
                            onClick={() =>
                              onSelectBbox(isHighlighted ? null : box.id)
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onSelectBbox(isHighlighted ? null : box.id);
                              }
                            }}
                            style={{
                              left: `${pb.x}%`,
                              top: `${pb.y}%`,
                              width: `${pb.width}%`,
                              height: `${pb.height}%`,
                              backgroundColor: isHighlighted
                                ? style.fill
                                : undefined,
                            }}
                            className={`absolute pointer-events-auto cursor-pointer rounded ui-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                              isHighlighted
                                ? 'z-20'
                                : 'z-10 hover:bg-zinc-900/5'
                            }`}
                          >
                            {isHighlighted && (
                              <>
                                <ScannerReticle color={style.stroke} />
                                <div
                                  style={{ backgroundColor: style.badgeBg }}
                                  className={`absolute ${
                                    badgeBelow ? 'top-full mt-1' : '-top-7'
                                  } ${
                                    badgeRight ? 'right-0' : 'left-0'
                                  } inline-flex items-center px-2.5 py-0.5 rounded-full text-[13px] font-semibold text-white whitespace-nowrap max-w-[240px] truncate tabular-mono`}
                                >
                                  {labels.sourceLineVerified} (P.{page.pageNumber})
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              key={doc.id}
              style={{
                width: `${zoomPct}%`,
                maxWidth: zoomPct === 100 ? '100%' : 'none',
              }}
              className="relative mx-auto rounded-lg overflow-hidden border bg-white"
            >
              <LaserScanOverlay triggerKey={doc.id} />

              <FacsimileDocument
                doc={doc}
                maskPii={maskPii}
                scrubbedText={scrubbedText}
              />

              <div className="absolute inset-0 pointer-events-none">
                {doc.boundingBoxes.map((box) => {
                  const isHighlighted = activeBboxIds.includes(box.id);
                  const style = SEVERITY_COLORS[box.severity];
                  const badgeBelow = box.y < 85;
                  const badgeRight = box.x > 500;

                  return (
                    <div
                      key={box.id}
                      ref={(el) => setRef(box.id, el)}
                      role="button"
                      tabIndex={0}
                      aria-label={box.label}
                      aria-pressed={isHighlighted}
                      onClick={() =>
                        onSelectBbox(isHighlighted ? null : box.id)
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectBbox(isHighlighted ? null : box.id);
                        }
                      }}
                      style={{
                        left: `${(box.x / 800) * 100}%`,
                        top: `${(box.y / 1060) * 100}%`,
                        width: `${(box.width / 800) * 100}%`,
                        height: `${(box.height / 1060) * 100}%`,
                        backgroundColor: isHighlighted
                          ? style.fill
                          : undefined,
                      }}
                      className={`absolute pointer-events-auto cursor-pointer rounded ui-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                        isHighlighted ? 'z-20' : 'z-10 hover:bg-zinc-900/5'
                      }`}
                    >
                      {isHighlighted && (
                        <>
                          <ScannerReticle color={style.stroke} />
                          <div
                            style={{ backgroundColor: style.badgeBg }}
                            className={`absolute ${
                              badgeBelow ? 'top-full mt-1' : '-top-7'
                            } ${
                              badgeRight ? 'right-0' : 'left-0'
                            } inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[13px] font-semibold text-white whitespace-nowrap max-w-[240px] truncate`}
                          >
                            <span className="truncate">{labels.sourceLineVerified}</span>
                            <span className="tabular-mono opacity-85 text-[12px] shrink-0">
                              [{box.x},{box.y}]
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Grounding Footer Status */}
        <div
          className="px-4 py-3 border-t text-[13px] flex items-center justify-between gap-2 min-h-[44px] shrink-0"
          style={{
            backgroundColor: 'var(--bg-surface-solid)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          {activeBoxes.length > 0 ? (
            <span
              title={activeBoxes[0].sourceLine}
              className="tabular-mono font-medium leading-snug min-w-0 flex-1 truncate"
              style={{ color: 'var(--text-primary)' }}
            >
              {activeBoxes[0].sourceLine}
            </span>
          ) : (
            <span
              title={labels.hoverHint}
              className="leading-snug min-w-0 flex-1 truncate"
            >
              {labels.hoverHint}
            </span>
          )}
        </div>
        </div>
      </div>
    </div>
  );
};
