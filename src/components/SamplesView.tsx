import React, { useMemo, useState } from 'react';
import { Bug, Code2, PlayCircle, Search } from 'lucide-react';
import type { CodeSample } from '../shared/samples.ts';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../shared/types.ts';
import { LanguageIcon } from './LanguageLogos.tsx';

interface SamplesViewProps {
  samples: CodeSample[];
  onLoadSample: (sample: CodeSample, target: 'assistant' | 'debugger' | 'visualizer') => void;
}

const CATEGORIES = ['All', 'Valid Demo', 'Syntax Error', 'Undefined Variable', 'Logic Bug'] as const;

export const SamplesView: React.FC<SamplesViewProps> = ({ samples, onLoadSample }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [langFilter, setLangFilter] = useState<SupportedLanguage | 'All'>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return samples.filter((s) => {
      if (category !== 'All' && s.category !== category) return false;
      if (langFilter !== 'All' && s.language !== langFilter) return false;
      if (
        q &&
        !s.title.toLowerCase().includes(q) &&
        !s.description.toLowerCase().includes(q) &&
        !s.language.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [samples, query, category, langFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#0B0B13] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search samples by title, language, or concept..."
            className="w-full rounded-lg border border-white/12 bg-[#06060B] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter samples by language"
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value as SupportedLanguage | 'All')}
            className="rounded-lg border border-white/12 bg-[#06060B] px-3 py-2 text-xs text-slate-100 focus:border-violet-500 focus:outline-none cursor-pointer"
          >
            <option value="All">All 11 Languages</option>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              category === cat
                ? 'bg-violet-600 text-white'
                : 'border border-white/10 bg-[#0B0B13] text-slate-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
        <span className="ml-auto font-mono text-xs text-slate-500 tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'sample' : 'samples'}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#0B0B13] p-10 text-center text-sm text-slate-400">
          No samples match your current filters. Clear search or switch back to All Languages.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((sample) => (
            <article
              key={sample.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0C0C14] p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-violet-300">
                    <LanguageIcon language={sample.language} className="h-4 w-4" />
                    {sample.language}
                  </span>
                  <span
                    className={
                      sample.category === 'Valid Demo'
                        ? 'text-emerald-300 font-medium'
                        : sample.category === 'Logic Bug'
                        ? 'text-amber-300 font-medium'
                        : 'text-rose-300 font-medium'
                    }
                  >
                    {sample.category}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-bold text-white">
                  {sample.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {sample.description}
                </p>
                <pre className="mt-3 overflow-x-auto rounded-lg border border-white/[0.06] bg-[#050509] p-3 font-mono text-[11px] leading-5 text-slate-300">
                  <code className="line-clamp-6">{sample.code}</code>
                </pre>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
                <button
                  type="button"
                  onClick={() => onLoadSample(sample, 'assistant')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Open in Studio
                </button>
                <button
                  type="button"
                  onClick={() => onLoadSample(sample, 'debugger')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.09] cursor-pointer"
                >
                  <Bug className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                  Debug
                </button>
                <button
                  type="button"
                  onClick={() => onLoadSample(sample, 'visualizer')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.09] cursor-pointer"
                >
                  <PlayCircle className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                  Visualize
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
