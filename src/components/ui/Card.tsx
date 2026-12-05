'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outline' | 'ghost';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
  children: React.ReactNode;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      padding = 'md',
      hover = false,
      className,
      children,
      onClick,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'rounded-md transition-all';

    const variantClasses = {
      default: 'bg-bg-secondary border border-border-default',
      elevated: 'bg-bg-secondary border border-border-default shadow-md',
      outline: 'bg-transparent border border-border-default',
      ghost: 'bg-transparent',
    };

    const paddingClasses = {
      none: '',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
    };

    const hoverClasses = hover
      ? 'cursor-pointer hover:border-border-subtle hover:bg-bg-tertiary'
      : '';

    const computedClass = cn(
      baseClasses,
      variantClasses[variant],
      paddingClasses[padding],
      hoverClasses,
      className
    );

    if (onClick) {
      return (
        <button
          type="button"
          onClick={onClick as unknown as React.MouseEventHandler<HTMLButtonElement>}
          className={cn(computedClass, 'w-full text-left')}
          ref={ref as unknown as React.Ref<HTMLButtonElement>}
        >
          {children}
        </button>
      );
    }

    return (
      <div ref={ref} className={computedClass} {...props}>
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
