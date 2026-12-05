'use client';

import React from 'react';
import Link from 'next/link';

interface ShowcaseRepoSample {
  name: string;
  category: string;
  description: string;
  language: string;
  langColor: string;
  stars: string;
  forks: string;
  techs: string[];
}

interface ShowcaseOrgSample {
  name: string;
  login: string;
  bio: string;
  avatarUrl: string;
  reposCount: string;
  starsCount: string;
  repos: [ShowcaseRepoSample, ShowcaseRepoSample];
}

const BITCOIN_ORG_SAMPLE: ShowcaseOrgSample = {
  name: 'Bitcoin',
  login: 'bitcoin',
  bio: 'Bitcoin Core integration/staging tree and Bitcoin Improvement Proposals.',
  avatarUrl: 'https://avatars.githubusercontent.com/bitcoin?s=96',
  reposCount: '4',
  starsCount: '102k+',
  repos: [
    {
      name: 'bitcoin',
      category: 'Systems / Cryptography',
      description: 'Bitcoin Core integration/staging tree.',
      language: 'C++',
      langColor: '#f34b7d',
      stars: '91.2k',
      forks: '39.6k',
      techs: ['C++', 'Cryptography'],
    },
    {
      name: 'bips',
      category: 'Specifications',
      description: 'Bitcoin Improvement Proposals.',
      language: 'Wikitext',
      langColor: '#fc5757',
      stars: '11.1k',
      forks: '6.1k',
      techs: ['Wikitext', 'Docs'],
    },
  ],
};

const TAILWIND_ORG_SAMPLE: ShowcaseOrgSample = {
  name: 'Tailwind Labs',
  login: 'tailwindlabs',
  bio: 'Creators of Tailwind CSS, Headless UI, and modern web UI primitives.',
  avatarUrl: 'https://avatars.githubusercontent.com/tailwindlabs?s=96',
  reposCount: '50+',
  starsCount: '135k+',
  repos: [
    {
      name: 'tailwindcss',
      category: 'Developer Tooling',
      description: 'A utility-first CSS framework for rapid UI development.',
      language: 'TypeScript',
      langColor: '#3178c6',
      stars: '86k',
      forks: '4.4k',
      techs: ['TypeScript', 'CSS'],
    },
    {
      name: 'headlessui',
      category: 'Frontend / UI Library',
      description: 'Completely unstyled, fully accessible UI components for React and Vue.',
      language: 'TypeScript',
      langColor: '#3178c6',
      stars: '27k',
      forks: '1.2k',
      techs: ['TypeScript', 'React'],
    },
  ],
};

