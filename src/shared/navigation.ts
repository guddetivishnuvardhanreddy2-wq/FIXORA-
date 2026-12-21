import type { AppRoute } from './types.ts';

export interface NavItemConfig {
  id: AppRoute;
  label: string;
  section: string;
  hash: string;
  title: string;
  subtitle: string;
}

export const SIDEBAR_SECTIONS: ReadonlyArray<{
  heading: string;
  items: ReadonlyArray<NavItemConfig>;
}> = [
  {
    heading: 'MAIN',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        section: 'MAIN',
        hash: '#/dashboard',
        title: 'Dashboard',
        subtitle: 'Overview, quick launchers, language selector, and recent activity',
      },
      {
        id: 'assistant',
        label: 'AI Code Assistant',
        section: 'MAIN',
        hash: '#/assistant',
        title: 'AI Code Assistant',
        subtitle: 'Edit, explain, debug, correct, and optimize code across 11 languages',
      },
      {
        id: 'debugger',
        label: 'AI Debugger',
        section: 'MAIN',
        hash: '#/debugger',
        title: 'AI Debugger',
        subtitle: 'Full-context error detection, root causes, and one-click fixes',
      },
    ],
  },
  {
    heading: 'CODING TOOLS',
    items: [
      {
        id: 'explanation',
        label: 'Code Explanation',
        section: 'CODING TOOLS',
        hash: '#/explanation',
        title: 'Code Explanation',
        subtitle: 'Plain-English line-by-line walkthroughs and real-world analogies',
      },
      {
        id: 'correction',
        label: 'Code Correction',
        section: 'CODING TOOLS',
        hash: '#/correction',
        title: 'Code Correction',
        subtitle: 'Compare original vs fixed code in Beginner or Smart mode',
      },
      {
        id: 'optimization',
        label: 'Code Optimization',
        section: 'CODING TOOLS',
        hash: '#/optimization',
        title: 'Code Optimization',
        subtitle: 'Improve performance, memory efficiency, and code clarity',
      },
      {
        id: 'samples',
        label: 'Code Samples',
        section: 'CODING TOOLS',
        hash: '#/samples',
        title: 'Code Samples',
        subtitle: 'Browse starter demos and bug exercises across all 11 languages',
      },
    ],
  },
  {
    heading: 'EXECUTION TOOLS',
    items: [
      {
        id: 'visualizer',
        label: 'Visual Code Execution',
        section: 'EXECUTION TOOLS',
        hash: '#/visualizer',
        title: 'Visual Code Execution',
        subtitle: 'Step through execution flow, variables, call stack, and output',
      },
      {
        id: 'output-compare',
        label: 'Expected vs Actual Output',
        section: 'EXECUTION TOOLS',
        hash: '#/output-compare',
        title: 'Expected vs Actual Output',
        subtitle: 'Run supported languages securely and diff console output line by line',
      },
      {
        id: 'test-runner',
        label: 'Test Case Runner',
        section: 'EXECUTION TOOLS',
        hash: '#/test-runner',
        title: 'Test Case Runner',
        subtitle: 'Verify your solution against multiple stdin and expected output cases',
      },
    ],
  },
  {
    heading: 'LEARNING CENTER',
    items: [
      {
        id: 'concept-tutor',
        label: 'Concept Tutor',
        section: 'LEARNING CENTER',
        hash: '#/concept-tutor',
        title: 'Concept Tutor',
        subtitle: 'Learn programming fundamentals with tailored examples in your language',
      },
      {
        id: 'mentor',
        label: 'AI Coding Mentor',
        section: 'LEARNING CENTER',
        hash: '#/mentor',
        title: 'AI Coding Mentor',
        subtitle: 'Ask follow-up questions about the exact code in your studio',
      },
    ],
  },
  {
    heading: 'HISTORY',
    items: [
      {
        id: 'history-analysis',
        label: 'Recent Analysis',
        section: 'HISTORY',
        hash: '#/history/analysis',
        title: 'Recent Analysis',
        subtitle: 'Restore previous AI explanations and walkthroughs',
      },
      {
        id: 'history-execution',
        label: 'Execution History',
        section: 'HISTORY',
        hash: '#/history/execution',
        title: 'Execution History',
        subtitle: 'Review past output comparisons, test runs, and traces',
      },
      {
        id: 'saved-code',
        label: 'Saved Code',
        section: 'HISTORY',
        hash: '#/saved',
        title: 'Saved Code',
        subtitle: 'Access your cloud-synced snippets across devices',
      },
    ],
  },
  {
    heading: 'SETTINGS',
    items: [
      {
        id: 'settings-profile',
        label: 'Profile',
        section: 'SETTINGS',
        hash: '#/settings/profile',
        title: 'Profile',
        subtitle: 'Account details, authentication portal, and session controls',
      },
      {
        id: 'settings-preferences',
        label: 'Preferences',
        section: 'SETTINGS',
        hash: '#/settings/preferences',
        title: 'Preferences',
        subtitle: 'Editor font size, fix mode defaults, and output comparison behavior',
      },
      {
        id: 'settings-languages',
        label: 'Language Settings',
        section: 'SETTINGS',
        hash: '#/settings/languages',
        title: 'Language Settings',
        subtitle: 'Inspect all 11 languages, syntax rules, and installed server runtimes',
      },
    ],
  },
];

const ALL_ITEMS: NavItemConfig[] = [
  ...SIDEBAR_SECTIONS.flatMap((s) => s.items),
  {
    id: 'admin',
    label: 'Admin Console',
    section: 'SETTINGS',
    hash: '#/admin',
    title: 'Admin Console',
    subtitle: 'Manage curated samples, learners, and workspace records',
  },
];

export function getNavItemByRoute(route: AppRoute): NavItemConfig {
  return ALL_ITEMS.find((item) => item.id === route) ?? ALL_ITEMS[0];
}

export function resolveRouteFromHash(hash: string): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!cleaned) return 'dashboard';

  const matched = ALL_ITEMS.find((item) => {
    const itemSlug = item.hash.replace(/^#\/?/, '').toLowerCase();
    return itemSlug === cleaned;
  });
  return matched ? matched.id : 'dashboard';
}
