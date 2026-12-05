import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { fetchTopRepositories, fetchTopUsers } from '@/lib/server/rankings';
import { ReposTable } from '@/components/explore/ReposTable';
import { UsersTable } from '@/components/explore/UsersTable';
import { RANKING_LANGUAGES } from '@/lib/types/rankings';
import { cn } from '@/lib/utils/cn';

export const metadata: Metadata = {
  title: 'Rankings — Top GitHub Repositories & Developers',
  description: 'Explore the highest-ranked GitHub repositories and most-followed developers.',
};

export default async function RankingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; language?: string; repoType?: string; sortBy?: string }>;
}) {
  const { tab = 'repos', language = '', repoType = 'original', sortBy = 'followers' } =
    await searchParams;
  const excludeForks = repoType === 'original';

  const [reposResult, usersResult] = await Promise.all([
    tab === 'repos'
      ? fetchTopRepositories(language || undefined, 25, excludeForks)
      : Promise.resolve({ success: true, data: [] }),
    tab === 'users'
      ? fetchTopUsers(sortBy === 'stars' ? 'stars' : 'followers', 25, excludeForks)
      : Promise.resolve({ success: true, data: [] }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">
            GitHub Rankings
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Discover the most popular repositories and top developers.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] p-1">
          <Link
            href="/explore/rankings?tab=repos"
            className={cn(
              'rounded-md px-4 py-1.5 text-sm font-medium transition-colors',
              tab === 'repos'
                ? 'bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            )}
          >
            Repositories
          </Link>
          <Link
            href="/explore/rankings?tab=users"
            className={cn(
              'rounded-md px-4 py-1.5 text-sm font-medium transition-colors',
              tab === 'users'
                ? 'bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            )}
          >
            Users
          </Link>
        </div>
      </div>

      {/* Language filter for Repos */}
      {tab === 'repos' && (
        <div className="mb-6 flex flex-wrap gap-1.5 overflow-x-auto pb-2">
          <Link
            href="/explore/rankings?tab=repos"
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-colors',
              !language
                ? 'bg-[var(--color-text-primary)] text-[var(--color-bg-primary)]'
                : 'border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            )}
          >
            All Languages
          </Link>
          {RANKING_LANGUAGES.map((lang) => (
            <Link
              key={lang}
              href={`/explore/rankings?tab=repos&language=${encodeURIComponent(lang)}`}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                language.toLowerCase() === lang.toLowerCase()
                  ? 'bg-[var(--color-text-primary)] text-[var(--color-bg-primary)]'
                  : 'border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              )}
            >
              {lang}
            </Link>
          ))}
        </div>
      )}

      {tab === 'repos' ? (
        <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] overflow-hidden shadow-sm">
          <ReposTable repos={reposResult.data} />
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] overflow-hidden shadow-sm">
          <UsersTable
            users={usersResult.data}
            userSortBy={sortBy === 'stars' ? 'stars' : 'followers'}
          />
        </div>
      )}
    </div>
  );
}

