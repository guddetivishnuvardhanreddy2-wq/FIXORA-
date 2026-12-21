import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  GitCompareArrows,
  Play,
  Terminal,
  XCircle,
} from 'lucide-react';
import { getLanguageConfig } from '../shared/languages.ts';
import type {
  LanguageRuntimeInfo,
  OutputCompareResult,
  SupportedLanguage,
  UserPreferences,
} from '../shared/types.ts';
import { LanguageSelect } from './LanguageSelect.tsx';

interface OutputCompareViewProps {
  code: string;
  language: SupportedLanguage;
  runtimeMap: Partial<Record<SupportedLanguage, LanguageRuntimeInfo>>;
  preferences: UserPreferences;
  isLoading: boolean;
  compareResult: OutputCompareResult | null;
  error: string | null;
  onCodeChange: (next: string) => void;
  onLanguageChange: (next: SupportedLanguage) => void;
  onRunCompare: (payload: {
    stdin: string;
    expectedOutput: string;
    trimWhitespace: boolean;
    caseInsensitive: boolean;
  }) => void;
  onOpenAiDebug: () => void;
}

export const OutputCompareView: React.FC<OutputCompareViewProps> = ({
  code,
  language,
  runtimeMap,
  preferences,
  isLoading,
  compareResult,
  error,
  onCodeChange,
  onLanguageChange,
  onRunCompare,
  onOpenAiDebug,
}) => {
  const [stdin, setStdin] = useState('');
  const [expectedOutput, setExpectedOutput] = useState('');
  const [trimWhitespace, setTrimWhitespace] = useState(preferences.trimOutputWhitespace);
  const [caseInsensitive, setCaseInsensitive] = useState(preferences.caseInsensitiveCompare);

  const langConfig = getLanguageConfig(language);
  const runtime = runtimeMap[language];
  const isUnsupported = runtime ? !runtime.available : !langConfig.executable;

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0B0B13] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <LanguageSelect
            value={language}
            onChange={onLanguageChange}
            runtimeMap={runtimeMap}
            ariaLabel="Output comparison language"
          />
          <span className="font-mono text-xs text-slate-500">
            {langConfig.commandLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() =>
            onRunCompare({
              stdin,
              expectedOutput,
              trimWhitespace,
              caseInsensitive,
            })
          }
          disabled={isLoading || !code.trim()}
          className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          {isLoading ? 'Executing...' : 'Run & Compare Output'}
        </button>
      </div>

      {/* Honest Runtime Notice When Unavailable */}
      {isUnsupported && (
        <div
          role="status"
          className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-100"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold text-amber-200">
                Direct execution is unavailable for {language} in this environment
              </p>
              <p className="text-amber-100/80">
                {runtime?.reason ?? langConfig.unsupportedReason ?? langConfig.installHint}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAiDebug}
            className="shrink-0 rounded-lg border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 font-semibold text-amber-100 hover:bg-amber-500/25 cursor-pointer"
          >
            Use AI Debugger Instead
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-950/40 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col rounded-xl border border-white/10 bg-[#0B0B13] p-4 lg:col-span-7">
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="compare-code-input" className="text-xs font-semibold text-slate-200">
              Source Code ({langConfig.defaultFileName})
            </label>
            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
              {code.split('\n').length} lines
            </span>
          </div>
          <textarea
            id="compare-code-input"
            value={code}
            onChange={(e) => onCodeChange(e.target.value)}
            spellCheck={false}
            rows={12}
            className="w-full flex-1 rounded-lg border border-white/10 bg-[#06060B] p-3 font-mono text-xs leading-6 text-slate-100 focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-xl border border-white/10 bg-[#0B0B13] p-4">
            <label htmlFor="compare-stdin" className="mb-2 block text-xs font-semibold text-slate-200">
              Standard Input (stdin, optional)
            </label>
            <textarea
              id="compare-stdin"
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              rows={4}
              placeholder="Lines passed to program input..."
              className="w-full rounded-lg border border-white/10 bg-[#06060B] p-3 font-mono text-xs leading-5 text-slate-100 placeholder:text-slate-600 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0B0B13] p-4">
            <label htmlFor="compare-expected" className="mb-2 block text-xs font-semibold text-slate-200">
              Expected Output
            </label>
            <textarea
              id="compare-expected"
              value={expectedOutput}
              onChange={(e) => setExpectedOutput(e.target.value)}
              rows={5}
              placeholder="Enter exact expected stdout to compare..."
              className="w-full rounded-lg border border-white/10 bg-[#06060B] p-3 font-mono text-xs leading-5 text-slate-100 placeholder:text-slate-600 focus:border-violet-500 focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={trimWhitespace}
                  onChange={(e) => setTrimWhitespace(e.target.checked)}
                  className="accent-violet-500"
                />
                Trim trailing whitespace
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={caseInsensitive}
                  onChange={(e) => setCaseInsensitive(e.target.checked)}
                  className="accent-violet-500"
                />
                Ignore casing
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Results Area */}
      {compareResult && (
        <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0B0B13] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
            <div className="flex items-center gap-2.5">
              {!compareResult.supported ? (
                <AlertTriangle className="h-5 w-5 text-amber-300" aria-hidden="true" />
              ) : compareResult.status !== 'success' ? (
                <XCircle className="h-5 w-5 text-rose-400" aria-hidden="true" />
              ) : compareResult.matched ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              ) : (
                <GitCompareArrows className="h-5 w-5 text-amber-300" aria-hidden="true" />
              )}
              <div>
                <h2 className="font-display text-base font-bold text-white">
                  {!compareResult.supported
                    ? 'Execution Unsupported in Current Environment'
                    : compareResult.status === 'compile_error'
                    ? 'Compilation Failed'
                    : compareResult.status === 'timeout'
                    ? 'Execution Timed Out'
                    : compareResult.status === 'runtime_error'
                    ? 'Runtime Error'
                    : compareResult.matched
                    ? 'Exact Output Match'
                    : 'Output Mismatch Detected'}
                </h2>
                {compareResult.message && (
                  <p className="text-xs text-slate-400">{compareResult.message}</p>
                )}
              </div>
            </div>

            {compareResult.supported && (
              <div className="font-mono text-xs text-slate-400 tabular-nums">
                Exit {compareResult.exitCode ?? '—'} · {compareResult.durationMs}ms
              </div>
            )}
          </div>

          {compareResult.supported && (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#06060B] p-4">
                  <div className="mb-2 text-xs font-semibold text-slate-300">Expected Output</div>
                  <pre className="min-h-[72px] whitespace-pre-wrap font-mono text-xs leading-5 text-slate-200">
                    {compareResult.expectedOutput || '(empty)'}
                  </pre>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#06060B] p-4">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                    <Terminal className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    Actual Output
                  </div>
                  <pre className="min-h-[72px] whitespace-pre-wrap font-mono text-xs leading-5 text-emerald-300">
                    {compareResult.stdout || '(empty)'}
                  </pre>
                </div>
              </div>

              {compareResult.stderr && (
                <div className="rounded-xl border border-rose-500/25 bg-rose-950/30 p-4">
                  <div className="mb-1.5 text-xs font-semibold text-rose-300">
                    Standard Error (stderr)
                  </div>
                  <pre className="whitespace-pre-wrap font-mono text-xs leading-5 text-rose-200">
                    {compareResult.stderr}
                  </pre>
                </div>
              )}

              {compareResult.diffLines.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#050509]">
                  <table className="w-full text-left font-mono text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-slate-500">
                        <th className="px-3 py-2 font-medium w-14">Line</th>
                        <th className="px-3 py-2 font-medium">Expected</th>
                        <th className="px-3 py-2 font-medium">Actual</th>
                        <th className="px-3 py-2 font-medium w-24">Result</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {compareResult.diffLines.map((row) => (
                        <tr
                          key={row.lineNumber}
                          className={row.match ? '' : 'bg-rose-500/[0.10]'}
                        >
                          <td className="px-3 py-2 text-slate-500 tabular-nums">
                            {row.lineNumber}
                          </td>
                          <td className="px-3 py-2 text-slate-200 whitespace-pre">
                            {row.expected ?? '∅'}
                          </td>
                          <td className="px-3 py-2 text-slate-200 whitespace-pre">
                            {row.actual ?? '∅'}
                          </td>
                          <td
                            className={`px-3 py-2 font-semibold ${
                              row.match ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {row.match ? 'Match' : 'Diff'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
};
