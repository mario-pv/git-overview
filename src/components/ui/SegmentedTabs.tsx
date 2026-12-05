'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface TabItem<T extends string = string> {
  value: T;
  label: string;
}

interface SegmentedTabsProps<T extends string = string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  pill?: boolean;
  className?: string;
}

export function SegmentedTabs<T extends string = string>({
  items,
  value,
  onChange,
  ariaLabel = 'Tabs',
  pill = false,
  className,
}: SegmentedTabsProps<T>) {
  const STYLES = {
    default: {
      list: 'gap-1 rounded-lg bg-[var(--color-bg-secondary)] p-1',
      tab: 'rounded-md px-4 py-2 text-sm',
      active:
        'bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] shadow-sm ring-1 ring-[var(--color-border-default)]/60',
      idle: 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)]/60 hover:text-[var(--color-text-primary)]',
    },
    pill: {
      list: 'h-8 items-center rounded-full p-[3px]',
      tab: 'h-full rounded-full px-3 text-xs',
      active: 'bg-[var(--color-text-primary)]/12 text-[var(--color-text-primary)] shadow-sm',
      idle: 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
    },
  };

  const styles = pill ? STYLES.pill : STYLES.default;

  return (
    <div
      className={cn(
        'inline-flex border border-[var(--color-border-default)]',
        styles.list,
        className
      )}
      role="tablist"
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              'flex cursor-pointer items-center gap-2 font-medium transition-all',
              styles.tab,
              active ? styles.active : styles.idle
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

