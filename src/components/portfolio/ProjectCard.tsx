import React, { useMemo } from 'react';
import type { GitHubRepository } from '@/lib/types/github';
import {
  formatNumber,
  formatShortMonthYear,
  getRepoLanguageBreakdown,
} from '@/lib/utils/github-transform';
import { Badge } from '@/components/ui/Badge';
import { RepoLanguageBar } from '@/components/portfolio/RepoLanguageBar';
import { cn } from '@/lib/utils/cn';

export type ProjectViewMode = 'compact' | 'standard' | 'detailed';

interface ProjectCardProps {
  repo: GitHubRepository;
  viewMode?: ProjectViewMode;
  className?: string;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  repo,
  viewMode = 'standard',
  className,
}) => {
  const analysis = repo.analysis;
  const isCompact = viewMode === 'compact';
  const isDetailed = viewMode === 'detailed';
  const languageBreakdown = useMemo(() => getRepoLanguageBreakdown(repo), [repo]);
  const updatedDate = repo.pushedAt || repo.createdAt;
  const updatedLabel = updatedDate ? `Updated ${formatShortMonthYear(updatedDate)}` : null;

  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'group flex flex-col justify-between min-w-0 overflow-hidden rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] transition-all hover:border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-tertiary)] hover:shadow-sm',
        isCompact ? 'p-4 min-h-[140px]' : isDetailed ? 'p-5 min-h-[260px]' : 'p-5 min-h-[185px]',
        className
      )}
    >
      <div>
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <svg
                className="h-4 w-4 shrink-0 text-[var(--color-text-tertiary)] group-hover:text-[var(--color-accent)] transition-colors"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                />
              </svg>
              <h3 className="truncate font-semibold text-[var(--color-accent)] group-hover:underline text-base">
                {repo.name}
              </h3>
            </div>
            {!isCompact && analysis?.category && (
              <p className="mt-0.5 text-xs text-[var(--color-text-tertiary)] pl-6">
                {analysis.category}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isCompact && repo.primaryLanguage && (
              <Badge variant="default" size="sm" color={repo.primaryLanguage.color}>
                {repo.primaryLanguage.name}
              </Badge>
            )}
            <span className="rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-text-secondary)]">
              {repo.isPrivate ? 'Private' : 'Public'}
            </span>
            {repo.isArchived && (
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-300">
                Archived
              </span>
            )}
            {!repo.isArchived && repo.isFork && (
              <span className="rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-text-secondary)]">
                Fork
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        {repo.description ? (
          <p
            className={cn(
              'mt-2.5 text-sm leading-relaxed text-[var(--color-text-secondary)] [overflow-wrap:anywhere]',
              isCompact ? 'line-clamp-2' : 'line-clamp-3'
            )}
          >
            {repo.description}
          </p>
        ) : (
          <p className="mt-2.5 text-sm italic text-[var(--color-text-tertiary)]">
            No description available for this repository.
          </p>
        )}

        {/* Framework & Technology Pills (Standard and Detailed) */}
        {!isCompact && analysis?.frameworks && analysis.frameworks.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {analysis.frameworks.map((fw) => (
              <span
                key={fw}
                className="rounded-md border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/12 px-2 py-0.5 text-xs font-medium text-[var(--color-accent)]"
              >
                {fw}
              </span>
            ))}
          </div>
        )}

        {/* Indicator Tags: Docker, Tests, CI/CD */}
        {!isCompact && analysis?.indicators && (
          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-[var(--color-text-tertiary)]">
            {analysis.indicators.docker && (
              <span className="inline-flex items-center gap-1 font-medium">
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                Docker
              </span>
            )}
            {analysis.indicators.tests && (
              <span className="inline-flex items-center gap-1 font-medium">
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
                Tests
              </span>
            )}
            {analysis.indicators.ci && (
              <span className="inline-flex items-center gap-1 font-medium">
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
                CI/CD
              </span>
            )}
          </div>
        )}

        {/* Detailed Metadata Grid (Detailed View Only) */}
        {isDetailed && (
          <div className="mt-4 pt-3.5 space-y-1.5 border-t border-[var(--color-border-default)]/40 text-xs">
            {analysis?.architecture && (
              <div className="grid grid-cols-[100px_1fr] gap-2">
                <span className="font-medium text-[var(--color-text-tertiary)]">Architecture</span>
                <span className="text-[var(--color-text-primary)] font-medium">{analysis.architecture}</span>
              </div>
            )}
            {analysis?.database && (
              <div className="grid grid-cols-[100px_1fr] gap-2">
                <span className="font-medium text-[var(--color-text-tertiary)]">Database</span>
                <span className="text-[var(--color-text-secondary)]">{analysis.database}</span>
              </div>
            )}
            {analysis?.testing && (
              <div className="grid grid-cols-[100px_1fr] gap-2">
                <span className="font-medium text-[var(--color-text-tertiary)]">Testing</span>
                <span className="text-[var(--color-text-secondary)]">{analysis.testing}</span>
              </div>
            )}
            {analysis?.capabilities && (
              <div className="grid grid-cols-[100px_1fr] gap-2">
                <span className="font-medium text-[var(--color-text-tertiary)]">Capabilities</span>
                <span className="text-[var(--color-text-secondary)]">{analysis.capabilities}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Section: Colored Language Breakdown (Detailed) + Footer */}
      <div className="mt-4">
        {isDetailed && languageBreakdown.length > 0 && (
          <RepoLanguageBar languages={languageBreakdown} className="mb-3" />
        )}

        <div className="pt-3 flex items-center justify-between gap-2 text-xs text-[var(--color-text-tertiary)] border-t border-[var(--color-border-default)]/40">
          <div className="flex items-center gap-4">
            {repo.primaryLanguage && (
              <div className="flex items-center gap-1.5 font-medium text-[var(--color-text-primary)]">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: repo.primaryLanguage.color }}
                />
                <span>{repo.primaryLanguage.name}</span>
              </div>
            )}

            <div className="flex items-center gap-1">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                />
              </svg>
              <span>{formatNumber(repo.stargazerCount)}</span>
            </div>

            <div className="flex items-center gap-1">
              <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 16 16">
                <path d="M5 3.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm0 2.122a2.25 2.25 0 10-1.5 0v.878A2.25 2.25 0 005.75 8.5h1.5v2.128a2.251 2.251 0 101.5 0V8.5h1.5a2.25 2.25 0 002.25-2.25v-.878a2.25 2.25 0 10-1.5 0v.878a.75.75 0 01-.75.75h-4.5A.75.75 0 015 6.25v-.878zm3.75 7.378a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm3-8.75a.75.75 0 100-1.5.75.75 0 000 1.5z" />
              </svg>
              <span>{formatNumber(repo.forkCount)}</span>
            </div>
          </div>

          {updatedLabel && (
            <span className="shrink-0 text-[11px] font-medium text-[var(--color-text-tertiary)]">
              {updatedLabel}
            </span>
          )}
        </div>
      </div>
    </a>
  );
};
