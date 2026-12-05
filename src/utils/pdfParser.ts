import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export interface ExtractedPdfLine {
  page: number;
  text: string;
  /** Coordinates mapped into the 800x1060 DocumentViewer coordinate space */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ExtractedPdfToken {
  page: number;
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ParsedPdfResult {
  numPages: number;
  fullText: string;
  lines: ExtractedPdfLine[];
  tokens: ExtractedPdfToken[];
  pageImageUrl: string | undefined;
}

interface RawPdfTextItem {
  str: string;
  transform: number[];
  width: number;
  height: number;
}

/**
 * Extracts real text lines, [x, y, width, height] bounding boxes mapped to 800x1060,
 * and a crisp rendered Page 1 PNG data URL 100% locally using pdfjs-dist.
 */
export async function parsePdfClientSide(file: File): Promise<ParsedPdfResult> {
  const arrayBuffer = await file.arrayBuffer();
  const data = new Uint8Array(arrayBuffer);

  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;

  const allLines: ExtractedPdfLine[] = [];
  const allTokens: ExtractedPdfToken[] = [];
  const pageTexts: string[] = [];
  let pageImageUrl: string | undefined;

  // Target 800x1060 viewer SVG box with 24px inset margin (752x1012 content area)
  const CANVAS_BOX_X = 24;
  const CANVAS_BOX_Y = 24;
  const CANVAS_BOX_W = 752;
  const CANVAS_BOX_H = 1012;

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });

    // Match SVG <image preserveAspectRatio="xMidYMid meet"> mapping into 800x1060
    const fitScale = Math.min(
      CANVAS_BOX_W / viewport.width,
      CANVAS_BOX_H / viewport.height
    );
    const renderedW = viewport.width * fitScale;
    const renderedH = viewport.height * fitScale;
    const offsetX = CANVAS_BOX_X + (CANVAS_BOX_W - renderedW) / 2;
    const offsetY = CANVAS_BOX_Y + (CANVAS_BOX_H - renderedH) / 2;

    // Render Page 1 to offscreen canvas for crisp document facsimile display
    if (pageNum === 1 && typeof document !== 'undefined') {
      const renderScale = 2;
      const renderViewport = page.getViewport({ scale: renderScale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(renderViewport.width);
      canvas.height = Math.ceil(renderViewport.height);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        await page.render({
          canvas,
          canvasContext: ctx,
          viewport: renderViewport,
        }).promise;
        pageImageUrl = canvas.toDataURL('image/png');
      }
    }

    const textContent = await page.getTextContent();
    const pageTokens: ExtractedPdfToken[] = [];

    for (const raw of textContent.items) {
      if (!('str' in raw)) continue;
      const item = raw as RawPdfTextItem;
      if (!item.str || !item.str.trim()) continue;

      const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
      const fontHeight = Math.hypot(tx[2], tx[3]) || item.height || 11;
      const pdfX = tx[4];
      const pdfY = tx[5] - fontHeight;
      const pdfW = Math.max(item.width, item.str.length * (fontHeight * 0.45));
      const pdfH = fontHeight * 1.3;

      const mappedToken: ExtractedPdfToken = {
        page: pageNum,
        str: item.str,
        x: Math.round(offsetX + pdfX * fitScale),
        y: Math.round(offsetY + pdfY * fitScale),
        width: Math.max(8, Math.round(pdfW * fitScale)),
        height: Math.max(12, Math.round(pdfH * fitScale)),
      };

      pageTokens.push(mappedToken);
      allTokens.push(mappedToken);
    }

    // Group tokens into horizontal lines (within 7px Y-tolerance in 800x1060 space)
    pageTokens.sort((a, b) => a.y - b.y || a.x - b.x);
    const groupedRows: ExtractedPdfToken[][] = [];

    for (const tok of pageTokens) {
      const existingRow = groupedRows.find(
        (row) => Math.abs(row[0].y - tok.y) <= 7
      );
      if (existingRow) {
        existingRow.push(tok);
      } else {
        groupedRows.push([tok]);
      }
    }

    const pageLines: string[] = [];
    for (const row of groupedRows) {
      row.sort((a, b) => a.x - b.x);
      const lineText = row
        .map((t) => t.str.trim())
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!lineText) continue;

      const minX = Math.min(...row.map((r) => r.x));
      const minY = Math.min(...row.map((r) => r.y));
      const maxX = Math.max(...row.map((r) => r.x + r.width));
      const maxY = Math.max(...row.map((r) => r.y + r.height));

      pageLines.push(lineText);
      allLines.push({
        page: pageNum,
        text: lineText,
        x: Math.max(8, minX - 4),
        y: Math.max(8, minY - 2),
        width: Math.min(784, maxX - minX + 8),
        height: Math.min(120, maxY - minY + 4),
      });
    }

    pageTexts.push(pageLines.join('\n'));
  }

  return {
    numPages: pdf.numPages,
    fullText: pageTexts.join('\n\n').trim(),
    lines: allLines,
    tokens: allTokens,
    pageImageUrl,
  };
}
