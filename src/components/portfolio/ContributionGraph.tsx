'use client';

import React, { useRef, useEffect } from 'react';
import type { GitHubProfile, ContributionWeek, ContributionDay } from '@/lib/types/github';
import { formatNumber } from '@/lib/utils/github-transform';
import { useTheme } from '@/lib/context/theme-context';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils/cn';

interface ContributionGraphProps {
  profile: GitHubProfile;
  className?: string;
  compact?: boolean;
}

function generateEmptyWeeks(count = 52): ContributionWeek[] {
  const weeks: ContributionWeek[] = [];
  const now = new Date();
  for (let w = count - 1; w >= 0; w--) {
    const days: ContributionDay[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(now);
      date.setDate(date.getDate() - (w * 7 + (6 - d)));
      days.push({
        date: date.toISOString().split('T')[0],
        contributionCount: 0,
        color: '#161b22',
      });
    }
    weeks.push({ contributionDays: days });
  }
  return weeks;
}

export const ContributionGraph: React.FC<ContributionGraphProps> = ({
  profile,
  className = '',
  compact = false,
}) => {
  const { isDark, isLight } = useTheme();
  const scrollRef = useRef<HTMLDivElement>(null);
  const calendar = profile.contributions?.contributionCalendar;
  const totalContributions = calendar?.totalContributions ?? 0;
  const weeks =
    calendar?.weeks && calendar.weeks.length > 0
      ? calendar.weeks.slice(-52)
      : generateEmptyWeeks(52);

  useEffect(() => {
    if (compact && scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [compact]);

  const dayLabels = compact ? ['', 'M', '', 'W', '', 'F', ''] : ['', 'Mon', '', 'Wed', '', 'Fri', ''];

  const getMonthLabels = (w: ContributionWeek[], isCompact: boolean) => {
    const months: { label: string; col: number }[] = [];
    let lastMonth = -1;

    w.forEach((week, index) => {
      if (week.contributionDays.length > 0) {
        const date = new Date(week.contributionDays[0].date);
        const month = date.getMonth();
        if (month !== lastMonth) {
          if (!isCompact || months.length === 0 || index - (months[months.length - 1]?.col ?? -10) >= 4) {
            months.push({
              label: date.toLocaleDateString('en-US', { month: 'short' }),
              col: index,
            });
            lastMonth = month;
          }
        }
      }
    });

    return months;
  };

  const getContributionColor = (color: string, count: number): string => {
    if (count === 0) {
      return isDark ? '#161b22' : '#ebedf0';
    }
    if (isLight) {
      return color;
    }
    const darkColorMap: Record<string, string> = {
      '#9be9a8': '#0e4429',
      '#40c463': '#006d32',
      '#30a14e': '#26a641',
      '#216e39': '#39d353',
    };
    return darkColorMap[color] || color;
  };

  const monthLabels = getMonthLabels(weeks, compact);

  return (
    <Card variant="default" padding={compact ? 'sm' : 'md'} className={cn('w-full', className)}>
      <div className={cn('flex items-center justify-between', compact ? 'mb-2' : 'mb-4')}>
        <div className="flex items-center gap-1.5 min-w-0">
          <svg
            className={cn('text-[var(--color-text-tertiary)] shrink-0', compact ? 'h-4 w-4' : 'h-5 w-5')}
            fill="currentColor"
            viewBox="0 0 16 16"
          >
            <path d="M1 2.5A2.5 2.5 0 0 1 3.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 1 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 3.5 9h8ZM4 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L4.4 15.7a.25.25 0 0 1-.4-.2Z" />
          </svg>
          <h4
            className={cn(
              'font-semibold text-[var(--color-text-primary)] truncate',
              compact ? 'text-xs' : 'text-lg'
            )}
          >
            Contributions
          </h4>
        </div>
        <span className={cn('text-[var(--color-text-tertiary)] shrink-0 font-medium', compact ? 'text-[11px]' : 'text-xs')}>
          {formatNumber(totalContributions)} {compact ? 'in the last year' : 'contributions in the last year'}
        </span>
      </div>

      <div ref={scrollRef} className="overflow-x-auto pb-1 scrollbar-thin">
        <div className="inline-block min-w-full">
          <div
            className={cn(
              'relative flex text-[var(--color-text-tertiary)]',
              compact ? 'h-3 text-[9px] pl-5 mb-1' : 'h-4 text-xs pl-8 mb-2'
            )}
          >
            {monthLabels.map((m, i) => (
              <span
                key={i}
                className="absolute"
                style={{ left: `${m.col * (compact ? 8.5 : 14) + (compact ? 20 : 32)}px` }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className={cn('flex', compact ? 'gap-1' : 'gap-2')}>
            <div
              className={cn(
                'flex flex-col text-[var(--color-text-tertiary)] pt-0.5',
                compact ? 'gap-[2px] text-[8px]' : 'gap-1 text-[10px]'
              )}
            >
              {dayLabels.map((label, idx) => (
                <span
                  key={idx}
                  className={compact ? 'h-[7px] leading-[7px]' : 'h-[10px] leading-[10px]'}
                >
                  {label}
                </span>
              ))}
            </div>

            <div className={cn('flex', compact ? 'gap-[1.5px]' : 'gap-1')}>
              {weeks.map((week, wIndex) => (
                <div key={wIndex} className={cn('flex flex-col', compact ? 'gap-[1.5px]' : 'gap-1')}>
                  {week.contributionDays.map((day) => (
                    <div
                      key={day.date}
                      className={cn(
                        'transition-colors',
                        compact ? 'h-[7px] w-[7px] rounded-[1px]' : 'h-[10px] w-[10px] rounded-[2px]'
                      )}
                      style={{ backgroundColor: getContributionColor(day.color, day.contributionCount) }}
                      title={`${day.contributionCount} contributions on ${day.date}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div
            className={cn(
              'flex items-center justify-between text-[var(--color-text-tertiary)]',
              compact ? 'mt-2 text-[10px]' : 'mt-4 text-xs'
            )}
          >
            <span>Last 52 weeks of activity</span>
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              <div className="flex gap-1">
                {['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'].map((c, i) => (
                  <div
                    key={c}
                    className={cn(
                      'rounded-[1px]',
                      compact ? 'h-[7px] w-[7px]' : 'h-[10px] w-[10px]'
                    )}
                    style={{ backgroundColor: getContributionColor(c, i) }}
                  />
                ))}
              </div>
              <span>More</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

