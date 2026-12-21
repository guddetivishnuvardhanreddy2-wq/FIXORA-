import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Bug,
  Clock,
  Code2,
  FlaskConical,
  Gauge,
  GitCompareArrows,
  History,
  Lightbulb,
  MessageSquare,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { AuthSessionUser } from '../shared/auth.ts';
import { getLanguageConfig } from '../shared/languages.ts';
import type {
  AppRoute,
  ExecutionHistoryEntry,
  LanguageRuntimeInfo,
  SavedHistoryEntry,
  SupportedLanguage,
} from '../shared/types.ts';
import { LanguageIcon, LanguageLogos } from './LanguageLogos.tsx';
import { LanguageSelect } from './LanguageSelect.tsx';

interface DashboardViewProps {
  sessionUser: AuthSessionUser | null;
  language: SupportedLanguage;
  runtimeMap: Partial<Record<SupportedLanguage, LanguageRuntimeInfo>>;
  history: SavedHistoryEntry[];
  executionHistory: ExecutionHistoryEntry[];
  onSelectLanguage: (lang: SupportedLanguage) => void;
  onNavigate: (route: AppRoute) => void;
  onRestoreAnalysis: (entry: SavedHistoryEntry) => void;
  onRestoreExecution: (entry: ExecutionHistoryEntry) => void;
}

