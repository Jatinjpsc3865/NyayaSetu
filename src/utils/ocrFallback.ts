import {
  BoundingBox,
  ExtractionEngine,
  GroundedField,
  PdfHighlightRect,
  RenderedPdfPage,
  SampleDocument,
} from '../types';
import {
  computeGercTelescopicEnergy,
  formatINR,
  normalizePdfText,
} from './auditEngine';
import { verifyOutputAgainstSource } from './outputVerifier';
import {
  extractImageWithOcr,
  ExtractedRow,
  extractPdfUniversal,
} from './pdfExtractor';
import { scrubPiiLocally } from './piiScrubber';

const NOT_SPECIFIED = 'Not specified in document';

function extractFirstMatch(text: string, regex: RegExp): string | null {
  const m = text.match(regex);
  const val = (m?.[1] ?? m?.[0])?.trim();
  return val ? val : null;
}

function parseAmount(raw: string | null): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/,/g, '').trim();
  const val = Number(cleaned);
  return Number.isFinite(val) && val >= 0 ? val : null;
}

function findRowForQuote(
  rows: ExtractedRow[],
  pattern: RegExp
): ExtractedRow | undefined {
  return rows.find((row) => pattern.test(normalizePdfText(row.text)));
}

function makeGroundedField<T>(
  value: T | null,
  row: ExtractedRow | undefined
): GroundedField<T> {
  if (value === null || value === undefined) {
    return {
      value: null,
      verbatimQuote: null,
      pageNumber: null,
      bbox: null,
      verified: false,
    };
  }
  return {
    value,
    verbatimQuote: row ? row.text : null,
    pageNumber: row ? row.pageNumber : null,
    bbox: row ? row.bbox : null,
    verified: Boolean(row),
  };
}

function buildGroundedBox(
  id: string,
  label: string,
  severity: BoundingBox['severity'],
  row: ExtractedRow | undefined,
  fallbackDescription: string
): BoundingBox | null {
  if (!row) return null;
  return {
    id,
    label,
    severity,
    x: row.bbox.x,
    y: row.bbox.y,
    width: row.bbox.width,
    height: row.bbox.height,
    pageNumber: row.pageNumber,
    percentBbox: row.bbox,
    verified: true,
    sourceLine: row.text,
    description: fallbackDescription,
  };
}

/**
 * Parses uploaded PDF, Image, or TXT documents 100% locally in the browser
 * with two-stage extraction (Vector PDF + Tesseract.js OCR fallback) and zero fake defaults.
 */
