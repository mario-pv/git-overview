'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils/cn';

interface NotableRepo {
  id: string;
  name: string;
  owner: string;
  repoPath: string;
  description: string;
  stars: string;
  language: string;
  langColor: string;
  category: 'Essential Learning' | 'AI Agents & Automation' | 'System Design & Roadmaps' | 'Developer Tooling';
  url: string;
}

const CATEGORIES = [
  'All',
  'Essential Learning',
  'AI Agents & Automation',
  'System Design & Roadmaps',
  'Developer Tooling',
] as const;

type Category = (typeof CATEGORIES)[number];

const NOTABLE_REPOS: NotableRepo[] = [
  // Essential Developer & Learning Resources
  {
    id: 'awesome',
    name: 'Awesome Lists',
    owner: 'sindresorhus',
    repoPath: 'sindresorhus/awesome',
    description:
      'Curated directories covering nearly every programming language, framework, and tech topic.',
    stars: '342k',
    language: 'Markdown',
    langColor: '#083fa1',
    category: 'Essential Learning',
    url: 'https://github.com/sindresorhus/awesome',
  },
  {
    id: 'build-your-own-x',
    name: 'Build Your Own X',
    owner: 'codecrafters-io',
    repoPath: 'codecrafters-io/build-your-own-x',
    description:
      'Step-by-step tutorials for recreating technologies like Git, Docker, databases, and operating systems from scratch.',
    stars: '325k',
    language: 'Markdown',
    langColor: '#083fa1',
    category: 'Essential Learning',
    url: 'https://github.com/codecrafters-io/build-your-own-x',
  },
  {
    id: 'free-for-dev',
    name: 'Free for Dev',
    owner: 'ripienaar',
    repoPath: 'ripienaar/free-for-dev',
    description:
      'A comprehensive list of software, cloud infrastructure, APIs, and hosting services offering free tiers for developers.',
    stars: '98k',
    language: 'HTML',
    langColor: '#e34c26',
    category: 'Essential Learning',
    url: 'https://github.com/ripienaar/free-for-dev',
  },
  {
    id: 'free-programming-books',
    name: 'Free Programming Books',
    owner: 'EbookFoundation',
    repoPath: 'EbookFoundation/free-programming-books',
    description:
      'An extensive, multilingual collection of free coding books, cheat sheets, and interactive courses.',
    stars: '338k',
    language: 'Markdown',
    langColor: '#083fa1',
    category: 'Essential Learning',
    url: 'https://github.com/EbookFoundation/free-programming-books',
  },
  {
    id: 'the-algorithms',
    name: 'The Algorithms',
    owner: 'TheAlgorithms',
    repoPath: 'TheAlgorithms/Python',
    description:
      'Open-source implementations of standard data structures and algorithms across dozens of programming languages.',
    stars: '194k',
    language: 'Python',
    langColor: '#3572A5',
    category: 'Essential Learning',
    url: 'https://github.com/TheAlgorithms/Python',
  },

  // Trending AI Agents & Automation
  {
    id: 'autogpt',
    name: 'AutoGPT',
    owner: 'Significant-Gravitas',
    repoPath: 'Significant-Gravitas/AutoGPT',
    description:
      'The vision of accessible AI for everyone, to use and to build on. Autonomous multi-step agents that solve real-world problems.',
    stars: '168k',
    language: 'Python',
    langColor: '#3572A5',
    category: 'AI Agents & Automation',
    url: 'https://github.com/Significant-Gravitas/AutoGPT',
  },
  {
    id: 'langchain',
    name: 'LangChain',
    owner: 'langchain-ai',
    repoPath: 'langchain-ai/langchain',
    description:
      'Building applications with LLMs through composability, tool integrations, and collaborative agent workflows.',
    stars: '99k',
    language: 'Python',
    langColor: '#3572A5',
    category: 'AI Agents & Automation',
    url: 'https://github.com/langchain-ai/langchain',
  },
  {
    id: 'metagpt',
    name: 'MetaGPT',
    owner: 'geekan',
    repoPath: 'geekan/MetaGPT',
    description:
      'The Multi-Agent Framework: Assign different roles to GPTs to form a collaborative software company for complex tasks.',
    stars: '47k',
    language: 'Python',
    langColor: '#3572A5',
    category: 'AI Agents & Automation',
    url: 'https://github.com/geekan/MetaGPT',
  },
  {
    id: 'crewai',
    name: 'CrewAI',
    owner: 'joaomdmoura',
    repoPath: 'joaomdmoura/crewAI',
    description:
      'Framework for orchestrating role-playing, autonomous AI agents. Fosters collective intelligence for advanced automation.',
    stars: '25k',
    language: 'Python',
    langColor: '#3572A5',
    category: 'AI Agents & Automation',
    url: 'https://github.com/joaomdmoura/crewAI',
  },
  {
    id: 'llamaindex',
    name: 'LlamaIndex',
    owner: 'run-llama',
    repoPath: 'run-llama/llama_index',
    description:
      'Context-augmented data framework for LLM applications, embeddings, and intelligent agent retrieval pipelines.',
    stars: '39k',
    language: 'Python',
    langColor: '#3572A5',
    category: 'AI Agents & Automation',
    url: 'https://github.com/run-llama/llama_index',
  },

  // System Design & Roadmaps
  {
    id: 'developer-roadmap',
    name: 'Developer Roadmap',
    owner: 'kamranahmedse',
    repoPath: 'kamranahmedse/developer-roadmap',
    description:
      'Interactive community-driven roadmaps, guides, and learning paths for modern developers across tech stacks.',
    stars: '295k',
    language: 'TypeScript',
    langColor: '#3178c6',
    category: 'System Design & Roadmaps',
    url: 'https://github.com/kamranahmedse/developer-roadmap',
  },
  {
    id: 'system-design-primer',
    name: 'System Design Primer',
    owner: 'donnemartin',
    repoPath: 'donnemartin/system-design-primer',
    description:
      'Learn how to design large-scale systems and prepare for software engineering system design interviews.',
    stars: '282k',
    language: 'Python',
    langColor: '#3572A5',
    category: 'System Design & Roadmaps',
    url: 'https://github.com/donnemartin/system-design-primer',
  },
  {
    id: 'coding-interview-university',
    name: 'Coding Interview University',
    owner: 'jwasham',
    repoPath: 'jwasham/coding-interview-university',
    description:
      'A complete computer science study plan to become a software engineer at a top tech company.',
    stars: '312k',
    language: 'Markdown',
    langColor: '#083fa1',
    category: 'System Design & Roadmaps',
    url: 'https://github.com/jwasham/coding-interview-university',
  },

  // Developer Tooling & Modern Frameworks
  {
    id: 'shadcn-ui',
    name: 'shadcn/ui',
    owner: 'shadcn',
    repoPath: 'shadcn-ui/ui',
    description:
      'Beautifully designed components that you can copy and paste into your apps. Accessible, customizable, open source.',
    stars: '78k',
    language: 'TypeScript',
    langColor: '#3178c6',
    category: 'Developer Tooling',
    url: 'https://github.com/shadcn-ui/ui',
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    owner: 'vercel',
    repoPath: 'vercel/next.js',
    description:
      'The React framework for the web. Enables full-stack web applications with server-side rendering and static generation.',
    stars: '126k',
    language: 'JavaScript',
    langColor: '#f1e05a',
    category: 'Developer Tooling',
    url: 'https://github.com/vercel/next.js',
  },
  {
    id: 'tailwindcss',
    name: 'Tailwind CSS',
    owner: 'tailwindlabs',
    repoPath: 'tailwindlabs/tailwindcss',
    description:
      'A utility-first CSS framework for rapid UI development with reusable classes and instant design composability.',
    stars: '84k',
    language: 'CSS',
    langColor: '#563d7c',
    category: 'Developer Tooling',
    url: 'https://github.com/tailwindlabs/tailwindcss',
  },
];

