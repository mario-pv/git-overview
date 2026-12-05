'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils/cn';

export interface DropdownOption {
  value: string;
  label: string;
  mobileLabel?: string;
  icon?: React.ReactNode;
}

interface DropdownProps {
  options: DropdownOption[];
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  onChange?: (value: string) => void;
  trigger?: React.ReactNode;
}

export const Dropdown: React.FC<DropdownProps> = ({
  options,
  value,
  placeholder = 'Select...',
  disabled = false,
  className,
  onChange,
  trigger,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find((o) => o.value === value);

  const selectOption = (option: DropdownOption) => {
    setIsOpen(false);
    onChange?.(option.value);
  };

  return (
    <div className={cn('relative', className)}>
      {trigger ? (
        <button
          type="button"
          className="w-full cursor-pointer"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
        >
          {trigger}
        </button>
      ) : (
        <button
          type="button"
          className={cn(
            'flex h-9 w-full items-center justify-between rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] px-3 text-sm text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-tertiary)] focus:border-[var(--color-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer'
          )}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
        >
          <span className={!selectedOption ? 'text-[var(--color-text-placeholder)]' : ''}>
            {selectedOption ? (
              <>
                <span className="sm:hidden">{selectedOption.mobileLabel || selectedOption.label}</span>
                <span className="hidden sm:inline">{selectedOption.label}</span>
              </>
            ) : (
              placeholder
            )}
          </span>
          <svg
            className={cn('h-4 w-4 text-[var(--color-text-tertiary)] transition-transform', isOpen && 'rotate-180')}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      )}

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 z-50 mt-1 min-w-[180px] overflow-hidden rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] shadow-lg">
            {options.map((option) => (
              <div
                key={option.value}
                role="option"
                aria-selected={option.value === value}
                tabIndex={0}
                className={cn(
                  'flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-tertiary)]',
                  option.value === value && 'bg-[var(--color-bg-tertiary)]'
                )}
                onClick={() => selectOption(option)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectOption(option);
                  }
                }}
              >
                {option.icon}
                {option.label}
                {option.value === value && (
                  <svg className="ml-auto h-4 w-4 text-[var(--color-accent)]" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

