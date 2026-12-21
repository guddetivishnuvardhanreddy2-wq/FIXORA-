import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Bug,
  FlaskConical,
  Gauge,
  GitCompareArrows,
  Lightbulb,
  MessageSquare,
  PlayCircle,
  Wrench,
  X,
} from 'lucide-react';
import { AboutSection } from './components/AboutSection.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { CinematicBackground } from './components/CinematicBackground.tsx';
import { CodeEditor } from './components/CodeEditor.tsx';
import { ConceptTutorPanel } from './components/ConceptTutorPanel.tsx';
import { DebugPanel } from './components/DebugPanel.tsx';
import { ExplanationPanel } from './components/ExplanationPanel.tsx';
import { FixCodePanel } from './components/FixCodePanel.tsx';
import { Header, type ActiveNavSection } from './components/Header.tsx';
import { HeroCodeVisual } from './components/HeroCodeVisual.tsx';
import { LanguageLogos } from './components/LanguageLogos.tsx';
import { MentorChatPanel } from './components/MentorChatPanel.tsx';
import { OptimizePanel } from './components/OptimizePanel.tsx';
import { OutputCompareView } from './components/OutputCompareView.tsx';
import { QuickTaskbar, type QuickActionId } from './components/QuickTaskbar.tsx';
import { RevealSection } from './components/RevealSection.tsx';
import { SampleModal } from './components/SampleModal.tsx';
import { TestCaseRunnerView } from './components/TestCaseRunnerView.tsx';
import { VisualExecutionSection } from './components/VisualExecutionSection.tsx';
import {
  auth,
  signInWithGooglePopup,
  signOutFirebase,
  testConnection,
} from './lib/firebase.ts';
import {
  fetchLanguageRuntimes,
  requestCompareOutput,
  requestConceptExplanation,
  requestDebugCode,
  requestExplainCode,
  requestFixCode,
  requestMentorChat,
  requestOptimizeCode,
  requestRunTestCases,
  requestVisualizeCode,
} from './services/api.ts';
import {
  deleteCloudSnippet,
  fetchCuratedSamples,
  fetchUserSnippets,
  saveSnippetToCloud,
  syncUserSession,
  type CloudSavedSnippet,
} from './services/firestore.ts';
import {
  evaluatePortalEntry,
  type AuthSessionUser,
  type PortalMode,
} from './shared/auth.ts';
import { CODE_SAMPLES, type CodeSample } from './shared/samples.ts';
import type {
  ChatMessage,
  CodeAnalysisResult,
  ConceptTutorResult,
  DebugAnalysisResult,
  ExecutionTraceResult,
  FixCodeResult,
  FixMode,
  LanguageRuntimeInfo,
  OptimizeCodeResult,
  OutputCompareResult,
  SavedHistoryEntry,
  SupportedLanguage,
  TestCaseInput,
  TestCaseRunResult,
  UserPreferences,
} from './shared/types.ts';

type StudioTab = 'explain' | 'debug' | 'fix' | 'optimize' | 'concept' | 'chat';
type ExecutionToolTab = 'compare' | 'tests';

const HISTORY_STORAGE_KEY = 'fixora_recent_history_v1';
const PREFS_STORAGE_KEY = 'fixora_preferences_v1';

