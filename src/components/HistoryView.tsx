import React from 'react';
import { Bookmark, Clock, Cloud, History, RotateCcw, Trash2 } from 'lucide-react';
import type { CloudSavedSnippet } from '../services/firestore.ts';
import type {
  AppRoute,
  ExecutionHistoryEntry,
  SavedHistoryEntry,
} from '../shared/types.ts';
import { LanguageIcon } from './LanguageLogos.tsx';

interface HistoryViewProps {
  mode: 'analysis' | 'execution' | 'saved';
  isAuthenticated: boolean;
  history: SavedHistoryEntry[];
  executionHistory: ExecutionHistoryEntry[];
  cloudSnippets: CloudSavedSnippet[];
  loadingCloudSnippets: boolean;
  onSwitchMode: (route: AppRoute) => void;
  onRestoreAnalysis: (entry: SavedHistoryEntry) => void;
  onClearAnalysis: () => void;
  onRestoreExecution: (entry: ExecutionHistoryEntry) => void;
  onClearExecution: () => void;
  onRestoreCloudSnippet: (snippet: CloudSavedSnippet) => void;
  onDeleteCloudSnippet: (id: string) => void;
  onOpenAuth: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  mode,
  isAuthenticated,
  history,
  executionHistory,
  cloudSnippets,
  loadingCloudSnippets,
  onSwitchMode,
  onRestoreAnalysis,
  onClearAnalysis,
  onRestoreExecution,
  onClearExecution,
  onRestoreCloudSnippet,
  onDeleteCloudSnippet,
  onOpenAuth,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0B0B13] p-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => onSwitchMode('history-analysis')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              mode === 'analysis'
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
            }`}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Recent Analysis ({history.length})
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('history-execution')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              mode === 'execution'
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
            }`}
          >
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            Execution History ({executionHistory.length})
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('saved-code')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              mode === 'saved'
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            Saved Code ({cloudSnippets.length})
          </button>
        </div>

        {mode === 'analysis' && history.length > 0 && (
          <button
            type="button"
            onClick={onClearAnalysis}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-rose-300 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear All
          </button>
        )}
        {mode === 'execution' && executionHistory.length > 0 && (
          <button
            type="button"
            onClick={onClearExecution}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-rose-300 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear All
          </button>
        )}
      </div>

      {/* Recent Analysis */}
      {mode === 'analysis' &&
        (history.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0B0B13] p-10 text-center text-sm text-slate-400">
            No analyzed snippets saved in this browser yet. Open AI Code Assistant or Code
            Explanation to analyze code.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {history.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0C0C14] p-5"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-violet-300">
                      <LanguageIcon language={entry.language} className="h-4 w-4" />
                      {entry.language}
                    </span>
                    <span className="font-mono tabular-nums">{entry.createdAt}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-200">{entry.overview}</p>
                  <pre className="mt-3 overflow-hidden rounded-lg border border-white/[0.06] bg-[#050509] p-3 font-mono text-[11px] leading-5 text-slate-400">
                    <code className="line-clamp-4">{entry.code}</code>
                  </pre>
                </div>
                <button
                  type="button"
                  onClick={() => onRestoreAnalysis(entry)}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Restore Snippet &amp; Explanation
                </button>
              </div>
            ))}
          </div>
        ))}

      {/* Execution History */}
      {mode === 'execution' &&
        (executionHistory.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0B0B13] p-10 text-center text-sm text-slate-400">
            No execution runs recorded yet. Run Output Comparison, Test Case Runner, or Visual
            Code Execution to populate your log.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0C0C14]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-slate-500">
                  <th className="px-4 py-3 font-medium">Language</th>
                  <th className="px-4 py-3 font-medium">Tool</th>
                  <th className="px-4 py-3 font-medium">Outcome</th>
                  <th className="px-4 py-3 font-medium">Output Preview</th>
                  <th className="px-4 py-3 font-medium text-right">Time</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {executionHistory.map((entry) => (
                  <tr key={entry.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-2 font-semibold text-white">
                        <LanguageIcon language={entry.language} className="h-4 w-4" />
                        {entry.language}
                      </span>
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-300">{entry.mode}</td>
                    <td className="px-4 py-3 font-medium">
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
                            ? 'Traced'
                            : entry.matched === true
                            ? 'Matched'
                            : entry.matched === false
                            ? 'Mismatch'
                            : entry.status)}
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 font-mono text-[11px] text-slate-400">
                      {entry.stdoutPreview || '(empty)'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-400 tabular-nums">
                      {entry.durationMs}ms
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onRestoreExecution(entry)}
                        className="inline-flex items-center gap-1 font-semibold text-violet-300 hover:text-white cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Restore
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      {/* Saved Code (Firestore) */}
      {mode === 'saved' &&
        (!isAuthenticated ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0B0B13] p-12 text-center">
            <Cloud className="h-8 w-8 text-violet-300" aria-hidden="true" />
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              Sync Saved Code Across Devices
            </h3>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-400">
              Sign in with Google via the Student or Administrator portal to persist code snippets,
              explanations, and saved examples in Firebase Firestore.
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-5 rounded-lg bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
            >
              Sign In to Cloud Library
            </button>
          </div>
        ) : loadingCloudSnippets ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3" aria-busy="true">
            <div className="h-32 rounded-xl border border-white/[0.06] bg-white/[0.03]" />
            <div className="h-32 rounded-xl border border-white/[0.06] bg-white/[0.03]" />
            <div className="h-32 rounded-xl border border-white/[0.06] bg-white/[0.03]" />
          </div>
        ) : cloudSnippets.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0B0B13] p-10 text-center text-sm text-slate-400">
            Your cloud library is empty. Explain a snippet and click Save Snippet to keep it here.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {cloudSnippets.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0C0C14] p-5"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-violet-300">
                      <LanguageIcon language={item.language} className="h-4 w-4" />
                      {item.language}
                    </span>
                    <span className="font-mono tabular-nums">
                      {new Date(item.createdAtMs).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="mt-2 line-clamp-1 font-display text-sm font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{item.overview}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                  <button
                    type="button"
                    onClick={() => onRestoreCloudSnippet(item)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Load in Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCloudSnippet(item.id)}
                    aria-label={`Delete saved snippet ${item.title}`}
                    className="rounded p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}
    </div>
  );
};
