'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  ContributionWeek,
  GitHubProfile,
  GitHubRepository,
  LanguageStats,
} from '@/lib/types/github';
import {
  formatNumber,
  formatShortMonthYear,
  getRepoLanguageBreakdown,
  getRepoTechTags,
  PROJECT_SORT_OPTIONS,
  sortAndFilterRepositories,
  type ProjectSortOption,
} from '@/lib/utils/github-transform';
import { useTheme } from '@/lib/context/theme-context';
import { Dropdown } from '@/components/ui/Dropdown';
import { ExternalContributions } from '@/components/portfolio/ExternalContributions';
import { RepoLanguageBar } from '@/components/portfolio/RepoLanguageBar';
import type { ProjectViewMode } from '@/components/portfolio/ProjectCard';
import { cn } from '@/lib/utils/cn';

interface TemplateProjectFocusedProps {
  profile: GitHubProfile;
  className?: string;
  views?: number;
}

function generateEmptyWeeks(count = 52): ContributionWeek[] {
  const weeks: ContributionWeek[] = [];
  const now = new Date();
  for (let w = count - 1; w >= 0; w--) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(now);
      date.setDate(date.getDate() - (w * 7 + (6 - d)));
      days.push({
        date: date.toISOString().split('T')[0],
        contributionCount: 0,
        color: '#ebedf0',
      });
    }
    weeks.push({ contributionDays: days });
  }
  return weeks;
}

function getMonthLabels(weeks: ContributionWeek[]) {
  const months: { label: string; col: number }[] = [];
  let lastMonth = -1;

  weeks.forEach((week, index) => {
    if (week.contributionDays.length > 0) {
      const date = new Date(week.contributionDays[0].date);
      const month = date.getMonth();
      if (month !== lastMonth) {
        if (months.length === 0 || index - (months[months.length - 1]?.col ?? -10) >= 4) {
          months.push({
            label: date.toLocaleDateString('en-US', { month: 'short' }),
            col: index,
          });
          lastMonth = month;
        }
      }
    }
  });

  return months;
}

function buildProjectHighlights(repo: GitHubRepository): string[] {
  const highlights: string[] = [];
  const seen = new Set<string>();

  const pushUnique = (text?: string | null) => {
    if (!text) return;
    const normalized = text.trim().replace(/^[-•*]\s*/, '').replace(/\.+$/, '');
    if (normalized.length < 4) return;
    const key = normalized.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    highlights.push(normalized);
  };

  if (repo.description) {
    const parts = repo.description
      .split(/(?<=[.!?])\s+|\s*;\s*|\s+\|\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const part of parts) {
      if (highlights.length >= 2) break;
      pushUnique(part);
    }
  }

  const analysis = repo.analysis;
  if (analysis?.capabilities && highlights.length < 3) {
    const capParts = analysis.capabilities
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (capParts.length > 0) {
      const formatted = capParts
        .slice(0, 2)
        .map((c) => c.charAt(0).toUpperCase() + c.slice(1))
        .join(' & ');
      pushUnique(formatted);
    }
  }

  if (analysis?.architecture && highlights.length < 3) {
    pushUnique(analysis.architecture);
  }

  if (analysis?.database && highlights.length < 3) {
    pushUnique(`Data layer powered by ${analysis.database}`);
  }

  if (highlights.length === 0) {
    const lang = repo.primaryLanguage?.name || 'modern technologies';
    highlights.push(`Built with ${lang}`);
  }

  return highlights.slice(0, 3);
}

function getLiveHostLabel(homepageUrl: string | null): string | null {
  if (!homepageUrl) return null;
  try {
    const host = new URL(
      homepageUrl.startsWith('http') ? homepageUrl : `https://${homepageUrl}`
    ).hostname.replace(/^www\./, '');
    return host ? `Live: ${host}` : 'Live Deployment';
  } catch {
    return 'Live Deployment';
  }
}

