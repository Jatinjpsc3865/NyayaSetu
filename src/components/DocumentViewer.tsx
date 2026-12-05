import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Maximize2,
  ScanSearch,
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

interface DocumentViewerProps {
  doc: SampleDocument;
  scrubbedText: string;
  language: LanguageCode;
  activeBboxIds: string[];
  shouldAutoScroll?: boolean;
  onSelectBbox: (bboxId: string | null) => void;
  mobileExpanded: boolean;
  onToggleMobileExpand: (open: boolean) => void;
}

const SEVERITY_COLORS: Record<
  BoxSeverity,
  { stroke: string; fill: string; badgeBg: string }
> = {
  critical: {
    stroke: '#DC2626',
    fill: 'rgba(220, 38, 38, 0.14)',
    badgeBg: '#DC2626',
  },
  warning: {
    stroke: '#D97706',
    fill: 'rgba(217, 119, 6, 0.14)',
    badgeBg: '#D97706',
  },
  verified: {
    stroke: '#059669',
    fill: 'rgba(5, 150, 105, 0.12)',
    badgeBg: '#059669',
  },
  info: {
    stroke: '#3730A3',
    fill: 'rgba(55, 48, 163, 0.12)',
    badgeBg: '#3730A3',
  },
};

/**
 * Renders a real extracted PDF / image page onto an HTML5 <canvas>.
 */
