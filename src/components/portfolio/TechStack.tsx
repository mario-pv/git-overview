import React from 'react';
import type { LanguageStats } from '@/lib/types/github';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

interface TechStackProps {
  languages: LanguageStats[];
  bio?: string | null;
  className?: string;
}

export const TechStack: React.FC<TechStackProps> = ({ languages, bio, className = '' }) => {
  return (
    <Card variant="default" padding="sm" className={`min-w-0 overflow-hidden ${className}`}>
      {bio && (
        <div className="mb-2.5 min-w-0">
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] [overflow-wrap:anywhere]">
            {bio}
          </p>
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
          Core Technologies
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {languages.map((lang) => (
            <Badge key={lang.name} variant="default" size="sm" color={lang.color}>
              <span
                className="mr-1 inline-block h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: lang.color }}
              />
              {lang.name}
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  );
};

