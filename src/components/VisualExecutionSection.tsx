import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Terminal,
  Variable,
} from 'lucide-react';
import {
  clampStepIndex,
  getSpeedIntervalMs,
  type PlaybackSpeed,
} from '../shared/execution.ts';
import type { CodeSample } from '../shared/samples.ts';
import type {
  ExecutionEventType,
  ExecutionTraceResult,
  SupportedLanguage,
} from '../shared/types.ts';
import { RevealSection } from './RevealSection.tsx';

interface VisualExecutionSectionProps {
  code: string;
  language: SupportedLanguage;
  traceResult: ExecutionTraceResult | null;
  isLoading: boolean;
  error: string | null;
  samples: CodeSample[];
  onRunTrace: () => void;
  onSelectSample: (sample: CodeSample) => void;
  onFocusEditorLine: (lineNumber: number) => void;
  standalone?: boolean;
}

const EVENT_LABEL_MAP: Record<ExecutionEventType, { label: string; color: string }> = {
  line: { label: 'Execute Line', color: 'text-violet-300' },
  call: { label: 'Function Call', color: 'text-blue-300' },
  return: { label: 'Return Value', color: 'text-cyan-300' },
  condition: { label: 'Check Condition', color: 'text-amber-300' },
  loop: { label: 'Loop Iteration', color: 'text-purple-300' },
  output: { label: 'Print Output', color: 'text-emerald-300' },
  error: { label: 'Execution Error', color: 'text-rose-300' },
  finish: { label: 'Program Complete', color: 'text-emerald-300' },
};

