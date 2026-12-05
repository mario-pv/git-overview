'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  sizeVariant?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ type = 'text', placeholder = '', disabled = false, error, sizeVariant = 'md', className, icon, ...props }, ref) => {
    const sizeClasses = {
      sm: 'h-8 text-sm px-3',
      md: 'h-10 text-sm px-4',
      lg: 'h-12 text-base px-4',
    };

    return (
      <div className={cn('relative w-full', className)}>
        {icon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[var(--color-text-tertiary)]">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          type={type}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            'w-full rounded-md border bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] placeholder-[var(--color-text-placeholder)] transition-colors focus:border-[var(--color-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-50',
            sizeClasses[sizeVariant],
            icon ? 'pl-10' : '',
            error ? 'border-red-500' : 'border-[var(--color-border-default)] hover:border-[var(--color-border-subtle)]'
          )}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

