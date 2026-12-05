'use client';

import React from 'react';
import type { GitHubProfile } from '@/lib/types/github';
import { formatJoinDate, generateProfileTags } from '@/lib/utils/github-transform';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ContributionGraph } from '@/components/portfolio/ContributionGraph';
import { cn } from '@/lib/utils/cn';

interface SidebarProps {
  profile: GitHubProfile;
  className?: string;
  views?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ profile, className = '', views = 0 }) => {
  const tags = generateProfileTags(profile);
  const joinDate = formatJoinDate(profile.user.createdAt);

  return (
    <aside
      className={cn(
        'flex w-full min-w-0 flex-col gap-4 items-center lg:items-start text-center lg:text-left',
        className
      )}
    >
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.user.avatarUrl}
          alt={profile.user.login}
          width="220"
          height="220"
          className="h-[220px] w-[220px] rounded-full border-4 border-[var(--color-border-default)] bg-[var(--color-bg-tertiary)] object-cover shadow-sm"
        />
      </div>

      <div className="w-full min-w-0 space-y-1">
        {profile.user.name && (
          <h1 className="text-2xl font-semibold text-[var(--color-text-primary)] [overflow-wrap:anywhere]">
            {profile.user.name}
          </h1>
        )}
        <p className="text-xl text-[var(--color-text-secondary)] [overflow-wrap:anywhere]">
          @{profile.user.login}
        </p>
      </div>

      {profile.user.bio && (
        <p className="w-full min-w-0 text-[var(--color-text-secondary)] [overflow-wrap:anywhere]">
          {profile.user.bio}
        </p>
      )}

      <Button
        variant="secondary"
        size="md"
        href={`https://github.com/${profile.user.login}`}
        target="_blank"
        className="w-full"
      >
        <svg className="h-4 w-4 mr-1.5" fill="currentColor" viewBox="0 0 16 16">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
        </svg>
        Follow on GitHub
      </Button>

      {tags.length > 0 && (
        <div className="flex flex-wrap justify-center lg:justify-start gap-2">
          {tags.map((tag) => (
            <span key={tag} className="shrink-0">
              <Badge variant="outline" size="sm">
                {tag}
              </Badge>
            </span>
          ))}
        </div>
      )}

      <div className="w-full min-w-0 space-y-2 text-sm text-[var(--color-text-secondary)]">
        {profile.user.company && (
          <div className="flex min-w-0 items-center justify-center lg:justify-start gap-2">
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span className="min-w-0 [overflow-wrap:anywhere]">{profile.user.company.replace('@', '')}</span>
          </div>
        )}

        {profile.user.location && (
          <div className="flex min-w-0 items-center justify-center lg:justify-start gap-2">
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="min-w-0 [overflow-wrap:anywhere]">{profile.user.location}</span>
          </div>
        )}

        {profile.user.websiteUrl && (
          <div className="flex min-w-0 items-center justify-center lg:justify-start gap-2">
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            <a
              href={
                profile.user.websiteUrl.startsWith('http')
                  ? profile.user.websiteUrl
                  : `https://${profile.user.websiteUrl}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 [overflow-wrap:anywhere] text-[var(--color-accent)] hover:underline"
            >
              {profile.user.websiteUrl.replace(/^https?:\/\//, '')}
            </a>
          </div>
        )}

        <div className="flex items-center justify-center lg:justify-start gap-2">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{joinDate}</span>
        </div>
      </div>

      {/* Followers/Following */}
      <div className="flex items-center justify-center lg:justify-start gap-4 text-sm">
        <a
          href={`https://github.com/${profile.user.login}?tab=followers`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 text-[var(--color-text-secondary)] hover:text-[var(--color-accent)]"
        >
          <span>
            <span className="font-semibold text-[var(--color-text-primary)]">
              {profile.stats.followers.toLocaleString()}
            </span>{' '}
            followers
          </span>
        </a>
        <span className="text-[var(--color-text-tertiary)]">·</span>
        <a
          href={`https://github.com/${profile.user.login}?tab=following`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 text-[var(--color-text-secondary)] hover:text-[var(--color-accent)]"
        >
          <span>
            <span className="font-semibold text-[var(--color-text-primary)]">
              {profile.stats.following.toLocaleString()}
            </span>{' '}
            following
          </span>
        </a>
      </div>

      {/* Organizations */}
      {profile.organizations && profile.organizations.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-[var(--color-text-secondary)]">Organizations</h3>
          <div className="flex flex-wrap justify-center lg:justify-start gap-2">
            {profile.organizations.map((org) => (
              <a
                key={org.login}
                href={org.url}
                target="_blank"
                rel="noopener noreferrer"
                title={org.name || org.login}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={org.avatarUrl}
                  alt={org.login}
                  width="32"
                  height="32"
                  className="h-8 w-8 rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-tertiary)]"
                />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Views Counter */}
      <div className="flex items-center justify-center lg:justify-start gap-2 text-sm text-[var(--color-text-secondary)]">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
        <span>
          <span className="font-semibold text-[var(--color-text-primary)]">
            {views.toLocaleString()}
          </span>{' '}
          views
        </span>
      </div>

      <div className="w-full pt-1">
        <ContributionGraph profile={profile} compact />
      </div>
    </aside>
  );
};

