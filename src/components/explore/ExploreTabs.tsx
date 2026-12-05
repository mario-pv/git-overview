'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

const tabs = [
  { href: '/trending', label: 'Trending', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' },
  {
    href: '/trending/globe',
    label: 'Globe',
    icon: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
];

export const ExploreTabs: React.FC = () => {
  const pathname = usePathname();

  return (
    <nav
      className="inline-flex gap-1 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] p-1"
      aria-label="Explore sections"
    >
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex cursor-pointer items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all',
              active
                ? 'bg-[var(--color-bg-primary)] text-[var(--color-accent)] shadow-sm ring-1 ring-[var(--color-border-default)]/60'
                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)]/60 hover:text-[var(--color-text-primary)]'
            )}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={tab.icon} />
            </svg>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
};

