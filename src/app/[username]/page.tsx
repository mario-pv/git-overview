import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { fetchGitHubProfile } from '@/lib/server/github';
import { getProfileViews } from '@/lib/server/cache';
import { ProfileView } from '@/components/portfolio/ProfileView';
import { SITE_URL } from '@/lib/constants';
import { TEMPLATES, type TemplateType } from '@/lib/types/portfolio';

interface Props {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ template?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const result = await fetchGitHubProfile(username);

  if (!result.success) {
    return {
      title: `@${username} — Not Found`,
      description: `GitHub user @${username} was not found.`,
    };
  }

  const profile = result.data;
  const title = profile.user.name
    ? `${profile.user.name} (@${username}) — GitHub Portfolio`
    : `@${username} — GitHub Portfolio`;

  const description =
    profile.user.bio ||
    `Explore @${username}'s repositories, contributions, and developer profile.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${username}`,
      images: [
        {
          url: `/api/og/${username}`,
          width: 1200,
          height: 630,
          alt: `${username}'s Portfolio`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`/api/og/${username}`],
    },
  };
}

export default async function UserProfilePage({ params, searchParams }: Props) {
  const { username } = await params;
  const { template: queryTemplate } = await searchParams;

  const cookieStore = await cookies();
  const [profileResult, views] = await Promise.all([
    fetchGitHubProfile(username),
    getProfileViews({
      username,
      cookies: { get: (name: string) => cookieStore.get(name)?.value },
    }),
  ]);

  if (!profileResult.success) {
    if (profileResult.error.type === 'NOT_FOUND') {
      notFound();
    }
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-8 text-center">
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
          Failed to load profile
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          {profileResult.error.message}
        </p>
        <a
          href="/"
          className="mt-6 rounded-md bg-[var(--color-btn-primary-bg)] px-4 py-2 text-sm font-medium text-[var(--color-btn-primary-text)]"
        >
          Back to Home
        </a>
      </div>
    );
  }

  const initialTemplate: TemplateType = TEMPLATES.some((t) => t.id === queryTemplate)
    ? (queryTemplate as TemplateType)
    : 'github';

  return (
    <ProfileView
      profile={profileResult.data}
      initialViews={views}
      initialTemplate={initialTemplate}
    />
  );
}

