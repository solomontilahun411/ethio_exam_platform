export interface MathSegment {
  type: 'text' | 'inline' | 'display';
  value: string;
}

/**
 * Splits text containing $$...$$ display math or $...$ inline math into typed segments.
 * Preserves escaped \$ as literal dollar signs and leaves unmatched $ untouched.
 */
export function parseMathSegments(input: string): MathSegment[] {
  if (!input) return [];
  const segments: MathSegment[] = [];
  let textBuffer = '';
  let i = 0;

  const flushText = () => {
    if (textBuffer.length > 0) {
      segments.push({ type: 'text', value: textBuffer });
      textBuffer = '';
    }
  };

  while (i < input.length) {
    const ch = input[i];

    // Escaped dollar sign \$ -> literal '$'
    if (ch === '\\' && input[i + 1] === '$') {
      textBuffer += '$';
      i += 2;
      continue;
    }

    // Display math $$...$$
    if (ch === '$' && input[i + 1] === '$') {
      const end = input.indexOf('$$', i + 2);
      if (end !== -1) {
        const expr = input.slice(i + 2, end).trim();
        if (expr.length > 0) {
          flushText();
          segments.push({ type: 'display', value: expr });
          i = end + 2;
          continue;
        }
      }
      textBuffer += '$$';
      i += 2;
      continue;
    }

    // Inline math $...$
    if (ch === '$' && input[i + 1] !== undefined && input[i + 1] !== ' ') {
      let end = i + 1;
      let found = -1;
      while (end < input.length) {
        if (input[end] === '\\' && input[end + 1] === '$') {
          end += 2;
          continue;
        }
        if (input[end] === '$') {
          found = end;
          break;
        }
        end += 1;
      }
      if (found !== -1) {
        const prevChar = input[found - 1];
        const rawExpr = input.slice(i + 1, found);
        // Avoid matching empty or trailing-space currency pairs like "$5 and $10"
        const looksLikeCurrencyPair =
          /^\d/.test(rawExpr) && /\s/.test(rawExpr) && !/[\\^_=+\-*/(){}]/.test(rawExpr);
        if (rawExpr.trim().length > 0 && prevChar !== ' ' && !looksLikeCurrencyPair) {
          flushText();
          segments.push({ type: 'inline', value: rawExpr.trim() });
          i = found + 1;
          continue;
        }
      }
    }

    textBuffer += ch;
    i += 1;
  }

  flushText();
  return segments;
}

/**
 * Validates diagram/image URLs strictly to prevent XSS (blocks javascript:, vbscript:, and SVG data URIs).
 */
export function isSafeImageUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.length > 2048 && !trimmed.startsWith('data:image/')) {
    return false;
  }
  // Relative same-origin path (e.g., /diagrams/circuit.svg)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return !/\s/.test(trimmed);
  }
  // Standard HTTP/HTTPS URLs
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }
  // Safe raster base64 data URIs only (explicitly disallow svg+xml data URIs)
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=\s]+$/i.test(trimmed)) {
    return trimmed.length <= 600_000;
  }
  return false;
}

/**
 * Returns true if the string likely contains LaTeX math delimiters.
 */
export function hasMathDelimiters(input: string): boolean {
  return parseMathSegments(input).some((s) => s.type !== 'text');
}
