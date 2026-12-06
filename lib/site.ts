import { getChapters, getRepositoriesWithDocs } from '@/lib/github';
import { getGuideConfig, Pillar } from '@/config/repos';

export interface ChapterSummary {
  slug: string;
  number: string;
  title: string;
}

export interface GuideSummary {
  name: string;
  title: string;
  description: string;
  pillar: Pillar;
  summary: string;
  chapters: ChapterSummary[];
}

/** "05_coalescing_free.md" -> "Coalescing Free" */
export function formatChapterTitle(fileName: string): string {
  return fileName
    .replace(/^\d+[-_]?/, '')
    .replace(/\.md$/, '')
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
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
  return Promise.all(
    repos.map(async (repo) => {
      const config = getGuideConfig(repo.name);
      const chapters = await getChapters(repo.name);
      return {
        name: repo.name,
        title: repo.readmeTitle || repo.name,
        description: repo.readmeDescription || repo.description || '',
        pillar: config?.pillar ?? 'foundations',
        summary: config?.summary ?? '',
        chapters: chapters.map((chapter) => ({
          slug: chapter.slug,
          number: chapterNumber(chapter.name),
          title: formatChapterTitle(chapter.name),
        })),
      };
    })
  );
}
