import React, { useEffect } from 'react';
import {
  BookOpen,
  Bookmark,
  Bug,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  FlaskConical,
  Gauge,
  GitCompareArrows,
  History,
  Home,
  Languages,
  LayoutGrid,
  Lightbulb,
  MessageSquare,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  UserCircle,
  Wrench,
  X,
} from 'lucide-react';
import type { AuthSessionUser } from '../shared/auth.ts';

export type QuickActionId =
  | 'home'
  | 'languages'
  | 'assistant'
  | 'debugger'
  | 'explanation'
  | 'correction'
  | 'optimization'
  | 'samples'
  | 'visualizer'
  | 'output-compare'
  | 'test-runner'
  | 'concept-tutor'
  | 'mentor'
  | 'history-analysis'
  | 'saved-code'
  | 'profile'
  | 'admin';

interface QuickTaskbarProps {
  activeAction: QuickActionId;
  drawerOpen: boolean;
  dockMinimized: boolean;
  sessionUser: AuthSessionUser | null;
  issueCount: number;
  onAction: (action: QuickActionId) => void;
  onCloseDrawer: () => void;
  onOpenDrawer: () => void;
  onToggleDockMinimized: () => void;
}

const DRAWER_GROUPS: ReadonlyArray<{
  heading: string;
  items: ReadonlyArray<{
    id: QuickActionId;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }>;
}> = [
  {
    heading: 'MAIN',
    items: [
      { id: 'home', label: 'Home', Icon: Home },
      { id: 'assistant', label: 'AI Code Assistant', Icon: Sparkles },
      { id: 'debugger', label: 'AI Debugger', Icon: Bug },
    ],
  },
  {
    heading: 'CODING TOOLS',
    items: [
      { id: 'explanation', label: 'Code Explanation', Icon: Lightbulb },
      { id: 'correction', label: 'Code Correction', Icon: Wrench },
      { id: 'optimization', label: 'Code Optimization', Icon: Gauge },
      { id: 'samples', label: 'Code Samples', Icon: Code2 },
      { id: 'languages', label: 'All 11 Languages', Icon: Languages },
    ],
  },
  {
    heading: 'EXECUTION TOOLS',
    items: [
      { id: 'visualizer', label: 'Visual Code Execution', Icon: PlayCircle },
      { id: 'output-compare', label: 'Expected vs Actual Output', Icon: GitCompareArrows },
      { id: 'test-runner', label: 'Test Case Runner', Icon: FlaskConical },
    ],
  },
  {
    heading: 'LEARNING CENTER',
    items: [
      { id: 'concept-tutor', label: 'Concept Tutor', Icon: BookOpen },
      { id: 'mentor', label: 'AI Coding Mentor', Icon: MessageSquare },
    ],
  },
  {
    heading: 'HISTORY & ACCOUNT',
    items: [
      { id: 'history-analysis', label: 'Recent Analysis', Icon: Clock },
      { id: 'saved-code', label: 'Saved Code', Icon: Bookmark },
      { id: 'profile', label: 'Account / Sign In', Icon: UserCircle },
    ],
  },
];

const DOCK_ITEMS: ReadonlyArray<{
  id: QuickActionId;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'languages', label: 'Languages', Icon: Languages },
  { id: 'explanation', label: 'Explain', Icon: Lightbulb },
  { id: 'debugger', label: 'Debug', Icon: Bug },
  { id: 'correction', label: 'Fix', Icon: Wrench },
  { id: 'optimization', label: 'Optimize', Icon: Gauge },
  { id: 'visualizer', label: 'Visualize', Icon: PlayCircle },
  { id: 'output-compare', label: 'Compare', Icon: GitCompareArrows },
  { id: 'test-runner', label: 'Tests', Icon: FlaskConical },
  { id: 'concept-tutor', label: 'Tutor', Icon: BookOpen },
  { id: 'mentor', label: 'Mentor', Icon: MessageSquare },
  { id: 'samples', label: 'Samples', Icon: Code2 },
];

