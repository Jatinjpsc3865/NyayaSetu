import * as pdfjsLib from 'pdfjs-dist';
import { createWorker, Worker } from 'tesseract.js';
import {
  ExtractionEngine,
  NormalizedBBox,
  RenderedPdfPage,
} from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export interface ExtractedRow {
  pageNumber: number;
  text: string;
  bbox: NormalizedBBox;
  engine: 'vector_pdf' | 'client_ocr';
}

export interface ExtractedWord {
  pageNumber: number;
  text: string;
  bbox: NormalizedBBox;
  engine: 'vector_pdf' | 'client_ocr';
}

export interface PdfExtractionResult {
  numPages: number;
  pages: RenderedPdfPage[];
  rows: ExtractedRow[];
  words: ExtractedWord[];
  fullText: string;
  extractionEngine: ExtractionEngine;
}

interface RawPdfTextItem {
  str: string;
  transform: number[];
  width: number;
  height: number;
}

function clampPct(n: number): number {
  return Math.max(0, Math.min(100, Number(n.toFixed(2))));
}

function normalizeTextLigatures(str: string): string {
  return str
    .replace(/\u00A0/g, ' ')
    .replace(/\uFB00/g, 'ff')
    .replace(/\uFB01/g, 'fi')
    .replace(/\uFB02/g, 'fl')
    .replace(/\uFB03/g, 'ffi')
    .replace(/\uFB04/g, 'ffl');
}

function normalizeRectToPct(
  x: number,
  y: number,
  width: number,
  height: number,
  pageW: number,
  pageH: number
): NormalizedBBox {
  const safeW = pageW || 1;
  const safeH = pageH || 1;
  return {
    x: clampPct((x / safeW) * 100),
    y: clampPct((y / safeH) * 100),
    width: clampPct((Math.max(4, width) / safeW) * 100),
    height: clampPct((Math.max(6, height) / safeH) * 100),
  };
}

/**
 * Stage 2 OCR helper: runs Tesseract.js in a Web Worker on an HTMLCanvasElement or image File
 * and returns reconstructed rows + word-level normalized percentage bounding boxes.
 */
async function runTesseractOnCanvas(
  worker: Worker,
  source: HTMLCanvasElement | File,
  sourceW: number,
  sourceH: number,
  pageNumber: number
): Promise<{
  text: string;
  rows: ExtractedRow[];
  words: ExtractedWord[];
}> {
  const result = await worker.recognize(
    source,
    {},
    { blocks: true, text: true }
  );

  const rows: ExtractedRow[] = [];
  const words: ExtractedWord[] = [];
  const lineTexts: string[] = [];

  const blocks = result.data.blocks ?? [];
  for (const block of blocks) {
    for (const para of block.paragraphs) {
      for (const line of para.lines) {
        const cleanLine = normalizeTextLigatures(line.text)
          .replace(/\s+/g, ' ')
          .trim();
        if (!cleanLine) continue;

        lineTexts.push(cleanLine);
        rows.push({
          pageNumber,
          text: cleanLine,
          bbox: normalizeRectToPct(
            line.bbox.x0,
            line.bbox.y0,
            line.bbox.x1 - line.bbox.x0,
            line.bbox.y1 - line.bbox.y0,
            sourceW,
            sourceH
          ),
          engine: 'client_ocr',
        });

        for (const word of line.words) {
          const wText = normalizeTextLigatures(word.text).trim();
          if (!wText) continue;
          words.push({
            pageNumber,
            text: wText,
            bbox: normalizeRectToPct(
              word.bbox.x0,
              word.bbox.y0,
              word.bbox.x1 - word.bbox.x0,
              word.bbox.y1 - word.bbox.y0,
              sourceW,
              sourceH
            ),
            engine: 'client_ocr',
          });
        }
      }
    }
  }

  const finalText =
    lineTexts.length > 0
      ? lineTexts.join('\n')
      : normalizeTextLigatures(result.data.text).trim();

  return { text: finalText, rows, words };
}

/**
 * Universal Two-Stage PDF Extractor (100% Client-Side):
 * Stage 1: Spatial row-by-row vector extraction (filtering diagonal watermarks, clustering Y ±4px,
 *          joining columns separated by >20px with " | ", and storing normalized % bboxes).
 * Stage 2: Automatic Tesseract.js OCR fallback on any page with < 50 vector characters.
 */
