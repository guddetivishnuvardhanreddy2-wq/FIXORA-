import type { OutputDiffLine } from './types.ts';

export interface CompareOptions {
  trimWhitespace?: boolean;
  caseInsensitive?: boolean;
}

export function normalizeOutputText(raw: string, options: CompareOptions = {}): string {
  const unifiedLineEndings = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const shouldTrim = options.trimWhitespace !== false;

  const normalizedLines = unifiedLineEndings.split('\n').map((line) =>
    shouldTrim ? line.trimEnd() : line
  );

  let text = normalizedLines.join('\n');
  if (shouldTrim) {
    text = text.trim();
  }
  if (options.caseInsensitive) {
    text = text.toLowerCase();
  }
  return text;
}

export function compareExpectedAndActual(
  expectedRaw: string,
  actualRaw: string,
  options: CompareOptions = {}
): {
  matched: boolean;
  normalizedExpected: string;
  normalizedActual: string;
  diffLines: OutputDiffLine[];
} {
  const normalizedExpected = normalizeOutputText(expectedRaw, options);
  const normalizedActual = normalizeOutputText(actualRaw, options);

  const expectedLines = normalizedExpected === '' ? [] : normalizedExpected.split('\n');
  const actualLines = normalizedActual === '' ? [] : normalizedActual.split('\n');
  const maxLen = Math.max(expectedLines.length, actualLines.length);

  const diffLines: OutputDiffLine[] = [];
  for (let i = 0; i < maxLen; i++) {
    const exp = i < expectedLines.length ? expectedLines[i] : null;
    const act = i < actualLines.length ? actualLines[i] : null;
    diffLines.push({
      lineNumber: i + 1,
      expected: exp,
      actual: act,
      match: exp === act,
    });
  }

  return {
    matched: normalizedExpected === normalizedActual,
    normalizedExpected,
    normalizedActual,
    diffLines,
  };
}
