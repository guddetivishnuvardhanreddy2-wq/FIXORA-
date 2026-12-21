import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, Gauge, Sparkles } from 'lucide-react';
import { computeLineDiff, summarizeDiff } from '../shared/diff.ts';
import type { OptimizeCodeResult } from '../shared/types.ts';

interface OptimizePanelProps {
  optimizeResult: OptimizeCodeResult | null;
  isLoading: boolean;
  onRunOptimize: () => void;
  onApplyToEditor: (optimizedCode: string) => void;
}

export const OptimizePanel: React.FC<OptimizePanelProps> = ({
  optimizeResult,
  isLoading,
  onRunOptimize,
  onApplyToEditor,
}) => {
  const [viewType, setViewType] = useState<'diff' | 'clean'>('diff');
  const [copied, setCopied] = useState(false);

  const diffLines = useMemo(() => {
    if (!optimizeResult) return [];
    return computeLineDiff(optimizeResult.original_code, optimizeResult.optimized_code);
  }, [optimizeResult]);

  const diffStats = useMemo(() => summarizeDiff(diffLines), [diffLines]);

  const handleCopy = async () => {
    if (!optimizeResult?.optimized_code) return;
    try {
      await navigator.clipboard.writeText(optimizeResult.optimized_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <Gauge className="h-4 w-4 text-violet-300" aria-hidden="true" />
          <span className="font-semibold text-white">Performance &amp; Idiom Optimizer</span>
        </div>

        <button
          type="button"
          onClick={onRunOptimize}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-60 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {isLoading ? 'Optimizing...' : 'Optimize Code'}
        </button>
      </div>

      {isLoading && (
        <div className="space-y-3" aria-busy="true" aria-label="Optimizing code">
          <div className="h-20 rounded-xl border border-white/[0.06] bg-white/[0.04]" />
          <div className="h-44 rounded-xl border border-white/[0.06] bg-white/[0.04]" />
        </div>
      )}

      {!isLoading && !optimizeResult && (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-300">
            <Gauge className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold text-white">
            Optimize Without Changing Output
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            Analyze time and space complexity, uncover redundant work, and generate cleaner,
            faster idiomatic code tailored to your selected language.
          </p>
        </div>
      )}

      {!isLoading && optimizeResult && (
        <div className="space-y-5">
          {/* Summary & Complexity Comparison */}
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
            <p className="text-sm leading-relaxed text-slate-200">{optimizeResult.summary}</p>
            <div className="grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-3 sm:grid-cols-2">
              <div className="text-xs">
                <span className="text-slate-500">Time Complexity</span>
                <div className="mt-0.5 font-mono text-slate-100 tabular-nums">
                  {optimizeResult.time_complexity_before}{' '}
                  <span className="text-violet-400">→</span>{' '}
                  <span className="text-emerald-300">{optimizeResult.time_complexity_after}</span>
                </div>
              </div>
              <div className="text-xs">
                <span className="text-slate-500">Space Complexity</span>
                <div className="mt-0.5 font-mono text-slate-100 tabular-nums">
                  {optimizeResult.space_complexity_before}{' '}
                  <span className="text-violet-400">→</span>{' '}
                  <span className="text-emerald-300">{optimizeResult.space_complexity_after}</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-400">{optimizeResult.behavior_preserved_note}</p>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#07070D] p-1">
              <button
                type="button"
                onClick={() => setViewType('diff')}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                  viewType === 'diff'
                    ? 'bg-white/12 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Diff View (+{diffStats.added} / -{diffStats.removed})
              </button>
              <button
                type="button"
                onClick={() => setViewType('clean')}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                  viewType === 'clean'
                    ? 'bg-white/12 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Optimized Code
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.09] cursor-pointer"
              >
                {copied ? (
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
                onClick={() => onApplyToEditor(optimizeResult.optimized_code)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
              >
                Apply to Editor
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {viewType === 'diff' ? (
            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#050509] py-2 font-mono text-xs leading-6">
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
                    <span className="w-8 shrink-0 select-none pr-2 text-right text-slate-600 tabular-nums">
                      {line.oldLineNumber ?? ''}
                    </span>
                    <span className="w-8 shrink-0 select-none pr-3 text-right text-slate-600 tabular-nums">
                      {line.newLineNumber ?? ''}
                    </span>
                    <span className="w-4 shrink-0 select-none font-bold">{prefix}</span>
                    <span className="whitespace-pre">{line.content}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#050509] p-4 font-mono text-xs leading-6 text-slate-100">
              <code>{optimizeResult.optimized_code}</code>
            </pre>
          )}

          {optimizeResult.optimizations.length > 0 && (
            <section className="space-y-2.5">
              <h4 className="font-display text-sm font-bold text-white">
                Applied Optimizations
              </h4>
              <div className="space-y-2">
                {optimizeResult.optimizations.map((opt, idx) => (
                  <div
                    key={`${opt.title}-${idx}`}
                    className="rounded-xl border border-white/10 bg-[#08080F] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-white">{opt.title}</span>
                      <span className="text-slate-400">
                        {opt.category} ·{' '}
                        <span className="font-mono text-violet-300 tabular-nums">
                          {opt.line_range}
                        </span>
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-emerald-300">{opt.impact}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {opt.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
