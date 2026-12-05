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
    category: 'PHONE',
    label: 'Indian Mobile Number',
    tokenPrefix: 'PHONE',
    regex: /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g,
  },
  {
    category: 'CONSUMER_ID',
    label: 'Utility Consumer ID',
    tokenPrefix: 'CONSUMER',
    regex: /(?:Consumer\s*(?:No\.?|Number|ID)|Service\s*No\.?)\s*[:#-]?\s*([0-9]{8,14})\b/gi,
    captureGroup: 1,
  },
  {
    category: 'BANK_ACCOUNT',
    label: 'Bank Account Number',
    tokenPrefix: 'ACCT',
    regex: /(?:Account(?:\s*No\.?|\s*Number)?|A\/c(?:\s*No\.?)?|Acct)\s*[:#-]?\s*([0-9]{9,18})\b/gi,
    captureGroup: 1,
  },
  {
    category: 'EMAIL',
    label: 'Email Address',
    tokenPrefix: 'EMAIL',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  },
];

/**
 * Masks Indian PII identifiers (Bank Accounts, PAN, Phone Numbers, Consumer IDs)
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
      const groupIndex = rule.captureGroup ?? 0;
      const value = match[groupIndex];
      if (!value) continue;

      const fullMatch = match[0];
      const offsetInMatch = groupIndex === 0 ? 0 : fullMatch.indexOf(value);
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

  // Fallback check for standalone 11-16 digit bank account numbers not already matched
  const standaloneDigits = /\b([0-9]{11,16})\b/g;
  let digitMatch: RegExpExecArray | null;
  while ((digitMatch = standaloneDigits.exec(text)) !== null) {
    const value = digitMatch[1];
    const start = digitMatch.index;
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
        label: 'Bank Account Number',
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
