import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bug,
  Check,
  CheckCircle2,
  Copy,
  Gauge,
  Info,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { computeLineDiff, summarizeDiff } from '../shared/diff.ts';
import type { CodeIssue, DebugAnalysisResult } from '../shared/types.ts';

interface DebugPanelProps {
  debugResult: DebugAnalysisResult | null;
  fallbackIssues: CodeIssue[];
  currentCode: string;
  fallbackCorrectedCode?: string;
  isLoading: boolean;
  onRunDebug: () => void;
  onSelectLine: (lineNumber: number) => void;
  onFixCode: () => void;
  onApplyFix: (correctedCode: string) => void;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({
  debugResult,
  fallbackIssues,
  currentCode,
  fallbackCorrectedCode,
  isLoading,
  onRunDebug,
  onSelectLine,
  onFixCode,
  onApplyFix,
}) => {
  const [codeView, setCodeView] = useState<'diff' | 'clean'>('diff');
  const [copiedFix, setCopiedFix] = useState(false);

  const issues = debugResult ? debugResult.issues : fallbackIssues;
  const hasAnyData = Boolean(debugResult) || fallbackIssues.length > 0;
  const originalCode = debugResult?.original_code || currentCode;
  const correctedCode =
    debugResult?.corrected_code ||
    (issues.length > 0 ? fallbackCorrectedCode || '' : currentCode);

  const hasCodeChanges =
    correctedCode.trim().length > 0 && correctedCode.trim() !== originalCode.trim();

  const diffLines = useMemo(() => {
    if (!correctedCode || !originalCode) return [];
    return computeLineDiff(originalCode, correctedCode);
  }, [originalCode, correctedCode]);

  const diffStats = useMemo(() => summarizeDiff(diffLines), [diffLines]);

  const handleCopyCorrected = async () => {
    if (!correctedCode) return;
    try {
      await navigator.clipboard.writeText(correctedCode);
      setCopiedFix(true);
      setTimeout(() => setCopiedFix(false), 1800);
    } catch {
      setCopiedFix(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 p-5" aria-busy="true" aria-label="Loading error analysis">
        <div className="h-16 rounded-xl border border-white/[0.06] bg-white/[0.04]" />
        <div className="h-36 rounded-xl border border-white/[0.06] bg-white/[0.04]" />
        <div className="h-36 rounded-xl border border-white/[0.06] bg-white/[0.04]" />
      </div>
    );
  }

  if (!hasAnyData) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300">
          <Bug className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-lg font-bold text-white">
          Full-Context AI Debugging
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
          Scan your complete program to detect syntax errors, logic mistakes, runtime risks, and
          performance bottlenecks — with exact line numbers, plain-English explanations, and
          one-click fixes.
        </p>
        <button
          type="button"
          onClick={onRunDebug}
          className="mt-6 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500 cursor-pointer"
        >
          Run Error Detection
        </button>
      </div>
    );
  }

  const errorCount = issues.filter((i) => i.severity === 'Error').length;
  const warningCount = issues.filter((i) => i.severity === 'Warning').length;
  const performanceCount = issues.filter((i) => i.severity === 'Performance').length;
  const unverifiedCount = issues.filter((i) => i.severity === 'Unverified').length;

  return (
    <div className="space-y-5 p-5">
      {/* 1. Error Detection Summary */}
      <section
        aria-labelledby="debug-detection-heading"
        className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4"
      >
        <div className="flex items-start gap-3">
          {issues.length === 0 ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
          ) : errorCount > 0 ? (
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
          )}
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
              1. Error Detection
            </p>
            <h3
              id="debug-detection-heading"
              className={`mt-0.5 font-display text-sm font-bold ${
                issues.length === 0
                  ? 'text-emerald-300'
                  : errorCount > 0
                  ? 'text-rose-300'
                  : 'text-amber-300'
              }`}
            >
              {issues.length === 0
                ? 'All Clear — No Errors Detected'
                : `${issues.length} ${issues.length === 1 ? 'Issue' : 'Issues'} Found`}
            </h3>

