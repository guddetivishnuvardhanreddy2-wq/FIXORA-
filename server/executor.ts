import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { compareExpectedAndActual } from '../src/shared/executionCompare.ts';
import { getLanguageConfig, LANGUAGE_CONFIGS, type RunnerKind } from '../src/shared/languages.ts';
import type {
  ExecuteCodeResult,
  LanguageRuntimeInfo,
  OutputCompareResult,
  SupportedLanguage,
  TestCaseInput,
  TestCaseResultItem,
  TestCaseRunResult,
} from '../src/shared/types.ts';

const COMPILE_TIMEOUT_MS = 12000;
const RUN_TIMEOUT_MS = 5000;
const MAX_OUTPUT_BYTES = 65536;

interface CommandOutcome {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  truncated: boolean;
  durationMs: number;
  spawnError?: string;
}

function resolveExecutableOnPath(binary: string): string | null {
  const pathEnv = process.env.PATH ?? '';
  const dirs = pathEnv.split(path.delimiter).filter(Boolean);
  const localBin = path.resolve(process.cwd(), 'node_modules', '.bin');
  const searchDirs = [localBin, ...dirs];

  const exts = process.platform === 'win32' ? ['.exe', '.cmd', '.bat', ''] : [''];

  for (const dir of searchDirs) {
    for (const ext of exts) {
      const candidate = path.join(dir, `${binary}${ext}`);
      try {
        fs.accessSync(candidate, fs.constants.X_OK);
        return candidate;
      } catch {
        // Continue searching
      }
    }
  }
  return null;
}

function buildSandboxedEnv(tmpDir: string, extra: Record<string, string> = {}): NodeJS.ProcessEnv {
  return {
    PATH: `${path.resolve(process.cwd(), 'node_modules', '.bin')}${path.delimiter}${process.env.PATH ?? '/usr/bin:/bin'}`,
    HOME: tmpDir,
    TMPDIR: tmpDir,
    TEMP: tmpDir,
    TMP: tmpDir,
    LANG: 'C.UTF-8',
    LC_ALL: 'C.UTF-8',
    GOCACHE: path.join(tmpDir, 'gocache'),
    GOPATH: path.join(tmpDir, 'gopath'),
    ...extra,
  };
}

function safeJoinInside(baseDir: string, fileName: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, fileName);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Invalid file path outside sandbox directory.');
  }
  return resolvedTarget;
}

function runCommand(
  executable: string,
  args: string[],
  options: {
    cwd: string;
    env: NodeJS.ProcessEnv;
    stdin?: string;
    timeoutMs: number;
  }
): Promise<CommandOutcome> {
  return new Promise((resolve) => {
    const start = Date.now();
    let stdoutBuf: Buffer = Buffer.alloc(0);
    let stderrBuf: Buffer = Buffer.alloc(0);
    let truncated = false;
    let timedOut = false;
    let settled = false;

    const finish = (outcome: Omit<CommandOutcome, 'durationMs'>) => {
      if (settled) return;
      settled = true;
      resolve({ ...outcome, durationMs: Date.now() - start });
    };

    let child;
    try {
      child = spawn(executable, args, {
        cwd: options.cwd,
        env: options.env,
        shell: false,
        detached: process.platform !== 'win32',
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch (err) {
      finish({
        stdout: '',
        stderr: '',
        exitCode: null,
        timedOut: false,
        truncated: false,
        spawnError: err instanceof Error ? err.message : 'Unable to start runtime.',
      });
      return;
    }

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        if (process.platform !== 'win32' && child.pid) {
          process.kill(-child.pid, 'SIGKILL');
        } else {
          child.kill('SIGKILL');
        }
      } catch {
        try {
          child.kill('SIGKILL');
        } catch {
          // Process already exited
        }
      }
    }, options.timeoutMs);

    const appendChunk = (current: Buffer, chunk: Buffer): Buffer => {
      if (current.length >= MAX_OUTPUT_BYTES) {
        truncated = true;
        return current;
      }
      const remaining = MAX_OUTPUT_BYTES - current.length;
      if (chunk.length > remaining) {
        truncated = true;
        return Buffer.concat([current, chunk.subarray(0, remaining)]);
      }
      return Buffer.concat([current, chunk]);
    };

    child.stdout?.on('data', (chunk: Buffer) => {
      stdoutBuf = appendChunk(stdoutBuf, chunk);
    });

    child.stderr?.on('data', (chunk: Buffer) => {
      stderrBuf = appendChunk(stderrBuf, chunk);
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      finish({
        stdout: stdoutBuf.toString('utf8'),
        stderr: stderrBuf.toString('utf8'),
        exitCode: null,
        timedOut,
        truncated,
        spawnError: err.message,
      });
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      finish({
        stdout: stdoutBuf.toString('utf8'),
        stderr: stderrBuf.toString('utf8'),
        exitCode: code,
        timedOut,
        truncated,
      });
    });

    try {
      if (options.stdin && options.stdin.length > 0) {
        child.stdin?.write(options.stdin);
      }
      child.stdin?.end();
    } catch {
      // Child may exit before reading stdin
    }
  });
}

