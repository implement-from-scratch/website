import { NextResponse } from 'next/server';
import { searchChapters } from '@/lib/search';

export const dynamic = 'force-dynamic';

/** GET /api/search?q=epoll+edge: chapters whose text contains every word. */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get('q') ?? '';
  if (q.trim().length < 3 || q.length > 100) {
    return NextResponse.json({ hits: [] });
  }
  const hits = await searchChapters(q);
  return NextResponse.json({ hits }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' } });
}
