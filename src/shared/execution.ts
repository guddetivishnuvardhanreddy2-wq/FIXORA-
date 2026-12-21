import type { ExecutionStep, ExecutionVariable } from './types.ts';

export type PlaybackSpeed = 0.5 | 1 | 2;

export function getSpeedIntervalMs(speed: PlaybackSpeed): number {
  if (speed === 0.5) return 1600;
  if (speed === 2) return 450;
  return 900;
}

export function clampStepIndex(index: number, totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  if (index < 0) return 0;
  if (index >= totalSteps) return totalSteps - 1;
  return index;
}

/**
 * Deterministically tracks variable additions, mutations (previous_value),
 * and cumulative output across consecutive execution trace steps so the UI
 * always renders accurate diffs regardless of model formatting quirks.
 */
export function enrichExecutionSteps(rawSteps: ExecutionStep[]): ExecutionStep[] {
  let prevVars = new Map<string, string>();
  let runningOutput = '';

  return rawSteps.map((step, idx) => {
    const nextVarsMap = new Map<string, string>();
    const enrichedVars: ExecutionVariable[] = step.variables.map((variable) => {
      nextVarsMap.set(variable.name, variable.value);
      const hadPrevious = prevVars.has(variable.name);
      const previousValue = prevVars.get(variable.name);
      const changed = !hadPrevious || previousValue !== variable.value;

      return {
        name: variable.name,
        value: variable.value,
        type: variable.type,
        previous_value: hadPrevious && previousValue !== variable.value ? previousValue : undefined,
        changed,
      };
    });

    prevVars = nextVarsMap;

    const delta = step.output_delta ?? '';
    if (delta.length > 0) {
      runningOutput =
        runningOutput.length === 0 ? delta : `${runningOutput}\n${delta}`;
    }

    const cumulativeOutput =
      runningOutput.length > 0 ? runningOutput : step.cumulative_output ?? '';

    return {
      ...step,
      step_number: idx + 1,
      variables: enrichedVars,
      output_delta: delta,
      cumulative_output: cumulativeOutput,
    };
  });
}

export function getChangedVariables(step: ExecutionStep | null): ExecutionVariable[] {
  if (!step) return [];
  return step.variables.filter((v) => v.changed);
}
