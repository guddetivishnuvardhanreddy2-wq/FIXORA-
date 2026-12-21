import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compareExpectedAndActual,
  normalizeOutputText,
} from './executionCompare.ts';
import { LANGUAGE_CONFIGS, getLanguageConfig } from './languages.ts';
import { resolveRouteFromHash, SIDEBAR_SECTIONS } from './navigation.ts';
import { SUPPORTED_LANGUAGES } from './types.ts';

test('LANGUAGE_CONFIGS covers all 11 unique supported languages including PHP, Go, and Rust', () => {
  assert.equal(SUPPORTED_LANGUAGES.length, 11);
  assert.equal(LANGUAGE_CONFIGS.length, 11);
  const ids = new Set(LANGUAGE_CONFIGS.map((cfg) => cfg.id));
  assert.equal(ids.size, 11);
  assert.ok(ids.has('Java'));
  assert.ok(ids.has('PHP'));
  assert.ok(ids.has('Go'));
  assert.ok(ids.has('Rust'));
  assert.equal(getLanguageConfig('PHP').extension, '.php');
  assert.equal(getLanguageConfig('Go').extension, '.go');
  assert.equal(getLanguageConfig('Rust').extension, '.rs');
  assert.equal(getLanguageConfig('HTML').executable, false);
  assert.equal(getLanguageConfig('CSS').executable, false);
});

test('SIDEBAR_SECTIONS exposes all 6 groups and resolveRouteFromHash maps routes cleanly', () => {
  assert.equal(SIDEBAR_SECTIONS.length, 6);
  const totalItems = SIDEBAR_SECTIONS.reduce((sum, s) => sum + s.items.length, 0);
  assert.equal(totalItems, 18);
  assert.equal(resolveRouteFromHash(''), 'dashboard');
  assert.equal(resolveRouteFromHash('#/output-compare'), 'output-compare');
  assert.equal(resolveRouteFromHash('#/settings/languages'), 'settings-languages');
  assert.equal(resolveRouteFromHash('#/history/execution'), 'history-execution');
  assert.equal(resolveRouteFromHash('#/nonexistent-route'), 'dashboard');
});

test('normalizeOutputText normalizes CRLF, trailing whitespace, and casing', () => {
  assert.equal(normalizeOutputText('hello   \r\nworld \r\n'), 'hello\nworld');
  assert.equal(
    normalizeOutputText('Hello\nWorld', { caseInsensitive: true }),
    'hello\nworld'
  );
  assert.equal(
    normalizeOutputText('  hi  ', { trimWhitespace: false }),
    '  hi  '
  );
});

test('compareExpectedAndActual reports exact matches and per-line diffs', () => {
  const ok = compareExpectedAndActual('10\n20\n', '10\r\n20   \n');
  assert.equal(ok.matched, true);
  assert.equal(ok.diffLines.length, 2);
  assert.ok(ok.diffLines.every((l) => l.match));

  const diff = compareExpectedAndActual('alpha\nbeta', 'alpha\ngamma\ndelta');
  assert.equal(diff.matched, false);
  assert.equal(diff.diffLines.length, 3);
  assert.equal(diff.diffLines[0]?.match, true);
  assert.equal(diff.diffLines[1]?.match, false);
  assert.equal(diff.diffLines[2]?.expected, null);
  assert.equal(diff.diffLines[2]?.actual, 'delta');
});
