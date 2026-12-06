import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getMainReadme, getRepoInfo, parseDocsReadmeForRoadmapTree, RoadmapTreeNode } from '@/lib/github';
import { getGuides, GuideSummary } from '@/lib/site';
import { PILLARS } from '@/config/repos';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import InlineText, { plainText } from '@/components/InlineText';
import LanguageSwitch from '@/components/LanguageSwitch';

export const revalidate = 3600;

interface PageProps {
  params: { repo: string };
}

async function findGuide(name: string): Promise<GuideSummary | undefined> {
  return (await getGuides()).find((guide) => guide.name === name);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const guide = await findGuide(params.repo);
  return guide ? { title: plainText(guide.title), description: plainText(guide.description || guide.summary) } : {};
}

/** Chapters grouped by the "Part N" headings of docs/README.md. */
function partsOf(tree: RoadmapTreeNode, guide: GuideSummary) {
  const parts = (tree.children ?? []).filter((node) => node.type === 'part');
  const numberOf = (slug?: string) => guide.chapters.find((c) => c.slug === slug)?.number ?? '';
  if (parts.length > 0) {
    return parts.map((part) => ({
      title: part.label,
      chapters: (part.children ?? []).map((chapter) => ({
        slug: chapter.slug ?? '',
        title: guide.chapters.find((c) => c.slug === chapter.slug)?.title ?? chapter.label,
        number: numberOf(chapter.slug),
        description: chapter.description ?? '',
      })),
    }));
  }
  return [
    {
      title: 'Chapters',
      chapters: guide.chapters.map((chapter) => ({ ...chapter, description: '' })),
    },
  ];
}

export default async function GuidePage({ params }: PageProps) {
  const guide = await findGuide(params.repo);
  if (!guide) notFound();

  let repoInfo: Awaited<ReturnType<typeof getRepoInfo>> | undefined;
  try {
    repoInfo = await getRepoInfo(guide.name);
  } catch {
    notFound();
  }
  const [readme, tree] = await Promise.all([
    getMainReadme(guide.name),
    parseDocsReadmeForRoadmapTree(guide.name, guide.title),
  ]);
  const pillar = PILLARS[guide.pillar];
  const parts = partsOf(tree, guide);
  const first = guide.chapters[0];

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/" className="text-[13px] font-bold text-ink-3 hover:text-ink">
        ← All guides
      </Link>

      <header className="card mt-4 overflow-hidden" style={{ background: `color-mix(in srgb, ${pillar.color} 16%, var(--surface))` }}>
        <div className="flex items-center gap-2 border-b border-edge px-6 py-3">
          <span className="swatch" style={{ background: pillar.color }} aria-hidden="true" />
          <span className="label">{pillar.label}</span>
        </div>
        <div className="px-6 pb-6 pt-5">
          <h1 className="text-[36px] font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-[46px]"><InlineText text={guide.title} /></h1>
          {guide.description && <p className="mt-3 max-w-3xl text-[16.5px] leading-relaxed text-ink-2"><InlineText text={guide.description} /></p>}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <LanguageSwitch guide={guide} />
            <span className="chip">{guide.chapters.length} chapters</span>
            <span className="chip">{parts.length} parts</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {first && (
              <Link href={`/${guide.name}/${first.slug}`} className="btn btn-lg btn-primary">
                Start reading
              </Link>
            )}
            <a href={`https://github.com/implement-from-scratch/${guide.name}`} className="btn btn-lg btn-secondary">
              Source on GitHub
            </a>
          </div>
        </div>
      </header>

      <section className="mt-12" aria-labelledby="chapters-heading">
        <p className="label">Implementation track</p>
        <h2 id="chapters-heading" className="mt-1 text-[28px] font-extrabold tracking-[-0.03em]">
          Chapters
        </h2>
        <div className="mt-6 space-y-8">
          {parts.map((part) => (
            <div key={part.title}>
              <h3 className="mb-3 text-[15px] font-extrabold text-ink-2">{part.title}</h3>
              <ol className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
                {part.chapters.map((chapter) => (
                  <li key={chapter.slug}>
                    <Link
                      href={`/${guide.name}/${chapter.slug}`}
                      className="card-flat flex h-full gap-4 px-4 py-4 transition-shadow hover:shadow"
                    >
                      <span
                        className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border-[1.5px] border-edge-strong font-mono text-[13px] font-black text-[var(--on-pastel)]"
                        style={{ background: pillar.color }}
                      >
                        {chapter.number || '·'}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[15.5px] font-extrabold leading-snug"><InlineText text={chapter.title} /></span>
                        {chapter.description && (
                          <span className="mt-1 line-clamp-2 block text-[13.5px] leading-snug text-ink-3"><InlineText text={chapter.description} /></span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {readme && repoInfo && (
        <section className="mt-14" aria-labelledby="about-heading">
          <p className="label">About this project</p>
          <h2 id="about-heading" className="mt-1 text-[28px] font-extrabold tracking-[-0.03em]">
            README
          </h2>
          <div className="card mt-6 px-5 py-6 sm:px-8">
            <MarkdownRenderer content={readme} repoName={guide.name} branch={repoInfo.default_branch} skipFirstHeading />
          </div>
        </section>
      )}
    </div>
  );
}

export async function generateStaticParams() {
  const guides = await getGuides();
  return guides.map((guide) => ({ repo: guide.name }));
}