export async function extractPdfUniversal(
  file: File
): Promise<PdfExtractionResult> {
  let pdf: pdfjsLib.PDFDocumentProxy;
  try {
    const arrayBuffer = await file.arrayBuffer();
    const data = new Uint8Array(arrayBuffer);
    const loadingTask = pdfjsLib.getDocument({ data });
    pdf = await loadingTask.promise;
  } catch (err) {
    const name = err instanceof Error ? err.name : '';
    const msg = err instanceof Error ? err.message : String(err);
    if (
      name === 'PasswordException' ||
      /password/i.test(msg)
    ) {
      throw new Error(
        'This PDF is password-protected. Please remove the password and upload again.'
      );
    }
    throw new Error(
      'This PDF appears corrupted or unreadable. Please verify the file and try again.'
    );
  }

  const pages: RenderedPdfPage[] = [];
  const allRows: ExtractedRow[] = [];
  const allWords: ExtractedWord[] = [];
  const pageTexts: string[] = [];

  let usedVector = false;
  let usedOcr = false;
  let ocrWorker: Worker | null = null;

  try {
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1 });

      // Render every page onto an offscreen canvas (scale: 2.0 for preview; 2.5 if OCR needed)
      const renderViewport = page.getViewport({ scale: 2.0 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(renderViewport.width);
      canvas.height = Math.ceil(renderViewport.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Could not initialize 2D canvas context for PDF rendering.');
      }

      await page.render({
        canvas,
        canvasContext: ctx,
        viewport: renderViewport,
      }).promise;

      const imageUrl = canvas.toDataURL('image/png');

      // Stage 1: Spatial Row-by-Row Vector Extraction
      const textContent = await page.getTextContent();
      interface VectorToken {
        str: string;
        rawX: number;
        rawY: number;
        rawW: number;
        fontHeight: number;
        topX: number;
        topY: number;
        topW: number;
        topH: number;
      }

      const vectorTokens: VectorToken[] = [];
      for (const raw of textContent.items) {
        if (!('str' in raw)) continue;
        const item = raw as RawPdfTextItem;
        const normalizedStr = normalizeTextLigatures(item.str || '');
        if (!normalizedStr.trim()) continue;

        // Filter out diagonal/rotated watermark items while keeping horizontal headers
        if (
          Math.abs(item.transform[1]) > 0.12 ||
          Math.abs(item.transform[2]) > 0.12
        ) {
          continue;
        }

        const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
        const fontHeight = Math.hypot(tx[2], tx[3]) || item.height || 11;
        const rawW =
          item.width > 0
            ? item.width
            : normalizedStr.length * (fontHeight * 0.48);

        vectorTokens.push({
          str: normalizedStr,
          rawX: item.transform[4],
          rawY: item.transform[5],
          rawW,
          fontHeight,
          topX: tx[4],
          topY: tx[5] - fontHeight,
          topW: rawW,
          topH: fontHeight * 1.25,
        });
      }

      // Cluster remaining items into horizontal rows using adaptive Y tolerance (±4px or 0.45 * fontHeight)
      const clusters: { anchorY: number; items: VectorToken[] }[] = [];
      for (const tok of vectorTokens) {
        const yTol = Math.max(4, 0.45 * tok.fontHeight);
        const target = clusters.find(
          (c) => Math.abs(c.anchorY - tok.rawY) <= yTol
        );
        if (target) {
          target.items.push(tok);
        } else {
          clusters.push({ anchorY: tok.rawY, items: [tok] });
        }
      }

      // Sort rows top-to-bottom (PDF Y descending)
      clusters.sort((a, b) => b.anchorY - a.anchorY);

      const pageVectorRows: ExtractedRow[] = [];
      const pageVectorWords: ExtractedWord[] = [];
      const rowTexts: string[] = [];

      for (const cluster of clusters) {
        // Sort items left-to-right (X ascending)
        cluster.items.sort((a, b) => a.rawX - b.rawX);

        let joinedText = '';
        let lastToken: VectorToken | null = null;
        for (let i = 0; i < cluster.items.length; i++) {
          const curr = cluster.items[i];
          const trimmed = curr.str.trim();
          if (!trimmed) continue;

          if (lastToken !== null) {
            const dx = curr.rawX - (lastToken.rawX + lastToken.rawW);
            const prevCharW =
              lastToken.rawW / Math.max(1, lastToken.str.trim().length);
            const currCharW = curr.rawW / Math.max(1, trimmed.length);
            const avgCharW = (prevCharW + currCharW) / 2 || curr.fontHeight * 0.48;

            if (dx < 0.25 * avgCharW) {
              // Kerning-split characters within the same word/number: join directly without space
              joinedText += '';
            } else if (dx <= 2.5 * avgCharW && dx <= 20) {
              joinedText += ' ';
            } else {
              joinedText += ' | ';
            }
          }
          joinedText += trimmed;
          lastToken = curr;

          pageVectorWords.push({
            pageNumber,
            text: trimmed,
            bbox: normalizeRectToPct(
              curr.topX,
              curr.topY,
              curr.topW,
              curr.topH,
              viewport.width,
              viewport.height
            ),
            engine: 'vector_pdf',
          });
        }

        const cleanRow = joinedText.replace(/\s+/g, ' ').trim();
        if (!cleanRow) continue;

        const minX = Math.min(...cluster.items.map((it) => it.topX));
        const minY = Math.min(...cluster.items.map((it) => it.topY));
        const maxX = Math.max(...cluster.items.map((it) => it.topX + it.topW));
        const maxY = Math.max(...cluster.items.map((it) => it.topY + it.topH));

        rowTexts.push(cleanRow);
        pageVectorRows.push({
          pageNumber,
          text: cleanRow,
          bbox: normalizeRectToPct(
            minX,
            minY,
            maxX - minX,
            maxY - minY,
            viewport.width,
            viewport.height
          ),
          engine: 'vector_pdf',
        });
      }

      const pageVectorText = rowTexts.join('\n').trim();

      // Stage 2: Automatic Scanned-PDF OCR Fallback when vector text < 60 chars
      if (pageVectorText.length < 60) {
        usedOcr = true;
        if (!ocrWorker) {
          ocrWorker = await createWorker('eng');
        }
        const ocrViewport = page.getViewport({ scale: 2.5 });
        const ocrCanvas = document.createElement('canvas');
        ocrCanvas.width = Math.ceil(ocrViewport.width);
        ocrCanvas.height = Math.ceil(ocrViewport.height);
        const ocrCtx = ocrCanvas.getContext('2d');
        if (!ocrCtx) {
          throw new Error('Could not initialize high-DPI OCR canvas context.');
        }
        await page.render({
          canvas: ocrCanvas,
          canvasContext: ocrCtx,
          viewport: ocrViewport,
        }).promise;

        const ocr = await runTesseractOnCanvas(
          ocrWorker,
          ocrCanvas,
          ocrCanvas.width,
          ocrCanvas.height,
          pageNumber
        );

        allRows.push(...ocr.rows);
        allWords.push(...ocr.words);
        pageTexts.push(ocr.text);
        pages.push({
          pageNumber,
          width: canvas.width,
          height: canvas.height,
          imageUrl,
          engine: 'client_ocr',
          rawText: ocr.text,
        });
      } else {
        usedVector = true;
        allRows.push(...pageVectorRows);
        allWords.push(...pageVectorWords);
        pageTexts.push(pageVectorText);
        pages.push({
          pageNumber,
          width: canvas.width,
          height: canvas.height,
          imageUrl,
          engine: 'vector_pdf',
          rawText: pageVectorText,
        });
      }
    }
  } finally {
    if (ocrWorker) {
      await ocrWorker.terminate();
    }
  }

  const extractionEngine: ExtractionEngine =
    usedVector && usedOcr
      ? 'mixed_pdf_ocr'
      : usedOcr
        ? 'client_ocr'
        : 'vector_pdf';

  const fullText = pageTexts.join('\n\n').trim();
  if (!fullText) {
    throw new Error(
      'No readable text or OCR content could be extracted from this PDF.'
    );
  }

  return {
    numPages: pdf.numPages,
    pages,
    rows: allRows,
    words: allWords,
    fullText,
    extractionEngine,
  };
}

/**
 * Runs real client-side Tesseract.js OCR on uploaded PNG/JPG/WEBP images.
 */
export async function extractImageWithOcr(file: File): Promise<{
  text: string;
  rows: ExtractedRow[];
  words: ExtractedWord[];
  width: number;
  height: number;
  imageUrl: string;
}> {
  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode uploaded image.'));
      el.src = imageUrl;
    });

    const worker = await createWorker('eng');
    try {
      const ocr = await runTesseractOnCanvas(
        worker,
        file,
        img.naturalWidth || 800,
        img.naturalHeight || 1060,
        1
      );
      return {
        text: ocr.text,
        rows: ocr.rows,
        words: ocr.words,
        width: img.naturalWidth || 800,
        height: img.naturalHeight || 1060,
        imageUrl,
      };
    } finally {
      await worker.terminate();
    }
  } catch (err) {
    URL.revokeObjectURL(imageUrl);
    throw err;
  }
}
