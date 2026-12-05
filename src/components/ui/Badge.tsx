import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'outline' | 'solid';
  color?: string;
  size?: 'sm' | 'md';
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  color,
  size = 'md',
  className,
  children,
  style,
  ...props
}) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
  };

  const baseClasses = cn(
    'inline-flex items-center rounded-full font-medium whitespace-nowrap',
    sizeClasses[size]
  );

  const customStyle: React.CSSProperties = color
    ? variant === 'solid'
      ? { backgroundColor: color, color: '#ffffff', ...style }
      : {
          backgroundColor: `${color}24`,
          color: `color-mix(in srgb, ${color} 78%, var(--color-text-primary))`,
          borderColor: `${color}50`,
          ...style,
        }
    : { ...style };

  if (variant === 'default') {
    return (
      <span
        className={cn(baseClasses, 'bg-bg-tertiary text-text-secondary', className)}
        style={customStyle}
        {...props}
      >
        {children}
      </span>
    );
  }

  if (variant === 'outline') {
    return (
      <span
        className={cn(baseClasses, 'border border-border-default text-text-secondary', className)}
        style={customStyle}
        {...props}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      className={cn(baseClasses, 'bg-accent text-white', className)}
      style={customStyle}
      {...props}
    >
      {children}
    </span>
  );
};