async function getBinaryVersion(binaryPath: string, args: string[]): Promise<string | null> {
  const tmpDir = os.tmpdir();
  const res = await runCommand(binaryPath, args, {
    cwd: tmpDir,
    env: buildSandboxedEnv(tmpDir),
    timeoutMs: 2500,
  });
  const combined = `${res.stdout}\n${res.stderr}`.trim();
  if (!combined) return null;
  const firstLine = combined.split('\n')[0]?.trim() ?? '';
  return firstLine.slice(0, 80) || null;
}

function getRequiredBinaries(runnerKind: RunnerKind): { primary: string; secondary?: string; versionArgs: string[] } | null {
  switch (runnerKind) {
    case 'python3':
      return { primary: 'python3', versionArgs: ['--version'] };
    case 'java':
      return { primary: 'javac', secondary: 'java', versionArgs: ['-version'] };
    case 'gcc':
      return { primary: 'gcc', versionArgs: ['--version'] };
    case 'g++':
      return { primary: 'g++', versionArgs: ['--version'] };
    case 'node':
      return { primary: 'node', versionArgs: ['--version'] };
    case 'tsx':
      return { primary: 'tsx', versionArgs: ['--version'] };
    case 'php':
      return { primary: 'php', versionArgs: ['-v'] };
    case 'go':
      return { primary: 'go', versionArgs: ['version'] };
    case 'rustc':
      return { primary: 'rustc', versionArgs: ['--version'] };
    case 'none':
      return null;
  }
}

let cachedRuntimes: LanguageRuntimeInfo[] | null = null;
let cachedAt = 0;
const RUNTIME_CACHE_TTL_MS = 60000;