const DEFAULT_PREFERENCES: UserPreferences = {
  defaultLanguage: 'Python',
  defaultFixMode: 'beginner',
  editorFontSize: 13,
  trimOutputWhitespace: true,
  caseInsensitiveCompare: false,
  saveExecutionHistory: true,
};

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveNavSection>('home');
  const [activeQuickAction, setActiveQuickAction] = useState<QuickActionId>('home');
  const [taskbarDrawerOpen, setTaskbarDrawerOpen] = useState(false);
  const [dockMinimized, setDockMinimized] = useState<boolean>(() => {
    try {
      return localStorage.getItem('fixora_dock_minimized_v1') === '1';
    } catch {
      return false;
    }
  });

  const [preferences] = useState<UserPreferences>(() => {
    try {
      const raw = localStorage.getItem(PREFS_STORAGE_KEY);
      if (!raw) return DEFAULT_PREFERENCES;
      const parsed = JSON.parse(raw) as Partial<UserPreferences>;
      return { ...DEFAULT_PREFERENCES, ...parsed };
    } catch {
      return DEFAULT_PREFERENCES;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [portalMode, setPortalMode] = useState<PortalMode>('user');
  const [sessionUser, setSessionUser] = useState<AuthSessionUser | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [code, setCode] = useState<string>(() => {
    const initial = CODE_SAMPLES.find((s) => s.language === preferences.defaultLanguage);
    return initial?.code ?? CODE_SAMPLES[0].code;
  });
  const [language, setLanguage] = useState<SupportedLanguage>(preferences.defaultLanguage);
  const [studioTab, setStudioTab] = useState<StudioTab>('explain');
  const [executionToolTab, setExecutionToolTab] = useState<ExecutionToolTab>('compare');
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);

  const [runtimes, setRuntimes] = useState<LanguageRuntimeInfo[]>([]);

  const [analysis, setAnalysis] = useState<CodeAnalysisResult | null>(null);
  const [debugResult, setDebugResult] = useState<DebugAnalysisResult | null>(null);
  const [fixResult, setFixResult] = useState<FixCodeResult | null>(null);
  const [fixMode, setFixMode] = useState<FixMode>(preferences.defaultFixMode);
  const [optimizeResult, setOptimizeResult] = useState<OptimizeCodeResult | null>(null);
  const [conceptResult, setConceptResult] = useState<ConceptTutorResult | null>(null);
  const [traceResult, setTraceResult] = useState<ExecutionTraceResult | null>(null);
  const [compareResult, setCompareResult] = useState<OutputCompareResult | null>(null);
  const [testResult, setTestResult] = useState<TestCaseRunResult | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const [cloudSnippets, setCloudSnippets] = useState<CloudSavedSnippet[]>([]);
  const [loadingCloudSnippets, setLoadingCloudSnippets] = useState(false);
  const [isSavingCloud, setIsSavingCloud] = useState(false);
  const [isSavedCloud, setIsSavedCloud] = useState(false);
  const [customSamples, setCustomSamples] = useState<CodeSample[]>([]);

  const [loadingExplain, setLoadingExplain] = useState(false);
  const [loadingDebug, setLoadingDebug] = useState(false);
  const [loadingFix, setLoadingFix] = useState(false);
  const [loadingOptimize, setLoadingOptimize] = useState(false);
  const [loadingConcept, setLoadingConcept] = useState(false);
  const [loadingVisualize, setLoadingVisualize] = useState(false);
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [loadingTests, setLoadingTests] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);

  const [traceError, setTraceError] = useState<string | null>(null);
  const [compareError, setCompareError] = useState<string | null>(null);
  const [testError, setTestError] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [history, setHistory] = useState<SavedHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!saved) return [];
      const parsed: unknown = JSON.parse(saved);
      return Array.isArray(parsed) ? (parsed as SavedHistoryEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore quota errors
    }
  }, [history]);

  const scrollToElement = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleNavigate = useCallback(
    (section: ActiveNavSection) => {
      setActiveSection(section);
      setErrorBanner(null);
      if (section === 'admin') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      requestAnimationFrame(() => {
        if (section === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (section === 'features') {
          scrollToElement('features-section');
        } else if (section === 'how-it-works') {
          scrollToElement('how-it-works-section');
        } else if (section === 'about') {
          scrollToElement('about-section');
        }
      });
    },
    [scrollToElement]
  );

  // Load real server runtime availability
  useEffect(() => {
    fetchLanguageRuntimes(false)
      .then((list) => setRuntimes(list))
      .catch(() => {
        // Leave empty if offline; components fall back to config metadata
      });
  }, []);

  const runtimeMap = useMemo(() => {
    const map: Partial<Record<SupportedLanguage, LanguageRuntimeInfo>> = {};
    for (const rt of runtimes) {
      map[rt.language] = rt;
    }
    return map;
  }, [runtimes]);

  const loadUserCloudData = useCallback(async (uid: string) => {
    setLoadingCloudSnippets(true);
    try {
      const [snippets, curated] = await Promise.all([
        fetchUserSnippets(uid),
        fetchCuratedSamples(),
      ]);
      setCloudSnippets(snippets);
      setCustomSamples(
        curated.map((c) => ({
          id: `cloud-${c.id}`,
          title: c.title,
          language: c.language,
          category: c.category,
          description: c.description,
          code: c.code,
        }))
      );
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Unable to sync cloud snippets.'
      );
    } finally {
      setLoadingCloudSnippets(false);
    }
  }, []);

  const refreshCuratedSamples = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      const curated = await fetchCuratedSamples();
      setCustomSamples(
        curated.map((c) => ({
          id: `cloud-${c.id}`,
          title: c.title,
          language: c.language,
          category: c.category,
          description: c.description,
          code: c.code,
        }))
      );
    } catch {
      // Ignore transient refresh failures
    }
  }, []);

  const isSigningInRef = React.useRef(false);
  isSigningInRef.current = isSigningIn;

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setSessionUser(null);
        setCloudSnippets([]);
        setCustomSamples([]);
        return;
      }

      try {
        const synced = await syncUserSession(firebaseUser);
        setSessionUser(synced);
        if (!isSigningInRef.current) {
          setAuthError(null);
        }
        await loadUserCloudData(synced.uid);
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : 'Unable to finish Google Sign-In.'
        );
      }
    });

    return () => unsubscribe();
  }, [loadUserCloudData]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      const credential = await signInWithGooglePopup();
      const synced = await syncUserSession(credential.user);
      setSessionUser(synced);
      await loadUserCloudData(synced.uid);

      const portalCheck = evaluatePortalEntry(portalMode, synced.isAdmin);
      if (!portalCheck.allowed) {
        setAuthError(portalCheck.reason || 'Admin authorization required.');
        return;
      }

      setIsAuthModalOpen(false);
      if (portalMode === 'admin' && synced.isAdmin) {
        setActiveSection('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setActiveSection('home');
        requestAnimationFrame(() => scrollToElement('workbench-section'));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Sign-in popup was closed before completing login.');
      } else {
        setAuthError(msg);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutFirebase();
      setSessionUser(null);
      setCloudSnippets([]);
      setAuthError(null);
      setActiveSection('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Sign out failed.');
    }
  };

  const resetDerivedResults = () => {
    setAnalysis(null);
    setDebugResult(null);
    setFixResult(null);
    setOptimizeResult(null);
    setTraceResult(null);
    setCompareResult(null);
    setTestResult(null);
    setTraceError(null);
    setCompareError(null);
    setTestError(null);
    setActiveLine(null);
    setIsSavedCloud(false);
  };

  const handleSelectLanguageSmart = (nextLang: SupportedLanguage, loadSampleIfUnedited = false) => {
    setLanguage(nextLang);
    const isUneditedBuiltIn = CODE_SAMPLES.some((s) => s.code === code);
    if (loadSampleIfUnedited && (!code.trim() || isUneditedBuiltIn)) {
      const matching = CODE_SAMPLES.find((s) => s.language === nextLang);
      if (matching) {
        setCode(matching.code);
      }
    }
    resetDerivedResults();
    setErrorBanner(null);
  };

  const errorLines = useMemo(() => {
    const sourceIssues = debugResult ? debugResult.issues : analysis?.issues ?? [];
    return sourceIssues
      .filter((issue) => issue.severity === 'Error' && issue.line_number !== null)
      .map((issue) => issue.line_number as number);
  }, [debugResult, analysis]);

  const issueCount = useMemo(() => {
    if (debugResult) return debugResult.issues.length;
    return analysis?.issues.length ?? 0;
  }, [debugResult, analysis]);

  const validateNonEmptyEditor = (): boolean => {
    if (!code.trim()) {
      setErrorBanner(
        'Your code editor is empty. Type or paste code, or open Code Samples to try a demo.'
      );
      return false;
    }
    setErrorBanner(null);
    return true;
  };

  const saveToHistory = (
    snippetCode: string,
    snippetLang: SupportedLanguage,
    result: CodeAnalysisResult
  ) => {
    const entry: SavedHistoryEntry = {
      id: `${Date.now()}`,
      language: snippetLang,
      code: snippetCode,
      overview: result.program_overview,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      analysis: result,
    };
    setHistory((prev) => [entry, ...prev.filter((item) => item.code !== snippetCode)].slice(0, 12));
  };

  const handleExplainOrAnalyze = async () => {
    if (!validateNonEmptyEditor()) return;
    setStudioTab('explain');
    setLoadingExplain(true);
    setActiveLine(null);
    setIsSavedCloud(false);
    try {
      const result = await requestExplainCode(code, language);
      setAnalysis(result);
      setDebugResult(null);
      saveToHistory(code, language, result);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to explain code.');
    } finally {
      setLoadingExplain(false);
    }
  };

  const handleRunDebug = async () => {
    if (!validateNonEmptyEditor()) return;
    setStudioTab('debug');
    setLoadingDebug(true);
    setActiveLine(null);
    try {
      const result = await requestDebugCode(code, language);
      setDebugResult(result);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to debug code.');
    } finally {
      setLoadingDebug(false);
    }
  };

  const handleRunFix = async (requestedMode: FixMode = fixMode) => {
    if (!validateNonEmptyEditor()) return;
    setStudioTab('fix');
    setLoadingFix(true);
    try {
      const result = await requestFixCode(code, language, requestedMode);
      setFixResult(result);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to fix code.');
    } finally {
      setLoadingFix(false);
    }
  };

  const handleRunOptimize = async () => {
    if (!validateNonEmptyEditor()) return;
    setStudioTab('optimize');
    setLoadingOptimize(true);
    try {
      const result = await requestOptimizeCode(code, language);
      setOptimizeResult(result);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to optimize code.');
    } finally {
      setLoadingOptimize(false);
    }
  };

  const handleRunVisualize = async () => {
    if (!code.trim()) {
      setTraceError('Enter or select code first before generating a visual trace.');
      scrollToElement('how-it-works-section');
      return;
    }
    setTraceError(null);
    setLoadingVisualize(true);
    scrollToElement('how-it-works-section');
    try {
      const result = await requestVisualizeCode(code, language);
      setTraceResult(result);
    } catch (err) {
      setTraceError(
        err instanceof Error ? err.message : 'Failed to generate visual execution trace.'
      );
    } finally {
      setLoadingVisualize(false);
    }
  };

  const handleRunCompare = async (payload: {
    stdin: string;
    expectedOutput: string;
    trimWhitespace: boolean;
    caseInsensitive: boolean;
  }) => {
    setCompareError(null);
    setLoadingCompare(true);
    try {
      const res = await requestCompareOutput(code, language, payload.stdin, payload.expectedOutput, {
        trimWhitespace: payload.trimWhitespace,
        caseInsensitive: payload.caseInsensitive,
      });
      setCompareResult(res);
    } catch (err) {
      setCompareError(err instanceof Error ? err.message : 'Failed to execute comparison.');
    } finally {
      setLoadingCompare(false);
    }
  };

  const handleRunTestCases = async (
    testCases: TestCaseInput[],
    options: { trimWhitespace: boolean; caseInsensitive: boolean }
  ) => {
    setTestError(null);
    setLoadingTests(true);
    try {
      const res = await requestRunTestCases(code, language, testCases, options);
      setTestResult(res);
    } catch (err) {
      setTestError(err instanceof Error ? err.message : 'Failed to run test cases.');
    } finally {
      setLoadingTests(false);
    }
  };

  const handleAskConcept = async (topic: string) => {
    setErrorBanner(null);
    setStudioTab('concept');
    setLoadingConcept(true);
    try {
      const result = await requestConceptExplanation(topic, language, code);
      setConceptResult(result);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to load concept lesson.');
    } finally {
      setLoadingConcept(false);
    }
  };

  const handleSendChat = async (question: string) => {
    setErrorBanner(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: question,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setLoadingChat(true);
    try {
      const apiMessages = chatMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await requestMentorChat(code, language, apiMessages, question);
      const assistantMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        related_lines: res.related_lines,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages([...nextHistory, assistantMsg]);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to reach AI Mentor.');
    } finally {
      setLoadingChat(false);
    }
  };

  const handleSaveAnalysisToCloud = async () => {
    if (!sessionUser || !analysis) return;
    setIsSavingCloud(true);
    setErrorBanner(null);
    try {
      const firstLine = code.trim().split('\n')[0]?.slice(0, 50) || `${language} Snippet`;
      await saveSnippetToCloud({
        language,
        title: `${language}: ${firstLine}`,
        code,
        overview: analysis.program_overview,
        expectedOutput: analysis.expected_output || '',
        issuesCount: analysis.issues.length,
      });
      setIsSavedCloud(true);
      await loadUserCloudData(sessionUser.uid);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not save snippet to cloud.');
    } finally {
      setIsSavingCloud(false);
    }
  };

  const handleDeleteCloudSnippet = async (snippetId: string) => {
    if (!sessionUser) return;
    try {
      await deleteCloudSnippet(snippetId);
      setCloudSnippets((prev) => prev.filter((item) => item.id !== snippetId));
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not delete saved snippet.');
    }
  };

  const handleApplyToEditor = (updatedCode: string) => {
    setCode(updatedCode);
    resetDerivedResults();
  };

  const handleSelectSample = (sample: CodeSample) => {
    setCode(sample.code);
    setLanguage(sample.language);
    resetDerivedResults();
    setErrorBanner(null);
    setActiveSection('home');
    requestAnimationFrame(() => scrollToElement('workbench-section'));
  };

  const handleToggleDockMinimized = () => {
    setDockMinimized((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('fixora_dock_minimized_v1', next ? '1' : '0');
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  const handleQuickAction = (action: QuickActionId) => {
    setActiveQuickAction(action);
    setErrorBanner(null);

    if (action === 'samples') {
      setIsSampleModalOpen(true);
      return;
    }
    if (action === 'profile') {
      setPortalMode('user');
      setAuthError(null);
      setIsAuthModalOpen(true);
      return;
    }
    if (action === 'admin') {
      handleNavigate('admin');
      return;
    }

    const goHomeThen = (targetId?: string) => {
      if (activeSection !== 'home') {
        setActiveSection('home');
      }
      requestAnimationFrame(() => {
        if (!targetId) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          scrollToElement(targetId);
        }
      });
    };

    switch (action) {
      case 'home':
        goHomeThen();
        break;
      case 'languages':
        goHomeThen('features-section');
        break;
      case 'assistant':
      case 'explanation':
        setStudioTab('explain');
        goHomeThen('workbench-section');
        break;
      case 'debugger':
        setStudioTab('debug');
        goHomeThen('workbench-section');
        break;
      case 'correction':
        setStudioTab('fix');
        goHomeThen('workbench-section');
        break;
      case 'optimization':
        setStudioTab('optimize');
        goHomeThen('workbench-section');
        break;
      case 'concept-tutor':
        setStudioTab('concept');
        goHomeThen('workbench-section');
        break;
      case 'mentor':
        setStudioTab('chat');
        goHomeThen('workbench-section');
        break;
      case 'visualizer':
        goHomeThen('how-it-works-section');
        break;
      case 'output-compare':
        setExecutionToolTab('compare');
        goHomeThen('execution-tools-section');
        break;
      case 'test-runner':
        setExecutionToolTab('tests');
        goHomeThen('execution-tools-section');
        break;
      case 'history-analysis':
      case 'saved-code':
        goHomeThen('about-section');
        break;
    }
  };

  const allSamples = useMemo(() => [...customSamples, ...CODE_SAMPLES], [customSamples]);

  const loadingAction = loadingExplain
    ? 'explain'
    : loadingDebug
    ? 'debug'
    : loadingFix
    ? 'fix'
    : loadingOptimize
    ? 'optimize'
    : null;

  const studioTabs: Array<{
    id: StudioTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    { id: 'explain', label: 'Explain', Icon: Lightbulb },
    { id: 'debug', label: 'Debug', Icon: Bug, count: issueCount },
    { id: 'fix', label: 'Fix', Icon: Wrench },
    { id: 'optimize', label: 'Optimize', Icon: Gauge },
    { id: 'concept', label: 'Tutor', Icon: BookOpen },
    { id: 'chat', label: 'Mentor', Icon: MessageSquare },
  ];

  return (
    <div id="home" className="relative min-h-screen overflow-x-clip bg-[#06060A] text-slate-100">
      <CinematicBackground />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          activeSection={activeSection}
          sessionUser={sessionUser}
          onNavigate={handleNavigate}
          onOpenSignIn={() => {
            setPortalMode('user');
            setAuthError(null);
            setIsAuthModalOpen(true);
          }}
          onGetStarted={() => scrollToElement('workbench-section')}
          onSignOut={handleSignOut}
          onOpenTaskbar={() => setTaskbarDrawerOpen(true)}
        />

        {activeSection === 'admin' ? (
          <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-10 sm:px-6">
            {sessionUser?.isAdmin ? (
              <AdminDashboard
                sessionUser={sessionUser}
                onSamplesUpdated={refreshCuratedSamples}
                onLoadCodeInWorkbench={(nextCode, nextLang) => {
                  setCode(nextCode);
                  setLanguage(nextLang);
                  resetDerivedResults();
                  setActiveSection('home');
                  requestAnimationFrame(() => scrollToElement('workbench-section'));
                }}
              />
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#0C0C14] p-10 text-center">
                <h2 className="font-display text-lg font-bold text-white">
                  Administrator Access Required
                </h2>
                <p className="mt-2 text-xs text-slate-400">
                  Sign in with an authorized administrator account to open the Admin Console.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPortalMode('admin');
                    setAuthError(null);
                    setIsAuthModalOpen(true);
                  }}
                  className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
                >
                  Open Admin Sign-In
                </button>
              </div>
            )}
          </main>
        ) : (
          <main className="flex-1">
            {/* Hero Section */}
            <section className="mx-auto max-w-[1360px] px-4 pt-16 pb-16 text-center sm:px-6 sm:pt-24 sm:pb-24">
              <p className="text-[11px] font-semibold tracking-[0.22em] text-violet-300/90 uppercase">
                Introducing FIXORA — Your AI Coding Companion
              </p>

              <h1 className="mx-auto mt-5 max-w-4xl font-display text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl">
                Your Code.
                <br />
                <span className="bg-gradient-to-r from-violet-300 via-violet-400 to-sky-300 bg-clip-text text-transparent">
                  Understood. Perfected.
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
                Stop struggling with confusing code. Analyze, understand, debug, optimize, and
                verify your programs across 11 languages with an AI companion built for clarity.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToElement('workbench-section')}
                  className="group inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_32px_-6px_rgba(124,58,237,0.8)] transition-all hover:bg-violet-500 cursor-pointer"
                >
                  Start Coding
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToElement('features-section')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/[0.09] hover:text-white cursor-pointer"
                >
                  Explore Features
                </button>
              </div>

              <HeroCodeVisual onTryInStudio={() => scrollToElement('workbench-section')} />
            </section>

            {/* Supported Languages (All 11 Languages) */}
            <RevealSection
              id="features-section"
              aria-labelledby="languages-heading"
              className="mx-auto max-w-[1360px] border-t border-white/[0.08] px-4 py-14 sm:px-6"
            >
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-violet-300/85 uppercase">
                    11 Supported Languages
                  </p>
                  <h2
                    id="languages-heading"
                    className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl"
                  >
                    Pick any language to start coding
                  </h2>
                </div>
                <p className="max-w-md text-xs text-slate-400">
                  Syntax highlighting, AI debugging, optimization, tutor lessons, and honest live
                  runtime checks across Python, Java, C, C++, JavaScript, TypeScript, HTML, CSS,
                  PHP, Go, and Rust.
                </p>
              </div>

              <LanguageLogos
                activeLanguage={language}
                runtimeMap={runtimeMap}
                onSelectLanguage={(lang) => {
                  handleSelectLanguageSmart(lang, true);
                  scrollToElement('workbench-section');
                }}
              />
            </RevealSection>

            {/* Live AI Workbench */}
            <section
              id="workbench-section"
              aria-labelledby="workbench-heading"
              className="mx-auto max-w-[1360px] border-t border-white/[0.08] px-4 py-14 sm:px-6"
            >
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-violet-300/85 uppercase">
                    Live AI Studio
                  </p>
                  <h2
                    id="workbench-heading"
                    className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl"
                  >
                    Analyze, debug, fix, and optimize in one place
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRunVisualize}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/35 bg-violet-500/12 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/22 hover:text-white cursor-pointer"
                  >
                    <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Visual Execution
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExecutionToolTab('compare');
                      scrollToElement('execution-tools-section');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/[0.09] cursor-pointer"
                  >
                    <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                    Compare Output
                  </button>
                </div>
              </div>

              {errorBanner && (
                <div
                  role="alert"
                  className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-950/40 px-4 py-3 text-sm text-rose-200"
                >
                  <div className="flex items-center gap-2.5">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                    <span>{errorBanner}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setErrorBanner(null)}
                    aria-label="Dismiss error message"
                    className="rounded-md p-1 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
                <div className="xl:col-span-6">
                  <CodeEditor
                    code={code}
                    language={language}
                    activeLine={activeLine}
                    errorLines={errorLines}
                    isLoading={loadingExplain || loadingDebug || loadingFix || loadingOptimize}
                    loadingAction={loadingAction}
                    fontSize={preferences.editorFontSize}
                    runtimeMap={runtimeMap}
                    onCodeChange={(next) => {
                      setCode(next);
                      setTraceResult(null);
                      setTraceError(null);
                      setIsSavedCloud(false);
                      if (errorBanner) setErrorBanner(null);
                    }}
                    onLanguageChange={(nextLang) => handleSelectLanguageSmart(nextLang, false)}
                    onAnalyze={handleExplainOrAnalyze}
                    onExplain={handleExplainOrAnalyze}
                    onFix={() => handleRunFix(fixMode)}
                    onOpenConcept={() => setStudioTab('concept')}
                    onOpenSamples={() => setIsSampleModalOpen(true)}
                    onClear={() => {
                      setCode('');
                      resetDerivedResults();
                    }}
                  />
                </div>

                <section
                  aria-label="AI analysis and learning panel"
                  className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0B0B13] xl:col-span-6"
                >
                  <div
                    role="tablist"
                    aria-label="FIXORA tools"
                    className="flex flex-wrap items-center gap-1 border-b border-white/[0.08] bg-[#10101B] px-2.5 py-2.5"
                  >
                    {studioTabs.map(({ id, label, Icon, count }) => {
                      const isSelected = studioTab === id;
                      return (
                        <button
                          key={id}
                          role="tab"
                          type="button"
                          aria-selected={isSelected}
                          onClick={() => setStudioTab(id)}
                          className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-violet-600 text-white'
                              : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{label}</span>
                          {typeof count === 'number' && count > 0 && (
                            <span
                              className={`font-mono text-[11px] tabular-nums ${
                                isSelected ? 'text-rose-200' : 'text-rose-400'
                              }`}
                            >
                              ({count})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="min-h-[480px]">
                    {studioTab === 'explain' && (
                      <ExplanationPanel
                        analysis={analysis}
                        isLoading={loadingExplain}
                        activeLine={activeLine}
                        canSaveToCloud={Boolean(sessionUser)}
                        isSavingCloud={isSavingCloud}
                        isSavedCloud={isSavedCloud}
                        onSaveToCloud={handleSaveAnalysisToCloud}
                        onSelectLine={(line) => setActiveLine(line)}
                        onExplainConceptTopic={(topic) => handleAskConcept(topic)}
                        onAnalyze={handleExplainOrAnalyze}
                        onOpenSamples={() => setIsSampleModalOpen(true)}
                      />
                    )}

                    {studioTab === 'debug' && (
                      <DebugPanel
                        debugResult={debugResult}
                        fallbackIssues={analysis?.issues ?? []}
                        currentCode={code}
                        fallbackCorrectedCode={analysis?.corrected_code}
                        isLoading={loadingDebug}
                        onRunDebug={handleRunDebug}
                        onSelectLine={(line) => setActiveLine(line)}
                        onFixCode={() => handleRunFix(fixMode)}
                        onApplyFix={handleApplyToEditor}
                      />
                    )}

                    {studioTab === 'fix' && (
                      <FixCodePanel
                        fixResult={fixResult}
                        fixMode={fixMode}
                        isLoading={loadingFix}
                        onModeChange={(nextMode) => setFixMode(nextMode)}
                        onRunFix={(modeToRun) => handleRunFix(modeToRun)}
                        onApplyToEditor={handleApplyToEditor}
                      />
                    )}

                    {studioTab === 'optimize' && (
                      <OptimizePanel
                        optimizeResult={optimizeResult}
                        isLoading={loadingOptimize}
                        onRunOptimize={handleRunOptimize}
                        onApplyToEditor={handleApplyToEditor}
                      />
                    )}

                    {studioTab === 'concept' && (
                      <ConceptTutorPanel
                        language={language}
                        conceptResult={conceptResult}
                        isLoading={loadingConcept}
                        onAskConcept={handleAskConcept}
                        onLoadExampleToEditor={(exampleCode) => {
                          setCode(exampleCode);
                          resetDerivedResults();
                          setStudioTab('explain');
                        }}
                      />
                    )}

                    {studioTab === 'chat' && (
                      <MentorChatPanel
                        language={language}
                        hasCode={code.trim().length > 0}
                        messages={chatMessages}
                        isLoading={loadingChat}
                        onSendMessage={handleSendChat}
                        onClearChat={() => setChatMessages([])}
                        onSelectLine={(line) => setActiveLine(line)}
                      />
                    )}
                  </div>
                </section>
              </div>
            </section>

            {/* Visual Code Execution Section */}
            <VisualExecutionSection
              code={code}
              language={language}
              traceResult={traceResult}
              isLoading={loadingVisualize}
              error={traceError}
              samples={allSamples}
              onRunTrace={handleRunVisualize}
              onSelectSample={(sample) => {
                setCode(sample.code);
                setLanguage(sample.language);
                resetDerivedResults();
              }}
              onFocusEditorLine={(line) => setActiveLine(line)}
            />

            {/* Output Comparison & Test Case Runner Section */}
            <section
              id="execution-tools-section"
              aria-labelledby="execution-tools-heading"
              className="mx-auto max-w-[1360px] space-y-6 border-t border-white/[0.08] px-4 py-14 sm:px-6"
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-violet-300/85 uppercase">
                    Execution Verification
                  </p>
                  <h2
                    id="execution-tools-heading"
                    className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl"
                  >
                    Compare output &amp; run test cases
                  </h2>
                </div>

                <div
                  role="tablist"
                  aria-label="Execution verification tool"
                  className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0C0C14] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={executionToolTab === 'compare'}
                    onClick={() => setExecutionToolTab('compare')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      executionToolTab === 'compare'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                    Expected vs Actual Output
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={executionToolTab === 'tests'}
                    onClick={() => setExecutionToolTab('tests')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      executionToolTab === 'tests'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                    Test Case Runner
                  </button>
                </div>
              </div>

              {executionToolTab === 'compare' ? (
                <OutputCompareView
                  code={code}
                  language={language}
                  runtimeMap={runtimeMap}
                  preferences={preferences}
                  isLoading={loadingCompare}
                  compareResult={compareResult}
                  error={compareError}
                  onCodeChange={(next) => {
                    setCode(next);
                    setCompareResult(null);
                  }}
                  onLanguageChange={(nextLang) => handleSelectLanguageSmart(nextLang, true)}
                  onRunCompare={handleRunCompare}
                  onOpenAiDebug={() => {
                    setStudioTab('debug');
                    scrollToElement('workbench-section');
                  }}
                />
              ) : (
                <TestCaseRunnerView
                  code={code}
                  language={language}
                  runtimeMap={runtimeMap}
                  preferences={preferences}
                  isLoading={loadingTests}
                  testResult={testResult}
                  error={testError}
                  onCodeChange={(next) => {
                    setCode(next);
                    setTestResult(null);
                  }}
                  onLanguageChange={(nextLang) => handleSelectLanguageSmart(nextLang, true)}
                  onRunTests={handleRunTestCases}
                  onOpenAiDebug={() => {
                    setStudioTab('debug');
                    scrollToElement('workbench-section');
                  }}
                />
              )}
            </section>

            {/* About, Cloud Saved Snippets & Recent Browser Sessions */}
            <AboutSection
              isAuthenticated={Boolean(sessionUser)}
              cloudSnippets={cloudSnippets}
              loadingCloudSnippets={loadingCloudSnippets}
              onRestoreCloudSnippet={(snippet) => {
                setCode(snippet.code);
                setLanguage(snippet.language);
                resetDerivedResults();
                setIsSavedCloud(true);
                scrollToElement('workbench-section');
              }}
              onDeleteCloudSnippet={handleDeleteCloudSnippet}
              history={history}
              onRestoreHistory={(entry) => {
                setCode(entry.code);
                setLanguage(entry.language);
                setAnalysis(entry.analysis);
                setDebugResult(null);
                setFixResult(null);
                setOptimizeResult(null);
                setStudioTab('explain');
                scrollToElement('workbench-section');
              }}
              onClearHistory={() => setHistory([])}
              onOpenLogin={() => {
                setPortalMode('user');
                setAuthError(null);
                setIsAuthModalOpen(true);
              }}
            />
          </main>
        )}

        <footer
          className={`border-t border-white/[0.08] bg-[#06060A]/80 px-4 pt-5 text-center text-xs text-slate-500 ${
            dockMinimized ? 'pb-14' : 'pb-20'
          }`}
        >
          FIXORA — Find the bug. Fix the code. Own the logic.
        </footer>
      </div>

      <QuickTaskbar
        activeAction={activeQuickAction}
        drawerOpen={taskbarDrawerOpen}
        dockMinimized={dockMinimized}
        sessionUser={sessionUser}
        issueCount={issueCount}
        onAction={handleQuickAction}
        onOpenDrawer={() => setTaskbarDrawerOpen(true)}
        onCloseDrawer={() => setTaskbarDrawerOpen(false)}
        onToggleDockMinimized={handleToggleDockMinimized}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        portalMode={portalMode}
        onPortalModeChange={(mode) => {
          setPortalMode(mode);
          setAuthError(null);
        }}
        onSignInGoogle={handleGoogleSignIn}
        onContinueAsGuest={() => {
          setIsAuthModalOpen(false);
          setActiveSection('home');
          requestAnimationFrame(() => scrollToElement('workbench-section'));
        }}
        onEnterStudentWorkbench={() => {
          setAuthError(null);
          setIsAuthModalOpen(false);
          setActiveSection('home');
          requestAnimationFrame(() => scrollToElement('workbench-section'));
        }}
        onSignOut={handleSignOut}
        isSigningIn={isSigningIn}
        authError={authError}
        sessionUser={sessionUser}
      />

      <SampleModal
        isOpen={isSampleModalOpen}
        onClose={() => setIsSampleModalOpen(false)}
        onSelectSample={handleSelectSample}
        customSamples={customSamples}
      />
    </div>
  );
}
