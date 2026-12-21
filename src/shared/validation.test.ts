import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_CODE_LENGTH,
  MAX_TEST_CASES,
  normalizeAnalysisResult,
  normalizeChatResult,
  normalizeConceptResult,
  normalizeDebugResult,
  normalizeExecutionTraceResult,
  normalizeFixResult,
  normalizeOptimizeResult,
  parseJsonSafe,
  validateChatRequest,
  validateCodeRequest,
  validateCompareRequest,
  validateConceptRequest,
  validateExecuteRequest,
  validateTestCaseRequest,
} from './validation.ts';

test('validateCodeRequest accepts valid supported language and code', () => {
  const result = validateCodeRequest({
    code: 'x = 5\nprint(x)',
    language: 'Python',
  });
  assert.equal(result.ok, true);
  assert.equal(result.data?.language, 'Python');
  assert.equal(result.data?.code, 'x = 5\nprint(x)');
});

test('validateCodeRequest rejects empty or whitespace-only code', () => {
  const empty = validateCodeRequest({ code: '', language: 'Python' });
  const spaces = validateCodeRequest({ code: '   \n\t  ', language: 'Python' });
  assert.equal(empty.ok, false);
  assert.equal(spaces.ok, false);
  assert.match(empty.error ?? '', /enter or paste some code/i);
});

test('validateCodeRequest rejects unsupported languages', () => {
  const result = validateCodeRequest({ code: 'puts "hi"', language: 'Brainfuck' });
  assert.equal(result.ok, false);
  assert.match(result.error ?? '', /Unsupported language/i);
});

test('validateCodeRequest rejects overly long code input', () => {
  const huge = 'a'.repeat(MAX_CODE_LENGTH + 10);
  const result = validateCodeRequest({ code: huge, language: 'JavaScript' });
  assert.equal(result.ok, false);
  assert.match(result.error ?? '', /too long/i);
});

test('validateCodeRequest validates fix mode when supplied', () => {
  const validMode = validateCodeRequest({ code: 'x = 1', language: 'Python', mode: 'smart' });
  const badMode = validateCodeRequest({ code: 'x = 1', language: 'Python', mode: 'turbo' });
  assert.equal(validMode.ok, true);
  assert.equal(validMode.data?.mode, 'smart');
  assert.equal(badMode.ok, false);
});

test('validateConceptRequest validates topic and defaults language to Python', () => {
  const empty = validateConceptRequest({ topic: '   ' });
  assert.equal(empty.ok, false);

  const ok = validateConceptRequest({ topic: 'Recursion' });
  assert.equal(ok.ok, true);
  assert.equal(ok.data?.topic, 'Recursion');
  assert.equal(ok.data?.language, 'Python');
});

