import { getChapters, getFileContent, getRepositoriesWithDocs } from '@/lib/github';
import { getGuideConfig, Language, Pillar } from '@/config/repos';

export interface ChapterSummary {
  slug: string;
  number: string;
  title: string;
}

export interface GuideVariant {
  name: string;
  language: Language;
}

export interface GuideSummary {
  name: string;
  title: string;
  description: string;
  pillar: Pillar;
  summary: string;
  language: Language;
  /** The guide this one is a port of, or null for an original guide. */
  variantOf: string | null;
  /** Every language version of this guide, the original first (itself included). */
  variants: GuideVariant[];
  /** Guides to read first (names), from the config. */
  after: string[];
  chapters: ChapterSummary[];
}

/**
 * The site's public origin, for absolute URLs (sitemap, social images).
 * NEXT_PUBLIC_SITE_URL wins; on Vercel the production domain is used.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return 'http://localhost:3000';
}

const SMALL_WORDS = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'vs', 'with']);

/** "05_coalescing_free.md" -> "Coalescing Free" (used when a chapter has no heading). */
export function formatChapterTitle(fileName: string): string {
  return fileName
    .replace(/^\d+[-_]?/, '')
    .replace(/\.md$/, '')
    .split(/[_-]/)
    .filter(Boolean)
    .map((word, i) => (i > 0 && SMALL_WORDS.has(word) ? word : word[0].toUpperCase() + word.slice(1)))
    .join(' ');
}

/**
 * The chapter's own title: its first "# " heading without a "Chapter 05:"
 * prefix. "# Chapter 02: Stat and Metadata" -> "Stat and Metadata".
 */
export function headingTitle(markdown: string | null): string | null {
  const match = markdown?.match(/^#\s+(.+?)\s*$/m);
  if (!match) return null;
  return match[1].replace(/^chapter\s+\d+\s*[:.\-–—]\s*/i, '').trim() || null;
}

/** "05_coalescing_free.md" -> "05" (empty if the file has no number) */
export function chapterNumber(fileName: string): string {
  return fileName.match(/^(\d+)/)?.[1] ?? '';
}

/**
 * Everything the shell of the site needs: every published guide with its
 * chapter list, in reading order. Used by the sidebar, search, and home page.
 */
export async function getGuides(): Promise<GuideSummary[]> {
  const repos = await getRepositoriesWithDocs();
  const guides: GuideSummary[] = await Promise.all(
    repos.map(async (repo) => {
      const config = getGuideConfig(repo.name);
      const chapters = await getChapters(repo.name);
      return {
        name: repo.name,
        title: repo.readmeTitle || repo.name,
        description: repo.readmeDescription || repo.description || '',
        pillar: config?.pillar ?? 'foundations',
        summary: config?.summary ?? '',
        language: config?.language ?? 'C',
        variantOf: config?.variantOf ?? null,
        variants: [],
        after: config?.after ?? [],
        chapters: await Promise.all(
          chapters.map(async (chapter) => ({
            slug: chapter.slug,
            number: chapterNumber(chapter.name),
            title:
              headingTitle(await getFileContent(repo.name, chapter.path, repo.default_branch)) ??
              formatChapterTitle(chapter.name),
          }))
        ),
      };
    })
  );

  // Link each guide to its other language versions. A port whose original
  // is not published is treated as an original.
  const names = new Set(guides.map((g) => g.name));
  for (const guide of guides) {
    if (guide.variantOf && !names.has(guide.variantOf)) guide.variantOf = null;
  }
  for (const guide of guides) {
    const root = guide.variantOf ?? guide.name;
    guide.variants = guides
      .filter((g) => g.name === root || g.variantOf === root)
      .sort((a, b) => (a.variantOf ? 1 : 0) - (b.variantOf ? 1 : 0))
      .map((g) => ({ name: g.name, language: g.language }));
  }
  return guides;
}

/** Original guides only: the ones the home page and sidebar list. */
export function primaryGuides(guides: GuideSummary[]): GuideSummary[] {
  return guides.filter((g) => !g.variantOf);
}