const FEATURE_SHORTCUTS: ReadonlyArray<{
  route: AppRoute;
  label: string;
  description: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    route: 'assistant',
    label: 'AI Code Assistant',
    description: 'Full studio with editor, syntax highlighting, and AI tabs',
    Icon: Sparkles,
  },
  {
    route: 'explanation',
    label: 'Code Explanation',
    description: 'Plain-English line-by-line walkthroughs & analogies',
    Icon: Lightbulb,
  },
  {
    route: 'correction',
    label: 'Code Correction',
    description: 'Beginner & Smart repairs with side-by-side diffs',
    Icon: Wrench,
  },
  {
    route: 'optimization',
    label: 'Code Optimization',
    description: 'Time/space complexity analysis & idiomatic upgrades',
    Icon: Gauge,
  },
  {
    route: 'test-runner',
    label: 'Test Case Runner',
    description: 'Verify multiple stdin and expected output cases',
    Icon: FlaskConical,
  },
  {
    route: 'concept-tutor',
    label: 'Concept Tutor',
    description: 'Learn core concepts with tailored examples',
    Icon: BookOpen,
  },
  {
    route: 'mentor',
    label: 'AI Coding Mentor',
    description: 'Ask follow-up questions about your code',
    Icon: MessageSquare,
  },
  {
    route: 'samples',
    label: 'Code Samples',
    description: 'Starter programs and bugs in all 11 languages',
    Icon: Code2,
  },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  sessionUser,
  language,
  runtimeMap,
  history,
  executionHistory,
  onSelectLanguage,
  onNavigate,
  onRestoreAnalysis,
  onRestoreExecution,
}) => {
  const runnableCount = Object.values(runtimeMap).filter((rt) => rt?.available).length;
  const activeConfig = getLanguageConfig(language);
  const activeRuntime = runtimeMap[language];

  return (
    <div className="space-y-8">
      {/* Welcome Banner + Primary Actions */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B14]/90 p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/60 to-transparent"
        />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-violet-300">FIXORA Workspace</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">11 Languages Supported</span>
              {runnableCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-400 tabular-nums">
                    {runnableCount} Local Runtimes Ready
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl text-balance">
              {sessionUser
                ? `Welcome back, ${sessionUser.displayName}.`
                : 'Your code. Understood. Verified.'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
              Analyze, debug, optimize, visualize, and test code across Python, Java, C, C++,
              JavaScript, TypeScript, HTML, CSS, PHP, Go, and Rust from one workspace.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:shrink-0">
            <LanguageSelect
              value={language}
              onChange={onSelectLanguage}
              runtimeMap={runtimeMap}
              ariaLabel="Dashboard active language"
            />
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-violet-500 cursor-pointer"
            >
              <span>Open Studio</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Active Language Info Strip */}
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/[0.06] pt-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-2 font-medium text-slate-200">
            <LanguageIcon language={language} className="h-4 w-4" />
            {activeConfig.name}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="font-mono">{activeConfig.defaultFileName}</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>{activeConfig.commandLabel}</span>
          {activeRuntime && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span
                className={
                  activeRuntime.available
                    ? 'text-emerald-400 font-medium'
                    : 'text-amber-300 font-medium'
                }
              >
                {activeRuntime.available
                  ? `Executable (${activeRuntime.version ?? 'installed'})`
                  : activeRuntime.executable
                  ? 'Runtime not installed locally (AI tools active)'
                  : 'Browser markup/style (AI tools active)'}
              </span>
            </>
          )}
        </div>
      </section>

      {/* Primary Quick Access: AI Debugger, Visual Code Execution, Output Comparison */}
      <section aria-labelledby="quick-access-heading" className="space-y-3">
        <h2 id="quick-access-heading" className="font-display text-base font-bold text-white">
          Quick Access
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigate('debugger')}
            className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#0C0C14]/85 p-5 text-left transition-colors hover:border-rose-400/40 hover:bg-[#11111E] cursor-pointer"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-rose-500/25 bg-rose-500/10 text-rose-300">
                <Bug className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-white">AI Debugger</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Detect syntax, logic, runtime, and performance issues with exact line numbers and
                one-click fixes.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300">
              Launch Debugger
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('visualizer')}
            className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#0C0C14]/85 p-5 text-left transition-colors hover:border-violet-400/45 hover:bg-[#11111E] cursor-pointer"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-violet-500/25 bg-violet-500/10 text-violet-300">
                <PlayCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-white">
                Visual Code Execution
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Step through your program line by line to inspect variable mutations, call stack,
                and output flow.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300">
              Open Visualizer
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('output-compare')}
            className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#0C0C14]/85 p-5 text-left transition-colors hover:border-emerald-400/40 hover:bg-[#11111E] cursor-pointer"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                <GitCompareArrows className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-white">
                Output Comparison
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Execute code securely in an isolated runtime and compare actual stdout against
                expected output.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              Compare Output
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>

      {/* All 11 Programming Languages */}
      <section aria-labelledby="dashboard-languages-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="dashboard-languages-heading"
            className="font-display text-base font-bold text-white"
          >
            Supported Languages (11)
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('settings-languages')}
            className="text-xs font-medium text-violet-300 hover:text-white cursor-pointer"
          >
            Inspect runtimes →
          </button>
        </div>
        <LanguageLogos
          activeLanguage={language}
          runtimeMap={runtimeMap}
          onSelectLanguage={(lang) => {
            onSelectLanguage(lang);
            onNavigate('assistant');
          }}
        />
      </section>

      {/* Recent Activity: Analysis & Execution History */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Recently Analyzed Code */}
        <div className="rounded-xl border border-white/10 bg-[#0C0C14]/85 p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-violet-300" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-white">Recently Analyzed Code</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history-analysis')}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              View all
            </button>
          </div>

          {history.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs text-slate-400">
                No code analyzed yet. Run an explanation in the studio to build your history.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('explanation')}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.09] cursor-pointer"
              >
                Analyze First Snippet
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {history.slice(0, 4).map((entry) => (
                <li key={entry.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-violet-300">
                        <LanguageIcon language={entry.language} className="h-3.5 w-3.5" />
                        {entry.language}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{entry.createdAt}</span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-200">{entry.overview}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestoreAnalysis(entry)}
                    aria-label={`Restore ${entry.language} analysis`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-violet-300 hover:bg-violet-500/15 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Open
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Execution History */}
        <div className="rounded-xl border border-white/10 bg-[#0C0C14]/85 p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-white">
                Recent Execution History
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history-execution')}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              View all
            </button>
          </div>

          {executionHistory.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs text-slate-400">
                No execution runs recorded yet. Try Output Comparison or Test Case Runner.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('output-compare')}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.09] cursor-pointer"
              >
                Run Output Comparison
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {executionHistory.slice(0, 4).map((entry) => (
                <li key={entry.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                        <LanguageIcon language={entry.language} className="h-3.5 w-3.5" />
                        {entry.language}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{entry.mode}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          entry.status === 'success' && entry.matched !== false
                            ? 'text-emerald-400'
                            : entry.status === 'unsupported'
                            ? 'text-amber-300'
                            : entry.status === 'traced'
                            ? 'text-violet-300'
                            : 'text-rose-400'
                        }
                      >
                        {entry.passedSummary ??
                          (entry.status === 'traced'
                            ? 'Trace generated'
                            : entry.matched === true
                            ? 'Matched'
                            : entry.matched === false
                            ? 'Mismatch'
                            : entry.status)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{entry.durationMs}ms</span>
                    </div>
                    <p className="mt-1 line-clamp-1 font-mono text-[11px] text-slate-400">
                      {entry.stdoutPreview || '(empty output)'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestoreExecution(entry)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/15 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Open
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Feature Shortcuts */}
      <section aria-labelledby="shortcuts-heading" className="space-y-3">
        <h2 id="shortcuts-heading" className="font-display text-base font-bold text-white">
          Feature Shortcuts
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_SHORTCUTS.map(({ route, label, description, Icon }) => (
            <button
              key={route}
              type="button"
              onClick={() => onNavigate(route)}
              className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#0C0C14]/80 p-4 text-left transition-colors hover:border-violet-400/40 hover:bg-[#11111D] cursor-pointer"
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-white">{label}</div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                  {description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