            {issues.length > 0 && (
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                {errorCount > 0 && <span className="text-rose-300">{errorCount} Error</span>}
                {warningCount > 0 && (
                  <>
                    {errorCount > 0 && <span aria-hidden="true">·</span>}
                    <span className="text-amber-300">{warningCount} Logic / Warning</span>
                  </>
                )}
                {performanceCount > 0 && (
                  <>
                    {(errorCount > 0 || warningCount > 0) && <span aria-hidden="true">·</span>}
                    <span className="text-violet-300">{performanceCount} Performance</span>
                  </>
                )}
                {unverifiedCount > 0 && (
                  <>
                    {(errorCount > 0 || warningCount > 0 || performanceCount > 0) && (
                      <span aria-hidden="true">·</span>
                    )}
                    <span className="text-blue-300">{unverifiedCount} Runtime Check</span>
                  </>
                )}
              </div>
            )}

            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              {debugResult?.summary ??
                (issues.length === 0
                  ? 'Your code has no confirmed syntax, logic, runtime, or performance errors.'
                  : 'Review the explanations and suggested corrections below.')}
            </p>
            {debugResult?.beginner_summary && (
              <p className="mt-1.5 text-xs text-violet-300">{debugResult.beginner_summary}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRunDebug}
            className="whitespace-nowrap shrink-0 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.09] cursor-pointer"
          >
            Re-scan
          </button>
          {issues.length > 0 && hasCodeChanges && (
            <button
              type="button"
              onClick={() => onApplyFix(correctedCode)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
            >
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              Apply Fix
            </button>
          )}
        </div>
      </section>

      {/* Clean state notice */}
      {issues.length === 0 && (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4 text-sm text-emerald-100">
          Your code appears valid and working cleanly based on full-context static analysis. No
          unnecessary changes are suggested.
        </div>
      )}

      {/* 2. Error Explanation & 3. Suggested Fix Cards */}
      {issues.length > 0 && (
        <section aria-labelledby="debug-issues-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4
              id="debug-issues-heading"
              className="text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase"
            >
              2. Error Explanation &amp; 3. Suggested Fix
            </h4>
            <button
              type="button"
              onClick={onFixCode}
              className="text-xs font-medium text-violet-300 transition-colors hover:text-white cursor-pointer"
            >
              Open Full Fix Comparison
            </button>
          </div>

          {issues.map((issue, idx) => {
            const severityStyles =
              issue.severity === 'Error'
                ? { text: 'text-rose-300', Icon: ShieldAlert, label: 'Error' }
                : issue.severity === 'Performance'
                ? { text: 'text-violet-300', Icon: Gauge, label: 'Performance' }
                : issue.severity === 'Unverified'
                ? { text: 'text-blue-300', Icon: Info, label: 'Needs Execution' }
                : { text: 'text-amber-300', Icon: AlertTriangle, label: 'Warning' };

            const StatusIcon = severityStyles.Icon;

            return (
              <article
                key={`${issue.title}-${idx}`}
                className="space-y-3 rounded-xl border border-white/10 bg-[#08080F] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${severityStyles.text}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        {severityStyles.label}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span className="text-slate-400">{issue.type}</span>
                      {issue.line_number !== null && (
                        <>
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectLine(issue.line_number!)}
                            className="font-mono font-semibold text-violet-300 hover:underline tabular-nums cursor-pointer"
                          >
                            Line {issue.line_number}
                          </button>
                        </>
                      )}
                    </div>
                    <h5 className="mt-1 font-display text-base font-bold text-white">
                      {issue.title}
                    </h5>
                  </div>
                </div>

                {/* Error Explanation */}
                <div className="space-y-2">
                  <p className="text-sm leading-relaxed text-slate-300">{issue.description}</p>
                  <div className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-3 text-xs leading-relaxed text-slate-300">
                    <span className="font-semibold text-white">Why it happens: </span>
                    {issue.why_it_happens}
                  </div>
                </div>

                {/* Suggested Fix: Original vs Corrected highlight */}
                {(issue.original_code || issue.suggested_fix) && (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                      <div className="mb-1 text-xs font-semibold text-rose-300">
                        Original Incorrect Code
                      </div>
                      <pre className="overflow-x-auto rounded-lg border border-rose-500/25 bg-rose-950/20 p-2.5 font-mono text-xs text-rose-200">
                        <code>{issue.original_code || '(missing syntax)'}</code>
                      </pre>
                    </div>
                    <div>
                      <div className="mb-1 text-xs font-semibold text-emerald-300">
                        Suggested Correction
                      </div>
                      <pre className="overflow-x-auto rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-2.5 font-mono text-xs text-emerald-200">
                        <code>{issue.suggested_fix || '(remove or adjust line)'}</code>
                      </pre>
                    </div>
                  </div>
                )}

                <p className="text-xs leading-relaxed text-slate-400">
                  <span className="font-semibold text-slate-200">Reason for correction: </span>
                  {issue.reason}
                </p>

                {issue.humor_note && (
                  <p className="border-t border-white/[0.06] pt-2.5 text-xs italic text-violet-300">
                    {issue.humor_note}
                  </p>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* 4. Corrected Code & 5. Apply Fix */}
      {issues.length > 0 && hasCodeChanges && (
        <section
          aria-labelledby="debug-corrected-heading"
          className="space-y-3 rounded-xl border border-white/10 bg-[#08080F] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                4. Corrected Code &amp; 5. Apply Fix
              </p>
              <h4
                id="debug-corrected-heading"
                className="mt-0.5 font-display text-sm font-bold text-white"
              >
                Formatted Full Program{' '}
                <span className="ml-1 font-mono text-xs font-normal text-slate-400 tabular-nums">
                  (+{diffStats.added} / -{diffStats.removed})
                </span>
              </h4>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#050509] p-0.5">
                <button
                  type="button"
                  onClick={() => setCodeView('diff')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    codeView === 'diff'
                      ? 'bg-white/12 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Diff View
                </button>
                <button
                  type="button"
                  onClick={() => setCodeView('clean')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    codeView === 'clean'
                      ? 'bg-white/12 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Clean Code
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyCorrected}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.09] cursor-pointer"
              >
                {copiedFix ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onApplyFix(correctedCode)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
              >
                Apply Fix to Editor
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {codeView === 'diff' ? (
            <div className="overflow-x-auto rounded-lg border border-white/[0.08] bg-[#050509] py-2 font-mono text-xs leading-6">
              {diffLines.map((line, idx) => {
                const rowStyle =
                  line.type === 'added'
                    ? 'bg-emerald-500/15 text-emerald-200'
                    : line.type === 'removed'
                    ? 'bg-rose-500/15 text-rose-200'
                    : 'text-slate-300';
                const prefix = line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ';
                return (
                  <div key={idx} className={`flex px-3 ${rowStyle}`}>
                    <span className="w-7 shrink-0 select-none pr-2 text-right text-slate-600 tabular-nums">
                      {line.oldLineNumber ?? ''}
                    </span>
                    <span className="w-7 shrink-0 select-none pr-3 text-right text-slate-600 tabular-nums">
                      {line.newLineNumber ?? ''}
                    </span>
                    <span className="w-4 shrink-0 select-none font-bold">{prefix}</span>
                    <span className="whitespace-pre">{line.content}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <pre className="overflow-x-auto rounded-lg border border-white/[0.08] bg-[#050509] p-4 font-mono text-xs leading-6 text-slate-100">
              <code>{correctedCode}</code>
            </pre>
          )}
        </section>
      )}

      <p className="border-t border-white/[0.08] pt-3 text-xs text-slate-500">
        {debugResult?.execution_caveat ??
          'Note: FIXORA performs full-context static AI analysis without executing arbitrary code in a live compiler or sandbox.'}
      </p>
    </div>
  );
};
