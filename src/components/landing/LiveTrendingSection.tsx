'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { TrendingRepository } from '@/lib/types/trending';
import type { RankedRepository } from '@/lib/types/rankings';
import { formatNumber } from '@/lib/utils/github-transform';

interface TrendingDisplayItem {
  rank: string;
  repo: string;
  owner: string;
  language: string;
  langColor: string;
  stars: string;
  trend: string;
  profileUrl: string;
}

const DEFAULT_EXPLORE_TOP_3: TrendingDisplayItem[] = [
  {
    rank: '01',
    repo: 'sindresorhus / awesome',
    owner: 'sindresorhus',
    language: 'Markdown',
    langColor: '#083fa1',
    stars: '342k',
    trend: 'Explore',
    profileUrl: '/sindresorhus',
  },
  {
    rank: '02',
    repo: 'codecrafters-io / build-your-own-x',
    owner: 'codecrafters-io',
    language: 'Markdown',
    langColor: '#083fa1',
    stars: '325k',
    trend: 'Explore',
    profileUrl: '/codecrafters-io',
  },
  {
    rank: '03',
    repo: 'kamranahmedse / developer-roadmap',
    owner: 'kamranahmedse',
    language: 'TypeScript',
    langColor: '#3178c6',
    stars: '295k',
    trend: 'Explore',
    profileUrl: '/kamranahmedse',
  },
];

function mapTrendingToDisplay(repos: TrendingRepository[]): TrendingDisplayItem[] {
  return repos
    .filter((item) => item.owner && item.name && item.stargazerCount > 0)
    .slice(0, 3)
    .map((item, idx) => ({
      rank: String(idx + 1).padStart(2, '0'),
      repo: `${item.owner} / ${item.name}`,
      owner: item.owner,
      language: item.language?.name || 'Code',
      langColor: item.language?.color || '#8b949e',
      stars: formatNumber(item.stargazerCount),
      trend: item.periodStars > 0 ? `+${formatNumber(item.periodStars)}` : 'Daily',
      profileUrl: `/${item.owner}`,
    }));
}

function mapRankedToDisplay(repos: RankedRepository[]): TrendingDisplayItem[] {
  return repos.slice(0, 3).map((item, idx) => {
    const [owner, name] = item.nameWithOwner.split('/');
    return {
      rank: String(idx + 1).padStart(2, '0'),
      repo: `${owner} / ${name || item.nameWithOwner}`,
      owner: owner || item.owner.login,
      language: item.primaryLanguage?.name || 'Code',
      langColor: item.primaryLanguage?.color || '#8b949e',
      stars: formatNumber(item.stargazerCount),
      trend: 'Top Ranked',
      profileUrl: `/${owner || item.owner.login}`,
    };
  });
}

export const LiveTrendingSection: React.FC = () => {
  const [items, setItems] = useState<TrendingDisplayItem[]>(DEFAULT_EXPLORE_TOP_3);

  useEffect(() => {
    let active = true;

    async function loadTopThree() {
      try {
        const res = await fetch('/api/trending?since=daily');
        if (res.ok) {
          const json = (await res.json()) as {
            success?: boolean;
            data?: TrendingRepository[];
          };
          if (active && json.success && Array.isArray(json.data) && json.data.length > 0) {
            setItems(mapTrendingToDisplay(json.data));
            return;
          }
        }

        const rankRes = await fetch('/api/rankings?type=repos&limit=3');
        if (rankRes.ok) {
          const rankJson = (await rankRes.json()) as {
            success?: boolean;
            data?: RankedRepository[];
          };
          if (active && rankJson.success && Array.isArray(rankJson.data) && rankJson.data.length > 0) {
            setItems(mapRankedToDisplay(rankJson.data));
          }
        }
      } catch {
        // Keep curated Explore defaults on network failure
      }
    }

    loadTopThree();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mt-10 sm:mt-12 w-full overflow-hidden rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] shadow-2xs">
      {/* Table Title Bar */}
      <div className="flex items-center justify-between border-b border-[var(--color-border-default)] bg-[var(--color-bg-tertiary)]/50 px-4 py-2.5">
        <span className="font-mono text-[11px] sm:text-xs font-bold tracking-wider text-[var(--color-text-primary)]">
          LIVE TRENDING REPOSITORIES
        </span>
        <Link
          href="/trending"
          className="font-mono text-[11px] font-medium text-[var(--color-accent)] hover:underline"
        >
          View all &rarr;
        </Link>
      </div>

      {/* Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-[var(--color-border-default)] text-[11px] font-semibold text-[var(--color-text-secondary)]">
              <th className="py-2.5 px-4 w-12 font-medium">RANK</th>
              <th className="py-2.5 px-4 font-medium">REPOSITORY</th>
              <th className="py-2.5 px-4 font-medium">LANGUAGE</th>
              <th className="py-2.5 px-4 font-medium">STARS</th>
              <th className="py-2.5 px-4 font-medium text-left">TREND</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border-default)]">
            {items.map((item) => (
              <tr
                key={`${item.rank}-${item.repo}`}
                className="hover:bg-[var(--color-bg-tertiary)]/50 transition-colors group"
              >
                <td className="py-3 px-4 text-[var(--color-text-secondary)]">
                  {item.rank}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1.5">
                    <Link
                      href={item.profileUrl}
                      className="text-[var(--color-text-primary)] font-medium hover:underline hover:text-[var(--color-accent)] transition-colors"
                    >
                      {item.repo}
                    </Link>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="inline-flex items-center gap-1.5 text-[var(--color-text-primary)]">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.langColor }}
                    />
                    <span>{item.language}</span>
                  </span>
                </td>
                <td className="py-3 px-4 text-[var(--color-text-primary)] tabular-nums">
                  {item.stars}
                </td>
                <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <span className="text-[10px]">▲</span>
                    <span>{item.trend}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