const CompactHeatmap: React.FC<{ profile: GitHubProfile }> = ({ profile }) => {
  const { isDark, isLight } = useTheme();
  const scrollRef = useRef<HTMLDivElement>(null);

  const calendar = profile.contributions?.contributionCalendar;
  const totalContributions = calendar?.totalContributions ?? 0;
  const weeks =
    calendar?.weeks && calendar.weeks.length > 0
      ? calendar.weeks.slice(-52)
      : generateEmptyWeeks(52);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [weeks.length]);

  const monthLabels = useMemo(() => getMonthLabels(weeks), [weeks]);

  const getContributionColor = (color: string, count: number): string => {
    if (count === 0) {
      return isDark ? '#161b22' : '#ebedf0';
    }
    if (isLight) {
      return color;
    }
    const darkColorMap: Record<string, string> = {
      '#9be9a8': '#0e4429',
      '#40c463': '#006d32',
      '#30a14e': '#26a641',
      '#216e39': '#39d353',
    };
    return darkColorMap[color] || color;
  };

  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--color-text-primary)]">
          Contributions Activity
        </span>
        <span className="text-[11px] font-medium text-[var(--color-text-secondary)] shrink-0">
          {formatNumber(totalContributions)} in the last year
        </span>
      </div>

      <div ref={scrollRef} className="overflow-x-auto pb-1">
        <div className="inline-block min-w-full">
          <div className="relative mb-1 h-3 text-[9px] text-[var(--color-text-tertiary)]">
            {monthLabels.map((m, i) => (
              <span
                key={`${m.label}-${i}`}
                className="absolute"
                style={{ left: `${m.col * 9}px` }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-[2px]">
            {weeks.map((week, wIndex) => (
              <div key={wIndex} className="flex flex-col gap-[2px]">
                {week.contributionDays.map((day) => (
                  <div
                    key={day.date}
                    className="h-[7px] w-[7px] rounded-[1px]"
                    style={{
                      backgroundColor: getContributionColor(day.color, day.contributionCount),
                    }}
                    title={`${day.contributionCount} contributions on ${day.date}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[var(--color-text-tertiary)]">
        <span>Less</span>
        <div className="flex gap-[2px]">
          {['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'].map((c, i) => (
            <div
              key={c}
              className="h-[7px] w-[7px] rounded-[1px]"
              style={{ backgroundColor: getContributionColor(c, i) }}
            />
          ))}
        </div>
        <span>More</span>
      </div>
    </div>
  );
};

const CompactTechStack: React.FC<{ languages: LanguageStats[] }> = ({ languages }) => {
  const topLanguages = languages.slice(0, 5);
  const topTotal = topLanguages.reduce((sum, lang) => sum + lang.size, 0);

  const segments = useMemo(() => {
    const items: Array<{ lang: LanguageStats; offset: number; percentage: number }> = [];
    let cumulativeOffset = 0;

    for (const lang of topLanguages) {
      const percentage = topTotal > 0 ? (lang.size / topTotal) * 100 : 0;
      items.push({ lang, offset: cumulativeOffset, percentage });
      cumulativeOffset += percentage;
    }
    return items;
  }, [topLanguages, topTotal]);

  const size = 84;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="min-w-0">
      <h3 className="mb-2 text-xs font-semibold text-[var(--color-text-primary)]">
        Tech Stack &amp; Languages
      </h3>

      <div className="flex items-center gap-3.5">
        {/* Donut Chart */}
        <div className="relative shrink-0 flex items-center justify-center">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--color-bg-tertiary)"
              strokeWidth={strokeWidth}
            />
            {segments.map((seg) => {
              const strokeDasharray = `${(seg.percentage / 100) * circumference} ${circumference}`;
              const strokeDashoffset = -((seg.offset / 100) * circumference);

              return (
                <circle
                  key={seg.lang.name}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.lang.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="text-[11px] font-semibold text-[var(--color-text-primary)]">
              {topLanguages.length} langs
            </span>
          </div>
        </div>

        {/* Legend & Core Technologies */}
        <div className="min-w-0 flex-1 space-y-2">
          {topLanguages.length > 0 ? (
            <>
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {topLanguages.map((lang) => (
                  <div key={lang.name} className="flex items-center gap-1.5 text-[11px]">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: lang.color }}
                    />
                    <span className="font-medium text-[var(--color-text-primary)] truncate">
                      {lang.name}
                    </span>
                  </div>
                ))}
              </div>

              <div>
                <div className="mb-1 text-[9px] font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
                  Core Technologies
                </div>
                <div className="flex flex-wrap gap-1">
                  {topLanguages.slice(0, 4).map((lang) => (
                    <span
                      key={lang.name}
                      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium"
                      style={{
                        backgroundColor: `${lang.color}24`,
                        borderColor: `${lang.color}50`,
                        color: `color-mix(in srgb, ${lang.color} 78%, var(--color-text-primary))`,
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: lang.color }}
                      />
                      {lang.name}
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-[var(--color-text-tertiary)]">No language data available</p>
          )}
        </div>
      </div>
    </div>
  );
};

const ProjectFocusedCard: React.FC<{
  repo: GitHubRepository;
  viewMode: ProjectViewMode;
}> = ({ repo, viewMode }) => {
  const analysis = repo.analysis;
  const isCompact = viewMode === 'compact';
  const isDetailed = viewMode === 'detailed';

  const highlights = useMemo(() => buildProjectHighlights(repo), [repo]);
  const techTags = useMemo(() => getRepoTechTags(repo), [repo]);
  const languageBreakdown = useMemo(() => getRepoLanguageBreakdown(repo), [repo]);
  const liveLabel = useMemo(() => getLiveHostLabel(repo.homepageUrl), [repo.homepageUrl]);

  const updatedDate = repo.pushedAt || repo.createdAt;
  const updatedLabel = updatedDate ? `Updated ${formatShortMonthYear(updatedDate)}` : null;

  const hasDocker = Boolean(analysis?.indicators?.docker);
  const hasCI = Boolean(analysis?.indicators?.ci);
  const hasInfraRow = Boolean(
    hasDocker ||
      hasCI ||
      analysis?.indicators?.tests ||
      analysis?.testing ||
      analysis?.database ||
      liveLabel
  );

  const hasDetailedMeta = Boolean(
    isDetailed &&
      (analysis?.architecture || analysis?.database || analysis?.testing || analysis?.capabilities)
  );

  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'group flex flex-col justify-between rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] shadow-2xs transition-all hover:border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-tertiary)]/50 hover:shadow-md',
        isCompact ? 'p-4' : 'p-5'
      )}
    >
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <svg
                className="h-4 w-4 shrink-0 text-[var(--color-text-secondary)] group-hover:text-[var(--color-accent)] transition-colors"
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
              <h3 className="truncate text-base font-bold text-[var(--color-text-primary)] group-hover:text-[var(--color-accent)] transition-colors">
                {repo.name}
              </h3>
            </div>
            {!isCompact && (
              <p className="mt-0.5 pl-6 text-xs text-[var(--color-text-secondary)]">
                {analysis?.category || repo.primaryLanguage?.name || 'Software Project'}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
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

        {/* Compact Description vs Bullet Highlights */}
        {isCompact ? (
          <p className="mt-2 line-clamp-2 text-[13px] leading-snug text-[var(--color-text-secondary)] [overflow-wrap:anywhere]">
            {repo.description || `Built with ${repo.primaryLanguage?.name || 'modern technologies'}.`}
          </p>
        ) : (
          <ul className="mt-3.5 space-y-1.5 text-[13px] leading-snug text-[var(--color-text-secondary)]">
            {highlights.map((point, index) => (
              <li key={index} className="flex min-w-0 items-start gap-2">
                <span
                  className="mt-[2px] text-[var(--color-text-tertiary)] select-none"
                  aria-hidden="true"
                >
                  •
                </span>
                <span className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">{point}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Tech & Framework Pills (Standard & Detailed) */}
        {!isCompact && techTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {techTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Single Spec / Infrastructure Pill Row (Standard & Detailed) */}
        {!isCompact && hasInfraRow && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {hasDocker && hasCI ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/25 bg-emerald-600/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <svg className="h-3 w-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M5 13l4 4L19 7" />
                </svg>
                Docker &amp; CI/CD
              </span>
            ) : (
              <>
                {hasCI && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/25 bg-emerald-600/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    <svg className="h-3 w-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M5 13l4 4L19 7" />
                    </svg>
                    CI/CD: Configured
                  </span>
                )}
                {hasDocker && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300">
                    Dockerized
                  </span>
                )}
              </>
            )}

            {analysis?.indicators?.tests && (
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300">
                <svg className="h-3 w-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {analysis.testing ? `Tests: ${analysis.testing}` : 'Tests: Included'}
              </span>
            )}
            {!analysis?.indicators?.tests && analysis?.testing && (
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300">
                {analysis.testing}
              </span>
            )}
            {analysis?.database && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-text-secondary)]">
                DB: {analysis.database}
              </span>
            )}
            {liveLabel && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                {liveLabel}
              </span>
            )}
          </div>
        )}

        {/* Detailed Metadata Grid (Detailed View Only) */}
        {hasDetailedMeta && (
          <div className="mt-4 space-y-1.5 border-t border-[var(--color-border-default)]/50 pt-3 text-xs">
            {analysis?.architecture && (
              <div className="grid grid-cols-[96px_1fr] gap-2">
                <span className="font-medium text-[var(--color-text-tertiary)]">Architecture</span>
                <span className="font-medium text-[var(--color-text-primary)]">
                  {analysis.architecture}
                </span>
              </div>
            )}
            {analysis?.database && (
              <div className="grid grid-cols-[96px_1fr] gap-2">
                <span className="font-medium text-[var(--color-text-tertiary)]">Database</span>
                <span className="text-[var(--color-text-secondary)]">{analysis.database}</span>
              </div>
            )}
            {analysis?.testing && (
              <div className="grid grid-cols-[96px_1fr] gap-2">
                <span className="font-medium text-[var(--color-text-tertiary)]">Testing</span>
                <span className="text-[var(--color-text-secondary)]">{analysis.testing}</span>
              </div>
            )}
            {analysis?.capabilities && (
              <div className="grid grid-cols-[96px_1fr] gap-2">
                <span className="font-medium text-[var(--color-text-tertiary)]">Capabilities</span>
                <span className="text-[var(--color-text-secondary)]">{analysis.capabilities}</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-4">
        {/* Multi-Language Proportion Bar (Standard & Detailed) */}
        {!isCompact && languageBreakdown.length > 0 && (
          <RepoLanguageBar languages={languageBreakdown} className="mb-3" />
        )}

        {/* Card Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-default)] pt-3 text-xs text-[var(--color-text-secondary)]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 font-medium">
              <svg
                className="h-3.5 w-3.5 text-[var(--color-text-tertiary)]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                />
              </svg>
              <span className="tabular-nums">{formatNumber(repo.stargazerCount)}</span> stars
            </span>

            <span className="inline-flex items-center gap-1 font-medium">
              <svg
                className="h-3.5 w-3.5 text-[var(--color-text-tertiary)]"
                fill="currentColor"
                viewBox="0 0 16 16"
              >
                <path d="M5 3.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm0 2.122a2.25 2.25 0 10-1.5 0v.878A2.25 2.25 0 005.75 8.5h1.5v2.128a2.251 2.251 0 101.5 0V8.5h1.5a2.25 2.25 0 002.25-2.25v-.878a2.25 2.25 0 10-1.5 0v.878a.75.75 0 01-.75.75h-4.5A.75.75 0 015 6.25v-.878zm3.75 7.378a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm3-8.75a.75.75 0 100-1.5.75.75 0 000 1.5z" />
              </svg>
              <span className="tabular-nums">{formatNumber(repo.forkCount)}</span> forks
            </span>

            {typeof repo.commitCount === 'number' && repo.commitCount > 0 && (
              <span className="inline-flex items-center gap-1 font-medium">
                <svg
                  className="h-3.5 w-3.5 text-[var(--color-text-tertiary)]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <circle cx="12" cy="12" r="3" strokeWidth="2" />
                  <path strokeLinecap="round" strokeWidth="2" d="M3 12h6m6 0h6" />
                </svg>
                <span className="tabular-nums">{formatNumber(repo.commitCount)}</span>{' '}
                {repo.commitCount === 1 ? 'commit' : 'commits'}
              </span>
            )}

            {isCompact && repo.primaryLanguage && (
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-text-primary)]">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: repo.primaryLanguage.color }}
                />
                {repo.primaryLanguage.name}
              </span>
            )}

            {repo.license?.spdxId && (
              <span
                title={repo.license.name || repo.license.spdxId}
                className="inline-flex items-center gap-1 rounded border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-text-secondary)]"
              >
                <svg
                  className="h-3 w-3 text-[var(--color-text-tertiary)]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
                  />
                </svg>
                {repo.license.spdxId}
              </span>
            )}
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

export const TemplateProjectFocused: React.FC<TemplateProjectFocusedProps> = ({
  profile,
  className = '',
}) => {
  const [filterBy, setFilterBy] = useState<ProjectSortOption>('all');
  const [viewMode, setViewMode] = useState<ProjectViewMode>('detailed');

  const displayedRepos = useMemo(
    () => sortAndFilterRepositories(profile, filterBy),
    [filterBy, profile]
  );

  const joinDate = `Joined ${formatShortMonthYear(profile.user.createdAt)}`;

  return (
    <div className={cn('w-full', className)}>
      {/* Top Profile Summary Strip */}
      <section className="border-b border-[var(--color-border-default)] bg-[var(--color-bg-secondary)]">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-[minmax(270px,1.05fr)_auto_minmax(280px,1.05fr)_minmax(290px,1.15fr)] xl:items-center">
            {/* 1. Identity & Meta */}
            <div className="min-w-0">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.user.avatarUrl}
                  alt={profile.user.login}
                  width="76"
                  height="76"
                  className="h-[76px] w-[76px] shrink-0 rounded-full border-2 border-[var(--color-border-default)] bg-[var(--color-bg-tertiary)] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h1 className="truncate text-lg font-bold leading-tight text-[var(--color-text-primary)]">
                    {profile.user.name || profile.user.login}
                  </h1>
                  <p className="truncate text-sm text-[var(--color-text-secondary)]">
                    @{profile.user.login}
                  </p>
                  <a
                    href={`https://github.com/${profile.user.login}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex w-full max-w-[200px] items-center justify-center gap-1.5 rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-tertiary)]"
                  >
                    <svg className="h-3.5 w-3.5 shrink-0" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                    </svg>
                    Follow on GitHub
                  </a>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-[var(--color-text-secondary)]">
                {profile.user.company && (
                  <span className="inline-flex items-center gap-1">
                    <svg className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <span>{profile.user.company.replace('@', '')}</span>
                  </span>
                )}
                {profile.user.location && (
                  <span className="inline-flex items-center gap-1">
                    <svg className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>{profile.user.location}</span>
                  </span>
                )}
                {profile.user.websiteUrl && (
                  <a
                    href={
                      profile.user.websiteUrl.startsWith('http')
                        ? profile.user.websiteUrl
                        : `https://${profile.user.websiteUrl}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--color-accent)] hover:underline"
                  >
                    <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    <span className="truncate max-w-[160px]">
                      {profile.user.websiteUrl.replace(/^https?:\/\//, '')}
                    </span>
                  </a>
                )}
                <span className="inline-flex items-center gap-1">
                  <svg className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>{joinDate}</span>
                </span>
              </div>
            </div>

            {/* 2. Stats Column */}
            <div className="flex items-center justify-around gap-6 border-t border-[var(--color-border-default)] pt-4 md:border-t-0 md:pt-0 xl:flex-col xl:justify-center xl:gap-4 xl:border-l xl:px-6">
              <div className="text-center">
                <div className="text-2xl font-bold leading-none text-[var(--color-text-primary)] tabular-nums">
                  {formatNumber(profile.stats.totalRepos)}
                </div>
                <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
                  Public Repos
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold leading-none text-[var(--color-text-primary)] tabular-nums">
                  {formatNumber(profile.stats.totalStars)}
                </div>
                <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
                  Stars
                </div>
              </div>
            </div>

            {/* 3. Contributions Activity */}
            <div className="min-w-0 border-t border-[var(--color-border-default)] pt-4 xl:border-t-0 xl:border-l xl:pl-6 xl:pt-0">
              <CompactHeatmap profile={profile} />
            </div>

            {/* 4. Tech Stack & Languages */}
            <div className="min-w-0 border-t border-[var(--color-border-default)] pt-4 xl:border-t-0 xl:border-l xl:pl-6 xl:pt-0">
              <CompactTechStack languages={profile.languages} />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Public Projects */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {displayedRepos.length > 0 ? (
          <section>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
                  Public Projects
                </h2>
                <Dropdown
                  options={PROJECT_SORT_OPTIONS}
                  value={filterBy}
                  onChange={(val) => setFilterBy(val as ProjectSortOption)}
                  className="w-40"
                />
              </div>

              {/* View Mode Selector (Compact | Standard | Detailed) */}
              <div className="flex items-center self-start sm:self-auto rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] p-0.5 text-xs">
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

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {displayedRepos.map((repo) => (
                <ProjectFocusedCard key={repo.name} repo={repo} viewMode={viewMode} />
              ))}
            </div>
          </section>
        ) : (
          <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] p-8 text-center text-sm text-[var(--color-text-secondary)]">
            No public repositories found for this profile.
          </div>
        )}

        {/* External Open Source Contributions */}
        {profile.contributions?.externalContributions &&
          profile.contributions.externalContributions.length > 0 && (
            <ExternalContributions
              contributions={profile.contributions.externalContributions}
              totalPRs={profile.contributions.externalPRCount ?? 0}
              totalCommits={profile.contributions.externalCommitCount ?? 0}
            />
          )}
      </div>
    </div>
  );
};
