import React from 'react';
import Link from 'next/link';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-border-default)] bg-[var(--color-bg-primary)] mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2 text-[var(--color-text-secondary)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/favicon.svg" alt="git-overview" className="h-5 w-5" />
            <span className="text-sm">git-overview &copy; {currentYear}</span>
          </div>

          <nav className="flex items-center gap-6">
            <Link
              href="/trending"
              className="text-sm text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-text-primary)]"
            >
              Trending
            </Link>
            <Link
              href="/trending/globe"
              className="text-sm text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-text-primary)]"
            >
              Globe
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
};

