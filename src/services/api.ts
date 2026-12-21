import type {
  ChatApiResult,
  CodeAnalysisResult,
  ConceptTutorResult,
  DebugAnalysisResult,
  ExecuteCodeResult,
  ExecutionTraceResult,
  FixCodeResult,
  FixMode,
  LanguageRuntimeInfo,
  OptimizeCodeResult,
  OutputCompareResult,
  SupportedLanguage,
  TestCaseInput,
  TestCaseRunResult,
} from '../shared/types.ts';

async function parseApiResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') ?? '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : { error: await response.text() };

  if (!response.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data as T;
}

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseApiResponse<T>(response);
}

export async function fetchLanguageRuntimes(refresh = false): Promise<LanguageRuntimeInfo[]> {
  const url = refresh ? '/api/runtimes?refresh=1' : '/api/runtimes';
  const response = await fetch(url);
  const data = await parseApiResponse<{ runtimes: LanguageRuntimeInfo[] }>(response);
  return Array.isArray(data.runtimes) ? data.runtimes : [];
}

export function requestExplainCode(
  code: string,
  language: SupportedLanguage
): Promise<CodeAnalysisResult> {
  return postJson<CodeAnalysisResult>('/api/explain', { code, language });
}

export function requestDebugCode(
  code: string,
  language: SupportedLanguage
): Promise<DebugAnalysisResult> {
  return postJson<DebugAnalysisResult>('/api/debug', { code, language });
}

export function requestFixCode(
  code: string,
  language: SupportedLanguage,
  mode: FixMode
): Promise<FixCodeResult> {
  return postJson<FixCodeResult>('/api/fix', { code, language, mode });
}

export function requestOptimizeCode(
  code: string,
  language: SupportedLanguage
): Promise<OptimizeCodeResult> {
  return postJson<OptimizeCodeResult>('/api/optimize', { code, language });
}

export function requestVisualizeCode(
  code: string,
  language: SupportedLanguage
): Promise<ExecutionTraceResult> {
  return postJson<ExecutionTraceResult>('/api/visualize', { code, language });
}

export function requestExecuteCode(
  code: string,
  language: SupportedLanguage,
  stdin = ''
): Promise<ExecuteCodeResult> {
  return postJson<ExecuteCodeResult>('/api/execute', { code, language, stdin });
}

export function requestCompareOutput(
  code: string,
  language: SupportedLanguage,
  stdin: string,
  expectedOutput: string,
  options: { trimWhitespace: boolean; caseInsensitive: boolean }
): Promise<OutputCompareResult> {
  return postJson<OutputCompareResult>('/api/compare', {
    code,
    language,
    stdin,
    expectedOutput,
    ...options,
  });
}

export function requestRunTestCases(
  code: string,
  language: SupportedLanguage,
  testCases: TestCaseInput[],
  options: { trimWhitespace: boolean; caseInsensitive: boolean }
): Promise<TestCaseRunResult> {
  return postJson<TestCaseRunResult>('/api/testcases', {
    code,
    language,
    testCases,
    ...options,
  });
}

export function requestConceptExplanation(
  topic: string,
  language: SupportedLanguage,
  codeContext?: string
): Promise<ConceptTutorResult> {
  return postJson<ConceptTutorResult>('/api/concept', {
    topic,
    language,
    codeContext,
  });
}

export function requestMentorChat(
  code: string,
  language: SupportedLanguage,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  question: string
): Promise<ChatApiResult> {
  return postJson<ChatApiResult>('/api/chat', {
    code,
    language,
    messages,
    question,
  });
}
