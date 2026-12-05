import React from 'react';
import type { RepoLanguageBreakdownItem } from '@/lib/utils/github-transform';
import { cn } from '@/lib/utils/cn';

interface RepoLanguageBarProps {
  languages: RepoLanguageBreakdownItem[];
  className?: string;
}

export const RepoLanguageBar: React.FC<RepoLanguageBarProps> = ({ languages, className }) => {
  if (languages.length === 0) return null;

  return (
    <div className={cn(className)}>
      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-bg-tertiary)]">
        {languages.map((lang) => (
          <div
            key={lang.name}
            style={{ width: `${lang.percentage}%`, backgroundColor: lang.color }}
            title={`${lang.name}: ${lang.percentage}%`}
            className="h-full first:rounded-l-full last:rounded-r-full"
          />
        ))}
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--color-text-secondary)]">
        {languages.map((lang, idx) => (
          <React.Fragment key={lang.name}>
            {idx > 0 && (
              <span className="text-[var(--color-text-tertiary)]" aria-hidden="true">
                ·
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: lang.color }}
              />
              <span className="font-medium text-[var(--color-text-primary)]">{lang.name}</span>
              <span className="tabular-nums text-[var(--color-text-tertiary)]">
                {lang.percentage}%
              </span>
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
