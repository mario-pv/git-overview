'use client';

import React from 'react';
import Link from 'next/link';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/Badge';
import { formatNumber } from '@/lib/utils/github-transform';
import type { RankedRepository } from '@/lib/types/rankings';

interface ReposTableProps {
  repos: RankedRepository[];
}

export const ReposTable: React.FC<ReposTableProps> = ({ repos }) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>Repository</TableHead>
          <TableHead className="text-right">Stars</TableHead>
          <TableHead className="text-right hidden sm:table-cell">Forks</TableHead>
          <TableHead className="hidden md:table-cell">Language</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {repos.map((repo) => (
          <TableRow key={repo.nameWithOwner} href={`/${repo.owner.login}`}>
            <TableCell className="font-medium text-[var(--color-text-secondary)]">
              {repo.rank}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={repo.owner.avatarUrl}
                  alt={repo.owner.login}
                  width="32"
                  height="32"
                  loading="lazy"
                  className="h-8 w-8 rounded-full"
                />
                <div className="min-w-0">
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="font-medium text-[var(--color-accent)] hover:underline inline-flex items-center gap-1"
                  >
                    <span>{repo.nameWithOwner}</span>
                    <span className="text-xs opacity-70">↗</span>
                  </a>
                  {repo.description && (
                    <p className="truncate text-xs text-[var(--color-text-tertiary)]">
                      {repo.description}
                    </p>
                  )}
                </div>
              </div>
            </TableCell>
            <TableCell className="text-right font-mono text-[var(--color-text-primary)]">
              ★ {formatNumber(repo.stargazerCount)}
            </TableCell>
            <TableCell className="hidden text-right font-mono text-[var(--color-text-secondary)] sm:table-cell">
              {formatNumber(repo.forkCount)}
            </TableCell>
            <TableCell className="hidden md:table-cell">
              {repo.primaryLanguage && (
                <Badge variant="default" size="sm" color={repo.primaryLanguage.color}>
                  {repo.primaryLanguage.name}
                </Badge>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