export async function detectLanguageRuntimes(forceRefresh = false): Promise<LanguageRuntimeInfo[]> {
  if (!forceRefresh && cachedRuntimes && Date.now() - cachedAt < RUNTIME_CACHE_TTL_MS) {
    return cachedRuntimes;
  }

  const results = await Promise.all(
    LANGUAGE_CONFIGS.map(async (cfg): Promise<LanguageRuntimeInfo> => {
      if (!cfg.executable || cfg.runnerKind === 'none') {
        return {
          language: cfg.id,
          extension: cfg.extension,
          executable: false,
          available: false,
          command: cfg.commandLabel,
          version: null,
          reason:
            cfg.unsupportedReason ??
            `${cfg.name} is not executed as a console program. Use AI Explanation, Debugging, Optimization, and Visual Execution trace.`,
        };
      }

      const bins = getRequiredBinaries(cfg.runnerKind);
      if (!bins) {
        return {
          language: cfg.id,
          extension: cfg.extension,
          executable: false,
          available: false,
          command: cfg.commandLabel,
          version: null,
          reason: `${cfg.name} does not have a configured execution runner.`,
        };
      }

      const primaryPath = resolveExecutableOnPath(bins.primary);
      const secondaryPath = bins.secondary ? resolveExecutableOnPath(bins.secondary) : primaryPath;

      if (!primaryPath || !secondaryPath) {
        const missing = !primaryPath ? bins.primary : bins.secondary;
        return {
          language: cfg.id,
          extension: cfg.extension,
          executable: true,
          available: false,
          command: cfg.commandLabel,
          version: null,
          reason: `${cfg.name} runtime (${missing}) is not installed on this server. ${cfg.installHint ?? ''} AI Explanation, Debugging, Optimization, and Visual Execution trace remain fully available.`.trim(),
        };
      }

      const version = await getBinaryVersion(primaryPath, bins.versionArgs);
      return {
        language: cfg.id,
        extension: cfg.extension,
        executable: true,
        available: true,
        command: cfg.commandLabel,
        version,
        reason: null,
      };
    })
  );

  cachedRuntimes = results;
  cachedAt = Date.now();
  return results;
}

function extractJavaClassName(code: string): string {
  const publicMatch = code.match(/\bpublic\s+class\s+([A-Za-z_][A-Za-z0-9_]*)\b/);
  if (publicMatch) return publicMatch[1];
  const anyMatch = code.match(/\bclass\s+([A-Za-z_][A-Za-z0-9_]*)\b/);
  if (anyMatch) return anyMatch[1];
  return 'Main';
}

interface PreparedExecution {
  supported: boolean;
  unsupportedMessage?: string;
  compileError?: string;
  compileDurationMs: number;
  runCmd: string;
  runArgs: string[];
  env: NodeJS.ProcessEnv;
  tmpDir: string;
}

