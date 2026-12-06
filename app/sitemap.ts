import type { MetadataRoute } from 'next';
import { getGuides, siteUrl } from '@/lib/site';

export const revalidate = 3600;

/** Every page: home, roadmap, each guide, and each chapter. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const guides = await getGuides();
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/roadmap`, changeFrequency: 'monthly', priority: 0.6 },
    ...guides.flatMap((guide) => [
      { url: `${base}/${guide.name}`, changeFrequency: 'weekly' as const, priority: 0.8 },
      ...guide.chapters.map((chapter) => ({
        url: `${base}/${guide.name}/${chapter.slug}`,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      })),
    ]),
  ];
}
