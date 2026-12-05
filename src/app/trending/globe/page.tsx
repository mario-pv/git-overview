import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ExploreTabs } from '@/components/explore/ExploreTabs';
import { fetchGlobePoints } from '@/lib/server/globe';
import { DevGlobe } from '@/components/explore/DevGlobe';

export const metadata: Metadata = {
  title: 'Globe — Global Developer Map | git-overview',
  description: 'Interactive 3D visualization of top GitHub developers across the world.',
};

export default async function GlobePage() {
  const points = await fetchGlobePoints();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] transition-colors duration-200">
      <Header />

      <main className="flex-1 w-full overflow-x-hidden">
        {/* Navigation Tabs (Trending & Globe) */}
        <div className="mx-auto flex max-w-7xl justify-center px-4 pt-8 sm:px-6 lg:px-8">
          <ExploreTabs />
        </div>

        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Developer Globe
            </h1>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              Explore where top open-source contributors and developers are located worldwide.
            </p>
          </div>

          <DevGlobe points={points} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
