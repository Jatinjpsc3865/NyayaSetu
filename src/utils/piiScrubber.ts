import { PiiRedactionItem, PiiScrubResult } from '../types';

interface PatternRule {
  category: PiiRedactionItem['category'];
  label: string;
  tokenPrefix: string;
  regex: RegExp;
  /** Group index holding the sensitive value (defaults to 0 = full match) */
  captureGroup?: number;
}

const PII_RULES: PatternRule[] = [
  {
    category: 'PAN',
    label: 'PAN Card Number',
    tokenPrefix: 'PAN',
    regex: /\b([A-Z]{5}[0-9]{4}[A-Z])\b/g,
    captureGroup: 1,
  },
  {
    category: 'IFSC',
    label: 'Bank IFSC Code',
    tokenPrefix: 'IFSC',
    regex: /\b([A-Z]{4}0[A-Z0-9]{6})\b/g,
    captureGroup: 1,
  },
  {
    category: 'AADHAAR',
    label: 'Aadhaar Number',
    tokenPrefix: 'AADHAAR',
    regex: /\b([2-9][0-9]{3}[\s-]?[0-9]{4}[\s-]?[0-9]{4})\b/g,
    captureGroup: 1,
  },
  {
    category: 'PHONE',
    label: 'Indian Mobile Number',
    tokenPrefix: 'PHONE',
    // Matches full Indian mobiles (+91 98250 41920) AND partially X-masked (+91 98XXXXXX20)
    regex: /(?:\+91[\s-]?)?[6-9][0-9Xx]{4}[\s-]?[0-9Xx]{5}\b|\+91[\s-]?[0-9Xx]{2,5}[\s-]?[0-9Xx]{4,8}\b/g,
  },
  {
    category: 'NAME',
    label: 'Consumer / Account Holder Name',
    tokenPrefix: 'NAME',
    regex: /(?:Consumer\s*Name|Customer\s*Name|Account\s*Holder|Subscriber\s*Name|Name\s*of\s*Consumer)\s*[:#-]\s*([A-Za-z][A-Za-z.\s]{2,45}?)(?=\s*(?:\||\n|$|Consumer|Mobile|Account|Bill|Address|Ref))/gi,
    captureGroup: 1,
  },
  {
    category: 'CONSUMER_ID',
    label: 'Utility Consumer / Customer ID',
    tokenPrefix: 'CONSUMER',
    // Supports numeric (4829104421) and alphanumeric IDs (TEST-482910, GJ-482910)
    regex: /(?:Consumer\s*(?:No\.?|Number|ID)|Customer\s*ID|Service\s*No\.?|CA\s*No\.?)\s*[:#-]?\s*([A-Z0-9][A-Z0-9-]{4,20})\b/gi,
    captureGroup: 1,
  },
  {
    category: 'METER_NO',
    label: 'Utility Meter Number',
    tokenPrefix: 'METER',
    regex: /(?:Meter\s*(?:No\.?|Number|ID))\s*[:#-]?\s*([A-Z0-9][A-Z0-9-]{4,20})\b/gi,
    captureGroup: 1,
  },
  {
    category: 'BANK_ACCOUNT',
    label: 'Bank Account / Masked ID Number',
    tokenPrefix: 'ACCT',
    // Matches labeled account numbers OR masked card/Aadhaar/account formats like "XXXX XXXX 1654"
    regex: /(?:Account(?:\s*No\.?|\s*Number)?|A\/c(?:\s*No\.?)?|Acct)\s*[:#-]?\s*([A-Z0-9X*-]{6,22})\b|\b([X*]{4}[\s-][X*]{4}[\s-][0-9]{4})\b/gi,
    captureGroup: 1,
  },
  {
    category: 'EMAIL',
    label: 'Email Address',
    tokenPrefix: 'EMAIL',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  },
  {
    category: 'UPI',
    label: 'UPI ID',
    tokenPrefix: 'UPI',
    regex: /\b([a-z0-9._-]{3,}@(?:okicici|okhdfcbank|okaxis|oksbi|ybl|paytm|upi|ibl|axl|icici|sbi))\b/gi,
    captureGroup: 1,
  },
  {
    category: 'ADDRESS',
    label: 'Street / PIN Address',
    tokenPrefix: 'ADDR',
    regex: /(?:Address|Residential\s*Address|Billing\s*Address)\s*[:#-]\s*([^\n|]{8,90})/gi,
    captureGroup: 1,
  },
];

/**
 * Masks Indian PII identifiers (Bank Accounts, PAN, Phone Numbers, Consumer IDs,
 * masked Aadhaar/Account numbers like XXXX XXXX 1654, and alphanumeric IDs like TEST-482910)
 * 100% locally in the browser before any external or cloud payload is constructed.
 */
export function scrubPiiLocally(text: string): PiiScrubResult {
  const candidates: Array<{
    start: number;
    end: number;
    value: string;
    category: PiiRedactionItem['category'];
    label: string;
    tokenPrefix: string;
  }> = [];

  for (const rule of PII_RULES) {
    const regex = new RegExp(rule.regex.source, rule.regex.flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      let value =
        rule.captureGroup !== undefined
          ? match[rule.captureGroup] ?? match[2] ?? match[0]
          : match[0];
      if (!value) continue;

      const fullMatch = match[0];
      const offsetInMatch =
        rule.captureGroup === undefined ? 0 : fullMatch.indexOf(value);
      if (offsetInMatch < 0) continue;

      const start = match.index + offsetInMatch;
      const end = start + value.length;

      // Avoid overlapping detections
      const overlaps = candidates.some(
        (existing) => !(end <= existing.start || start >= existing.end)
      );
      if (!overlaps) {
        candidates.push({
          start,
          end,
          value,
          category: rule.category,
          label: rule.label,
          tokenPrefix: rule.tokenPrefix,
        });
      }
    }
  }

  // Fallback check for standalone 11-16 digit bank account / Aadhaar numbers (never match currency/kWh)
  const standaloneDigits = /\b([0-9]{11,16})\b/g;
  let digitMatch: RegExpExecArray | null;
  while ((digitMatch = standaloneDigits.exec(text)) !== null) {
    const value = digitMatch[1];
    const start = digitMatch.index;
    const end = start + value.length;
    const trailing = text.slice(end, end + 8).toLowerCase();
    const leading = text.slice(Math.max(0, start - 6), start).toLowerCase();
    if (/^\s*(?:kwh|\.\d)/.test(trailing) || /(?:₹|inr|rs\.?)\s*$/.test(leading)) {
      continue;
    }
    const overlaps = candidates.some(
      (existing) => !(end <= existing.start || start >= existing.end)
    );
    if (!overlaps) {
      candidates.push({
        start,
        end,
        value,
        category: 'BANK_ACCOUNT',
        label: 'Bank Account Number',
        tokenPrefix: 'ACCT',
      });
    }
  }

  // Fallback check for standalone masked IDs like XXXX XXXX 1654 or XXXX-XXXX-1654
  const maskedIdRegex = /\b([X*]{4}(?:[\s-][X*]{4}){1,2}[\s-][0-9]{4})\b/g;
  let maskedMatch: RegExpExecArray | null;
  while ((maskedMatch = maskedIdRegex.exec(text)) !== null) {
    const value = maskedMatch[1];
    const start = maskedMatch.index;
    const end = start + value.length;
    const overlaps = candidates.some(
      (existing) => !(end <= existing.start || start >= existing.end)
    );
    if (!overlaps) {
      candidates.push({
        start,
        end,
        value,
        category: 'BANK_ACCOUNT',
        label: 'Masked Account / ID Number',
        tokenPrefix: 'ACCT',
      });
    }
  }

  candidates.sort((a, b) => a.start - b.start);

  const countsByCategory: Record<PiiRedactionItem['category'], number> = {
    BANK_ACCOUNT: 0,
    PAN: 0,
    PHONE: 0,
    CONSUMER_ID: 0,
    EMAIL: 0,
    NAME: 0,
    METER_NO: 0,
    AADHAAR: 0,
    IFSC: 0,
    UPI: 0,
    ADDRESS: 0,
  };

  // Deduplicate identical original values so the same value gets the same token
  const valueToToken = new Map<string, string>();
  const redactions: PiiRedactionItem[] = [];

  let scrubbedText = '';
  let cursor = 0;

  for (const item of candidates) {
    scrubbedText += text.slice(cursor, item.start);

    let token = valueToToken.get(`${item.category}:${item.value}`);
    if (!token) {
      countsByCategory[item.category] += 1;
      token = `[${item.tokenPrefix}_${countsByCategory[item.category]}]`;
      valueToToken.set(`${item.category}:${item.value}`, token);
    }

    scrubbedText += token;
    redactions.push({
      token,
      category: item.category,
      label: item.label,
      originalValue: item.value,
      startIndex: item.start,
      endIndex: item.end,
    });

    cursor = item.end;
  }

  scrubbedText += text.slice(cursor);

  return {
    originalText: text,
    scrubbedText,
    redactions,
    countsByCategory,
  };
}

/**
 * Re-hydrates masked PII tokens back into original user identifiers strictly
 * inside the local browser session for formal letter generation.
 */
export function rehydrateTemplate(
  template: string,
  replacements: Record<string, string | undefined>
): string {
  let output = template;
  for (const [key, val] of Object.entries(replacements)) {
    if (val !== undefined) {
      output = output.split(`{{${key}}}`).join(val);
    }
  }
  return output;
}
