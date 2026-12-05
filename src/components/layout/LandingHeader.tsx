'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { REPO_URL } from '@/lib/constants';
import { formatNumber } from '@/lib/utils/github-transform';

export const LandingHeader: React.FC = () => {
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/repo-stars')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.stars === 'number') {
          setStars(data.stars);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--color-border-default)] bg-[var(--color-bg-primary)]/95 backdrop-blur-md transition-colors">
      <div className="relative flex h-16 w-full items-center justify-between px-4 sm:px-8 lg:px-12">
        {/* Left: Trending & Explore navigation */}
        <nav className="flex items-center gap-4 sm:gap-6 text-sm font-medium text-[var(--color-text-secondary)]">
          <Link
            href="/trending"
            className="hover:text-[var(--color-text-primary)] transition-colors"
          >
            Trending
          </Link>
          <Link
            href="/explore"
            className="hover:text-[var(--color-text-primary)] transition-colors"
          >
            Explore
          </Link>
        </nav>

        {/* Center: git-overview Title */}
        <Link
          href="/"
          className="absolute left-1/2 -translate-x-1/2 flex items-center text-[var(--color-text-primary)] hover:opacity-85 transition-opacity"
          aria-label="git-overview home"
        >
          <span className="text-lg font-bold tracking-tight">git-overview</span>
        </Link>

        {/* Right: Theme Toggle + Repo link + Star button */}
        <div className="flex items-center gap-3 sm:gap-4">
          <ThemeToggle />

          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-text-primary)] hover:text-[var(--color-accent-blue)] transition-colors"
          >
            <svg
              className="h-4 w-4"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <span>GitHub</span>
          </a>

          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-tertiary)] transition-colors shadow-2xs"
            aria-label="Star mario-pv/git-overview on GitHub"
          >
            <span className="text-[13px] leading-none">★</span>
            <span className="inline-flex items-center gap-1">
              {stars !== null && stars > 0 && (
                <span className="tabular-nums">{formatNumber(stars)}</span>
              )}
              <span>Star</span>
            </span>
          </a>
        </div>
      </div>
    </header>
  );
};
