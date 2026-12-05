'use client';

import React from 'react';
import Link from 'next/link';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { formatNumber } from '@/lib/utils/github-transform';
import type { RankedUser } from '@/lib/types/rankings';

interface UsersTableProps {
  users: RankedUser[];
  userSortBy: 'followers' | 'stars';
}

export const UsersTable: React.FC<UsersTableProps> = ({ users, userSortBy }) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>User</TableHead>
          <TableHead className="text-right">
            {userSortBy === 'stars' ? 'Stars' : 'Followers'}
          </TableHead>
          <TableHead className="text-right hidden sm:table-cell">
            {userSortBy === 'stars' ? 'Followers' : 'Stars'}
          </TableHead>
          <TableHead className="text-right hidden md:table-cell">Repos</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.login} href={`/${user.login}`}>
            <TableCell className="font-medium text-[var(--color-text-secondary)]">
              {user.rank}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={user.avatarUrl}
                  alt={user.login}
                  width="40"
                  height="40"
                  loading="lazy"
                  className="h-10 w-10 rounded-full"
                />
                <div className="min-w-0">
                  <div className="font-medium text-[var(--color-text-primary)] hover:text-[var(--color-accent)]">
                    {user.name || user.login}
                  </div>
                  <p className="truncate text-xs text-[var(--color-text-tertiary)]">@{user.login}</p>
                </div>
              </div>
            </TableCell>
            <TableCell className="text-right font-mono text-[var(--color-text-primary)]">
              {userSortBy === 'stars'
                ? `★ ${formatNumber(user.totalStars)}`
                : formatNumber(user.followers)}
            </TableCell>
            <TableCell className="hidden text-right font-mono text-[var(--color-text-secondary)] sm:table-cell">
              {userSortBy === 'stars'
                ? formatNumber(user.followers)
                : `★ ${formatNumber(user.totalStars)}`}
            </TableCell>
            <TableCell className="hidden text-right font-mono text-[var(--color-text-secondary)] md:table-cell">
              {formatNumber(user.totalRepos)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