export const NotableReposExplorer: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRepos = useMemo(() => {
    return NOTABLE_REPOS.filter((repo) => {
      const matchesCategory =
        selectedCategory === 'All' || repo.category === selectedCategory;
      const matchesSearch =
        searchQuery.trim() === '' ||
        repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        repo.repoPath.toLowerCase().includes(searchQuery.toLowerCase()) ||
        repo.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        repo.language.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Title & Description section */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] px-3 py-1 text-xs font-mono font-medium text-[var(--color-text-secondary)] mb-3">
          <span>📚 Curated Discovery</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
          Essential &amp; Notable Repositories
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--color-text-secondary)] max-w-3xl leading-relaxed">
          A hand-picked directory of legendary open-source projects, developer roadmaps, CS
          fundamentals, and trending AI resources.
        </p>
      </div>

      {/* Filter and Search Bar: Categories on the left, Search on the right */}
      <div className="mb-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Category Filter Pills (with high-contrast active state) */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs transition-all cursor-pointer',
                  isSelected
                    ? 'lang-pill-active font-semibold shadow-sm ring-1 ring-black/10 dark:ring-white/20'
                    : 'border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)] hover:border-[var(--color-border-subtle)] font-medium'
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search input */}
        <div className="w-full md:w-72 shrink-0">
          <div className="relative">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-tertiary)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] pl-9 pr-3 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-tertiary)] focus:border-[var(--color-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-text-primary)] transition-all"
            />
          </div>
        </div>
      </div>

      {/* Repository Cards Grid */}
      {filteredRepos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredRepos.map((repo) => (
            <div
              key={repo.id}
              className="group flex flex-col justify-between rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)]/40 p-5 shadow-2xs hover:border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-secondary)]/80 transition-all"
            >
              <div>
                {/* Header: Title + Category (Clickable to repository) */}
                <div className="flex items-start justify-between gap-3">
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 group/title block focus:outline-none"
                  >
                    <h3 className="text-base font-bold text-[var(--color-text-primary)] group-hover/title:text-[var(--color-accent)] group-hover/title:underline transition-colors flex items-center gap-1.5">
                      <span>{repo.name}</span>
                      <svg className="h-3.5 w-3.5 opacity-50 group-hover/title:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </h3>
                    <div className="font-mono text-xs text-[var(--color-accent)] mt-0.5 hover:underline">
                      {repo.repoPath}
                    </div>
                  </a>
                  <span className="shrink-0 rounded-md bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-text-secondary)]">
                    {repo.category}
                  </span>
                </div>

                {/* Description (Clickable to repository) */}
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block mt-3 text-xs leading-relaxed text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] line-clamp-3 transition-colors"
                >
                  {repo.description}
                </a>
              </div>

              {/* Bottom: Stats & Links */}
              <div className="mt-5 pt-3.5 border-t border-[var(--color-border-default)] flex items-center justify-between text-xs font-mono">
                {/* Language & Stars */}
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 text-[var(--color-text-primary)]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: repo.langColor }}
                    />
                    <span>{repo.language}</span>
                  </span>
                  <span className="text-[var(--color-text-secondary)] font-medium">
                    ★ {repo.stars}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <Link
                    href={`/${repo.owner}`}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] hover:underline transition-colors"
                  >
                    <span>Portfolio</span>
                    <span>↗</span>
                  </Link>

                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-bg-tertiary)] hover:border-[var(--color-border-subtle)] transition-all cursor-pointer shadow-2xs"
                  >
                    <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                    </svg>
                    <span>GitHub</span>
                    <span>↗</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)]/50 p-12 text-center">
          <p className="text-sm text-[var(--color-text-secondary)] font-medium">
            No repositories found matching &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="mt-3 text-xs font-semibold text-[var(--color-accent)] hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
};
