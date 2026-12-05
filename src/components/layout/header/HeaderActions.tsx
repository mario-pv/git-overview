'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { REPO_URL } from '@/lib/constants';
import { formatNumber } from '@/lib/utils/github-transform';
import type { ExportFormat } from '@/lib/types/portfolio';

const EXPORT_OPTIONS: Array<{ format: ExportFormat; label: string; hint: string }> = [
  { format: 'pdf', label: 'Save as PDF', hint: '.pdf' },
  { format: 'png', label: 'Save as PNG', hint: '.png' },
  { format: 'jpg', label: 'Save as JPG', hint: '.jpg' },
  { format: 'svg', label: 'Save as SVG', hint: '.svg' },
];

interface HeaderActionsProps {
  showControls?: boolean;
  navLink?: 'explore' | 'trending' | 'none';
  isExporting?: boolean;
  onExport?: (format: ExportFormat) => void;
  onShare?: () => void;
  onQRCode?: () => void;
}

export const HeaderActions: React.FC<HeaderActionsProps> = ({
  showControls = false,
  navLink,
  isExporting = false,
  onExport,
  onShare,
  onQRCode,
}) => {
  const pathname = usePathname();
  const isExplore = pathname?.startsWith('/explore');
  const activeNavLink = navLink ?? (isExplore ? 'trending' : 'explore');
  const [stars, setStars] = useState<number | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    fetch('/api/repo-stars')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.stars === 'number') {
          setStars(data.stars);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex shrink-0 items-center gap-2">
      {activeNavLink === 'trending' ? (
        <Button
          variant="ghost"
          size="sm"
          href="/trending"
          className={showControls ? 'hidden sm:inline-flex' : ''}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
          </svg>
          <span className="hidden sm:inline">Trending</span>
        </Button>
      ) : activeNavLink === 'explore' ? (
        <Button
          variant="ghost"
          size="sm"
          href="/explore"
          className={`${showControls ? 'hidden sm:inline-flex' : ''} ${
            isExplore ? 'text-[var(--color-accent)]' : ''
          }`}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <circle cx="12" cy="12" r="9" strokeWidth="2" />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M14.9 9.1l-1.7 4.1-4.1 1.7 1.7-4.1 4.1-1.7z"
            />
          </svg>
          <span className="hidden sm:inline">Explore</span>
        </Button>
      ) : null}

      {showControls && (
        <>
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              loading={isExporting}
              disabled={isExporting}
              onClick={() => setExportOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={exportOpen}
            >
              {!isExporting && (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
              )}
              <span className="hidden sm:inline">{isExporting ? 'Exporting...' : 'Export'}</span>
              <svg
                className={`hidden sm:inline h-3 w-3 text-[var(--color-text-tertiary)] transition-transform ${
                  exportOpen ? 'rotate-180' : ''
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </Button>

            {exportOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setExportOpen(false)}
                />
                <div
                  role="menu"
                  aria-label="Export portfolio format"
                  className="absolute right-0 z-50 mt-1.5 w-48 overflow-hidden rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] py-1 shadow-lg"
                >
                  {EXPORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.format}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setExportOpen(false);
                        onExport?.(opt.format);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-sm text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-tertiary)]"
                    >
                      <span>{opt.label}</span>
                      <span className="font-mono text-[11px] text-[var(--color-text-tertiary)]">
                        {opt.hint}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={onShare}>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
            <span className="hidden sm:inline">Share</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={onQRCode}>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
            <span className="hidden sm:inline">QR</span>
          </Button>
        </>
      )}

      <ThemeToggle />

      <Button variant="secondary" size="sm" href={REPO_URL} target="_blank">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 .587l3.668 7.568 8.332 1.151-6.064 5.828 1.48 8.279-7.416-3.967-7.417 3.967 1.481-8.279-6.064-5.828 8.332-1.151z" />
        </svg>
        <span className="inline-flex items-center gap-1">
          {stars !== null && stars > 0 && (
            <span className="tabular-nums">{formatNumber(stars)}</span>
          )}
          <span>Star</span>
        </span>
      </Button>
    </div>
  );
};

