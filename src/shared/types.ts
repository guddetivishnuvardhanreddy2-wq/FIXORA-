export const SUPPORTED_LANGUAGES = [
  'Python',
  'Java',
  'C',
  'C++',
  'JavaScript',
  'TypeScript',
  'HTML',
  'CSS',
  'PHP',
  'Go',
  'Rust',
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export type FixMode = 'beginner' | 'smart';

export type IssueSeverity = 'Error' | 'Warning' | 'Performance' | 'Unverified';

export interface LineExplanation {
  line_number: number;
  code: string;
  explanation: string;
  concept: string;
  analogy: string;
}

export interface CodeIssue {
  title: string;
  line_number: number | null;
  type: string;
  severity: IssueSeverity;
  description: string;
  why_it_happens: string;
  original_code: string;
  suggested_fix: string;
  reason: string;
  humor_note: string;
}

export interface CodeAnalysisResult {
  language: string;
  program_overview: string;
  line_explanations: LineExplanation[];
  issues: CodeIssue[];
  corrected_code: string;
  improvements: string[];
  concepts_used: string[];
  expected_output: string;
  beginner_summary: string;
  execution_note?: string;
}

export interface DebugAnalysisResult {
  language: string;
  is_valid_syntax: boolean;
  overall_status: 'clean' | 'warnings' | 'errors';
  summary: string;
  issues: CodeIssue[];
  original_code: string;
  corrected_code: string;
  execution_caveat: string;
  beginner_summary: string;
}

export type ExecutionEventType =
  | 'line'
  | 'call'
  | 'return'
  | 'condition'
  | 'loop'
  | 'output'
  | 'error'
  | 'finish';

export interface ExecutionVariable {
  name: string;
  value: string;
  type: string;
  previous_value?: string;
  changed?: boolean;
}

export interface ExecutionStep {
  step_number: number;
  line_number: number;
  event: ExecutionEventType;
  explanation: string;
  variables: ExecutionVariable[];
  output_delta: string;
  cumulative_output: string;
  call_stack: string[];
}

export interface ExecutionTraceResult {
  language: string;
  title: string;
  summary: string;
  completed: boolean;
  total_steps: number;
  steps: ExecutionStep[];
  final_output: string;
  execution_note: string;
}

export interface CodeModification {
  title: string;
  line_range: string;
  explanation: string;
}

export interface FixCodeResult {
  language: string;
  mode: FixMode;
  original_code: string;
  corrected_code: string;
  modifications: CodeModification[];
  summary: string;
  logic_preserved_note: string;
}

export interface OptimizationSuggestion {
  title: string;
  category: 'Performance' | 'Memory' | 'Readability' | 'Best Practice';
  line_range: string;
  impact: string;
  explanation: string;
}

export interface OptimizeCodeResult {
  language: string;
  original_code: string;
  optimized_code: string;
  summary: string;
  time_complexity_before: string;
  time_complexity_after: string;
  space_complexity_before: string;
  space_complexity_after: string;
  optimizations: OptimizationSuggestion[];
  behavior_preserved_note: string;
}

export interface ConceptLineBreakdown {
  line_number: number;
  code: string;
  explanation: string;
}

export interface ConceptTutorResult {
  topic: string;
  language: string;
  simple_explanation: string;
  analogy: string;
  code_example: string;
  line_by_line: ConceptLineBreakdown[];
  expected_output: string;
  recap: string;
  practice_question: {
    question: string;
    hint: string;
    answer: string;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  related_lines?: number[];
  timestamp: string;
}

export interface ChatApiResult {
  reply: string;
  related_lines: number[];
}

export type RuntimeStatus =
  | 'success'
  | 'compile_error'
  | 'runtime_error'
  | 'timeout'
  | 'unsupported';

export interface LanguageRuntimeInfo {
  language: SupportedLanguage;
  extension: string;
  executable: boolean;
  available: boolean;
  command: string;
  version: string | null;
  reason: string | null;
}

export interface ExecuteCodeResult {
  language: SupportedLanguage;
  supported: boolean;
  status: RuntimeStatus;
  stdout: string;
  stderr: string;
  exitCode: number | null;
  durationMs: number;
  truncated: boolean;
  message?: string;
}

export interface OutputDiffLine {
  lineNumber: number;
  expected: string | null;
  actual: string | null;
  match: boolean;
}

export interface OutputCompareResult extends ExecuteCodeResult {
  expectedOutput: string;
  matched: boolean | null;
  normalizedExpected: string;
  normalizedActual: string;
  diffLines: OutputDiffLine[];
}

export interface TestCaseInput {
  id: string;
  name: string;
  stdin: string;
  expectedOutput: string;
}

export interface TestCaseResultItem {
  id: string;
  name: string;
  stdin: string;
  expectedOutput: string;
  actualOutput: string;
  stderr: string;
  status: RuntimeStatus;
  passed: boolean;
  durationMs: number;
  truncated: boolean;
  message?: string;
}

export interface TestCaseRunResult {
  language: SupportedLanguage;
  supported: boolean;
  compileError: string | null;
  message?: string;
  totalCases: number;
  passedCount: number;
  failedCount: number;
  results: TestCaseResultItem[];
}

export interface SavedHistoryEntry {
  id: string;
  language: SupportedLanguage;
  code: string;
  overview: string;
  createdAt: string;
  analysis: CodeAnalysisResult;
}

export interface ExecutionHistoryEntry {
  id: string;
  language: SupportedLanguage;
  code: string;
  mode: 'compare' | 'tests' | 'visualize';
  status: RuntimeStatus | 'traced';
  stdoutPreview: string;
  durationMs: number;
  matched?: boolean | null;
  passedSummary?: string;
  createdAt: string;
}

export interface UserPreferences {
  defaultLanguage: SupportedLanguage;
  defaultFixMode: FixMode;
  editorFontSize: 12 | 13 | 14 | 15;
  trimOutputWhitespace: boolean;
  caseInsensitiveCompare: boolean;
  saveExecutionHistory: boolean;
}

export type AppRoute =
  | 'dashboard'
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
  | 'history-execution'
  | 'saved-code'
  | 'settings-profile'
  | 'settings-preferences'
  | 'settings-languages'
  | 'admin';
