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

export interface BoundingBox {
  id: string;
  label: string;
  severity: BoxSeverity;
  /** Coordinates in 800x1060 document coordinate space */
  x: number;
  y: number;
  width: number;
  height: number;
  sourceLine: string;
  description: string;
}

export type LocalizedText = Record<LanguageCode, string>;

export interface PdfHighlightRect {
  id: string;
  label: string;
  token?: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DocumentEntity {
  consumerName: string;
  consumerId?: string;
  accountNumber?: string;
  panNumber?: string;
  phoneNumber?: string;
  referenceNumber: string;
  billNumber?: string;
  issuerName: string;
  billingCycle?: string;
  issueDate: string;
  dueDate: string;
  billedAmount: number;
  expectedAmount: number;
  discrepancyAmount: number;
  currencySymbol: '₹';
  // Optional electricity metrics
  prevReading?: number;
  currReading?: number;
  billedUnits?: number;
  historicalAvgUnits?: number;
  historicalAvgAmount?: number;
  billedEnergyCharge?: number;
  telescopicExpectedEnergy?: number;
  unauthorizedSurcharge?: number;
  // Optional scam / bank metrics
  suspiciousUpiOrUrl?: string;
  demandWindowHours?: number;
  penaltyFee?: number;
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
  pdfPageImageUrl?: string;
  pdfPageCount?: number;
  pdfPiiMasks?: PdfHighlightRect[];
}

export interface PiiRedactionItem {
  token: string;
  category: 'BANK_ACCOUNT' | 'PAN' | 'PHONE' | 'CONSUMER_ID' | 'EMAIL';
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
}

export interface AuditResult {
  verdict: VerdictType;
  badgeText: LocalizedText;
  headline: LocalizedText;
  subheadline: LocalizedText;
  billedAmount: number;
  expectedAmount: number;
  overchargeAmount: number;
  spikeMultiplier?: number;
  redFlags: AuditRedFlag[];
  statutoryCitations: LocalizedText[];
  recommendedPayableAmount: number;
}
