'use client';

import Fuse from 'fuse.js';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PILLARS } from '@/config/repos';
import type { GuideSummary } from '@/lib/site';
import InlineText, { plainText } from '@/components/InlineText';

interface Entry {
  /** Plain text, searched by Fuse. */
  title: string;
  /** May contain Markdown inline code; shown in the list. */
  display: string;
  subtitle: string;
  href: string;
  color: string;
  kind: 'guide' | 'chapter' | 'text';
  /** For text matches: the part of subtitle to highlight. */
  match?: [number, number];
}

interface TextHit {
  href: string;
  guideTitle: string;
  chapterTitle: string;
  language: string;
  snippet: string;
  matchStart: number;
  matchEnd: number;
}

interface CommandPaletteProps {
  guides: GuideSummary[];
  open: boolean;
  onClose: () => void;
}

/** Cmd+K search over every guide and chapter. */
export default function CommandPalette({ guides, open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);

  const entries = useMemo<Entry[]>(
    () =>
      guides.flatMap((guide) => [
        {
          title: plainText(guide.title),
          display: guide.title,
          subtitle: `${PILLARS[guide.pillar].label} · ${guide.language} · ${guide.chapters.length} chapters`,
          href: `/${guide.name}`,
          color: PILLARS[guide.pillar].color,
          kind: 'guide' as const,
        },
        ...guide.chapters.map((chapter) => ({
          title: plainText(chapter.title),
          display: chapter.title,
          subtitle: `${plainText(guide.title)}${guide.variantOf ? ` (${guide.language})` : ''}${chapter.number ? ` · Chapter ${chapter.number}` : ''}`,
          href: `/${guide.name}/${chapter.slug}`,
          color: PILLARS[guide.pillar].color,
          kind: 'chapter' as const,
        })),
      ]),
    [guides]
  );

  const fuse = useMemo(() => new Fuse(entries, { keys: ['title', 'subtitle'], threshold: 0.35 }), [entries]);
  const titleResults = query.trim() ? fuse.search(query).map((r) => r.item).slice(0, 10) : entries.filter((e) => e.kind === 'guide');

  // Matches inside chapter text come from the server, after a short pause
  // in typing, and are listed after the title matches.
  const [textHits, setTextHits] = useState<TextHit[]>([]);
  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) {
      setTextHits([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : { hits: [] }))
        .then((data: { hits: TextHit[] }) => setTextHits(data.hits))
        .catch(() => {});
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const colorOf = useMemo(() => new Map(entries.map((e) => [e.href.split('/')[1], e.color])), [entries]);
  const shown = new Set(titleResults.map((e) => e.href));
  const results: Entry[] = [
    ...titleResults,
    ...textHits
      .filter((hit) => !shown.has(hit.href))
      .map((hit) => ({
        title: hit.chapterTitle,
        display: `${hit.chapterTitle} · ${hit.guideTitle}${hit.language === 'C' ? '' : ` (${hit.language})`}`,
        subtitle: hit.snippet,
        href: hit.href,
        color: colorOf.get(hit.href.split('/')[1]) ?? 'var(--accent)',
        kind: 'text' as const,
        match: [hit.matchStart, hit.matchEnd] as [number, number],
      })),
  ];

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => setSelected(0), [query]);

  if (!open) return null;

  const go = (entry: Entry | undefined) => {
    if (!entry) return;
    onClose();
    router.push(entry.href);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 px-4 pt-[12vh]" onClick={onClose}>
      <div
        className="card field-frame w-full max-w-xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-edge px-4">
          <svg className="size-4 text-ink-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelected((s) => Math.min(s + 1, results.length - 1));
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelected((s) => Math.max(s - 1, 0));
              }
              if (e.key === 'Enter') go(results[selected]);
            }}
            placeholder="Search guides, chapters, and chapter text"
            className="h-14 flex-1 bg-transparent text-[15px] font-semibold outline-none placeholder:text-ink-4 focus-visible:outline-none"
            aria-label="Search guides and chapters"
          />
          <kbd className="kbd">Esc</kbd>
        </div>
        <ul className="max-h-[55vh] overflow-y-auto p-2" role="listbox">
          {results.length === 0 && <li className="px-3 py-6 text-center text-[14px] text-ink-3">No matches for “{query}”</li>}
          {results.map((entry, index) => (
            <li key={entry.href} role="option" aria-selected={index === selected}>
              <button
                type="button"
                onMouseEnter={() => setSelected(index)}
                onClick={() => go(entry)}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left ${index === selected ? 'bg-surface-2' : ''}`}
              >
                <span className="swatch" style={{ background: entry.color }} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-bold">
                    <InlineText text={entry.display} />
                  </span>
                  {entry.match ? (
                    <span className="line-clamp-2 block text-[12.5px] text-ink-3" data-testid="search-snippet">
                      {entry.subtitle.slice(0, entry.match[0])}
                      <mark className="rounded-sm bg-[var(--accent-soft)] px-0.5 text-ink">
                        {entry.subtitle.slice(entry.match[0], entry.match[1])}
                      </mark>
                      {entry.subtitle.slice(entry.match[1])}
                    </span>
                  ) : (
                    <span className="block truncate text-[12.5px] text-ink-3">{entry.subtitle}</span>
                  )}
                </span>
                <span className="label label-plain">{entry.kind === 'text' ? 'in text' : entry.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
