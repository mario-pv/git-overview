import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/constants';
import { RANKING_LANGUAGES } from '@/lib/types/rankings';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/explore/rankings`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/explore/trending`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/explore/globe`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
  ];

  const languageRoutes: MetadataRoute.Sitemap = RANKING_LANGUAGES.map((lang) => ({
    url: `${SITE_URL}/explore/trending?language=${encodeURIComponent(lang)}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 0.7,
  }));

  return [...staticRoutes, ...languageRoutes];
}

