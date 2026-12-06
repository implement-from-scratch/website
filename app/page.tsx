import { getGuides, primaryGuides } from '@/lib/site';
import HomePageClient from './page-client';

export const revalidate = 3600;

export default async function HomePage() {
  const guides = await getGuides();
  return <HomePageClient guides={primaryGuides(guides)} />;
}
