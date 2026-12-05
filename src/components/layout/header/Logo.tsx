import React from 'react';
import Link from 'next/link';

export const Logo: React.FC = () => {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center text-[var(--color-text-primary)] hover:opacity-85 transition-opacity"
      aria-label="git-overview home"
    >
      <span className="text-lg font-bold tracking-tight text-[var(--color-text-primary)]">
        git-overview
      </span>
    </Link>
  );
};