export const QuickTaskbar: React.FC<QuickTaskbarProps> = ({
  activeAction,
  drawerOpen,
  dockMinimized,
  sessionUser,
  issueCount,
  onAction,
  onCloseDrawer,
  onOpenDrawer,
  onToggleDockMinimized,
}) => {
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, onCloseDrawer]);

  const handleSelect = (id: QuickActionId) => {
    onAction(id);
    onCloseDrawer();
  };

  return (
    <>
      {/* Overlay Slide-Out Taskbar Drawer (Never pushes or alters the Home page layout) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="FIXORA quick-access taskbar"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={onCloseDrawer}
            aria-hidden="true"
          />

          <aside className="fixed inset-y-0 left-0 z-50 flex w-[272px] max-w-[85vw] flex-col border-r border-white/12 bg-[#08080F] shadow-2xl">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.08] px-4">
              <div className="flex items-center gap-2.5">
                <History className="h-4 w-4 text-violet-300" aria-hidden="true" />
                <span className="font-display text-sm font-bold tracking-[0.04em] text-white">
                  Quick Taskbar
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseDrawer}
                aria-label="Close taskbar"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Quick-access taskbar navigation"
              className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
            >
              {DRAWER_GROUPS.map((group) => (
                <div key={group.heading}>
                  <div className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-[0.16em] text-slate-500">
                    {group.heading}
                  </div>
                  <ul className="space-y-0.5">
                    {group.items.map(({ id, label, Icon }) => {
                      const isActive = activeAction === id;
                      const showCount = id === 'debugger' && issueCount > 0;
                      return (
                        <li key={id}>
                          <button
                            type="button"
                            onClick={() => handleSelect(id)}
                            className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-violet-600/20 text-white font-semibold'
                                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <Icon
                                className={`h-4 w-4 shrink-0 ${
                                  isActive ? 'text-violet-300' : 'text-slate-500'
                                }`}
                                aria-hidden="true"
                              />
                              <span className="truncate">{label}</span>
                            </span>
                            {showCount && (
                              <span className="font-mono text-[11px] font-semibold text-rose-400 tabular-nums">
                                {issueCount}
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                    {group.heading === 'HISTORY & ACCOUNT' && sessionUser?.isAdmin && (
                      <li>
                        <button
                          type="button"
                          onClick={() => handleSelect('admin')}
                          className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                            activeAction === 'admin'
                              ? 'bg-violet-600/20 text-white font-semibold'
                              : 'text-emerald-300/90 hover:bg-emerald-500/10 hover:text-emerald-200'
                          }`}
                        >
                          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Admin Console</span>
                        </button>
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </nav>

            <div className="shrink-0 border-t border-white/[0.08] p-3">
              <button
                type="button"
                onClick={() => handleSelect('profile')}
                className="flex w-full items-center gap-2.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-left transition-colors hover:border-violet-500/40 hover:bg-violet-500/10 cursor-pointer"
              >
                <UserCircle className="h-5 w-5 shrink-0 text-violet-300" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-white">
                    {sessionUser ? sessionUser.displayName : 'Guest Learner'}
                  </div>
                  <div className="truncate text-[11px] text-slate-400">
                    {sessionUser ? (sessionUser.isAdmin ? 'Administrator' : 'Student') : 'Sign in'}
                  </div>
                </div>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Compact Floating Bottom Quick-Access Taskbar (Desktop & Mobile) */}
      <div className="fixed bottom-4 left-1/2 z-30 max-w-[calc(100vw-1.5rem)] -translate-x-1/2">
        {dockMinimized ? (
          <button
            type="button"
            onClick={onToggleDockMinimized}
            aria-label="Show quick taskbar"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0B14]/92 px-3.5 py-2 text-xs font-semibold text-slate-200 shadow-[0_12px_40px_-8px_rgba(0,0,0,0.85)] backdrop-blur-md transition-colors hover:border-violet-400/50 hover:text-white cursor-pointer"
          >
            <ChevronUp className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
            Taskbar
          </button>
        ) : (
          <nav
            aria-label="Quick taskbar dock"
            className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-white/12 bg-[#0B0B14]/90 px-2 py-1.5 shadow-[0_18px_50px_-10px_rgba(0,0,0,0.9),0_0_30px_-12px_rgba(124,58,237,0.4)] backdrop-blur-md"
          >
            <button
              type="button"
              onClick={onOpenDrawer}
              title="Open full taskbar"
              aria-label="Open full taskbar"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-violet-300 transition-colors hover:bg-violet-500/15 hover:text-white cursor-pointer"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">All</span>
            </button>

            <span aria-hidden="true" className="mx-0.5 h-5 w-px shrink-0 bg-white/10" />

            {DOCK_ITEMS.map(({ id, label, Icon }) => {
              const isActive = activeAction === id;
              const showCount = id === 'debugger' && issueCount > 0;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onAction(id)}
                  title={label}
                  aria-label={label}
                  className={`group relative inline-flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-violet-600/25 text-white'
                      : 'text-slate-400 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-violet-300' : 'text-slate-400 group-hover:text-white'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="hidden xl:inline whitespace-nowrap">{label}</span>
                  {showCount && (
                    <span className="font-mono text-[10px] font-bold text-rose-400 tabular-nums">
                      {issueCount}
                    </span>
                  )}
                </button>
              );
            })}

            <span aria-hidden="true" className="mx-0.5 h-5 w-px shrink-0 bg-white/10" />

            <button
              type="button"
              onClick={onToggleDockMinimized}
              title="Minimize taskbar"
              aria-label="Minimize taskbar"
              className="inline-flex shrink-0 items-center justify-center rounded-xl p-1.5 text-slate-500 transition-colors hover:bg-white/[0.08] hover:text-slate-200 cursor-pointer"
            >
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        )}
      </div>
    </>
  );
};
