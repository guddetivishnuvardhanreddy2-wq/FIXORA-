import React from 'react';
import {
  CheckCircle2,
  Languages,
  LogOut,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  UserCircle,
  XCircle,
} from 'lucide-react';
import type { AuthSessionUser } from '../shared/auth.ts';
import { LANGUAGE_CONFIGS } from '../shared/languages.ts';
import type {
  AppRoute,
  LanguageRuntimeInfo,
  SupportedLanguage,
  UserPreferences,
} from '../shared/types.ts';
import { LanguageIcon } from './LanguageLogos.tsx';
import { LanguageSelect } from './LanguageSelect.tsx';

interface SettingsViewProps {
  mode: 'profile' | 'preferences' | 'languages';
  sessionUser: AuthSessionUser | null;
  preferences: UserPreferences;
  runtimeMap: Partial<Record<SupportedLanguage, LanguageRuntimeInfo>>;
  loadingRuntimes: boolean;
  onSwitchMode: (route: AppRoute) => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onRefreshRuntimes: () => void;
  onOpenLanguageInStudio: (lang: SupportedLanguage) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onOpenAdmin: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  mode,
  sessionUser,
  preferences,
  runtimeMap,
  loadingRuntimes,
  onSwitchMode,
  onUpdatePreferences,
  onRefreshRuntimes,
  onOpenLanguageInStudio,
  onOpenAuth,
  onSignOut,
  onOpenAdmin,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#0B0B13] p-2">
        <button
          type="button"
          onClick={() => onSwitchMode('settings-profile')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            mode === 'profile'
              ? 'bg-violet-600 text-white'
              : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
          }`}
        >
          <UserCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Profile
        </button>
        <button
          type="button"
          onClick={() => onSwitchMode('settings-preferences')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            mode === 'preferences'
              ? 'bg-violet-600 text-white'
              : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          Preferences
        </button>
        <button
          type="button"
          onClick={() => onSwitchMode('settings-languages')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            mode === 'languages'
              ? 'bg-violet-600 text-white'
              : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
          }`}
        >
          <Languages className="h-3.5 w-3.5" aria-hidden="true" />
          Language Settings (11)
        </button>
      </div>

      {/* Profile */}
      {mode === 'profile' && (
        <div className="max-w-2xl rounded-2xl border border-white/10 bg-[#0C0C14] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-300">
                <UserCircle className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  {sessionUser ? sessionUser.displayName : 'Guest Learner Session'}
                </h2>
                <p className="text-xs text-slate-400">
                  {sessionUser
                    ? `${sessionUser.email ?? 'Signed in with Google'} · ${
                        sessionUser.isAdmin ? 'Administrator' : 'Student'
                      }`
                    : 'Not signed in — history is saved in this browser only.'}
                </p>
              </div>
            </div>

            {sessionUser ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
              >
                Open Sign-In Portal
              </button>
            )}
          </div>

          {sessionUser?.isAdmin && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs">
              <div className="flex items-center gap-2 text-emerald-200">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>You have Administrator access to manage samples and learner records.</span>
              </div>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500 cursor-pointer"
              >
                Open Admin Console
              </button>
            </div>
          )}

          <div className="border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-slate-400">
            Authentication uses Firebase Google Sign-In. API keys stay strictly on the server
            and are never exposed to executed code or browser storage.
          </div>
        </div>
      )}

      {/* Preferences */}
      {mode === 'preferences' && (
        <div className="max-w-2xl rounded-2xl border border-white/10 bg-[#0C0C14] p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Default Programming Language</h3>
              <p className="text-xs text-slate-400">
                Pre-selected when starting a fresh FIXORA session.
              </p>
            </div>
            <LanguageSelect
              value={preferences.defaultLanguage}
              onChange={(lang) => onUpdatePreferences({ defaultLanguage: lang })}
              runtimeMap={runtimeMap}
              ariaLabel="Default programming language"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
            <div>
              <h3 className="text-sm font-semibold text-white">Default Fix Mode</h3>
              <p className="text-xs text-slate-400">
                Choose Beginner Mode (simple, readable) or Smart Mode (idiomatic, concise).
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#07070D] p-1">
              {(['beginner', 'smart'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onUpdatePreferences({ defaultFixMode: m })}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                    preferences.defaultFixMode === m
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
            <div>
              <h3 className="text-sm font-semibold text-white">Editor Font Size</h3>
              <p className="text-xs text-slate-400">
                Applies immediately to the code studio editor.
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#07070D] p-1">
              {([12, 13, 14, 15] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onUpdatePreferences({ editorFontSize: size })}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold tabular-nums cursor-pointer ${
                    preferences.editorFontSize === size
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {size}px
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-white/[0.06] pt-5 text-xs text-slate-300">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span>Trim trailing whitespace in Expected vs Actual Output comparison</span>
              <input
                type="checkbox"
                checked={preferences.trimOutputWhitespace}
                onChange={(e) => onUpdatePreferences({ trimOutputWhitespace: e.target.checked })}
                className="h-4 w-4 accent-violet-500"
              />
            </label>
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span>Ignore letter casing when comparing output by default</span>
              <input
                type="checkbox"
                checked={preferences.caseInsensitiveCompare}
                onChange={(e) => onUpdatePreferences({ caseInsensitiveCompare: e.target.checked })}
                className="h-4 w-4 accent-violet-500"
              />
            </label>
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span>Save execution runs &amp; traces to local browser history</span>
              <input
                type="checkbox"
                checked={preferences.saveExecutionHistory}
                onChange={(e) => onUpdatePreferences({ saveExecutionHistory: e.target.checked })}
                className="h-4 w-4 accent-violet-500"
              />
            </label>
          </div>
        </div>
      )}

      {/* Language Settings & Runtime Availability */}
      {mode === 'languages' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              All 11 languages support AI explanation, debugging, correction, optimization,
              Concept Tutor, and AI Mentor. Direct execution runs only when the compiler or
              interpreter is installed on the server.
            </p>
            <button
              type="button"
              onClick={onRefreshRuntimes}
              disabled={loadingRuntimes}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/[0.09] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingRuntimes ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh Runtimes
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0C0C14]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-slate-500">
                  <th className="px-4 py-3 font-medium">Language</th>
                  <th className="px-4 py-3 font-medium">Ext</th>
                  <th className="px-4 py-3 font-medium">Indent</th>
                  <th className="px-4 py-3 font-medium">Command</th>
                  <th className="px-4 py-3 font-medium">Execution Status</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {LANGUAGE_CONFIGS.map((cfg) => {
                  const rt = runtimeMap[cfg.id];
                  const isDefault = preferences.defaultLanguage === cfg.id;
                  return (
                    <tr key={cfg.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-2 font-semibold text-white">
                          <LanguageIcon language={cfg.id} className="h-4.5 w-4.5" />
                          {cfg.name}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-300">{cfg.extension}</td>
                      <td className="px-4 py-3 font-mono text-slate-400 tabular-nums">
                        {cfg.indentSize} spaces
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                        {cfg.commandLabel}
                      </td>
                      <td className="px-4 py-3">
                        {!rt ? (
                          <span className="text-slate-500">Checking...</span>
                        ) : rt.available ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Ready ({rt.version ?? 'installed'})
                          </span>
                        ) : rt.executable ? (
                          <span className="inline-flex items-center gap-1.5 text-amber-300">
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Not installed locally
                          </span>
                        ) : (
                          <span className="text-slate-400">AI analysis only</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => onUpdatePreferences({ defaultLanguage: cfg.id })}
                          className={`text-[11px] font-medium cursor-pointer ${
                            isDefault ? 'text-emerald-400' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {isDefault ? 'Default' : 'Set Default'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenLanguageInStudio(cfg.id)}
                          className="text-[11px] font-semibold text-violet-300 hover:text-white cursor-pointer"
                        >
                          Open
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
