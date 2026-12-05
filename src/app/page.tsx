import React from 'react';
import type { Metadata } from 'next';
import { LandingHeader } from '@/components/layout/LandingHeader';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/landing/Hero';
import { SITE_URL } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'git-overview — Generate Your Developer Portfolio in Seconds',
  description:
    'Transform your GitHub presence into a beautiful, shareable portfolio—instantly and without authentication.',
};

export default function HomePage() {
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'git-overview',
    alternateName: 'git-overview — GitHub Portfolio Generator',
    url: SITE_URL,
    description:
      'Transform your GitHub presence into a beautiful, shareable portfolio—instantly and without authentication.',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/{search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <LandingHeader />

      <main className="flex-1 w-full">
        <Hero />
      </main>

      <Footer />
    </div>
  );
}
