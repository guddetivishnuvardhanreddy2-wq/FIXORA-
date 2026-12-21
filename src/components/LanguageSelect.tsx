import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { getLanguageConfig, LANGUAGE_CONFIGS } from '../shared/languages.ts';
import type { LanguageRuntimeInfo, SupportedLanguage } from '../shared/types.ts';
import { LanguageIcon } from './LanguageLogos.tsx';

interface LanguageSelectProps {
  value: SupportedLanguage;
  onChange: (next: SupportedLanguage) => void;
  runtimeMap?: Partial<Record<SupportedLanguage, LanguageRuntimeInfo>>;
  ariaLabel?: string;
  compact?: boolean;
  className?: string;
}

export const LanguageSelect: React.FC<LanguageSelectProps> = ({
  value,
  onChange,
  runtimeMap,
  ariaLabel = 'Programming language',
  compact = false,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeConfig = getLanguageConfig(value);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center justify-between gap-2.5 rounded-lg border border-white/12 bg-[#07070D] text-slate-100 transition-colors hover:border-violet-400/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 cursor-pointer ${
          compact ? 'px-2.5 py-1.5 text-xs min-w-[144px]' : 'px-3 py-1.5 text-sm min-w-[168px]'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <LanguageIcon
            language={value}
            className={compact ? 'h-4 w-4 shrink-0' : 'h-4.5 w-4.5 shrink-0'}
          />
          <span className="font-semibold truncate">{activeConfig.name}</span>
          <span className="font-mono text-[11px] text-slate-500 hidden sm:inline">
            {activeConfig.extension}
          </span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 top-full z-40 mt-1.5 max-h-80 w-64 overflow-y-auto rounded-xl border border-white/12 bg-[#0C0C16] p-1.5 shadow-2xl"
        >
          {LANGUAGE_CONFIGS.map((lang) => {
            const isSelected = lang.id === value;
            const rt = runtimeMap?.[lang.id];
            const runtimeNote = rt
              ? !rt.executable
                ? 'AI only'
                : rt.available
                ? 'Runnable'
                : 'No runtime'
              : lang.extension;

            return (
              <li key={lang.id} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(lang.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-violet-600/20 text-white'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <LanguageIcon language={lang.id} className="h-4.5 w-4.5 shrink-0" />
                    <span className="min-w-0">
                      <span className="block font-semibold truncate">{lang.name}</span>
                      <span className="block font-mono text-[10px] text-slate-500">
                        {lang.extension}
                      </span>
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`font-mono text-[10px] ${
                        runtimeNote === 'Runnable' ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    >
                      {runtimeNote}
                    </span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
