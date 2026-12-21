import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Play,
  Plus,
  Trash2,
  XCircle,
} from 'lucide-react';
import { getLanguageConfig } from '../shared/languages.ts';
import type {
  LanguageRuntimeInfo,
  SupportedLanguage,
  TestCaseInput,
  TestCaseRunResult,
  UserPreferences,
} from '../shared/types.ts';
import { LanguageSelect } from './LanguageSelect.tsx';

interface TestCaseRunnerViewProps {
  code: string;
  language: SupportedLanguage;
  runtimeMap: Partial<Record<SupportedLanguage, LanguageRuntimeInfo>>;
  preferences: UserPreferences;
  isLoading: boolean;
  testResult: TestCaseRunResult | null;
  error: string | null;
  onCodeChange: (next: string) => void;
  onLanguageChange: (next: SupportedLanguage) => void;
  onRunTests: (
    testCases: TestCaseInput[],
    options: { trimWhitespace: boolean; caseInsensitive: boolean }
  ) => void;
  onOpenAiDebug: () => void;
}

export const TestCaseRunnerView: React.FC<TestCaseRunnerViewProps> = ({
  code,
  language,
  runtimeMap,
  preferences,
  isLoading,
  testResult,
  error,
  onCodeChange,
  onLanguageChange,
  onRunTests,
  onOpenAiDebug,
}) => {
  const [cases, setCases] = useState<TestCaseInput[]>([
    {
      id: 'tc-1',
      name: 'Default Case',
      stdin: '',
      expectedOutput: 'Total due: 25.0',
    },
  ]);

  const langConfig = getLanguageConfig(language);
  const runtime = runtimeMap[language];
  const isUnsupported = runtime ? !runtime.available : !langConfig.executable;

  const updateCase = (id: string, patch: Partial<TestCaseInput>) => {
    setCases((prev) => prev.map((tc) => (tc.id === id ? { ...tc, ...patch } : tc)));
  };

  const addCase = () => {
    if (cases.length >= 8) return;
    setCases((prev) => [
      ...prev,
      {
        id: `tc-${Date.now()}`,
        name: `Test Case ${prev.length + 1}`,
        stdin: '',
        expectedOutput: '',
      },
    ]);
  };

  const removeCase = (id: string) => {
    if (cases.length <= 1) return;
    setCases((prev) => prev.filter((tc) => tc.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0B0B13] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <LanguageSelect
            value={language}
            onChange={onLanguageChange}
            runtimeMap={runtimeMap}
            ariaLabel="Test runner language"
          />
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {cases.length} / 8 cases
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addCase}
            disabled={cases.length >= 8}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/[0.09] disabled:opacity-40 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Case
          </button>
          <button
            type="button"
            onClick={() =>
              onRunTests(cases, {
                trimWhitespace: preferences.trimOutputWhitespace,
                caseInsensitive: preferences.caseInsensitiveCompare,
              })
            }
            disabled={isLoading || !code.trim() || cases.length === 0}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            {isLoading ? 'Running Cases...' : 'Run All Test Cases'}
          </button>
        </div>
      </div>

      {isUnsupported && (
        <div
          role="status"
          className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-100"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <div>
              <p className="font-semibold text-amber-200">
                Test execution unavailable for {language} locally
              </p>
              <p className="mt-0.5 text-amber-100/80">
                {runtime?.reason ?? langConfig.unsupportedReason ?? langConfig.installHint}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAiDebug}
            className="shrink-0 rounded-lg border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 font-semibold text-amber-100 hover:bg-amber-500/25 cursor-pointer"
          >
            Open AI Debugger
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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-white/10 bg-[#0B0B13] p-4 lg:col-span-6">
          <label htmlFor="runner-code-input" className="mb-2 block text-xs font-semibold text-slate-200">
            Program Source ({langConfig.defaultFileName})
          </label>
          <textarea
            id="runner-code-input"
            value={code}
            onChange={(e) => onCodeChange(e.target.value)}
            spellCheck={false}
            rows={14}
            className="w-full rounded-lg border border-white/10 bg-[#06060B] p-3 font-mono text-xs leading-6 text-slate-100 focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="space-y-3 lg:col-span-6">
          {cases.map((tc) => (
            <div
              key={tc.id}
              className="rounded-xl border border-white/10 bg-[#0B0B13] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  aria-label="Test case name"
                  value={tc.name}
                  onChange={(e) => updateCase(tc.id, { name: e.target.value })}
                  className="flex-1 rounded-md border border-white/10 bg-[#06060B] px-2.5 py-1 text-xs font-semibold text-white focus:border-violet-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeCase(tc.id)}
                  disabled={cases.length <= 1}
                  aria-label={`Remove ${tc.name}`}
                  className="rounded p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300 disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">stdin</label>
                  <textarea
                    value={tc.stdin}
                    onChange={(e) => updateCase(tc.id, { stdin: e.target.value })}
                    rows={3}
                    placeholder="Optional input..."
                    className="w-full rounded-md border border-white/10 bg-[#06060B] p-2 font-mono text-xs text-slate-100 focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Expected Output</label>
                  <textarea
                    value={tc.expectedOutput}
                    onChange={(e) => updateCase(tc.id, { expectedOutput: e.target.value })}
                    rows={3}
                    placeholder="Expected stdout..."
                    className="w-full rounded-md border border-white/10 bg-[#06060B] p-2 font-mono text-xs text-slate-100 focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Results Summary */}
      {testResult && (
        <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0B0B13] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-violet-300" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-white">Test Results</h2>
            </div>
            {testResult.supported ? (
              <span className="font-mono text-xs tabular-nums">
                <span className="text-emerald-400 font-semibold">
                  {testResult.passedCount} passed
                </span>
                {' · '}
                <span className={testResult.failedCount > 0 ? 'text-rose-400 font-semibold' : 'text-slate-500'}>
                  {testResult.failedCount} failed
                </span>
              </span>
            ) : (
              <span className="text-xs font-medium text-amber-300">Unsupported runtime</span>
            )}
          </div>

          {testResult.message && (
            <p className="text-xs text-amber-200">{testResult.message}</p>
          )}

          {testResult.compileError && (
            <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-rose-500/30 bg-rose-950/35 p-4 font-mono text-xs text-rose-200">
              {testResult.compileError}
            </pre>
          )}

          {testResult.results.length > 0 && (
            <div className="space-y-3">
              {testResult.results.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl border p-4 ${
                    item.passed
                      ? 'border-emerald-500/25 bg-emerald-500/[0.05]'
                      : 'border-rose-500/25 bg-rose-500/[0.05]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                      {item.passed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-400" aria-hidden="true" />
                      )}
                      {item.name}
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      {item.passed ? 'Passed' : item.status === 'success' ? 'Output mismatch' : item.status}{' '}
                      · {item.durationMs}ms
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 font-mono text-[11px]">
                    <div className="rounded-lg border border-white/[0.06] bg-[#06060B] p-2.5">
                      <div className="mb-1 text-slate-500">Expected</div>
                      <pre className="whitespace-pre-wrap text-slate-200">
                        {item.expectedOutput || '(empty)'}
                      </pre>
                    </div>
                    <div className="rounded-lg border border-white/[0.06] bg-[#06060B] p-2.5">
                      <div className="mb-1 text-slate-500">Actual</div>
                      <pre
                        className={`whitespace-pre-wrap ${
                          item.passed ? 'text-emerald-300' : 'text-rose-200'
                        }`}
                      >
                        {item.actualOutput || '(empty)'}
                      </pre>
                    </div>
                  </div>
                  {item.stderr && (
                    <pre className="mt-2 whitespace-pre-wrap font-mono text-[11px] text-rose-300">
                      {item.stderr}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