export const TemplateShowcaseCards: React.FC = () => {
  return (
    <div id="templates" className="relative w-full max-w-[620px] mx-auto lg:max-w-none">
      {/* 01 / GITHUB Template */}
      <div className="relative z-10 w-full max-w-[480px]">
        <div className="mb-2 flex items-center gap-2">
          <span className="font-mono text-xs font-semibold tracking-wider text-[var(--color-text-secondary)]">
            01 / GITHUB Template
          </span>
        </div>

        <Link
          href={`/${BITCOIN_ORG_SAMPLE.login}?template=github`}
          className="block rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] p-4 shadow-sm transition-transform hover:scale-[1.01]"
        >
          <div className="flex items-start gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BITCOIN_ORG_SAMPLE.avatarUrl}
              alt={BITCOIN_ORG_SAMPLE.login}
              width={48}
              height={48}
              className="h-12 w-12 shrink-0 rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-tertiary)] object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-xs font-bold text-[var(--color-text-primary)]">
                  {BITCOIN_ORG_SAMPLE.name}
                </span>
                <span className="truncate text-[10px] text-[var(--color-text-secondary)]">
                  @{BITCOIN_ORG_SAMPLE.login}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-[10px] leading-tight text-[var(--color-text-secondary)]">
                {BITCOIN_ORG_SAMPLE.bio}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3 border-b border-[var(--color-border-default)] pb-1.5 text-[10px] font-medium text-[var(--color-text-secondary)]">
            <span className="border-b-2 border-emerald-500 pb-1 font-semibold text-[var(--color-text-primary)]">
              Contributions
            </span>
            <span>Repository</span>
            <span>Stars</span>
          </div>

          {/* Deterministic activity heatmap preview */}
          <div className="mt-2.5">
            <div className="mb-1 flex items-center justify-between text-[9px] text-[var(--color-text-secondary)]">
              <span>1.4k contributions</span>
              <span>Nov</span>
            </div>
            <div className="grid grid-rows-4 grid-flow-col gap-0.5 overflow-hidden">
              {Array.from({ length: 96 }).map((_, i) => {
                const levels = [
                  'bg-[var(--color-bg-tertiary)]',
                  'bg-emerald-200 dark:bg-emerald-950',
                  'bg-emerald-400 dark:bg-emerald-800',
                  'bg-emerald-500 dark:bg-emerald-600',
                  'bg-emerald-600 dark:bg-emerald-500',
                ];
                const val = (i * 7 + 3) % 17;
                const level = val < 7 ? 0 : val < 11 ? 1 : val < 14 ? 2 : val < 16 ? 3 : 4;
                return <div key={i} className={`h-1.5 w-1.5 rounded-[1px] ${levels[level]}`} />;
              })}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 text-[10px]">
            {BITCOIN_ORG_SAMPLE.repos.map((repo) => (
              <div
                key={repo.name}
                className="rounded border border-[var(--color-border-default)] bg-[var(--color-bg-primary)]/70 p-2"
              >
                <div className="truncate font-semibold text-[var(--color-text-primary)]">
                  {repo.name}
                </div>
                <div className="mt-1 flex items-center gap-2 text-[9px] text-[var(--color-text-secondary)]">
                  <span className="flex items-center gap-1 truncate">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: repo.langColor }}
                    />
                    <span className="truncate">{repo.language}</span>
                  </span>
                  <span className="shrink-0">★ {repo.stars}</span>
                </div>
              </div>
            ))}
          </div>
        </Link>
      </div>

      {/* 02 / PROJECT FOCUSED Template */}
      <div className="relative z-20 mt-[-32px] sm:mt-[-44px] ml-auto w-full max-w-[520px]">
        <div className="mb-2 flex items-center justify-end gap-2 pr-2">
          <span className="font-mono text-xs font-semibold tracking-wider text-[var(--color-text-secondary)]">
            02 / PROJECT FOCUSED Template
          </span>
        </div>

        <Link
          href={`/${TAILWIND_ORG_SAMPLE.login}?template=project-focused`}
          className="block rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] p-3.5 text-[var(--color-text-primary)] shadow-xl ring-1 ring-[var(--color-border-subtle)]/40 transition-transform hover:scale-[1.015]"
        >
          <div className="flex items-center justify-between gap-2.5 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] p-2.5">
            <div className="flex items-center gap-2 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={TAILWIND_ORG_SAMPLE.avatarUrl}
                alt={TAILWIND_ORG_SAMPLE.login}
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-tertiary)] object-cover"
              />
              <div className="min-w-0">
                <div className="truncate text-[10px] font-bold text-[var(--color-text-primary)]">
                  {TAILWIND_ORG_SAMPLE.name}
                </div>
                <div className="truncate text-[8px] text-[var(--color-text-secondary)]">
                  @{TAILWIND_ORG_SAMPLE.login}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 text-center shrink-0 border-l border-[var(--color-border-default)] pl-2.5">
              <div>
                <div className="text-[10px] font-bold text-[var(--color-text-primary)]">
                  {TAILWIND_ORG_SAMPLE.reposCount}
                </div>
                <div className="text-[7px] uppercase text-[var(--color-text-tertiary)]">Repos</div>
              </div>
              <div>
                <div className="text-[10px] font-bold text-[var(--color-text-primary)]">
                  {TAILWIND_ORG_SAMPLE.starsCount}
                </div>
                <div className="text-[7px] uppercase text-[var(--color-text-tertiary)]">Stars</div>
              </div>
            </div>

            <div className="flex items-center gap-2 border-l border-[var(--color-border-default)] pl-2.5 shrink-0">
              <div className="relative h-8 w-8">
                <svg viewBox="0 0 36 36" className="h-8 w-8 -rotate-90">
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="transparent"
                    stroke="var(--color-bg-tertiary)"
                    strokeWidth="5"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="transparent"
                    stroke="#3178c6"
                    strokeWidth="5"
                    strokeDasharray="52 88"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="transparent"
                    stroke="#563d7c"
                    strokeWidth="5"
                    strokeDasharray="22 88"
                    strokeDashoffset="-52"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="transparent"
                    stroke="#10b981"
                    strokeWidth="5"
                    strokeDasharray="14 88"
                    strokeDashoffset="-74"
                  />
                </svg>
              </div>
              <div className="space-y-0.5 text-[7px] text-[var(--color-text-secondary)]">
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3178c6]" />
                  <span>TS</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#563d7c]" />
                  <span>CSS</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-2.5 mb-1.5 text-[10px] font-bold text-[var(--color-text-primary)]">
            Public Projects
          </div>

          <div className="grid grid-cols-2 gap-2">
            {TAILWIND_ORG_SAMPLE.repos.map((repo) => (
              <div
                key={repo.name}
                className="flex flex-col justify-between rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] p-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[9px] font-bold text-[var(--color-text-primary)]">
                      {repo.name}
                    </span>
                    <span className="shrink-0 rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-1.5 py-0.5 text-[7px] text-[var(--color-text-secondary)]">
                      Public
                    </span>
                  </div>
                  <div className="truncate text-[7px] text-[var(--color-text-tertiary)]">
                    {repo.category}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[7px] text-[var(--color-text-secondary)]">
                    • {repo.description}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {repo.techs.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-1.5 py-0.5 text-[7px] font-medium text-emerald-700 dark:text-emerald-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-[var(--color-border-default)] pt-1.5 text-[7px] text-[var(--color-text-tertiary)]">
                  <span>
                    ☆ {repo.stars} · ⑂ {repo.forks}
                  </span>
                  <span>Public</span>
                </div>
              </div>
            ))}
          </div>
        </Link>
      </div>
    </div>
  );
};
