'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Logo } from './header/Logo';
import { HeaderSearch } from './header/HeaderSearch';
import { HeaderControls } from './header/HeaderControls';
import { HeaderActions } from './header/HeaderActions';
import type { ExportFormat, TemplateType } from '@/lib/types/portfolio';

interface HeaderProps {
  username?: string;
  template?: TemplateType;
  showControls?: boolean;
  showSearch?: boolean;
  isExporting?: boolean;
  navLink?: 'explore' | 'trending' | 'none';
  onTemplateChange?: (template: TemplateType) => void;
  onExport?: (format: ExportFormat) => void;
  onShare?: () => void;
  onQRCode?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  username = '',
  template = 'github',
  showControls = false,
  showSearch,
  isExporting = false,
  navLink,
  onTemplateChange,
  onExport,
  onShare,
  onQRCode,
}) => {
  const pathname = usePathname();
  const isExplore = pathname?.startsWith('/explore');
  const shouldShowSearch = showSearch !== undefined ? showSearch : !isExplore;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--color-border-default)] bg-[var(--color-bg-primary)]">
      <div className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Search Bar (or controls if portfolio page, or empty if search hidden) */}
        <div className="flex items-center min-w-0">
          {showControls ? (
            <div className="hidden sm:block">
              <HeaderControls template={template} onTemplateChange={onTemplateChange} />
            </div>
          ) : shouldShowSearch ? (
            <div className="flex items-center">
              <HeaderSearch username={username} />
            </div>
          ) : null}
        </div>

        <div className="absolute left-1/2 -translate-x-1/2 flex items-center">
          <Logo />
        </div>

        <div className="flex items-center">
          <HeaderActions
            showControls={showControls}
            isExporting={isExporting}
            navLink={navLink}
            onExport={onExport}
            onShare={onShare}
            onQRCode={onQRCode}
          />
        </div>
      </div>
    </header>
  );
};

