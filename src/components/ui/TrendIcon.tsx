import React from 'react';
import { cn } from '@/lib/utils/cn';

interface TrendIconProps {
  size?: number | string;
  className?: string;
}

export const TrendIcon: React.FC<TrendIconProps> = ({ size = 20, className }) => {
  const dim = typeof size === 'number' ? `${size}px` : size;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={dim}
      height={dim}
      fill="none"
      stroke="currentColor"
      className={cn('shrink-0', className)}
      aria-hidden="true"
      focusable="false"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
      />
    </svg>
  );
};

