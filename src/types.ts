export type LanguageCode = 'en' | 'hi' | 'gu' | 'mr';

export type DocumentKind =
  | 'electricity_bill'
  | 'kyc_scam'
  | 'bank_penalty'
  | 'custom_upload';

export type VerdictType =
  | 'OVERCHARGE_DETECTED'
  | 'HIGH_RISK_SCAM'
  | 'VALID_ACTION_REQUIRED';

export type BoxSeverity = 'critical' | 'warning' | 'verified' | 'info';

export type ExtractionEngine =
  | 'vector_pdf'
  | 'client_ocr'
  | 'mixed_pdf_ocr'
  | 'facsimile_sample'
  | 'text_file';

export interface NormalizedBBox {
  /** Normalized percentage coordinates (0..100) relative to page dimensions */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GroundedField<T> {
  value: T | null;
  verbatimQuote: string | null;
  pageNumber: number | null;
  bbox: NormalizedBBox | null;
  verified: boolean;
}

export interface RenderedPdfPage {
  pageNumber: number;
  width: number;
  height: number;
  imageUrl: string;
  engine: 'vector_pdf' | 'client_ocr';
  rawText: string;
}

export interface BoundingBox {
  id: string;
  label: string;
  severity: BoxSeverity;
  /** Pixel coordinates in 800x1060 space for sample facsimiles, or % when percentBbox is set */
  x: number;
  y: number;
  width: number;
  height: number;
  pageNumber?: number;
  percentBbox?: NormalizedBBox;
  verified?: boolean;
  sourceLine: string;
  description: string;
}

export interface PdfHighlightRect {
  id: string;
  label: string;
  token?: string;
  pageNumber?: number;
  /** Normalized percentage coordinates (0..100) for PDF/OCR overlays */
  percentBbox?: NormalizedBBox;
  x: number;
  y: number;
  width: number;
  height: number;
}

export type LocalizedText = Record<LanguageCode, string>;

export interface DocumentEntity {
  consumerName: string | null;
  consumerId?: string | null;
  accountNumber?: string | null;
  panNumber?: string | null;
  phoneNumber?: string | null;
  referenceNumber: string | null;
  billNumber?: string | null;
  issuerName: string | null;
  billingCycle?: string | null;
  issueDate: string | null;
  dueDate: string | null;
  billedAmount: number | null;
  expectedAmount: number | null;
  discrepancyAmount: number | null;
  currencySymbol: '₹';
  meterNumber?: string | null;
  sanctionedLoad?: string | null;
  tariffCategory?: string | null;
  arrears?: number | null;
  // Optional electricity metrics
  prevReading?: number | null;
  currReading?: number | null;
  billedUnits?: number | null;
  historicalAvgUnits?: number | null;
  historicalAvgAmount?: number | null;
  billedEnergyCharge?: number | null;
  fixedCharge?: number | null;
  fppasCharge?: number | null;
  electricityDuty?: number | null;
  telescopicExpectedEnergy?: number | null;
  unauthorizedSurcharge?: number | null;
  lineItemSum?: number | null;
  // Optional scam / bank metrics
  suspiciousUpiOrUrl?: string | null;
  demandWindowHours?: number | null;
  penaltyFee?: number | null;
}

export interface VernacularCardData {
  whatIsThis: {
    title: LocalizedText;
    docType: LocalizedText;
    issuer: LocalizedText;
    summary: LocalizedText;
    bboxIds: string[];
  };
  amountAndAudit: {
    title: LocalizedText;
    billedLabel: LocalizedText;
    expectedLabel: LocalizedText;
    discrepancyLabel: LocalizedText;
    summary: LocalizedText;
    bboxIds: string[];
  };
  deadlineAndGrace: {
    title: LocalizedText;
    hardDeadline: LocalizedText;
    graceWindow: LocalizedText;
    summary: LocalizedText;
    bboxIds: string[];
  };
  exactNextAction: {
    title: LocalizedText;
    summary: LocalizedText;
    steps: Record<LanguageCode, string[]>;
    statutoryNote: LocalizedText;
    bboxIds: string[];
  };
}

export interface LetterDraftTemplate {
  subject: string;
  recipient: string;
  body: string;
}

export interface SampleDocument {
  id: string;
  kind: DocumentKind;
  shortTitle: LocalizedText;
  categoryBadge: LocalizedText;
  subtitle: LocalizedText;
  rawText: string;
  entities: DocumentEntity;
  groundedFields?: Record<string, GroundedField<string | number>>;
  extractionEngine?: ExtractionEngine;
  boundingBoxes: BoundingBox[];
  vernacular: VernacularCardData;
  voiceScript: LocalizedText;
  letterTemplates: {
    en: LetterDraftTemplate;
    regional: {
      languageCode: 'gu' | 'hi';
      languageName: string;
      template: LetterDraftTemplate;
    };
  };
  customImageUrl?: string;
  customFileName?: string;
  pdfPages?: RenderedPdfPage[];
  pdfPageCount?: number;
  pdfPiiMasks?: PdfHighlightRect[];
}

export interface PiiRedactionItem {
  token: string;
  category:
    | 'BANK_ACCOUNT'
    | 'PAN'
    | 'PHONE'
    | 'CONSUMER_ID'
    | 'EMAIL'
    | 'NAME'
    | 'METER_NO'
    | 'AADHAAR'
    | 'IFSC'
    | 'UPI'
    | 'ADDRESS';
  label: string;
  originalValue: string;
  startIndex: number;
  endIndex: number;
}

export interface PiiScrubResult {
  originalText: string;
  scrubbedText: string;
  redactions: PiiRedactionItem[];
  countsByCategory: Record<PiiRedactionItem['category'], number>;
}

export interface AuditRedFlag {
  id: string;
  title: LocalizedText;
  detail: LocalizedText;
  severity: 'critical' | 'warning' | 'info';
  bboxId?: string;
  pageNumber?: number;
  verbatimQuote?: string | null;
  verified?: boolean;
}

export interface AuditResult {
  verdict: VerdictType;
  badgeText: LocalizedText;
  headline: LocalizedText;
  subheadline: LocalizedText;
  billedAmount: number | null;
  expectedAmount: number | null;
  overchargeAmount: number | null;
  spikeMultiplier?: number;
  redFlags: AuditRedFlag[];
  statutoryCitations: LocalizedText[];
  recommendedPayableAmount: number | null;
}