async function prepareExecution(
  code: string,
  language: SupportedLanguage,
  tmpDir: string
): Promise<PreparedExecution> {
  const cfg = getLanguageConfig(language);
  const env = buildSandboxedEnv(tmpDir);

  if (!cfg.executable || cfg.runnerKind === 'none') {
    return {
      supported: false,
      unsupportedMessage:
        cfg.unsupportedReason ??
        `${cfg.name} cannot be executed directly in a console runner.`,
      compileDurationMs: 0,
      runCmd: '',
      runArgs: [],
      env,
      tmpDir,
    };
  }

  const bins = getRequiredBinaries(cfg.runnerKind);
  if (!bins) {
    return {
      supported: false,
      unsupportedMessage: `${cfg.name} runner is not configured.`,
      compileDurationMs: 0,
      runCmd: '',
      runArgs: [],
      env,
      tmpDir,
    };
  }

  const primaryPath = resolveExecutableOnPath(bins.primary);
  const secondaryPath = bins.secondary ? resolveExecutableOnPath(bins.secondary) : primaryPath;
  if (!primaryPath || !secondaryPath) {
    const missing = !primaryPath ? bins.primary : bins.secondary;
    return {
      supported: false,
      unsupportedMessage: `${cfg.name} runtime (${missing}) is not installed on this server environment. ${cfg.installHint ?? ''} You can still use AI Explanation, Debugging, Optimization, and Visual Code Execution trace.`.trim(),
      compileDurationMs: 0,
      runCmd: '',
      runArgs: [],
      env,
      tmpDir,
    };
  }

  if (cfg.runnerKind === 'python3') {
    const file = safeJoinInside(tmpDir, 'main.py');
    fs.writeFileSync(file, code, 'utf8');
    return {
      supported: true,
      compileDurationMs: 0,
      runCmd: primaryPath,
      runArgs: ['-I', '-u', file],
      env,
      tmpDir,
    };
  }

  if (cfg.runnerKind === 'node') {
    const file = safeJoinInside(tmpDir, 'main.js');
    fs.writeFileSync(file, code, 'utf8');
    return {
      supported: true,
      compileDurationMs: 0,
      runCmd: primaryPath,
      runArgs: ['--max-old-space-size=128', file],
      env,
      tmpDir,
    };
  }

  if (cfg.runnerKind === 'tsx') {
    const file = safeJoinInside(tmpDir, 'main.ts');
    fs.writeFileSync(file, code, 'utf8');
    return {
      supported: true,
      compileDurationMs: 0,
      runCmd: primaryPath,
      runArgs: [file],
      env: buildSandboxedEnv(tmpDir, { NODE_OPTIONS: '--max-old-space-size=128' }),
      tmpDir,
    };
  }

  if (cfg.runnerKind === 'php') {
    const file = safeJoinInside(tmpDir, 'main.php');
    fs.writeFileSync(file, code, 'utf8');
    return {
      supported: true,
      compileDurationMs: 0,
      runCmd: primaryPath,
      runArgs: ['-d', 'memory_limit=128M', '-d', 'max_execution_time=5', file],
      env,
      tmpDir,
    };
  }

  if (cfg.runnerKind === 'go') {
    const file = safeJoinInside(tmpDir, 'main.go');
    const outBin = safeJoinInside(tmpDir, 'prog');
    fs.writeFileSync(file, code, 'utf8');
    fs.mkdirSync(safeJoinInside(tmpDir, 'gocache'), { recursive: true });
    fs.mkdirSync(safeJoinInside(tmpDir, 'gopath'), { recursive: true });
    const compile = await runCommand(primaryPath, ['build', '-o', outBin, file], {
      cwd: tmpDir,
      env,
      timeoutMs: COMPILE_TIMEOUT_MS,
    });
    if (compile.timedOut || compile.exitCode !== 0 || compile.spawnError) {
      return {
        supported: true,
        compileError:
          compile.spawnError ||
          (compile.timedOut
            ? 'Go compilation timed out.'
            : (compile.stderr || compile.stdout || 'Go compilation failed.').trim()),
        compileDurationMs: compile.durationMs,
        runCmd: '',
        runArgs: [],
        env,
        tmpDir,
      };
    }
    return {
      supported: true,
      compileDurationMs: compile.durationMs,
      runCmd: outBin,
      runArgs: [],
      env,
      tmpDir,
    };
  }

  if (cfg.runnerKind === 'gcc' || cfg.runnerKind === 'g++') {
    const file = safeJoinInside(tmpDir, cfg.runnerKind === 'gcc' ? 'main.c' : 'main.cpp');
    const outBin = safeJoinInside(tmpDir, 'prog');
    fs.writeFileSync(file, code, 'utf8');
    const compileArgs =
      cfg.runnerKind === 'gcc'
        ? ['-O1', '-pipe', file, '-o', outBin, '-lm']
        : ['-std=c++17', '-O1', '-pipe', file, '-o', outBin];
    const compile = await runCommand(primaryPath, compileArgs, {
      cwd: tmpDir,
      env,
      timeoutMs: COMPILE_TIMEOUT_MS,
    });
    if (compile.timedOut || compile.exitCode !== 0 || compile.spawnError) {
      return {
        supported: true,
        compileError:
          compile.spawnError ||
          (compile.timedOut
            ? `${cfg.name} compilation timed out.`
            : (compile.stderr || compile.stdout || `${cfg.name} compilation failed.`).trim()),
        compileDurationMs: compile.durationMs,
        runCmd: '',
        runArgs: [],
        env,
        tmpDir,
      };
    }
    return {
      supported: true,
      compileDurationMs: compile.durationMs,
      runCmd: outBin,
      runArgs: [],
      env,
      tmpDir,
    };
  }

  if (cfg.runnerKind === 'java') {
    const className = extractJavaClassName(code);
    const file = safeJoinInside(tmpDir, `${className}.java`);
    fs.writeFileSync(file, code, 'utf8');
    const compile = await runCommand(primaryPath, [file], {
      cwd: tmpDir,
      env,
      timeoutMs: COMPILE_TIMEOUT_MS,
    });
    if (compile.timedOut || compile.exitCode !== 0 || compile.spawnError) {
      return {
        supported: true,
        compileError:
          compile.spawnError ||
          (compile.timedOut
            ? 'Java compilation timed out.'
            : (compile.stderr || compile.stdout || 'Java compilation failed.').trim()),
        compileDurationMs: compile.durationMs,
        runCmd: '',
        runArgs: [],
        env,
        tmpDir,
      };
    }
    return {
      supported: true,
      compileDurationMs: compile.durationMs,
      runCmd: secondaryPath,
      runArgs: ['-Xmx128m', '-cp', tmpDir, className],
      env,
      tmpDir,
    };
  }

  if (cfg.runnerKind === 'rustc') {
    const file = safeJoinInside(tmpDir, 'main.rs');
    const outBin = safeJoinInside(tmpDir, 'prog');
    fs.writeFileSync(file, code, 'utf8');
    const compile = await runCommand(primaryPath, [file, '-o', outBin], {
      cwd: tmpDir,
      env,
      timeoutMs: COMPILE_TIMEOUT_MS,
    });
    if (compile.timedOut || compile.exitCode !== 0 || compile.spawnError) {
      return {
        supported: true,
        compileError:
          compile.spawnError ||
          (compile.timedOut
            ? 'Rust compilation timed out.'
            : (compile.stderr || compile.stdout || 'Rust compilation failed.').trim()),
        compileDurationMs: compile.durationMs,
        runCmd: '',
        runArgs: [],
        env,
        tmpDir,
      };
    }
    return {
      supported: true,
      compileDurationMs: compile.durationMs,
      runCmd: outBin,
      runArgs: [],
      env,
      tmpDir,
    };
  }

  return {
    supported: false,
    unsupportedMessage: `No execution runner available for ${language}.`,
    compileDurationMs: 0,
    runCmd: '',
    runArgs: [],
    env,
    tmpDir,
  };
}

