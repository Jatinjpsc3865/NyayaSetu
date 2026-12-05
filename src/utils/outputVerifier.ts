export const GEMINI_STRICT_SYSTEM_INSTRUCTION =
  'Extract and explain ONLY facts explicitly present in the provided scrubbed document text and deterministic audit JSON. Never infer missing dates, amounts, or legal sections.';

export const GEMINI_GENERATION_CONFIG = {
  temperature: 0,
  responseMimeType: 'application/json',
  responseSchema: {
    type: 'object',
    properties: {
      summary: { type: 'string' },
      keyAmounts: {
        type: 'array',
        items: { type: 'string' },
      },
      dates: {
        type: 'array',
        items: { type: 'string' },
      },
      recommendedAction: { type: 'string' },
    },
    required: ['summary', 'keyAmounts', 'dates', 'recommendedAction'],
  },
} as const;

export interface OutputVerificationResult {
  passed: boolean;
  verifiedText: string;
  strippedTokens: string[];
}

function normalizeNumString(raw: string): string {
  return raw.replace(/,/g, '').replace(/\.00$/, '');
}

/**
 * Post-Generation Number & Date Guardrail Check:
 * Verifies every currency amount, kWh unit count, and date in any generated summary
 * exists verbatim in either the extracted PDF text or the deterministic audit numbers.
 * Automatically strips any ungrounded figure before rendering.
 */
export function verifyOutputAgainstSource(
  generatedText: string,
  extractedSourceText: string,
  auditNumbers: number[]
): OutputVerificationResult {
  const normalizedSource = extractedSourceText.replace(/,/g, '').toLowerCase();
  const allowedNumbers = new Set<string>(
    auditNumbers
      .filter((n) => Number.isFinite(n))
      .flatMap((n) => [
        String(n),
        n.toFixed(2),
        n.toFixed(1),
        String(Math.round(n)),
      ])
  );

  // Extract all numbers already appearing in the source text
  for (const m of normalizedSource.matchAll(/\b\d+(?:\.\d+)?\b/g)) {
    allowedNumbers.add(normalizeNumString(m[0]));
  }

  const strippedTokens: string[] = [];
  let verifiedText = generatedText;

  // 1. Check currency amounts (INR / ₹ / Rs.)
  verifiedText = verifiedText.replace(
    /(?:₹|INR|Rs\.?)\s*([\d,]+(?:\.\d{1,2})?)/gi,
    (fullMatch, numPart: string) => {
      const normalized = normalizeNumString(numPart);
      if (
        allowedNumbers.has(normalized) ||
        normalizedSource.includes(normalized)
      ) {
        return fullMatch;
      }
      strippedTokens.push(fullMatch);
      return '[Unverified amount removed]';
    }
  );

  // 2. Check unit counts (kWh)
  verifiedText = verifiedText.replace(
    /\b([\d,]+(?:\.\d+)?)\s*kWh\b/gi,
    (fullMatch, numPart: string) => {
      const normalized = normalizeNumString(numPart);
      if (
        allowedNumbers.has(normalized) ||
        normalizedSource.includes(normalized)
      ) {
        return fullMatch;
      }
      strippedTokens.push(fullMatch);
      return '[Unverified units removed]';
    }
  );

  // 3. Check dates
  verifiedText = verifiedText.replace(
    /\b(\d{1,2}[-/.\s]+[A-Za-z]{3,9}[-/.\s]+\d{4}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b/g,
    (fullMatch) => {
      const compact = fullMatch.toLowerCase().replace(/[-/.\s]+/g, ' ');
      const compactSource = normalizedSource.replace(/[-/.\s]+/g, ' ');
      if (compactSource.includes(compact)) {
        return fullMatch;
      }
      strippedTokens.push(fullMatch);
      return '[Unverified date removed]';
    }
  );

  return {
    passed: strippedTokens.length === 0,
    verifiedText,
    strippedTokens,
  };
}