const PdfPageCanvas: React.FC<{ page: RenderedPdfPage }> = ({ page }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = page.width;
      canvas.height = page.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = page.imageUrl;
  }, [page]);

  return (
    <canvas
      ref={canvasRef}
      width={page.width}
      height={page.height}
      aria-label={`Uploaded document page ${page.pageNumber}`}
      className="w-full h-auto block bg-white"
    />
  );
};

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  doc,
  scrubbedText,
  language,
  activeBboxIds,
  shouldAutoScroll = false,
  onSelectBbox,
  mobileExpanded,
  onToggleMobileExpand,
}) => {
  const labels = UI_LABELS[language];
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const boxRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [zoomPct, setZoomPct] = useState<number>(100);
  const [maskPii, setMaskPii] = useState<boolean>(false);

  // Scroll only inside the document container when triggered from right-hand "View in document"
  useEffect(() => {
    if (!shouldAutoScroll || activeBboxIds.length === 0) return;
    const primaryId = activeBboxIds[0];
    const el = boxRefs.current[primaryId];
    const container = scrollContainerRef.current;
    if (!el || !container) return;

    const containerRect = container.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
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
  }, [activeBboxIds, shouldAutoScroll]);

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
          bg: 'var(--warning-soft)',
          border: 'var(--warning-border)',
          color: 'var(--warning-text)',
        }
      : doc.extractionEngine === 'vector_pdf' ||
          doc.extractionEngine === 'mixed_pdf_ocr'
        ? {
            text:
              doc.extractionEngine === 'mixed_pdf_ocr'
                ? 'Vector + Client OCR Verified'
                : 'Vector PDF Layer Verified',
            bg: 'var(--success-soft)',
            border: 'var(--success-border)',
            color: 'var(--success-text)',
          }
        : null;

  const hasRenderedPdfPages = Boolean(doc.pdfPages && doc.pdfPages.length > 0);

  return (
    <div
      className="rounded-2xl border overflow-hidden flex flex-col transition-colors duration-150"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Mobile Collapsible Header (< lg) */}
      <button
        type="button"
        onClick={() => onToggleMobileExpand(!mobileExpanded)}
        aria-expanded={mobileExpanded}
        className="lg:hidden w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left border-b"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: mobileExpanded ? 'var(--border-subtle)' : 'transparent',
          color: 'var(--text-primary)',
        }}
      >
        <span className="inline-flex items-center gap-2 text-[15px] font-semibold">
          <ScanSearch
            className="w-4 h-4"
            style={{ color: 'var(--brand-text)' }}
            aria-hidden="true"
          />
          <span>{labels.viewOriginalNoticeMobile}</span>
        </span>
        {mobileExpanded ? (
          <ChevronUp className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
        ) : (
          <ChevronDown className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
        )}
      </button>

      {/* Main Viewer Body */}
      <div className={`${mobileExpanded ? 'flex' : 'hidden'} lg:flex flex-col`}>
        {/* Toolbar */}
        <div
          className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <ScanSearch
              className="w-4 h-4 hidden sm:block"
              style={{ color: 'var(--brand-text)' }}
              aria-hidden="true"
            />
            <span
              className="text-[14px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {labels.documentFacsimileTitle}
            </span>
            {engineBadge && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[13px] font-semibold border"
                style={{
                  backgroundColor: engineBadge.bg,
                  borderColor: engineBadge.border,
                  color: engineBadge.color,
                }}
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{engineBadge.text}</span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Zoom Controls */}
            <div
              className="inline-flex items-center rounded-xl border p-0.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <button
                type="button"
                onClick={handleZoomOut}
                aria-label="Zoom out"
                title="Zoom out"
                className="p-1.5 rounded-lg transition-colors hover:opacity-80"
                style={{ color: 'var(--text-secondary)' }}
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span
                className="px-2 text-[13px] font-mono font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {zoomPct}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label="Zoom in"
                title="Zoom in"
                className="p-1.5 rounded-lg transition-colors hover:opacity-80"
                style={{ color: 'var(--text-secondary)' }}
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleFitWidth}
                aria-label={labels.fitWidth}
                title={labels.fitWidth}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[13px] font-medium transition-colors hover:opacity-80 border-l"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{labels.fitWidth}</span>
              </button>
            </div>

            {/* Original / Masked Segmented Toggle */}
            <div
              role="group"
              aria-label="Document PII display mode"
              className="inline-flex items-center rounded-xl border p-0.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <button
                type="button"
                onClick={() => setMaskPii(false)}
                aria-pressed={!maskPii}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[13px] font-semibold transition-colors duration-150"
                style={
                  !maskPii
                    ? {
                        backgroundColor: 'var(--brand-primary)',
                        color: '#FFFFFF',
                      }
                    : { color: 'var(--text-secondary)' }
                }
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{labels.originalMode}</span>
              </button>
              <button
                type="button"
                onClick={() => setMaskPii(true)}
                aria-pressed={maskPii}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[13px] font-semibold transition-colors duration-150"
                style={
                  maskPii
                    ? {
                        backgroundColor: 'var(--success)',
                        color: '#FFFFFF',
                      }
                    : { color: 'var(--text-secondary)' }
                }
              >
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{labels.maskedMode}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Document Canvas Container */}
        <div
          ref={scrollContainerRef}
          className="p-3 sm:p-4 overflow-auto max-h-[680px]"
          style={{ backgroundColor: 'var(--bg-app)' }}
        >
          {hasRenderedPdfPages ? (
            <div
              style={{
                width: `${zoomPct}%`,
                maxWidth: zoomPct === 100 ? '100%' : 'none',
              }}
              className="mx-auto space-y-4 transition-[width] duration-150"
            >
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
                    className="relative rounded-xl overflow-hidden border bg-white shadow-sm"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    <PdfPageCanvas page={page} />

                    {/* Synchronized Transparent Overlay above HTML5 <canvas> */}
                    <div className="absolute inset-0 pointer-events-none">
                      {/* PII Redaction Mask Overlays */}
                      {maskPii &&
                        pageMasks.map((mask) => (
                          <div
                            key={mask.id}
                            style={{
                              left: `${mask.percentBbox!.x}%`,
                              top: `${mask.percentBbox!.y}%`,
                              width: `${Math.min(mask.percentBbox!.width, 40)}%`,
                              height: `${Math.max(mask.percentBbox!.height, 2.4)}%`,
                              backgroundColor: '#059669',
                            }}
                            className="absolute rounded px-2 flex items-center text-white font-mono text-[13px] font-bold shadow-xs z-30"
                          >
                            {mask.token ?? '[MASKED]'}
                          </div>
                        ))}

                      {/* Interactive Bounding-Box Overlays */}
                      {pageBoxes.map((box) => {
                        const isHighlighted = activeBboxIds.includes(box.id);
                        const style = SEVERITY_COLORS[box.severity];
                        const pb = box.percentBbox!;

                        return (
                          <div
                            key={box.id}
                            ref={(el) => {
                              boxRefs.current[box.id] = el;
                            }}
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
                              borderColor: isHighlighted
                                ? style.stroke
                                : 'transparent',
                              backgroundColor: isHighlighted
                                ? style.fill
                                : 'transparent',
                            }}
                            className={`absolute pointer-events-auto cursor-pointer rounded-md border-2 transition-colors duration-150 ${
                              isHighlighted ? 'z-20' : 'z-10'
                            }`}
                          >
                            {isHighlighted && (
                              <div
                                style={{ backgroundColor: style.badgeBg }}
                                className="absolute -top-7 left-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[13px] font-semibold text-white shadow-sm whitespace-nowrap"
                              >
                                <CheckCircle2
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                                <span>
                                  {labels.sourceLineVerified} (P.{page.pageNumber})
                                </span>
                              </div>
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
              style={{
                width: `${zoomPct}%`,
                maxWidth: zoomPct === 100 ? '100%' : 'none',
              }}
              className="relative mx-auto rounded-xl overflow-hidden border bg-white transition-[width] duration-150"
            >
              <FacsimileDocument
                doc={doc}
                maskPii={maskPii}
                scrubbedText={scrubbedText}
              />

              {/* Interactive Overlay Layer aligned to 800x1060 coordinate space */}
              <div className="absolute inset-0 pointer-events-none">
                {doc.boundingBoxes.map((box) => {
                  const isHighlighted = activeBboxIds.includes(box.id);
                  const style = SEVERITY_COLORS[box.severity];

                  return (
                    <div
                      key={box.id}
                      ref={(el) => {
                        boxRefs.current[box.id] = el;
                      }}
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
                        borderColor: isHighlighted ? style.stroke : 'transparent',
                        backgroundColor: isHighlighted
                          ? style.fill
                          : 'transparent',
                      }}
                      className={`absolute pointer-events-auto cursor-pointer rounded-lg border-2 transition-colors duration-150 ${
                        isHighlighted ? 'z-20' : 'z-10'
                      }`}
                    >
                      {isHighlighted && (
                        <div
                          style={{ backgroundColor: style.badgeBg }}
                          className="absolute -top-7 left-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[13px] font-semibold text-white shadow-sm whitespace-nowrap"
                        >
                          <CheckCircle2
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                          <span>{labels.sourceLineVerified}</span>
                        </div>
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
          className="px-4 border-t text-[13px] flex items-center justify-between gap-2 h-[44px] overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          {activeBoxes.length > 0 ? (
            <div className="flex items-center gap-2 font-medium min-w-0">
              <CheckCircle2
                className="w-4 h-4 shrink-0"
                style={{ color: 'var(--success)' }}
                aria-hidden="true"
              />
              <span className="truncate" style={{ color: 'var(--text-primary)' }}>
                {activeBoxes[0].sourceLine}
              </span>
            </div>
          ) : (
            <span className="truncate">{labels.hoverHint}</span>
          )}
        </div>
      </div>
    </div>
  );
};
