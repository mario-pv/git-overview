import React from 'react';
import type { LanguageStats } from '@/lib/types/github';
import { Card } from '@/components/ui/Card';

interface LanguageChartProps {
  languages: LanguageStats[];
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

export const LanguageChart: React.FC<LanguageChartProps> = ({ languages, className = '' }) => {
  const topLanguages = languages.slice(0, 5);
  const topTotal = topLanguages.reduce((sum, lang) => sum + lang.size, 0);
  const allTotal = languages.reduce((sum, lang) => sum + lang.size, 0);

  const calculateSegments = (langs: LanguageStats[]) => {
    const segments: Array<{ lang: LanguageStats; offset: number; percentage: number }> = [];
    let cumulativeOffset = 0;

    for (const lang of langs) {
      const percentage = topTotal > 0 ? (lang.size / topTotal) * 100 : 0;
      segments.push({
        lang,
        offset: cumulativeOffset,
        percentage,
      });
      cumulativeOffset += percentage;
    }

    return segments;
  };

  const segments = calculateSegments(topLanguages);
  const size = 110;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <Card variant="default" padding="sm" className={className}>
      <div className="flex items-center gap-3">
        {/* SVG Donut */}
        <div className="relative shrink-0 flex items-center justify-center">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--color-bg-tertiary)"
              strokeWidth={strokeWidth}
            />
            {segments.map((seg) => {
              const strokeDasharray = `${(seg.percentage / 100) * circumference} ${circumference}`;
              const strokeDashoffset = -((seg.offset / 100) * circumference);

              return (
                <circle
                  key={seg.lang.name}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.lang.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
              );
            })}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
              {topLanguages.length} langs
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-1.5 pl-3">
          {topLanguages.map((lang) => (
            <div key={lang.name} className="flex items-center justify-between text-xs gap-3">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: lang.color }} />
                <span className="font-medium text-[var(--color-text-primary)] truncate">{lang.name}</span>
              </div>
              <span className="font-mono text-xs font-semibold text-[var(--color-text-primary)] shrink-0">{lang.percentage}%</span>
            </div>
          ))}
        </div>
      </div>

      {allTotal > 0 && (
        <p className="mt-2.5 text-xs font-medium text-[var(--color-text-tertiary)]">
          Based on {formatBytes(allTotal)} of code
        </p>
      )}
    </Card>
  );
};

