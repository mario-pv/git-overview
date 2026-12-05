import React from 'react';
import type { Metadata } from 'next';
import { NotableReposExplorer } from '@/components/explore/NotableReposExplorer';

export const metadata: Metadata = {
  title: 'Explore Notable Repositories & Developer Resources | git-overview',
  description:
    'Curated directory of essential developer learning resources, open-source roadmaps, CS fundamentals, and trending AI agents.',
};

export default function ExplorePage() {
  return <NotableReposExplorer />;
}
