import { getGuides } from '@/lib/site';
import { PILLARS } from '@/config/repos';
import { plainText } from '@/components/InlineText';
import { ogCard, OG_SIZE } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Guide';
export const revalidate = 3600;

export default async function Image({ params }: { params: { repo: string } }) {
  const guide = (await getGuides()).find((g) => g.name === params.repo);
  if (!guide) {
    return ogCard({ eyebrow: 'Guide', title: params.repo, detail: 'implement-from-scratch' });
  }
  return ogCard({
    eyebrow: PILLARS[guide.pillar].label,
    title: plainText(guide.title),
    detail: `${guide.chapters.length} chapters · ${guide.variants.map((v) => v.language).join(' and ')}`,
    pillar: guide.pillar,
  });
}