export const VisualExecutionSection: React.FC<VisualExecutionSectionProps> = ({
  code,
  language,
  traceResult,
  isLoading,
  error,
  samples,
  onRunTrace,
  onSelectSample,
  onFocusEditorLine,
  standalone = false,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  const steps = traceResult?.steps ?? [];
  const totalSteps = steps.length;
  const safeIndex = clampStepIndex(stepIndex, totalSteps);
  const currentStep = totalSteps > 0 ? steps[safeIndex] : null;

  // Reset playback whenever a fresh trace loads
  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [traceResult]);

  // Auto-step timer when playing
  useEffect(() => {
    if (!isPlaying || totalSteps === 0) return;
    if (safeIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setStepIndex((prev) => clampStepIndex(prev + 1, totalSteps));
    }, getSpeedIntervalMs(speed));

    return () => window.clearTimeout(timer);
  }, [isPlaying, safeIndex, totalSteps, speed]);

  // Keep studio editor highlighted on the active line as playback advances
  useEffect(() => {
    if (currentStep) {
      onFocusEditorLine(currentStep.line_number);
    }
  }, [currentStep, onFocusEditorLine]);

  const codeLines = useMemo(() => {
    const split = code.split('\n');
    return split.length > 0 ? split : [''];
  }, [code]);

  const stepByLine = useMemo(() => {
    const map = new Map<number, number>();
    steps.forEach((step, idx) => {
      if (!map.has(step.line_number)) {
        map.set(step.line_number, idx);
      }
    });
    return map;
  }, [steps]);

  const handleTogglePlay = () => {
    if (totalSteps === 0) return;
    if (safeIndex >= totalSteps - 1) {
      setStepIndex(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleSampleChange = (sampleId: string) => {
    const found = samples.find((s) => s.id === sampleId);
    if (found) {
      onSelectSample(found);
    }
  };

  const eventMeta = currentStep
    ? EVENT_LABEL_MAP[currentStep.event] ?? EVENT_LABEL_MAP.line
    : EVENT_LABEL_MAP.line;

  return (
    <RevealSection
      id="visual-execution-section"
      className={
        standalone
          ? 'space-y-6'
          : 'mx-auto max-w-[1360px] border-t border-white/[0.08] px-4 py-20 sm:px-6'
      }
    >
      <div className={standalone ? 'flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between' : 'mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between'}>
        <div className="max-w-2xl">
          {!standalone && (
            <p className="text-xs font-semibold tracking-[0.18em] text-violet-300 uppercase">
              Visual Code Execution
            </p>
          )}
          <h2
            className={
              standalone
                ? 'font-display text-lg font-bold text-white'
                : 'mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance'
            }
          >
            Watch every line run, step by step.
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
            AI-powered static execution trace showing line highlights, variable mutations, call
            stack frames, and cumulative output across all 11 languages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="visualizer-sample-select" className="sr-only">
            Choose a sample program to visualize
          </label>
          <select
            id="visualizer-sample-select"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                handleSampleChange(e.target.value);
                e.target.value = '';
              }
            }}
            className="rounded-lg border border-white/12 bg-[#0B0B13] px-3 py-2 text-xs font-medium text-slate-200 focus:border-violet-500 focus:outline-none cursor-pointer"
          >
            <option value="" className="bg-[#0B0B13] text-slate-300">
              Load Quick Sample...
            </option>
            {samples.map((sample) => (
              <option key={sample.id} value={sample.id} className="bg-[#0B0B13] text-slate-100">
                {sample.language} — {sample.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onRunTrace}
            disabled={isLoading || !code.trim()}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_24px_-6px_rgba(124,58,237,0.8)] transition-colors hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            {isLoading ? 'Tracing Execution...' : traceResult ? 'Re-run Trace' : 'Visualize Execution'}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-950/40 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0A0A12]/90 shadow-[0_32px_90px_-24px_rgba(6,6,10,0.95)]">
        {/* Playback Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#10101B] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex(0);
              }}
              disabled={totalSteps === 0 || safeIndex === 0}
              aria-label="Reset execution to step 1"
              className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-slate-300 transition-colors hover:bg-white/[0.09] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex((prev) => clampStepIndex(prev - 1, totalSteps));
              }}
              disabled={totalSteps === 0 || safeIndex === 0}
              aria-label="Previous execution step"
              className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-slate-300 transition-colors hover:bg-white/[0.09] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={totalSteps === 0}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  {totalSteps > 0 && safeIndex >= totalSteps - 1 ? 'Replay' : 'Play'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex((prev) => clampStepIndex(prev + 1, totalSteps));
              }}
              disabled={totalSteps === 0 || safeIndex >= totalSteps - 1}
              aria-label="Next execution step"
              className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-slate-300 transition-colors hover:bg-white/[0.09] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Step Scrubber */}
          <div className="flex flex-1 items-center gap-3 min-w-[200px] max-w-md">
            <label htmlFor="execution-step-slider" className="sr-only">
              Execution step slider
            </label>
            <input
              id="execution-step-slider"
              type="range"
              min={0}
              max={Math.max(0, totalSteps - 1)}
              value={safeIndex}
              disabled={totalSteps === 0}
              onChange={(e) => {
                setIsPlaying(false);
                setStepIndex(Number(e.target.value));
              }}
              className="h-1.5 w-full cursor-pointer accent-violet-500 disabled:cursor-not-allowed"
            />
            <span className="shrink-0 font-mono text-xs text-slate-300 tabular-nums">
              {totalSteps > 0 ? `Step ${safeIndex + 1} / ${totalSteps}` : 'No trace yet'}
            </span>
          </div>

          {/* Speed Control */}
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#06060A] p-0.5">
            {([0.5, 1, 2] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setSpeed(option)}
                className={`rounded-md px-2 py-1 font-mono text-xs font-medium cursor-pointer ${
                  speed === option
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {option}x
              </button>
            ))}
          </div>
        </div>

        {/* Main Visualizer Split View */}
        {isLoading ? (
          <div
            className="grid grid-cols-1 gap-5 p-6 lg:grid-cols-12"
            aria-busy="true"
            aria-label="Generating visual execution trace"
          >
            <div className="h-72 rounded-xl border border-white/[0.06] bg-white/[0.04] lg:col-span-6" />
            <div className="space-y-4 lg:col-span-6">
              <div className="h-24 rounded-xl border border-white/[0.06] bg-white/[0.04]" />
              <div className="h-44 rounded-xl border border-white/[0.06] bg-white/[0.04]" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 divide-y divide-white/[0.08] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Line-by-Line Code Execution View */}
            <div className="bg-[#07070D] p-4 sm:p-5 lg:col-span-6">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono font-medium text-slate-300">{language} Source</span>
                <span>
                  {totalSteps > 0
                    ? 'Click any traced line to jump to that step'
                    : 'Ready to trace'}
                </span>
              </div>

              <div className="max-h-[420px] overflow-auto rounded-xl border border-white/[0.08] bg-[#050509] py-2 font-mono text-[13px] leading-6">
                {codeLines.map((lineText, idx) => {
                  const lineNum = idx + 1;
                  const isCurrentLine = currentStep?.line_number === lineNum;
                  const isErrorLine = isCurrentLine && currentStep?.event === 'error';
                  const jumpStepIdx = stepByLine.get(lineNum);
                  const isTraced = jumpStepIdx !== undefined;

                  return (
                    <button
                      key={lineNum}
                      type="button"
                      onClick={() => {
                        if (jumpStepIdx !== undefined) {
                          setIsPlaying(false);
                          setStepIndex(jumpStepIdx);
                        }
                        onFocusEditorLine(lineNum);
                      }}
                      className={`flex w-full items-start px-3 py-0.5 text-left transition-colors ${
                        isErrorLine
                          ? 'bg-rose-500/20 text-rose-100'
                          : isCurrentLine
                          ? 'bg-violet-500/22 text-white'
                          : isTraced
                          ? 'text-slate-300 hover:bg-white/[0.04]'
                          : 'text-slate-500 hover:bg-white/[0.03]'
                      } cursor-pointer`}
                    >
                      <span className="w-5 shrink-0 select-none text-center">
                        {isCurrentLine ? (
                          <ArrowRight
                            className={`mt-1 h-3.5 w-3.5 ${
                              isErrorLine ? 'text-rose-400' : 'text-violet-300'
                            }`}
                            aria-label="Current executing line"
                          />
                        ) : null}
                      </span>
                      <span className="w-8 shrink-0 select-none pr-3 text-right text-slate-600 tabular-nums">
                        {lineNum}
                      </span>
                      <span className="whitespace-pre">{lineText || ' '}</span>
                    </button>
                  );
                })}
              </div>

              {traceResult && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>{traceResult.title}</span>
                  <span
                    className={
                      traceResult.completed
                        ? 'font-medium text-emerald-300'
                        : 'font-medium text-rose-300'
                    }
                  >
                    {traceResult.completed ? 'Completed cleanly' : 'Stopped at error'}
                  </span>
                </div>
              )}
            </div>

            {/* Right: Step Explanation, Variable State Watch & Output */}
            <div className="flex flex-col gap-4 bg-[#0B0B13] p-4 sm:p-5 lg:col-span-6">
              {!currentStep ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/12 bg-[#07070D]/60 px-6 py-12 text-center">
                  <Variable className="h-7 w-7 text-violet-300" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-base font-bold text-white">
                    Step through your code visually
                  </h3>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-400">
                    Click <strong className="text-slate-200">Visualize Execution</strong> to
                    generate an interactive walkthrough showing line highlights, variable mutations,
                    call stack frames, and live output.
                  </p>
                  <button
                    type="button"
                    onClick={onRunTrace}
                    disabled={!code.trim()}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    Visualize Current Code
                  </button>
                </div>
              ) : (
                <>
                  {/* Current Step Explanation */}
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${eventMeta.color}`}>
                        {eventMeta.label} · Line {currentStep.line_number}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        Step {currentStep.step_number} of {totalSteps}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-200">
                      {currentStep.explanation}
                    </p>
                    {currentStep.call_stack.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-2.5 text-xs text-slate-400">
                        <Layers className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        <span className="text-slate-500">Call Stack:</span>
                        {currentStep.call_stack.map((frame, i) => (
                          <React.Fragment key={`${frame}-${i}`}>
                            {i > 0 && (
                              <span aria-hidden="true" className="text-slate-600">
                                →
                              </span>
                            )}
                            <code className="font-mono text-[11px] text-violet-200">{frame}</code>
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Variable Values & Mutations */}
                  <div className="rounded-xl border border-white/10 bg-[#08080F] p-4">
                    <div className="mb-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Variable className="h-4 w-4 text-violet-300" aria-hidden="true" />
                        <h3 className="font-display text-sm font-bold text-white">
                          Variables &amp; State
                        </h3>
                      </div>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {currentStep.variables.length} active
                      </span>
                    </div>

                    {currentStep.variables.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No variables stored in memory at this step yet.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-white/[0.08] text-slate-500">
                              <th className="px-2.5 pb-2 font-medium">Name</th>
                              <th className="px-2.5 pb-2 font-medium">Value</th>
                              <th className="px-2.5 pb-2 font-medium">Type</th>
                              <th className="px-2.5 pb-2 font-medium">Change</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/[0.05] font-mono">
                            {currentStep.variables.map((v) => (
                              <tr
                                key={v.name}
                                className={v.changed ? 'bg-violet-500/[0.09]' : ''}
                              >
                                <td className="px-2.5 py-2 font-semibold text-violet-200">
                                  {v.name}
                                </td>
                                <td className="px-2.5 py-2 text-slate-100">{v.value}</td>
                                <td className="px-2.5 py-2 text-slate-400">{v.type}</td>
                                <td className="px-2.5 py-2 text-[11px]">
                                  {v.changed ? (
                                    v.previous_value !== undefined ? (
                                      <span className="text-amber-300">
                                        {v.previous_value} → {v.value}
                                      </span>
                                    ) : (
                                      <span className="text-emerald-300">Created</span>
                                    )
                                  ) : (
                                    <span className="text-slate-600">—</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Cumulative Program Output */}
                  <div className="rounded-xl border border-white/10 bg-[#08080F] p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <Terminal className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      <h3 className="font-display text-sm font-bold text-white">
                        Console Output
                      </h3>
                    </div>
                    <pre className="min-h-[56px] max-h-36 overflow-auto whitespace-pre-wrap rounded-lg border border-white/[0.06] bg-[#050509] p-3 font-mono text-xs leading-relaxed text-emerald-300">
                      {currentStep.cumulative_output || '(no output produced yet)'}
                    </pre>
                  </div>

                  {traceResult?.execution_note && (
                    <p className="text-[11px] leading-relaxed text-slate-500">
                      {traceResult.execution_note}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </RevealSection>
  );
};
