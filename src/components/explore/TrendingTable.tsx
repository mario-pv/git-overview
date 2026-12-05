'use client';

import React from 'react';
import Link from 'next/link';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/Badge';
import { formatNumber } from '@/lib/utils/github-transform';
import type { TrendingRepository, TrendingWindow } from '@/lib/types/trending';
import { WINDOW_PERIOD_TEXT } from '@/lib/types/trending';

interface TrendingTableProps {
  repos: TrendingRepository[];
  since: TrendingWindow;
}

export const TrendingTable: React.FC<TrendingTableProps> = ({ repos, since }) => {
  return (
    <Table className="w-full table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead className="w-10 sm:w-12 text-center px-2 sm:px-4">#</TableHead>
          <TableHead className="w-auto px-2 sm:px-4">Repository</TableHead>
          <TableHead className="w-24 sm:w-36 text-right px-2 sm:px-4">
            Stars {WINDOW_PERIOD_TEXT[since]}
          </TableHead>
          <TableHead className="w-20 sm:w-28 text-right px-2 sm:px-4">
            Total
          </TableHead>
          <TableHead className="w-24 sm:w-32 text-right sm:text-left px-2 sm:px-4">
            Language
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {repos.map((repo) => (
          <TableRow key={repo.nameWithOwner} href={repo.url} target="_blank">
            <TableCell className="font-medium text-[var(--color-text-secondary)] text-center px-2 sm:px-4 py-3">
              {repo.rank}
            </TableCell>
            <TableCell className="px-2 sm:px-4 py-3 min-w-0">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <Link
                  href={`/${repo.owner}`}
                  className="shrink-0"
                  aria-label={`View ${repo.owner}'s portfolio`}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={repo.avatarUrl}
                    alt={repo.owner}
                    loading="lazy"
                    className="h-7 w-7 sm:h-8 sm:w-8 rounded-full hover:ring-2 hover:ring-[var(--color-accent-blue)] shrink-0"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate block font-medium text-[var(--color-accent)] hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {repo.nameWithOwner}
                  </a>
                  {repo.description && (
                    <p className="truncate text-xs text-[var(--color-text-tertiary)] block">
                      {repo.description}
                    </p>
                  )}
                </div>
              </div>
            </TableCell>
            <TableCell className="text-right font-mono text-[var(--color-text-primary)] px-2 sm:px-4 py-3 whitespace-nowrap">
              +{formatNumber(repo.periodStars)}
            </TableCell>
            <TableCell className="text-right font-mono text-[var(--color-text-secondary)] px-2 sm:px-4 py-3 whitespace-nowrap">
              ★ {formatNumber(repo.stargazerCount)}
            </TableCell>
            <TableCell className="px-2 sm:px-4 py-3 whitespace-nowrap text-right sm:text-left">
              {repo.language && (
                <Badge variant="default" size="sm" color={repo.language.color}>
                  {repo.language.name}
                </Badge>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
