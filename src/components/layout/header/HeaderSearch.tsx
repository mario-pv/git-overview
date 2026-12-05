'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface HeaderSearchProps {
  username?: string;
}

export const HeaderSearch: React.FC<HeaderSearchProps> = ({ username = '' }) => {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState(username);

  useEffect(() => {
    setSearchValue(username);
  }, [username]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchValue.trim()) {
      router.push(`/${searchValue.trim().replace(/^@/, '')}`);
    }
  };

  return (
    <div className="relative w-full max-w-[180px] sm:max-w-60 md:max-w-72">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <svg className="h-4 w-4 text-[var(--color-text-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <input
        type="text"
        placeholder="Search users..."
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
        onKeyDown={handleKeyDown}
        className="h-9 w-full rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] pl-9 pr-3 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-tertiary)] transition-all focus:border-[var(--color-accent-deep)] focus:bg-[var(--color-bg-secondary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent-deep)]"
      />
    </div>
  );
};

