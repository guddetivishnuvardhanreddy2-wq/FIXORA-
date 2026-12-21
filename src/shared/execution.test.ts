import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampStepIndex,
  enrichExecutionSteps,
  getChangedVariables,
  getSpeedIntervalMs,
} from './execution.ts';
import type { ExecutionStep } from './types.ts';

test('enrichExecutionSteps tracks newly added and mutated variables and cumulative output', () => {
  const input: ExecutionStep[] = [
    {
      step_number: 1,
      line_number: 1,
      event: 'line',
      explanation: 'Initialize total',
      variables: [{ name: 'total', value: '0', type: 'int' }],
      output_delta: '',
      cumulative_output: '',
      call_stack: ['<main>'],
    },
    {
      step_number: 2,
      line_number: 2,
      event: 'loop',
      explanation: 'Add price',
      variables: [
        { name: 'total', value: '12.5', type: 'float' },
        { name: 'price', value: '12.5', type: 'float' },
      ],
      output_delta: 'Added 12.5',
      cumulative_output: '',
      call_stack: ['<main>'],
    },
    {
      step_number: 3,
      line_number: 3,
      event: 'output',
      explanation: 'Print total',
      variables: [
        { name: 'total', value: '12.5', type: 'float' },
        { name: 'price', value: '12.5', type: 'float' },
      ],
      output_delta: 'Total: 12.5',
      cumulative_output: '',
      call_stack: ['<main>'],
    },
  ];

  const enriched = enrichExecutionSteps(input);
  assert.equal(enriched[0].variables[0].changed, true);
  assert.equal(enriched[0].variables[0].previous_value, undefined);
  assert.equal(enriched[0].cumulative_output, '');

  assert.equal(enriched[1].variables[0].changed, true);
  assert.equal(enriched[1].variables[0].previous_value, '0');
  assert.equal(enriched[1].variables[1].changed, true);
  assert.equal(enriched[1].cumulative_output, 'Added 12.5');

  assert.equal(enriched[2].variables[0].changed, false);
  assert.equal(enriched[2].variables[1].changed, false);
  assert.equal(enriched[2].cumulative_output, 'Added 12.5\nTotal: 12.5');
  assert.equal(getChangedVariables(enriched[2]).length, 0);
  assert.equal(getChangedVariables(enriched[1]).length, 2);
});

test('clampStepIndex and getSpeedIntervalMs stay within safe bounds', () => {
  assert.equal(clampStepIndex(-3, 5), 0);
  assert.equal(clampStepIndex(2, 5), 2);
  assert.equal(clampStepIndex(10, 5), 4);
  assert.equal(clampStepIndex(3, 0), 0);

  assert.equal(getSpeedIntervalMs(0.5), 1600);
  assert.equal(getSpeedIntervalMs(1), 900);
  assert.equal(getSpeedIntervalMs(2), 450);
});