function cleanupTempDir(tmpDir: string): void {
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch {
    // Ignore cleanup errors
  }
}

export async function executeCodeInSandbox(
  code: string,
  language: SupportedLanguage,
  stdin = ''
): Promise<ExecuteCodeResult> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fixora-run-'));
  try {
    const prep = await prepareExecution(code, language, tmpDir);
    if (!prep.supported) {
      return {
        language,
        supported: false,
        status: 'unsupported',
        stdout: '',
        stderr: '',
        exitCode: null,
        durationMs: 0,
        truncated: false,
        message: prep.unsupportedMessage,
      };
    }

    if (prep.compileError) {
      return {
        language,
        supported: true,
        status: 'compile_error',
        stdout: '',
        stderr: prep.compileError,
        exitCode: 1,
        durationMs: prep.compileDurationMs,
        truncated: false,
        message: 'Compilation failed before execution started.',
      };
    }

    const run = await runCommand(prep.runCmd, prep.runArgs, {
      cwd: tmpDir,
      env: prep.env,
      stdin,
      timeoutMs: RUN_TIMEOUT_MS,
    });

    if (run.timedOut) {
      return {
        language,
        supported: true,
        status: 'timeout',
        stdout: run.stdout,
        stderr: run.stderr || `Execution stopped after exceeding the ${RUN_TIMEOUT_MS / 1000}s time limit.`,
        exitCode: run.exitCode,
        durationMs: prep.compileDurationMs + run.durationMs,
        truncated: run.truncated,
        message: `Execution timed out after ${RUN_TIMEOUT_MS / 1000} seconds.`,
      };
    }

    if (run.spawnError) {
      return {
        language,
        supported: true,
        status: 'runtime_error',
        stdout: run.stdout,
        stderr: run.spawnError,
        exitCode: null,
        durationMs: prep.compileDurationMs + run.durationMs,
        truncated: run.truncated,
        message: run.spawnError,
      };
    }

    const isSuccess = run.exitCode === 0;
    return {
      language,
      supported: true,
      status: isSuccess ? 'success' : 'runtime_error',
      stdout: run.stdout,
      stderr: run.stderr,
      exitCode: run.exitCode,
      durationMs: prep.compileDurationMs + run.durationMs,
      truncated: run.truncated,
      message: run.truncated
        ? 'Output exceeded the 64 KB limit and was truncated.'
        : undefined,
    };
  } finally {
    cleanupTempDir(tmpDir);
  }
}

