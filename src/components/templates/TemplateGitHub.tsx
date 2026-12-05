'use client';

import React, { useState, useMemo } from 'react';
import type { GitHubProfile, GitHubRepository } from '@/lib/types/github';
import { Sidebar } from '@/components/portfolio/Sidebar';
import { ExternalContributions } from '@/components/portfolio/ExternalContributions';
import { LanguageChart } from '@/components/portfolio/LanguageChart';
import { ProjectCard, type ProjectViewMode } from '@/components/portfolio/ProjectCard';
import { TechStack } from '@/components/portfolio/TechStack';
import { Card } from '@/components/ui/Card';
import { Dropdown } from '@/components/ui/Dropdown';
import {
  formatNumber,
  PROJECT_SORT_OPTIONS,
  sortAndFilterRepositories,
  type ProjectSortOption,
} from '@/lib/utils/github-transform';
import { cn } from '@/lib/utils/cn';

interface TemplateGitHubProps {
  profile: GitHubProfile;
  className?: string;
  views?: number;
}

export const TemplateGitHub: React.FC<TemplateGitHubProps> = ({
  profile,
  className = '',
  views = 0,
}) => {
  const [sortBy, setSortBy] = useState<ProjectSortOption>('all');
  const [viewMode, setViewMode] = useState<ProjectViewMode>('standard');

  const displayedRepos: GitHubRepository[] = useMemo(
    () => sortAndFilterRepositories(profile, sortBy),
    [sortBy, profile]
  );

  return (
    <div className={cn('mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8', className)}>
      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Sidebar */}
        <div className="w-full lg:sticky lg:top-24 lg:self-start lg:w-[296px] lg:shrink-0">
          <Sidebar profile={profile} views={views} />
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Welcome Banner */}
          <Card variant="default" padding="lg">
            <div>
              <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">
                Welcome to {profile.user.name || profile.user.login}&apos;s Hub
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Explore their open source contributions and projects
              </p>
            </div>
          </Card>

          {/* Tech Stack & Languages */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <span className="text-[var(--color-text-tertiary)] font-mono text-base font-semibold">&lt;/&gt;</span>
              <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">
                Tech Stack &amp; Languages
              </h3>
            </div>

            <div className="flex flex-col lg:flex-row gap-3 items-stretch">
              <div className="grid grid-cols-2 lg:flex lg:flex-col gap-2 w-full lg:w-40 shrink-0">
                <Card variant="default" padding="sm" className="flex-1 py-2.5 px-3 flex flex-col items-center justify-center text-center">
                  <div className="mb-1 text-[var(--color-text-tertiary)]">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                    </svg>
                  </div>
                  <div className="text-2xl font-bold text-[var(--color-text-primary)]">
                    {formatNumber(profile.stats.totalRepos)}
                  </div>
                  <div className="mt-0.5 text-[11px] uppercase tracking-wider text-[var(--color-text-secondary)] font-medium">
                    Public Repos
                  </div>
                </Card>

                <Card variant="default" padding="sm" className="flex-1 py-2.5 px-3 flex flex-col items-center justify-center text-center">
                  <div className="mb-1 text-[var(--color-text-tertiary)]">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z" />
                    </svg>
                  </div>
                  <div className="text-2xl font-bold text-[var(--color-text-primary)]">
                    {formatNumber(profile.stats.totalStars)}
                  </div>
                  <div className="mt-0.5 text-[11px] uppercase tracking-wider text-[var(--color-text-secondary)] font-medium">
                    Stars
                  </div>
                </Card>
              </div>

              <div className="flex-1 min-w-0 grid gap-3 md:grid-cols-2">
                <TechStack languages={profile.languages} bio={profile.user.bio} className="h-full flex flex-col justify-between" />
                <LanguageChart languages={profile.languages} className="h-full flex flex-col justify-center" />
              </div>
            </div>
          </div>

          {/* External Open Source Contributions */}
          {profile.contributions?.externalContributions &&
            profile.contributions.externalContributions.length > 0 && (
              <ExternalContributions
                contributions={profile.contributions.externalContributions}
                totalPRs={profile.contributions.externalPRCount ?? 0}
                totalCommits={profile.contributions.externalCommitCount ?? 0}
              />
            )}

          {/* Public Projects */}
          {displayedRepos.length > 0 && (
            <div>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <svg className="h-5 w-5 text-[var(--color-text-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                    </svg>
                    <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">
                      Public Projects
                    </h3>
                  </div>

                  <Dropdown
                    options={PROJECT_SORT_OPTIONS}
                    value={sortBy}
                    onChange={(val) => setSortBy(val as ProjectSortOption)}
                    className="w-40"
                  />
                </div>

                <div className="flex items-center rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] p-0.5 text-xs">
                  {(['compact', 'standard', 'detailed'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setViewMode(mode)}
                      className={cn(
                        'capitalize px-2.5 py-1 rounded transition-colors cursor-pointer',
                        viewMode === mode
                          ? 'bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] font-semibold shadow-2xs'
                          : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
                      )}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {displayedRepos.map((repo) => (
                  <ProjectCard key={repo.name} repo={repo} viewMode={viewMode} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

