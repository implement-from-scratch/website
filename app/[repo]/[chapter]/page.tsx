import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getChapters, getFileContent, getRepoInfo } from '@/lib/github';
import { getGuides, GuideSummary } from '@/lib/site';
import { PILLARS } from '@/config/repos';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import ChapterTOC from '@/components/ChapterTOC';

export const revalidate = 3600;

interface PageProps {
  params: { repo: string; chapter: string };
}

async function findGuide(name: string): Promise<GuideSummary | undefined> {
  return (await getGuides()).find((guide) => guide.name === name);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const guide = await findGuide(params.repo);
  const chapter = guide?.chapters.find((c) => c.slug === params.chapter);
  return guide && chapter ? { title: `${chapter.title} · ${guide.title}` } : {};
}

export default async function ChapterPage({ params }: PageProps): Promise<React.JSX.Element> {
  const guide = await findGuide(params.repo);
  if (!guide) notFound();

  const index = guide.chapters.findIndex((c) => c.slug === params.chapter);
  if (index < 0) notFound();
  const chapter = guide.chapters[index];

  const [repoInfo, files] = await Promise.all([getRepoInfo(guide.name), getChapters(guide.name)]);
  const file = files.find((f) => f.slug === chapter.slug);
  const content = file ? await getFileContent(guide.name, file.path) : null;
  if (!content) notFound();

  const pillar = PILLARS[guide.pillar];
  const prev = index > 0 ? guide.chapters[index - 1] : null;
  const next = index < guide.chapters.length - 1 ? guide.chapters[index + 1] : null;
  const minutes = Math.max(1, Math.round(content.split(/\s+/).length / 220));
  const progress = Math.round(((index + 1) / guide.chapters.length) * 100);

  return (
    <div className="mx-auto grid max-w-6xl gap-10 xl:grid-cols-[minmax(0,1fr)_220px]">
      <div className="min-w-0 max-w-3xl">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] font-bold text-ink-3">
          <Link href="/" className="hover:text-ink">
            Guides
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${guide.name}`} className="hover:text-ink">
            {guide.title}
          </Link>
        </nav>

        <header className="mt-5">
          <div className="flex items-center gap-3">
            <span
              className="flex size-11 items-center justify-center rounded-[10px] border-[1.5px] border-edge-strong font-mono text-[16px] font-black text-[#111] shadow-sm"
              style={{ background: pillar.color }}
            >
              {chapter.number || index + 1}
            </span>
            <span className="label">
              Chapter {index + 1} of {guide.chapters.length} · {minutes} min read
            </span>
          </div>
          <h1 className="mt-4 text-[34px] font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-[44px]">{chapter.title}</h1>
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Progress through the guide">
            <div className="h-full rounded-full" style={{ width: `${progress}%`, background: pillar.color }} />
          </div>
        </header>

        <article id="chapter-content" className="mt-8">
          <MarkdownRenderer content={content} repoName={guide.name} branch={repoInfo.default_branch} skipFirstHeading />
        </article>

        <nav aria-label="Chapter navigation" className="mt-14 grid gap-3 border-t border-edge pt-8 sm:grid-cols-2">
          {prev ? (
            <Link href={`/${guide.name}/${prev.slug}`} className="card-flat px-5 py-4 transition-shadow hover:shadow">
              <span className="label">← Previous</span>
              <span className="mt-1 block text-[15.5px] font-extrabold">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/${guide.name}/${next.slug}`} className="card-flat px-5 py-4 text-right transition-shadow hover:shadow" style={{ background: `color-mix(in srgb, ${pillar.color} 18%, var(--surface))` }}>
              <span className="label">Next →</span>
              <span className="mt-1 block text-[15.5px] font-extrabold">{next.title}</span>
            </Link>
          ) : (
            <Link href={`/${guide.name}`} className="card-flat px-5 py-4 text-right transition-shadow hover:shadow">
              <span className="label">Finished</span>
              <span className="mt-1 block text-[15.5px] font-extrabold">Back to {guide.title}</span>
            </Link>
          )}
        </nav>
      </div>

      <aside className="hidden xl:block">
        <ChapterTOC containerId="chapter-content" />
      </aside>
    </div>
  );
}

export async function generateStaticParams() {
  const guides = await getGuides();
  return guides.flatMap((guide) => guide.chapters.map((chapter) => ({ repo: guide.name, chapter: chapter.slug })));
}