export async function compareCodeOutput(
  code: string,
  language: SupportedLanguage,
  stdin: string,
  expectedOutput: string,
  options: { trimWhitespace: boolean; caseInsensitive: boolean }
): Promise<OutputCompareResult> {
  const exec = await executeCodeInSandbox(code, language, stdin);
  if (!exec.supported) {
    return {
      ...exec,
      expectedOutput,
      matched: null,
      normalizedExpected: '',
      normalizedActual: '',
      diffLines: [],
    };
  }

  const comparison = compareExpectedAndActual(expectedOutput, exec.stdout, options);
  return {
    ...exec,
    expectedOutput,
    matched: exec.status === 'success' ? comparison.matched : false,
    normalizedExpected: comparison.normalizedExpected,
    normalizedActual: comparison.normalizedActual,
    diffLines: comparison.diffLines,
  };
}

export async function runTestCasesInSandbox(
  code: string,
  language: SupportedLanguage,
  testCases: TestCaseInput[],
  options: { trimWhitespace: boolean; caseInsensitive: boolean }
): Promise<TestCaseRunResult> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fixora-test-'));
  try {
    const prep = await prepareExecution(code, language, tmpDir);
    if (!prep.supported) {
      return {
        language,
        supported: false,
        compileError: null,
        message: prep.unsupportedMessage,
        totalCases: testCases.length,
        passedCount: 0,
        failedCount: 0,
        results: [],
      };
    }

    if (prep.compileError) {
      return {
        language,
        supported: true,
        compileError: prep.compileError,
        message: 'Compilation failed — fix compile errors before running test cases.',
        totalCases: testCases.length,
        passedCount: 0,
        failedCount: testCases.length,
        results: [],
      };
    }

    const results: TestCaseResultItem[] = [];
    let passedCount = 0;

    for (const tc of testCases) {
      const run = await runCommand(prep.runCmd, prep.runArgs, {
        cwd: tmpDir,
        env: prep.env,
        stdin: tc.stdin,
        timeoutMs: RUN_TIMEOUT_MS,
      });

      const status = run.timedOut
        ? 'timeout'
        : run.spawnError || run.exitCode !== 0
        ? 'runtime_error'
        : 'success';

      const comp = compareExpectedAndActual(tc.expectedOutput, run.stdout, options);
      const passed = status === 'success' && comp.matched;
      if (passed) passedCount += 1;

      results.push({
        id: tc.id,
        name: tc.name,
        stdin: tc.stdin,
        expectedOutput: tc.expectedOutput,
        actualOutput: run.stdout,
        stderr: run.spawnError || run.stderr || (run.timedOut ? `Timed out after ${RUN_TIMEOUT_MS / 1000}s.` : ''),
        status,
        passed,
        durationMs: run.durationMs,
        truncated: run.truncated,
        message: run.truncated ? 'Output truncated at 64 KB.' : undefined,
      });
    }

    return {
      language,
      supported: true,
      compileError: null,
      totalCases: testCases.length,
      passedCount,
      failedCount: testCases.length - passedCount,
      results,
    };
  } finally {
    cleanupTempDir(tmpDir);
  }
}
