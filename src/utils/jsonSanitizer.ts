/**
 * Sanitizes non-standard floating-point tokens (-nan, nan, NaN, -Infinity, Infinity)
 * emitted by WASM/native vision models (such as Mirage) into strict JSON `null`
 * without corrupting text inside quoted JSON string literals.
 */
export interface SanitizeResult {
  sanitized: string;
  replacedCount: number;
}

const INVALID_NUM_PATTERN = /^(?:-?nan|NaN|-?Infinity)(?=[\s,}\]]|$)/i;

export function sanitizeModelJson(raw: string): SanitizeResult {
  let out = '';
  let i = 0;
  let inString = false;
  let escaped = false;
  let replacedCount = 0;

  while (i < raw.length) {
    const ch = raw[i];

    if (inString) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      i += 1;
      continue;
    }

    if (ch === '"') {
      inString = true;
      out += ch;
      i += 1;
      continue;
    }

    // Check if we are at a value boundary where a bare token can start
    const prevNonSpace = findPrevNonWhitespace(raw, i - 1);
    const isValueStart =
      prevNonSpace === '' ||
      prevNonSpace === ':' ||
      prevNonSpace === '[' ||
      prevNonSpace === ',';

    if (isValueStart && (ch === '-' || ch === 'n' || ch === 'N' || ch === 'I' || ch === 'i')) {
      const slice = raw.slice(i);
      const match = slice.match(INVALID_NUM_PATTERN);
      if (match) {
        out += 'null';
        i += match[0].length;
        replacedCount += 1;
        continue;
      }
    }

    out += ch;
    i += 1;
  }

  return { sanitized: out, replacedCount };
}

function findPrevNonWhitespace(str: string, startIdx: number): string {
  for (let idx = startIdx; idx >= 0; idx -= 1) {
    const c = str[idx];
    if (c !== ' ' && c !== '\t' && c !== '\n' && c !== '\r') {
      return c;
    }
  }
  return '';
}

export function parseSanitizedJson<T = unknown>(
  raw: string
): { data: T; replacedCount: number; sanitized: string } {
  const { sanitized, replacedCount } = sanitizeModelJson(raw);
  const data = JSON.parse(sanitized) as T;
  return { data, replacedCount, sanitized };
}
