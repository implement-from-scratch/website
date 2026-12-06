import { getChapters, getFileContent } from '@/lib/github';
import { getGuides, primaryGuides } from '@/lib/site';
import { plainText } from '@/components/InlineText';

export interface SearchHit {
  href: string;
  guideTitle: string;
  chapterTitle: string;
  language: string;
  /** Text around the first match. */
  snippet: string;
  /** Where the match starts and ends within snippet. */
  matchStart: number;
  matchEnd: number;
}

interface IndexedChapter {
  href: string;
  guideTitle: string;
  chapterTitle: string;
  language: string;
  text: string;
  lower: string;
}

const TTL_MS = 60 * 60 * 1000;
let cache: { built: number; chapters: IndexedChapter[] } | null = null;
let building: Promise<IndexedChapter[]> | null = null;

/** Markdown to searchable text: keeps code and words, drops markup. */
function toText(markdown: string): string {
  return markdown
    .replace(/^```.*$/gm, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    // Underscores stay: they are part of identifiers people search for
    // (copy_within, MAP_ANONYMOUS) far more often than Markdown emphasis.
    .replace(/[#*`>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function buildIndex(): Promise<IndexedChapter[]> {
  const guides = await getGuides();
  const out: IndexedChapter[] = [];
  for (const guide of guides) {
    const files = await getChapters(guide.name);
    const contents = await Promise.all(files.map((f) => getFileContent(guide.name, f.path)));
    files.forEach((file, i) => {
      const chapter = guide.chapters.find((c) => c.slug === file.slug);
      const text = toText(contents[i] ?? '');
      if (!chapter || !text) return;
      out.push({
        href: `/${guide.name}/${chapter.slug}`,
        guideTitle: plainText(guide.title),
        chapterTitle: plainText(chapter.title),
        language: guide.language,
        text,
        lower: text.toLowerCase(),
      });
    });
  }
  // Originals first, so on equal scores the C guide ranks above its port
  // (the sort in searchChapters is stable).
  const primary = new Set(primaryGuides(guides).map((g) => g.name));
  const isPort = (c: IndexedChapter) => (primary.has(c.href.split('/')[1]) ? 0 : 1);
  return out.sort((a, b) => isPort(a) - isPort(b));
}

async function index(): Promise<IndexedChapter[]> {
  if (cache && Date.now() - cache.built < TTL_MS) return cache.chapters;
  if (!building) {
    building = buildIndex()
      .then((chapters) => {
        cache = { built: Date.now(), chapters };
        return chapters;
      })
      .finally(() => {
        building = null;
      });
  }
  return building;
}

/**
 * Chapters whose text contains every word of the query, most matches
 * first. Each hit carries a snippet around the first match of the first
 * word.
 */
export async function searchChapters(query: string, limit = 8): Promise<SearchHit[]> {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length >= 2).slice(0, 6);
  if (words.length === 0) return [];
  const chapters = await index();
  const scored: { chapter: IndexedChapter; score: number; at: number }[] = [];
  for (const chapter of chapters) {
    let score = 0;
    let ok = true;
    for (const word of words) {
      let count = 0;
      for (let i = chapter.lower.indexOf(word); i >= 0 && count < 50; i = chapter.lower.indexOf(word, i + word.length)) {
        count++;
      }
      if (count === 0) {
        ok = false;
        break;
      }
      score += count;
    }
    if (ok) scored.push({ chapter, score, at: chapter.lower.indexOf(words[0]) });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ chapter, at }) => {
    const start = Math.max(0, at - 60);
    const end = Math.min(chapter.text.length, at + words[0].length + 90);
    const prefix = start > 0 ? '…' : '';
    const snippet = prefix + chapter.text.slice(start, end) + (end < chapter.text.length ? '…' : '');
    const matchStart = prefix.length + (at - start);
    return {
      href: chapter.href,
      guideTitle: chapter.guideTitle,
      chapterTitle: chapter.chapterTitle,
      language: chapter.language,
      snippet,
      matchStart,
      matchEnd: matchStart + words[0].length,
    };
  });
}