test('validateChatRequest trims history and validates question', () => {
  const emptyQ = validateChatRequest({ code: 'x = 1', language: 'Python', question: '' });
  assert.equal(emptyQ.ok, false);

  const valid = validateChatRequest({
    code: 'x = 1',
    language: 'Python',
    question: 'Why does x equal 1?',
    messages: [{ role: 'user', content: 'Hi' }],
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data?.messages.length, 1);
});

test('parseJsonSafe extracts JSON from markdown fences and rejects garbage', () => {
  const fenced = '```json\n{"program_overview": "Adds two numbers"}\n```';
  const parsed = parseJsonSafe(fenced);
  assert.deepEqual(parsed, { program_overview: 'Adds two numbers' });

  assert.equal(parseJsonSafe('not valid json at all'), null);
  assert.equal(parseJsonSafe('[1, 2, 3]'), null);
});

test('normalizers fill missing fields safely without throwing', () => {
  const analysis = normalizeAnalysisResult({}, 'Python', 'x = 1');
  assert.equal(analysis.language, 'Python');
  assert.equal(analysis.corrected_code, 'x = 1');
  assert.deepEqual(analysis.issues, []);

  const debug = normalizeDebugResult(
    {
      issues: [
        { severity: 'fatal syntax', line_number: 2, description: 'Missing colon' },
        { severity: 'High', type: 'Indentation Error', line_number: 4, description: 'Needs indent' },
      ],
    },
    'Python'
  );
  assert.equal(debug.is_valid_syntax, false);
  assert.equal(debug.issues[0]?.severity, 'Error');
  assert.equal(debug.issues[0]?.line_number, 2);
  assert.equal(debug.issues[1]?.severity, 'Error');

  const fix = normalizeFixResult({}, 'JavaScript', 'let x = 1', 'beginner');
  assert.equal(fix.mode, 'beginner');
  assert.equal(fix.corrected_code, 'let x = 1');

  const concept = normalizeConceptResult({}, 'Loops', 'Python');
  assert.equal(concept.topic, 'Loops');
  assert.ok(concept.practice_question.question.length > 0);

  const chat = normalizeChatResult({ reply: 'Because variables store values!', related_lines: [1, -3, 2] });
  assert.deepEqual(chat.related_lines, [1, 2]);
});

test('normalizeDebugResult keeps clean code untouched and detects Performance severity', () => {
  const clean = normalizeDebugResult(
    { issues: [], corrected_code: 'x = 999' },
    'Python',
    'x = 1\nprint(x)'
  );
  assert.equal(clean.overall_status, 'clean');
  assert.equal(clean.is_valid_syntax, true);
  assert.equal(clean.corrected_code, 'x = 1\nprint(x)');

  const perf = normalizeDebugResult(
    {
      issues: [
        { severity: 'Performance', type: 'Performance Issue', line_number: 3, title: 'Nested loop' },
      ],
      corrected_code: 'better()',
    },
    'JavaScript',
    'slow()'
  );
  assert.equal(perf.overall_status, 'warnings');
  assert.equal(perf.issues[0]?.severity, 'Performance');
  assert.equal(perf.corrected_code, 'better()');
});

test('normalizeExecutionTraceResult clamps line numbers and tracks variable changes', () => {
  const trace = normalizeExecutionTraceResult(
    {
      title: 'Counter Trace',
      completed: true,
      steps: [
        {
          line_number: 1,
          event: 'line',
          explanation: 'Set x',
          variables: [{ name: 'x', value: '1', type: 'int' }],
          output_delta: '',
        },
        {
          line_number: 99,
          event: 'output',
          explanation: 'Print x',
          variables: [{ name: 'x', value: '2', type: 'int' }],
          output_delta: '2',
        },
      ],
    },
    'Python',
    'x = 1\nprint(x)'
  );
  assert.equal(trace.total_steps, 2);
  assert.equal(trace.steps[1].line_number, 2);
  assert.equal(trace.steps[1].variables[0].changed, true);
  assert.equal(trace.steps[1].variables[0].previous_value, '1');
  assert.equal(trace.final_output, '2');
});

test('validateCodeRequest accepts PHP, Go, and Rust', () => {
  assert.equal(validateCodeRequest({ code: '<?php echo 1;', language: 'PHP' }).ok, true);
  assert.equal(validateCodeRequest({ code: 'package main\nfunc main() {}', language: 'Go' }).ok, true);
  assert.equal(validateCodeRequest({ code: 'fn main() {}', language: 'Rust' }).ok, true);
});

test('validateExecuteRequest and validateCompareRequest validate stdin and expectedOutput', () => {
  const execOk = validateExecuteRequest({
    code: 'print(input())',
    language: 'Python',
    stdin: 'hello',
  });
  assert.equal(execOk.ok, true);
  assert.equal(execOk.data?.stdin, 'hello');

  const cmpOk = validateCompareRequest({
    code: 'print("42")',
    language: 'Python',
    expectedOutput: '42',
    trimWhitespace: false,
    caseInsensitive: true,
  });
  assert.equal(cmpOk.ok, true);
  assert.equal(cmpOk.data?.trimWhitespace, false);
  assert.equal(cmpOk.data?.caseInsensitive, true);

  const cmpBad = validateCompareRequest({
    code: 'print("42")',
    language: 'Python',
    expectedOutput: 123,
  });
  assert.equal(cmpBad.ok, false);
});

test('validateTestCaseRequest enforces non-empty array and max test case count', () => {
  const empty = validateTestCaseRequest({ code: 'print(1)', language: 'Python', testCases: [] });
  assert.equal(empty.ok, false);

  const tooMany = Array.from({ length: MAX_TEST_CASES + 1 }, (_, i) => ({
    label: `Case ${i + 1}`,
    stdin: '',
    expectedOutput: '1',
  }));
  const over = validateTestCaseRequest({ code: 'print(1)', language: 'Python', testCases: tooMany });
  assert.equal(over.ok, false);

  const valid = validateTestCaseRequest({
    code: 'print(input())',
    language: 'Python',
    testCases: [{ label: 'Echo', stdin: 'hi', expectedOutput: 'hi' }],
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data?.testCases.length, 1);
});

test('normalizeOptimizeResult safely populates defaults and optimization list', () => {
  const res = normalizeOptimizeResult(
    {
      summary: 'Replaced quadratic lookup with a hash set.',
      time_complexity_before: 'O(n^2)',
      time_complexity_after: 'O(n)',
      optimized_code: 'seen = set()',
      optimizations: [
        { category: 'Performance', title: 'Use set', impact: 'High', explanation: 'O(1) membership test' },
      ],
    },
    'Python',
    'seen = []'
  );
  assert.equal(res.language, 'Python');
  assert.equal(res.time_complexity_before, 'O(n^2)');
  assert.equal(res.time_complexity_after, 'O(n)');
  assert.equal(res.optimizations.length, 1);
  assert.equal(res.optimized_code, 'seen = set()');
});