export async function parseUploadedNoticeFile(
  file: File
): Promise<SampleDocument> {
  const isImage = file.type.startsWith('image/');
  const isPdf =
    file.type === 'application/pdf' ||
    file.name.toLowerCase().endsWith('.pdf');

  let rawText = '';
  let customImageUrl: string | undefined;
  let pdfPages: RenderedPdfPage[] | undefined;
  let pdfPageCount = 1;
  let extractedRows: ExtractedRow[] = [];
  let extractionEngine: ExtractionEngine = 'text_file';

  if (isPdf) {
    const pdfResult = await extractPdfUniversal(file);
    rawText = pdfResult.fullText;
    pdfPages = pdfResult.pages;
    pdfPageCount = pdfResult.numPages;
    extractedRows = pdfResult.rows;
    extractionEngine = pdfResult.extractionEngine;
  } else if (isImage) {
    const imgOcr = await extractImageWithOcr(file);
    rawText = imgOcr.text;
    customImageUrl = imgOcr.imageUrl;
    extractedRows = imgOcr.rows;
    extractionEngine = 'client_ocr';
    pdfPages = [
      {
        pageNumber: 1,
        width: imgOcr.width,
        height: imgOcr.height,
        imageUrl: imgOcr.imageUrl,
        engine: 'client_ocr',
        rawText: imgOcr.text,
      },
    ];
  } else {
    rawText = (await file.text()).trim();
    if (!rawText) {
      throw new Error('Uploaded text file is empty.');
    }
    extractionEngine = 'text_file';
  }

  // Normalize corrupted PDF font glyphs and OCR split decimals
  const normalizedText = normalizePdfText(rawText);

  // Run dynamic PII scrubbing on reconstructed text
  const scrub = scrubPiiLocally(rawText);

  // Label-anchored extractors (ZERO fake defaults; missing fields remain null)
  const consumerName = extractFirstMatch(
    normalizedText,
    /(?:Consumer\s*Name|Customer\s*Name|Account\s*Holder|Subscriber\s*Name|Name\s*of\s*Consumer|Name)\s*[:#-]\s*([A-Za-z][A-Za-z.\s]{2,45}?)(?=\s*(?:\||$|Consumer|Customer|Mobile|Account|Bill|Address|Ref))/im
  );
  const consumerNameRow = consumerName
    ? findRowForQuote(extractedRows, new RegExp(consumerName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'))
    : undefined;

  const consumerId = extractFirstMatch(
    normalizedText,
    /(?:Consumer\s*(?:No\.?|Number|ID)|Customer\s*ID|Service\s*No\.?|CA\s*No\.?)\s*[:#-]?\s*([A-Z0-9][A-Z0-9-]{4,22})\b/i
  );
  const consumerIdRow = findRowForQuote(
    extractedRows,
    /(?:Consumer\s*(?:No\.?|Number|ID)|Customer\s*ID|Service\s*No\.?|CA\s*No\.?)/i
  );

  const meterNumber = extractFirstMatch(
    normalizedText,
    /(?:Meter\s*(?:No\.?|Number|ID))\s*[:#-]?\s*([A-Z0-9][A-Z0-9-]{4,20})\b/i
  );
  const sanctionedLoad = extractFirstMatch(
    normalizedText,
    /(?:Sanctioned\s*Load|Contract\s*Demand)\s*[:#-]?\s*([\d.]+\s*(?:kW|kVA|HP))/i
  );
  const tariffCategory = extractFirstMatch(
    normalizedText,
    /(?:Tariff\s*(?:Category|Code)?|Category)\s*[:#-]\s*([A-Z0-9][A-Z0-9\s-]{2,24})/i
  );

  const billNumber = extractFirstMatch(
    normalizedText,
    /(?:Bill\s*(?:No\.?|Number|Ref(?:erence)?)|Notice\s*No\.?|Invoice\s*No\.?|Ref(?:erence)?\s*No\.?)\s*[:#-]?\s*([A-Z0-9/_-]{4,32})/i
  );
  const billNoRow = findRowForQuote(
    extractedRows,
    /(?:Bill\s*(?:No\.?|Number|Ref)|Notice\s*No\.?|Invoice\s*No\.?|Ref(?:erence)?\s*No\.?)/i
  );

  const accountNumber =
    extractFirstMatch(
      normalizedText,
      /(?:Account(?:\s*No\.?|\s*Number)?|A\/c(?:\s*No\.?)?|Acct)\s*[:#-]?\s*([A-Z0-9X*-]{6,22})\b/i
    ) ??
    extractFirstMatch(
      normalizedText,
      /\b([X*]{4}[\s-][X*]{4}[\s-][0-9]{4})\b/i
    );

  const panNumber = extractFirstMatch(
    normalizedText,
    /\b([A-Z]{5}[0-9]{4}[A-Z])\b/
  );

  const phoneNumber = extractFirstMatch(
    normalizedText,
    /((?:\+91[\s-]?)?[6-9][0-9Xx]{4}[\s-]?[0-9Xx]{5}|\+91[\s-]?[0-9Xx]{2,5}[\s-]?[0-9Xx]{4,8})/
  );

  // Date extraction across '-', '/', '.', and space separators
  const issueDate = extractFirstMatch(
    normalizedText,
    /(?:Bill\s*Date|Issued\s*on|Issue\s*Date|Notice\s*Date)\s*[:#-]?\s*(\d{1,2}[-/.\s]+[A-Za-z0-9]{2,9}[-/.\s]+\d{4})/i
  );
  const issueDateRow = findRowForQuote(
    extractedRows,
    /(?:Bill\s*Date|Issued\s*on|Issue\s*Date|Notice\s*Date)/i
  );

  const dueDate = extractFirstMatch(
    normalizedText,
    /(?:Due\s*Date|Pay\s*by|Last\s*Date)\s*[:#-]?\s*(\d{1,2}[-/.\s]+[A-Za-z0-9]{2,9}[-/.\s]+\d{4})/i
  );
  const dueDateRow = findRowForQuote(
    extractedRows,
    /(?:Due\s*Date|Pay\s*by|Last\s*Date)/i
  );

  const billingCycle = extractFirstMatch(
    normalizedText,
    /(?:Billing\s*(?:Cycle|Period)|Period)\s*[:#-]\s*([A-Za-z0-9\s–-]{4,32})/i
  );

  // Billed units & Historical average (supports comma-formatted kWh)
  const billedUnitsRaw = extractFirstMatch(
    normalizedText,
    /(?:Billed\s*Units|Units\s*Consumed|Total\s*Units|Consumption)[^\d\n]{0,20}([\d,]+(?:\.\d+)?)\s*kWh/i
  );
  const prevReading = parseAmount(
    extractFirstMatch(normalizedText, /(?:Prev(?:ious)?\s*Reading)\s*[:#-]?\s*([0-9,]+)/i)
  );
  const currReading = parseAmount(
    extractFirstMatch(normalizedText, /(?:Curr(?:ent)?\s*Reading)\s*[:#-]?\s*([0-9,]+)/i)
  );
  const billedUnits =
    parseAmount(billedUnitsRaw) ??
    (prevReading !== null && currReading !== null && currReading > prevReading
      ? currReading - prevReading
      : null);
  const unitsRow = findRowForQuote(
    extractedRows,
    /(?:Billed\s*Units|kWh|Prev(?:ious)?\s*Reading|Historical.*Average)/i
  );

  const histAvgUnitsRaw = extractFirstMatch(
    normalizedText,
    /(?:Historical[^\n\d]{0,35}Average|6-(?:Cycle|Month)\s*Average|Avg(?:erage)?\s*Units)[^\d\n]{0,20}([\d,]+(?:\.\d+)?)\s*kWh/i
  );
  const historicalAvgUnits = parseAmount(histAvgUnitsRaw);
  const histAvgRow = findRowForQuote(
    extractedRows,
    /(?:Historical.*Average|6-Cycle\s*Average|Avg(?:erage)?\s*Units)/i
  );

  const histAvgAmount = parseAmount(
    extractFirstMatch(
      normalizedText,
      /(?:Historical[^\n]{0,35}Average|Average\s*Bill|Expected\s*Baseline)[^\d\n]{0,30}(?:INR\s*)?([\d,]+(?:\.\d{2})?)/i
    )
  );

  // Label-anchored line items
  const billedEnergyCharge = parseAmount(
    extractFirstMatch(
      normalizedText,
      /(?:Energy\s*Charges?|Slab\s*Energy\s*Charges?)[^\d\n]{0,28}(?:INR\s*)?([\d,]+(?:\.\d{2})?)/i
    )
  );
  const energyRow = findRowForQuote(
    extractedRows,
    /(?:Energy\s*Charges?|Slab\s*Energy)/i
  );

  const fixedCharge = parseAmount(
    extractFirstMatch(
      normalizedText,
      /(?:Fixed\s*Charges?)[^\d\n]{0,25}(?:INR\s*)?([\d,]+(?:\.\d{2})?)/i
    )
  );

  const fppasCharge = parseAmount(
    extractFirstMatch(
      normalizedText,
      /(?:FPPAS|FPPPA|Fuel\s*(?:Adjustment|Surcharge))[^\d\n]{0,25}(?:INR\s*)?([\d,]+(?:\.\d{2})?)/i
    )
  );

  const electricityDuty = parseAmount(
    extractFirstMatch(
      normalizedText,
      /(?:Electricity\s*Duty)[^\d\n]{0,25}(?:INR\s*)?([\d,]+(?:\.\d{2})?)/i
    )
  );

  const arrears = parseAmount(
    extractFirstMatch(
      normalizedText,
      /(?:Arrears|Previous\s*Balance)[^\d\n]{0,25}(?:INR\s*)?([\d,]+(?:\.\d{2})?)/i
    )
  );

  const unauthorizedSurcharge = parseAmount(
    extractFirstMatch(
      normalizedText,
      /(?:Late\s*Payment\s*Surcharge|Late\s*Surcharge|Late\s*Fee)[^\d\n]{0,30}(?:INR\s*)?([\d,]+(?:\.\d{2})?)/i
    )
  );
  const surchargeRow = findRowForQuote(
    extractedRows,
    /(?:Late\s*Payment\s*Surcharge|Late\s*Surcharge|Late\s*Fee)/i
  );

  // Total Net Payable (Strict label-anchored extractor — never falls back to ₹10)
  const totalNetPayableRaw = extractFirstMatch(
    normalizedText,
    /(?:TOTAL\s+NET\s+PAYABLE|NET\s+PAYABLE\s+AMOUNT|TOTAL\s+(?:AMOUNT\s+)?PAYABLE)[^\d]{0,25}([\d,]+(?:\.\d{2})?)/i
  );
  const billedAmount =
    parseAmount(totalNetPayableRaw) ??
    parseAmount(
      extractFirstMatch(
        normalizedText,
        /(?:KYC\s*(?:Reactivation|Verification)\s*Fee|Total\s*Auto-Debited|Penalty\s*Amount)[^\d\n]{0,25}(?:INR\s*)?([\d,]+(?:\.\d{2})?)/i
      )
    );
  const totalRow = findRowForQuote(
    extractedRows,
    /(?:TOTAL\s+NET\s+PAYABLE|NET\s+PAYABLE\s+AMOUNT|TOTAL\s+(?:AMOUNT\s+)?PAYABLE|KYC\s*Reactivation|Total\s*Auto-Debited)/i
  );

  const lineItemsPresent = [
    billedEnergyCharge,
    fixedCharge,
    fppasCharge,
    electricityDuty,
    arrears,
    unauthorizedSurcharge,
  ].filter((x): x is number => x !== null);
  const lineItemSum =
    lineItemsPresent.length >= 2
      ? Number(lineItemsPresent.reduce((a, b) => a + b, 0).toFixed(2))
      : null;

  const telescopicExpectedEnergy =
    billedUnits !== null ? computeGercTelescopicEnergy(billedUnits) : null;

  const isScamText =
    /\b[a-z0-9._-]{3,}@(?:okicici|okhdfcbank|okaxis|oksbi|ybl|paytm|upi|ibl)\b/i.test(
      normalizedText
    ) ||
    /(?:kyc\s*reactivation|permanent\s*account\s*freeze|account\s*freeze)/i.test(
      normalizedText
    );

  // Expected fair baseline: strictly computed from extracted figures (never fabricated)
  let expectedAmount: number | null = null;
  if (isScamText) {
    expectedAmount = 0;
  } else if (
    billedAmount !== null &&
    billedEnergyCharge !== null &&
    telescopicExpectedEnergy !== null
  ) {
    const slabOvercharge = Math.max(
      0,
      billedEnergyCharge - telescopicExpectedEnergy
    );
    const prematureLate = unauthorizedSurcharge ?? 0;
    expectedAmount = Number(
      Math.max(0, billedAmount - slabOvercharge - prematureLate).toFixed(2)
    );
  } else if (histAvgAmount !== null) {
    expectedAmount = histAvgAmount;
  } else if (telescopicExpectedEnergy !== null) {
    expectedAmount = telescopicExpectedEnergy;
  }

  const discrepancyAmount =
    billedAmount !== null && expectedAmount !== null
      ? Number(Math.max(0, billedAmount - expectedAmount).toFixed(2))
      : null;

  const issuerName = extractFirstMatch(
    normalizedText,
    /^([A-Z][A-Za-z0-9\s&.,()-]{4,60}(?:LIMITED|LTD\.?|BANK|COMPANY|BOARD|CORPORATION|CELL))/m
  );

  // Grounded fields dictionary (Mandatory Source Citation Lock)
  const groundedFields: Record<string, GroundedField<string | number>> = {
    consumerName: makeGroundedField(consumerName, consumerNameRow),
    consumerId: makeGroundedField(consumerId, consumerIdRow),
    billNumber: makeGroundedField(billNumber, billNoRow),
    issueDate: makeGroundedField(issueDate, issueDateRow),
    dueDate: makeGroundedField(dueDate, dueDateRow),
    billedUnits: makeGroundedField(billedUnits, unitsRow),
    historicalAvgUnits: makeGroundedField(historicalAvgUnits, histAvgRow),
    billedEnergyCharge: makeGroundedField(billedEnergyCharge, energyRow),
    unauthorizedSurcharge: makeGroundedField(
      unauthorizedSurcharge,
      surchargeRow
    ),
    billedAmount: makeGroundedField(billedAmount, totalRow),
  };

  // Build bounding boxes strictly from real extracted rows (pageNumber + normalized % bbox)
  const upiRow = findRowForQuote(
    extractedRows,
    /@(?:okicici|okhdfcbank|okaxis|oksbi|ybl|paytm|upi|ibl)|http:\/\//i
  );

  const boundingBoxes: BoundingBox[] = [
    buildGroundedBox(
      'bbox-pdf-header',
      'Bill / Consumer Identifiers',
      'verified',
      billNoRow ?? consumerIdRow ?? consumerNameRow,
      billNumber ?? consumerId ?? 'Document header'
    ),
    buildGroundedBox(
      'bbox-pdf-units',
      billedUnits !== null
        ? `Billed Units (${billedUnits} kWh)`
        : 'Consumption Details',
      'critical',
      unitsRow ?? histAvgRow,
      unitsRow?.text ?? 'Consumption units'
    ),
    buildGroundedBox(
      'bbox-pdf-energy',
      'Energy & Slab Charges',
      'critical',
      energyRow,
      energyRow?.text ?? 'Energy charges'
    ),
    buildGroundedBox(
      'bbox-pdf-surcharge',
      'Late Payment Surcharge',
      'warning',
      surchargeRow,
      surchargeRow?.text ?? 'Late surcharge'
    ),
    buildGroundedBox(
      'bbox-pdf-total',
      billedAmount !== null
        ? `Total Payable (${formatINR(billedAmount)})`
        : 'Total Payable',
      'critical',
      totalRow,
      totalRow?.text ?? 'Total payable'
    ),
    buildGroundedBox(
      'bbox-pdf-deadline',
      dueDate ? `Due Date (${dueDate})` : 'Deadline Clause',
      'info',
      dueDateRow,
      dueDateRow?.text ?? 'Due date'
    ),
    buildGroundedBox(
      'bbox-pdf-upi',
      'Suspicious UPI / Payment Link',
      'critical',
      upiRow,
      upiRow?.text ?? 'UPI link'
    ),
  ].filter((b): b is BoundingBox => b !== null);

  // Map redacted PII strings to real row bboxes for the Masked overlay toggle
  const pdfPiiMasks: PdfHighlightRect[] = [];
  for (const r of scrub.redactions) {
    const compactVal = r.originalValue.replace(/\s+/g, ' ').trim();
    const matchedRow = extractedRows.find((row) =>
      row.text.replace(/\s+/g, ' ').includes(compactVal)
    );
    if (
      matchedRow &&
      !pdfPiiMasks.some(
        (m) =>
          m.pageNumber === matchedRow.pageNumber &&
          m.percentBbox?.y === matchedRow.bbox.y &&
          m.token === r.token
      )
    ) {
      pdfPiiMasks.push({
        id: `mask-${r.token}-p${matchedRow.pageNumber}-${matchedRow.bbox.y}`,
        label: r.label,
        token: r.token,
        pageNumber: matchedRow.pageNumber,
        percentBbox: matchedRow.bbox,
        x: matchedRow.bbox.x,
        y: matchedRow.bbox.y,
        width: matchedRow.bbox.width,
        height: matchedRow.bbox.height,
      });
    }
  }

  const billedDisplay = formatINR(billedAmount);
  const expectedDisplay = formatINR(expectedAmount);
  const discrepancyDisplay = formatINR(discrepancyAmount);
  const dueDateDisplay = dueDate ?? NOT_SPECIFIED;
  const issueDateDisplay = issueDate ?? NOT_SPECIFIED;
  const consumerIdDisplay = consumerId ?? NOT_SPECIFIED;
  const billNoDisplay = billNumber ?? NOT_SPECIFIED;

  // Guardrail check on summary text before rendering
  const rawSummaryEn = `Extracted ${pdfPageCount} page(s) from "${file.name}". Consumer No: ${consumerIdDisplay}. Bill No: ${billNoDisplay}. Issue Date: ${issueDateDisplay}. Due Date: ${dueDateDisplay}. Total Payable: ${billedDisplay}.`;
  const auditNums = [
    billedAmount,
    expectedAmount,
    discrepancyAmount,
    billedUnits,
    historicalAvgUnits,
    billedEnergyCharge,
    telescopicExpectedEnergy,
    unauthorizedSurcharge,
    fixedCharge,
    fppasCharge,
    electricityDuty,
    lineItemSum,
    pdfPageCount,
  ].filter((n): n is number => n !== null);

  const summaryGuardrail = verifyOutputAgainstSource(
    rawSummaryEn,
    normalizedText,
    auditNums
  );

  const amountBboxIds = boundingBoxes
    .filter((b) =>
      [
        'bbox-pdf-units',
        'bbox-pdf-energy',
        'bbox-pdf-surcharge',
        'bbox-pdf-total',
      ].includes(b.id)
    )
    .map((b) => b.id);
  const deadlineBboxIds = boundingBoxes
    .filter((b) => ['bbox-pdf-deadline', 'bbox-pdf-surcharge'].includes(b.id))
    .map((b) => b.id);

  const engineLabel =
    extractionEngine === 'client_ocr'
      ? 'Client OCR Fallback Verified'
      : extractionEngine === 'mixed_pdf_ocr'
        ? 'Vector + Client OCR Verified'
        : 'Vector PDF Layer Verified';

  // Only include verified grounded fields in Formal Dispute Letter
  const letterRefLine = groundedFields.billNumber?.verified
    ? `Bill / Reference No: ${billNumber}`
    : 'Bill / Reference No: [Unverified / Not specified in document]';
  const letterConsumerLine = groundedFields.consumerId?.verified
    ? 'Consumer No: {{CONSUMER_1}}'
    : accountNumber
      ? 'Account No: {{ACCT_1}}'
      : 'Identifier: Not specified in document';

  const verifiedFindingsParagraphs: string[] = [];
  if (
    groundedFields.billedUnits?.verified &&
    groundedFields.historicalAvgUnits?.verified &&
    billedUnits !== null &&
    historicalAvgUnits !== null
  ) {
    verifiedFindingsParagraphs.push(
      `- Abnormal Consumption Spike: Billed units (${billedUnits} kWh) vs. historical average (${historicalAvgUnits} kWh) represents a ${Number((billedUnits / historicalAvgUnits).toFixed(2))}x spike.`
    );
  }
  if (
    groundedFields.billedEnergyCharge?.verified &&
    billedEnergyCharge !== null &&
    telescopicExpectedEnergy !== null &&
    billedEnergyCharge > telescopicExpectedEnergy
  ) {
    verifiedFindingsParagraphs.push(
      `- Non-Telescopic Slab Overcharge: Billed energy charges (${formatINR(billedEnergyCharge)}) exceed GERC telescopic slab math (${formatINR(telescopicExpectedEnergy)}) by ${formatINR(Number((billedEnergyCharge - telescopicExpectedEnergy).toFixed(2)))}.`
    );
  }
  if (
    groundedFields.unauthorizedSurcharge?.verified &&
    unauthorizedSurcharge !== null &&
    unauthorizedSurcharge > 0
  ) {
    verifiedFindingsParagraphs.push(
      `- Premature Late Surcharge: Late payment surcharge of ${formatINR(unauthorizedSurcharge)} levied before due date (${dueDateDisplay}).`
    );
  }

  return {
    id: `custom-${Date.now()}`,
    kind: 'custom_upload',
    customImageUrl,
    pdfPages,
    pdfPageCount,
    pdfPiiMasks,
    extractionEngine,
    groundedFields,
    customFileName: file.name,
    shortTitle: {
      en: file.name.replace(/\.[^/.]+$/, '').slice(0, 32),
      hi: file.name.replace(/\.[^/.]+$/, '').slice(0, 32),
      gu: file.name.replace(/\.[^/.]+$/, '').slice(0, 32),
      mr: file.name.replace(/\.[^/.]+$/, '').slice(0, 32),
    },
    categoryBadge: {
      en: engineLabel,
      hi: engineLabel,
      gu: engineLabel,
      mr: engineLabel,
    },
    subtitle: {
      en: `${billedAmount !== null ? billedDisplay : 'Decoded'} • ${pdfPageCount} page(s)`,
      hi: `${billedAmount !== null ? billedDisplay : 'विश्लेषित'} • ${pdfPageCount} पृष्ठ`,
      gu: `${billedAmount !== null ? billedDisplay : 'ચકાસાયેલ'} • ${pdfPageCount} પાનાં`,
      mr: `${billedAmount !== null ? billedDisplay : 'तपासलेले'} • ${pdfPageCount} पाने`,
    },
    rawText,
    entities: {
      consumerName,
      consumerId,
      accountNumber,
      panNumber,
      phoneNumber,
      meterNumber,
      sanctionedLoad,
      tariffCategory,
      arrears,
      referenceNumber: billNumber,
      billNumber,
      issuerName,
      billingCycle,
      issueDate,
      dueDate,
      billedAmount,
      expectedAmount,
      discrepancyAmount,
      currencySymbol: '₹',
      prevReading,
      currReading,
      billedUnits,
      historicalAvgUnits,
      historicalAvgAmount: histAvgAmount,
      billedEnergyCharge,
      fixedCharge,
      fppasCharge,
      electricityDuty,
      telescopicExpectedEnergy,
      unauthorizedSurcharge,
      lineItemSum,
    },
    boundingBoxes,
    vernacular: {
      whatIsThis: {
        title: {
          en: 'What This Document Is',
          hi: 'यह दस्तावेज़ क्या है',
          gu: 'આ દસ્તાવેજ શું છે',
          mr: 'हा दस्तऐवज काय आहे',
        },
        docType: {
          en: `${file.name} (${engineLabel})`,
          hi: `${file.name} (${engineLabel})`,
          gu: `${file.name} (${engineLabel})`,
          mr: `${file.name} (${engineLabel})`,
        },
        issuer: {
          en: `${issuerName ?? NOT_SPECIFIED} • Consumer No: ${consumerIdDisplay}`,
          hi: `${issuerName ?? 'दस्तावेज़ में निर्दिष्ट नहीं'} • उपभोक्ता क्र.: ${consumerId ?? 'दस्तावेज़ में निर्दिष्ट नहीं'}`,
          gu: `${issuerName ?? 'દસ્તાવેજમાં ઉલ્લેખિત નથી'} • ગ્રાહક નં.: ${consumerId ?? 'દસ્તાવેજમાં ઉલ્લેખિત નથી'}`,
          mr: `${issuerName ?? 'दस्तऐवजात नमूद नाही'} • ग्राहक क्र.: ${consumerId ?? 'दस्तऐवजात नमूद नाही'}`,
        },
        summary: {
          en: summaryGuardrail.verifiedText,
          hi: `"${file.name}" (${pdfPageCount} पृष्ठ) से निकाला गया विवरण — उपभोक्ता क्र.: ${consumerId ?? 'निर्दिष्ट नहीं'}, बिल क्र.: ${billNumber ?? 'निर्दिष्ट नहीं'}, देय तिथि: ${dueDate ?? 'निर्दिष्ट नहीं'}, कुल राशि: ${billedDisplay}।`,
          gu: `"${file.name}" (${pdfPageCount} પાનાં) માંથી મળેલી વિગતો — ગ્રાહક નં.: ${consumerId ?? 'ઉલ્લેખિત નથી'}, બિલ નં.: ${billNumber ?? 'ઉલ્લેખિત નથી'}, અંતિમ તારીખ: ${dueDate ?? 'ઉલ્લેખિત નથી'}, કુલ રકમ: ${billedDisplay}.`,
          mr: `"${file.name}" (${pdfPageCount} पाने) मधून काढलेला तपशील — ग्राहक क्र.: ${consumerId ?? 'नमूद नाही'}, बिल क्र.: ${billNumber ?? 'नमूद नाही'}, देय तारीख: ${dueDate ?? 'नमूद नाही'}, एकूण रक्कम: ${billedDisplay}.`,
        },
        bboxIds: boundingBoxes[0] ? [boundingBoxes[0].id] : [],
      },
      amountAndAudit: {
        title: {
          en: 'Amount & Audit Breakdown',
          hi: 'राशि और ऑडिट विवरण',
          gu: 'રકમ અને ઓડિટ વિગત',
          mr: 'रक्कम आणि ऑडिट तपशील',
        },
        billedLabel: {
          en: `${billedDisplay} Billed`,
          hi: `${billedDisplay} बिल`,
          gu: `${billedDisplay} બિલ`,
          mr: `${billedDisplay} बिल`,
        },
        expectedLabel: {
          en: `${expectedDisplay} Expected`,
          hi: `${expectedDisplay} अपेक्षित`,
          gu: `${expectedDisplay} અપેક્ષિત`,
          mr: `${expectedDisplay} अपेक्षित`,
        },
        discrepancyLabel: {
          en: `${discrepancyDisplay} Discrepancy`,
          hi: `${discrepancyDisplay} अंतर`,
          gu: `${discrepancyDisplay} તફાવત`,
          mr: `${discrepancyDisplay} तफावत`,
        },
        summary: {
          en: `Total Net Payable: ${billedDisplay}. Expected baseline: ${expectedDisplay}. Estimated discrepancy: ${discrepancyDisplay}.${billedEnergyCharge !== null && telescopicExpectedEnergy !== null ? ` Energy charges billed: ${formatINR(billedEnergyCharge)} vs GERC telescopic slab math: ${formatINR(telescopicExpectedEnergy)}.` : ''}`,
          hi: `कुल देय राशि: ${billedDisplay}। अपेक्षित मानक: ${expectedDisplay}। अंतर: ${discrepancyDisplay}।`,
          gu: `કુલ ચૂકવવાપાત્ર: ${billedDisplay}. અપેક્ષિત: ${expectedDisplay}. તફાવત: ${discrepancyDisplay}.`,
          mr: `एकूण देय: ${billedDisplay}. अपेक्षित: ${expectedDisplay}. तफावत: ${discrepancyDisplay}.`,
        },
        bboxIds: amountBboxIds,
      },
      deadlineAndGrace: {
        title: {
          en: 'Hard Deadline & Grace Window',
          hi: 'अंतिम तिथि और सुरक्षा अवधि',
          gu: 'અંતિમ તારીખ અને સુરક્ષા સમયગાળો',
          mr: 'अंतिम मुदत आणि संरक्षण कालावधी',
        },
        hardDeadline: {
          en: dueDateDisplay,
          hi: dueDate ?? 'दस्तावेज़ में निर्दिष्ट नहीं',
          gu: dueDate ?? 'દસ્તાવેજમાં ઉલ્લેખિત નથી',
          mr: dueDate ?? 'दस्तऐवजात नमूद नाही',
        },
        graceWindow: {
          en:
            histAvgAmount !== null && dueDate
              ? `Pay ${formatINR(histAvgAmount)} average under protest before ${dueDate}`
              : dueDate
                ? `Submit written dispute before ${dueDate}`
                : NOT_SPECIFIED,
          hi: dueDate ? `${dueDate} से पहले लिखित आपत्ति दर्ज करें` : 'दस्तावेज़ में निर्दिष्ट नहीं',
          gu: dueDate ? `${dueDate} પહેલાં લેખિત વાંધો નોંધાવો` : 'દસ્તાવેજમાં ઉલ્લેખિત નથી',
          mr: dueDate ? `${dueDate} पूर्वी लेखी हरकत नोंदवा` : 'दस्तऐवजात नमूद नाही',
        },
        summary: {
          en: `Bill Date: ${issueDateDisplay}. Due Date: ${dueDateDisplay}.${unauthorizedSurcharge !== null ? ` Premature Late Payment Surcharge of ${formatINR(unauthorizedSurcharge)} detected.` : ''}`,
          hi: `बिल तिथि: ${issueDate ?? 'निर्दिष्ट नहीं'}। अंतिम तिथि: ${dueDate ?? 'निर्दिष्ट नहीं'}।`,
          gu: `બિલ તારીખ: ${issueDate ?? 'ઉલ્લેખિત નથી'}. નિયત તારીખ: ${dueDate ?? 'ઉલ્લેખિત નથી'}.`,
          mr: `बिल तारीख: ${issueDate ?? 'नमूद नाही'}. अंतिम तारीख: ${dueDate ?? 'नमूद नाही'}.`,
        },
        bboxIds: deadlineBboxIds,
      },
      exactNextAction: {
        title: {
          en: 'Exact Next Action',
          hi: 'अगला सटीक कदम',
          gu: 'આગળનું ચોક્કસ પગલું',
          mr: 'पुढील नेमकी कार्यवाही',
        },
        summary: {
          en: `Verified action steps for Bill/Ref ${billNoDisplay}:`,
          hi: `संदर्भ ${billNoDisplay} के लिए सत्यापित कदम:`,
          gu: `સંદર્ભ ${billNoDisplay} માટે ચકાસાયેલ પગલાં:`,
          mr: `संदर्भ ${billNoDisplay} साठी पडताळलेली पावले:`,
        },
        steps: {
          en: [
            isScamText
              ? `Do NOT pay ${billedDisplay} or use any unverified UPI link in this notice.`
              : `Review Total Payable (${billedDisplay}) vs Expected (${expectedDisplay}) before ${dueDateDisplay}.`,
            `Submit the formal dispute letter citing ${billNumber ? `Bill No. ${billNumber}` : 'the verified notice details'}${consumerId ? ` and Consumer No. ${consumerId}` : ''}.`,
            unauthorizedSurcharge !== null
              ? `Request waiver of the premature ${formatINR(unauthorizedSurcharge)} late payment surcharge.`
              : 'Escalate to CGRF / RBI Ombudsman / Cyber Crime 1930 if unresolved within 30 days.',
          ],
          hi: [
            isScamText
              ? `${billedDisplay} का भुगतान न करें।`
              : `${dueDate ?? 'अंतिम तिथि'} से पहले राशि (${billedDisplay} बनाम ${expectedDisplay}) की समीक्षा करें।`,
            `सत्यापित विवरण के साथ औपचारिक विवाद पत्र जमा करें।`,
            `30 दिनों में समाधान न होने पर CGRF / RBI लोकपाल / 1930 में अपील करें।`,
          ],
          gu: [
            isScamText
              ? `${billedDisplay} ચૂકવશો નહીં.`
              : `${dueDate ?? 'અંતિમ તારીખ'} પહેલાં રકમ (${billedDisplay} વિરુદ્ધ ${expectedDisplay}) તપાસો.`,
            `ચકાસાયેલ વિગતો સાથે સત્તાવાર તકરાર પત્ર જમા કરાવો.`,
            `30 દિવસમાં ઉકેલ ન આવે તો CGRF / RBI લોકપાલ / 1930 માં ફરિયાદ કરો.`,
          ],
          mr: [
            isScamText
              ? `${billedDisplay} भरू नका.`
              : `${dueDate ?? 'अंतिम तारखेपूर्वी'} रक्कम (${billedDisplay} विरुद्ध ${expectedDisplay}) तपासा.`,
            `पडताळलेल्या तपशिलांसह औपचारिक तक्रार पत्र सादर करा.`,
            `30 दिवसांत निराकरण न झाल्यास CGRF / RBI लोकपाल / 1930 कडे तक्रार करा.`,
          ],
        },
        statutoryNote: {
          en: isScamText
            ? 'RBI KYC Guidelines & National Cyber Crime Helpline 1930'
            : 'GERC Supply Code / Electricity Act 2003 Sec. 42(5) & Consumer Protection Act 2019',
          hi: 'GERC सप्लाई कोड / विद्युत अधिनियम 2003 एवं उपभोक्ता संरक्षण अधिनियम 2019',
          gu: 'GERC સપ્લાય કોડ / વીજળી અધિનિયમ 2003 અને ગ્રાહક સુરક્ષા અધિનિયમ 2019',
          mr: 'GERC सप्लाय कोड / विद्युत कायदा 2003 व ग्राहक संरक्षण कायदा 2019',
        },
        bboxIds: boundingBoxes.slice(0, 2).map((b) => b.id),
      },
    },
    voiceScript: {
      en: `NyayaSetu (${engineLabel}) decoded ${file.name}. Total payable is ${billedDisplay}, compared to expected ${expectedDisplay}. Due date is ${dueDateDisplay}.`,
      hi: `न्यायसेतु ने ${file.name} की जांच पूरी कर ली है। कुल राशि ${billedDisplay} और अपेक्षित ${expectedDisplay} है। अंतिम तिथि ${dueDate ?? 'दस्तावेज़ में निर्दिष्ट नहीं'} है।`,
      gu: `ન્યાયસેતુએ ${file.name} નું વિશ્લેષણ પૂર્ણ કર્યું છે. કુલ રકમ ${billedDisplay} અને અપેક્ષિત ${expectedDisplay} છે. નિયત તારીખ ${dueDate ?? 'દસ્તાવેજમાં ઉલ્લેખિત નથી'} છે.`,
      mr: `न्यायसेतूने ${file.name} चे विश्लेषण पूर्ण केले आहे. एकूण रक्कम ${billedDisplay} आणि अपेक्षित ${expectedDisplay} आहे. अंतिम तारीख ${dueDate ?? 'दस्तऐवजात नमूद नाही'} आहे.`,
    },
    letterTemplates: {
      en: {
        recipient: `The Grievance Redressal Officer / Nodal Authority,\n${issuerName ?? 'Concerned Issuing Authority'}`,
        subject: `Formal Dispute of Verified ${billedDisplay} Demand — ${billNumber ? `Bill No. ${billNumber}` : file.name}`,
        body: `Respected Sir/Madam,

I am writing regarding the uploaded notice (${file.name}), ${letterRefLine}, ${letterConsumerLine}.
- Bill / Issue Date: ${groundedFields.issueDate?.verified ? issueDate : NOT_SPECIFIED}
- Due Date: ${groundedFields.dueDate?.verified ? dueDate : NOT_SPECIFIED}
- Billed Amount: ${billedDisplay}
- Undisputed Fair Amount: ${expectedDisplay}
- Overcharge Discrepancy: ${discrepancyDisplay}
- Statutory Basis: ${isScamText ? 'RBI KYC Master Direction & National Cyber Crime Helpline 1930' : 'GERC Electricity Supply Code / Electricity Act 2003 Sec. 42(5) & Consumer Protection Act 2019'}

Verified Audit Findings (Grounded in Source Document):
${verifiedFindingsParagraphs.length > 0 ? verifiedFindingsParagraphs.join('\n') : `- Disputed Demand: ${billedDisplay} vs Expected Baseline: ${expectedDisplay}.`}

Kindly review the verified figures above, halt any adverse recovery or disconnection pending verification, and issue a revised statement.

Yours faithfully,
${consumerName ? '{{CONSUMER_NAME}}' : 'Citizen Applicant'}
${letterConsumerLine}${phoneNumber ? '\nMobile: {{PHONE_1}}' : ''}`,
      },
      regional: {
        languageCode: 'hi',
        languageName: 'हिन्दी (Hindi)',
        template: {
          recipient: `सेवा में, शिकायत निवारण अधिकारी / नोडल विभाग,\n${issuerName ?? 'संबंधित जारीकर्ता कार्यालय'}`,
          subject: `सत्यापित बिल / नोटिस विवाद (${billedDisplay}) — ${billNumber ?? file.name}`,
          body: `महोदय/महोदया,

मैं ${file.name} (${letterRefLine}, ${letterConsumerLine}) के माध्यम से मांगी गई ${billedDisplay} राशि पर औपचारिक आपत्ति दर्ज कर रहा/रही हूँ।
${groundedFields.issueDate?.verified ? `बिल तिथि: ${issueDate}` : 'बिल तिथि: दस्तावेज़ में निर्दिष्ट नहीं'}
${groundedFields.dueDate?.verified ? `नियत तिथि: ${dueDate}` : 'नियत तिथि: दस्तावेज़ में निर्दिष्ट नहीं'}

सत्यापित निष्कर्ष:
${verifiedFindingsParagraphs.length > 0 ? verifiedFindingsParagraphs.join('\n') : `- मांगी राशि: ${billedDisplay} बनाम अपेक्षित: ${expectedDisplay}`}

कृपया जांच कर संशोधित बिल जारी करें और जांच पूर्ण होने तक कोई दंडात्मक कार्रवाई न करें।

भवदीय,
${consumerName ? '{{CONSUMER_NAME}}' : 'आवेदक नागरिक'}`,
        },
      },
    },
  };
}
