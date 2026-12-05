'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { validateGitHubUsername } from '@/lib/types/portfolio';
import { LiveTrendingSection } from './LiveTrendingSection';
import { TemplateShowcaseCards } from './TemplateShowcaseCards';

export const Hero: React.FC = () => {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = username.trim().replace(/^@/, '');
    const validation = validateGitHubUsername(trimmed);
    if (!validation.valid) {
      setError(validation.errors[0]);
      return;
    }
    setError('');
    setIsLoading(true);
    router.push(`/${trimmed}`);
  };

  return (
    <section className="relative w-full border-b border-[var(--color-border-default)] bg-[var(--color-bg-primary)]">
      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-border-default)]">
        <div className="flex flex-col justify-start px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16 xl:px-18">
          <div className="max-w-[580px]">
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-[-0.035em] leading-[1.08] text-[var(--color-text-primary)]">
              Generate a
              <br />
              GitHub Profile Summary
              <br />
              in Seconds
            </h1>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[var(--color-text-secondary)] font-normal">
              Public repositories, activity, and stats in one clean dashboard.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <div className="relative flex-1">
                <input
                  id="hero-username"
                  type="text"
                  placeholder="github username"
                  aria-label="GitHub username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-4 py-3 font-mono text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-placeholder)] focus:border-[var(--color-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-text-primary)] transition-all shadow-2xs"
                  spellCheck="false"
                  autoCapitalize="off"
                  autoComplete="off"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--color-btn-primary-bg)] px-6 py-3 font-semibold text-[15px] text-[var(--color-btn-primary-text)] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shrink-0 shadow-2xs disabled:opacity-60"
              >
                <span>{isLoading ? 'Generating...' : 'Generate'}</span>
                <span className="text-base leading-none">↗</span>
              </button>
            </form>

            {error && (
              <p className="mt-2 text-xs font-medium text-[var(--color-accent-red)]">{error}</p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)]/60 px-3 py-1.5 font-mono text-xs font-medium text-[var(--color-text-primary)] shadow-2xs">
                <svg
                  className="h-3.5 w-3.5 text-amber-500"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M13 2L3 14h7v8l11-12h-8z" />
                </svg>
                <span>PDF &amp; IMAGE EXPORT</span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)]/60 px-3 py-1.5 font-mono text-xs font-medium text-[var(--color-text-primary)] shadow-2xs">
                <svg
                  className="h-3.5 w-3.5 text-[var(--color-accent-blue)]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                  <path d="M12 18h.01" />
                </svg>
                <span>QR SHARE</span>
              </span>

              <Link
                href="/trending/globe"
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)]/60 px-3 py-1.5 font-mono text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-text-primary)] transition-colors shadow-2xs"
              >
                <svg
                  className="h-3.5 w-3.5 text-emerald-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
                </svg>
                <span>WEBGL GLOBE</span>
              </Link>
            </div>

            <LiveTrendingSection />
          </div>
        </div>

        <div className="flex flex-col justify-center bg-[var(--color-bg-secondary)]/25 px-6 py-10 sm:px-10 sm:py-14 lg:px-12 lg:py-16 xl:px-16 overflow-hidden">
          <TemplateShowcaseCards />
        </div>
      </div>
    </section>
  );
};
