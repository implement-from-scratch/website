import { getGuides, primaryGuides } from '@/lib/site';
import { ogCard, OG_SIZE } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Implement From Scratch';
export const revalidate = 3600;

export default async function Image() {
  const guides = primaryGuides(await getGuides());
  const chapters = guides.reduce((sum, g) => sum + g.chapters.length, 0);
  return ogCard({
    eyebrow: 'Open-source guides',
    title: 'Build systems software to understand it',
    detail: `${guides.length} guides · ${chapters} chapters · C and Rust, tested in CI`,
  });
}
