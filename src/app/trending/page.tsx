import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ExploreTabs } from '@/components/explore/ExploreTabs';
import { TrendingTable } from '@/components/explore/TrendingTable';
import { fetchTrending } from '@/lib/server/trending';
import {
  normalizeTrendingWindow,
  normalizeTrendingLanguage,
  TRENDING_WINDOWS,
  WINDOW_LABEL,
} from '@/lib/types/trending';
import { RANKING_LANGUAGES } from '@/lib/types/rankings';
import { cn } from '@/lib/utils/cn';

export const metadata: Metadata = {
  title: 'Trending — Top Trending Repositories on GitHub',
  description: 'Explore what the GitHub developer community is most excited about today.',
};

export default async function TrendingPage({
  searchParams,
}: {
  searchParams: Promise<{ since?: string; language?: string }>;
}) {
  const { since: rawSince, language: rawLang } = await searchParams;
  const since = normalizeTrendingWindow(rawSince);
  const language = normalizeTrendingLanguage(rawLang);

  const result = await fetchTrending({
    since,
    language: language || undefined,
  });

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] transition-colors duration-200">
      <Header />

      <main className="flex-1 w-full">
        {/* Explore Tabs (Trending & Globe) */}
        <div className="mx-auto flex max-w-7xl justify-center px-4 pt-8 sm:px-6 lg:px-8">
          <ExploreTabs />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">
                Trending Repositories
              </h1>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                See what the GitHub community is building and starring.
              </p>
            </div>

            {/* Timeframe switch */}
            <div className="flex rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] p-1">
              {TRENDING_WINDOWS.map((w) => (
                <Link
                  key={w}
                  href={`/trending?since=${w}${language ? `&language=${encodeURIComponent(language)}` : ''}`}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-sm font-medium transition-all',
                    since === w
                      ? 'lang-pill-active font-semibold shadow-sm'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  )}
                >
                  {WINDOW_LABEL[w]}
                </Link>
              ))}
            </div>
          </div>

          {/* Language filter */}
          <div className="mb-6 flex flex-wrap gap-1.5 pb-2">
            <Link
              href={`/trending?since=${since}`}
              className={cn(
                'rounded-full px-3 py-1 text-xs transition-all',
                !language
                  ? 'lang-pill-active font-semibold shadow-sm ring-1 ring-black/10 dark:ring-white/20'
                  : 'border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)] hover:border-[var(--color-border-subtle)] font-medium'
              )}
            >
              All Languages
            </Link>
            {RANKING_LANGUAGES.map((lang) => {
              const isSelected = language?.toLowerCase() === lang.toLowerCase();
              return (
                <Link
                  key={lang}
                  href={`/trending?since=${since}&language=${encodeURIComponent(lang)}`}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs transition-all',
                    isSelected
                      ? 'lang-pill-active font-semibold shadow-sm ring-1 ring-black/10 dark:ring-white/20'
                      : 'border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)] hover:border-[var(--color-border-subtle)] font-medium'
                  )}
                >
                  {lang}
                </Link>
              );
            })}
          </div>

          {/* Trending Table */}
          <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] overflow-hidden shadow-sm">
            <TrendingTable repos={result.data} since={since} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
