import type { MetadataRoute } from 'next';
import { FEATURES } from '@/lib/features';
import { GUIDES } from '@/lib/guides';
import { SITE_URL } from '@/lib/site';

const LAST_CONTENT_UPDATE = new Date('2026-09-09');

type SitemapEntry = MetadataRoute.Sitemap[number];

function entry(
  path: string,
  changeFrequency: SitemapEntry['changeFrequency'],
  priority: number
): SitemapEntry {
  return {
    url: `${SITE_URL}${path}`,
    lastModified: LAST_CONTENT_UPDATE,
    changeFrequency,
    priority,
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    entry('', 'weekly', 1),
    entry('/features', 'weekly', 0.9),
    entry('/guides', 'monthly', 0.9),
    ...GUIDES.map((guide) => entry(`/guides/${guide.slug}`, 'monthly', 0.9)),
    entry('/learn', 'monthly', 0.9),
    entry('/download', 'weekly', 0.8),
    ...FEATURES.map((feature) => entry(`/features/${feature.id}`, 'weekly', 0.8)),
  ];
}
