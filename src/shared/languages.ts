import type { SupportedLanguage } from './types.ts';

export type RunnerKind =
  | 'python3'
  | 'java'
  | 'gcc'
  | 'g++'
  | 'node'
  | 'tsx'
  | 'php'
  | 'go'
  | 'rustc'
  | 'none';

export interface LanguageConfig {
  id: SupportedLanguage;
  name: string;
  shortLabel: string;
  extension: string;
  defaultFileName: string;
  prismGrammar: string;
  indentSize: 2 | 4;
  braceBased: boolean;
  runnerKind: RunnerKind;
  executable: boolean;
  commandLabel: string;
  tagline: string;
  accentClass: string;
  unsupportedReason?: string;
  installHint?: string;
}

export const LANGUAGE_CONFIGS: readonly LanguageConfig[] = [
  {
    id: 'Python',
    name: 'Python',
    shortLabel: 'PY',
    extension: '.py',
    defaultFileName: 'main.py',
    prismGrammar: 'python',
    indentSize: 4,
    braceBased: false,
    runnerKind: 'python3',
    executable: true,
    commandLabel: 'python3 -I -u main.py',
    tagline: 'Readable logic & scripting',
    accentClass: 'text-amber-300',
    installHint: 'Install Python 3 and ensure python3 is on your PATH.',
  },
  {
    id: 'Java',
    name: 'Java',
    shortLabel: 'JV',
    extension: '.java',
    defaultFileName: 'Main.java',
    prismGrammar: 'java',
    indentSize: 4,
    braceBased: true,
    runnerKind: 'java',
    executable: true,
    commandLabel: 'javac Main.java && java Main',
    tagline: 'Object-oriented systems',
    accentClass: 'text-orange-300',
    installHint: 'Install a JDK (e.g. OpenJDK 17+) and ensure javac and java are on your PATH.',
  },
  {
    id: 'C',
    name: 'C',
    shortLabel: 'C',
    extension: '.c',
    defaultFileName: 'main.c',
    prismGrammar: 'c',
    indentSize: 4,
    braceBased: true,
    runnerKind: 'gcc',
    executable: true,
    commandLabel: 'gcc -O1 main.c -o prog && ./prog',
    tagline: 'Pointers & memory foundations',
    accentClass: 'text-sky-300',
    installHint: 'Install GCC and ensure gcc is on your PATH.',
  },
  {
    id: 'C++',
    name: 'C++',
    shortLabel: 'C++',
    extension: '.cpp',
    defaultFileName: 'main.cpp',
    prismGrammar: 'cpp',
    indentSize: 4,
    braceBased: true,
    runnerKind: 'g++',
    executable: true,
    commandLabel: 'g++ -std=c++17 -O1 main.cpp -o prog && ./prog',
    tagline: 'High-performance algorithms',
    accentClass: 'text-indigo-300',
    installHint: 'Install G++ and ensure g++ is on your PATH.',
  },
  {
    id: 'JavaScript',
    name: 'JavaScript',
    shortLabel: 'JS',
    extension: '.js',
    defaultFileName: 'main.js',
    prismGrammar: 'javascript',
    indentSize: 2,
    braceBased: true,
    runnerKind: 'node',
    executable: true,
    commandLabel: 'node main.js',
    tagline: 'Interactive web logic',
    accentClass: 'text-yellow-300',
    installHint: 'Install Node.js 18+ and ensure node is on your PATH.',
  },
  {
    id: 'TypeScript',
    name: 'TypeScript',
    shortLabel: 'TS',
    extension: '.ts',
    defaultFileName: 'main.ts',
    prismGrammar: 'typescript',
    indentSize: 2,
    braceBased: true,
    runnerKind: 'tsx',
    executable: true,
    commandLabel: 'tsx main.ts',
    tagline: 'Type-safe frontend & APIs',
    accentClass: 'text-blue-300',
    installHint: 'Ensure tsx is installed in project dependencies or globally on PATH.',
  },
  {
    id: 'HTML',
    name: 'HTML',
    shortLabel: 'HTML',
    extension: '.html',
    defaultFileName: 'index.html',
    prismGrammar: 'markup',
    indentSize: 2,
    braceBased: false,
    runnerKind: 'none',
    executable: false,
    commandLabel: 'Browser markup (no CLI runner)',
    tagline: 'Semantic document structure',
    accentClass: 'text-rose-300',
    unsupportedReason:
      'HTML is a browser markup language and does not produce console stdout. Use AI Explanation, Debugging, Optimization, or Visual Code Execution trace.',
  },
  {
    id: 'CSS',
    name: 'CSS',
    shortLabel: 'CSS',
    extension: '.css',
    defaultFileName: 'styles.css',
    prismGrammar: 'css',
    indentSize: 2,
    braceBased: true,
    runnerKind: 'none',
    executable: false,
    commandLabel: 'Browser stylesheet (no CLI runner)',
    tagline: 'Layouts, styling & motion',
    accentClass: 'text-cyan-300',
    unsupportedReason:
      'CSS is a stylesheet language rendered by browsers rather than executed as a console program. Use AI Explanation, Debugging, Optimization, or Visual Code Execution trace.',
  },
  {
    id: 'PHP',
    name: 'PHP',
    shortLabel: 'PHP',
    extension: '.php',
    defaultFileName: 'main.php',
    prismGrammar: 'php',
    indentSize: 4,
    braceBased: true,
    runnerKind: 'php',
    executable: true,
    commandLabel: 'php main.php',
    tagline: 'Server-side web scripting',
    accentClass: 'text-violet-300',
    installHint: 'Install PHP CLI (8.1+) and ensure php is on your PATH.',
  },
  {
    id: 'Go',
    name: 'Go',
    shortLabel: 'GO',
    extension: '.go',
    defaultFileName: 'main.go',
    prismGrammar: 'go',
    indentSize: 4,
    braceBased: true,
    runnerKind: 'go',
    executable: true,
    commandLabel: 'go run main.go',
    tagline: 'Fast, concurrent cloud services',
    accentClass: 'text-cyan-300',
    installHint: 'Install Go (1.21+) and ensure go is on your PATH.',
  },
  {
    id: 'Rust',
    name: 'Rust',
    shortLabel: 'RS',
    extension: '.rs',
    defaultFileName: 'main.rs',
    prismGrammar: 'rust',
    indentSize: 4,
    braceBased: true,
    runnerKind: 'rustc',
    executable: true,
    commandLabel: 'rustc main.rs -o prog && ./prog',
    tagline: 'Memory-safe systems speed',
    accentClass: 'text-amber-200',
    installHint: 'Install Rust (rustup) and ensure rustc is on your PATH.',
  },
] as const;

export const LANGUAGE_CONFIG_MAP: Record<SupportedLanguage, LanguageConfig> =
  LANGUAGE_CONFIGS.reduce(
    (acc, cfg) => {
      acc[cfg.id] = cfg;
      return acc;
    },
    {} as Record<SupportedLanguage, LanguageConfig>
  );

export function getLanguageConfig(language: SupportedLanguage): LanguageConfig {
  return LANGUAGE_CONFIG_MAP[language] ?? LANGUAGE_CONFIGS[0];
}
