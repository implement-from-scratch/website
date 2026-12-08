'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { PRACTICE_PITCHES, PRACTICE_SITES, pitchUrl } from '@/config/practice';
import { PILLARS, Pillar } from '@/config/repos';
import type { GuideSummary } from '@/lib/site';
import InlineText from '@/components/InlineText';
import Scribble from '@/components/Scribble';

const HandDrawnDiagram = dynamic(() => import('@/components/HandDrawnDiagram'), { ssr: false });

const HOW_IT_WORKS = `
+-------------+      +-------------+      +--------------+
| read a      |      | write the   |      | run the      |
| chapter     | ---> | code        | ---> | tests in CI  |
+-------------+      +-------------+      +--------------+
`;

interface HomePageClientProps {
  guides: GuideSummary[];
}

function GuideCard({ guide, index }: { guide: GuideSummary; index: number }) {
  const pillar = PILLARS[guide.pillar];
  const first = guide.chapters[0];
  return (
    <article
      className="card group relative flex flex-col overflow-hidden transition-transform hover:-translate-y-0.5 hover:shadow-lg"
      style={{ background: `color-mix(in srgb, ${pillar.color} 14%, var(--surface))` }}
    >
      <div className="flex items-center gap-2 border-b border-edge px-5 py-3">
        <span className="swatch" style={{ background: pillar.color }} aria-hidden="true" />
        <span className="label">{pillar.label}</span>
        <span className="ms-auto font-mono text-[12px] font-bold text-ink-3">#{String(index + 1).padStart(2, '0')}</span>
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <h3 className="text-[21px] font-extrabold leading-tight tracking-[-0.03em]">
          <Link href={`/${guide.name}`} className="after:absolute after:inset-0 after:content-['']">
            <InlineText text={guide.title} />
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[14.5px] leading-relaxed text-ink-2"><InlineText text={guide.description || guide.summary} /></p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          <span className="chip">{guide.variants.map((v) => v.language).join(' · ')}</span>
          <span className="chip">{guide.chapters.length} chapters</span>
          {first && (
            <span className="ms-auto text-[13px] font-extrabold transition-transform group-hover:translate-x-0.5">
              Start reading →
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default function HomePageClient({ guides }: HomePageClientProps) {
  const [query, setQuery] = useState('');
  const [pillar, setPillar] = useState<Pillar | null>(null);
  const chapterCount = guides.reduce((sum, g) => sum + g.chapters.length, 0);
  const pillarsInUse = (Object.keys(PILLARS) as Pillar[]).filter((p) => guides.some((g) => g.pillar === p));
  const firstGuide = guides[0];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guides.filter(
      (g) =>
        (!pillar || g.pillar === pillar) &&
        (!q ||
          [g.title, g.description, g.summary, g.name, ...g.chapters.map((c) => c.title)].some((text) =>
            text.toLowerCase().includes(q)
          ))
    );
  }, [guides, query, pillar]);

  return (
    <div className="mx-auto max-w-6xl">
      {/* Hero */}
      <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
        <div className="flex flex-col justify-center">
          <p className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-edge bg-surface px-2.5 py-0.5 text-[12px] font-semibold text-ink-2">
              <span className="size-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              {guides.length} guides · {chapterCount} chapters · MIT licensed
            </span>
          </p>
          <h1 className="mt-5 text-[44px] font-extrabold leading-[0.95] tracking-[-0.045em] sm:text-[58px] lg:text-[66px]">
            Systems software,
            <br />
            <span className="text-[0.6em] font-bold tracking-[-0.03em]">rebuilt from </span>
            <Scribble>scratch.</Scribble>
          </h1>
          <p className="mt-6 max-w-[34rem] text-[17px] font-medium leading-snug">
            Memory allocators. Shells. TCP servers. Unix tools.{' '}
            <span className="font-black">Every guide is real C code with tests that run in CI.</span>
          </p>
          <p className="mt-3 max-w-[34rem] text-[15px] leading-relaxed text-ink-3">
            Each guide explains one system chapter by chapter, from the first system call to the edge cases that
            production code has to handle, and every claim is backed by code you can build and break yourself.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {firstGuide && (
              <Link href={`/${firstGuide.name}`} className="btn btn-lg btn-accent">
                Start with <InlineText text={firstGuide.title} />
              </Link>
            )}
            <a href="#guides" className="btn btn-lg btn-secondary">
              Browse all guides
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card flex flex-col overflow-hidden" style={{ background: 'color-mix(in srgb, var(--yellow) 10%, var(--surface))' }}>
            <div className="flex items-center gap-2 border-b border-edge px-5 py-3">
              <span className="label">How every guide works</span>
              <span className="ms-auto rounded-[4px] border border-edge bg-surface px-2 py-0.5 text-[11px] font-semibold text-ink-3">
                drawn from the ASCII in the docs
              </span>
            </div>
            <div className="flex flex-1 items-center justify-center px-3 py-6 [&_.card]:border-0 [&_.card]:bg-transparent [&_.card]:p-0 [&_.card]:shadow-none [&_figure]:my-0 [&_figure]:w-full">
              <HandDrawnDiagram source={HOW_IT_WORKS} minWidth={0} />
            </div>
            <div className="grid grid-cols-3 gap-px border-t border-edge bg-[var(--edge)]">
              {[
                [String(guides.length), 'guides'],
                [String(chapterCount), 'chapters'],
                ['C', 'language'],
              ].map(([value, label]) => (
                <div key={label} className="bg-surface px-4 py-3">
                  <div className="text-[22px] font-extrabold tracking-[-0.03em]">{value}</div>
                  <div className="label label-plain">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <span className="label">Then build it yourself</span>
              <span className="ms-auto text-[11px] font-semibold text-ink-3">by the author of these guides</span>
            </div>
            <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
              {PRACTICE_PITCHES.map((pitch) => (
                <a
                  key={pitch.site}
                  href={pitchUrl(pitch)}
                  data-testid="practice-pitch"
                  className="card group flex flex-col p-4 transition-transform hover:-translate-y-0.5"
                  style={{ background: `color-mix(in srgb, ${pitch.tint} 10%, var(--surface))` }}
                >
                  <span className="label label-plain">hands-on · {pitch.mode}</span>
                  <span className="mt-1 text-[17px] font-extrabold tracking-[-0.02em]">{PRACTICE_SITES[pitch.site].name}</span>
                  <span className="mt-2 flex-1 text-[13.5px] leading-snug text-ink-2">{pitch.pitch}</span>
                  <span className="mt-3 text-[12px] font-semibold text-ink-3">{pitch.facts}</span>
                  <span className="mt-3 inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--accent)] px-3 text-[14px] font-bold text-white">
                    {pitch.cta}
                    <span aria-hidden="true" className="ms-1.5 transition-transform group-hover:translate-x-0.5">
                      &rarr;
                    </span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Learning path */}
      <section id="path" className="mt-16 scroll-mt-20">
        <p className="label">Learning path</p>
        <h2 className="mt-1 text-[30px] font-extrabold tracking-[-0.03em]">Read them in this order</h2>
        <p className="mt-1 max-w-2xl text-[15px] text-ink-3">
          Each guide stands on its own, but this order introduces one new idea at a time: files, then processes, then
          memory, then the network. The{' '}
          <Link href="/roadmap" className="font-bold text-ink underline decoration-2 underline-offset-2">
            roadmap
          </Link>{' '}
          shows which guides build on which.
        </p>
        <ol className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
          {guides.map((guide, index) => (
            <li key={guide.name}>
              <Link
                href={`/${guide.name}`}
                className="card-flat flex items-center gap-4 px-4 py-3.5 transition-shadow hover:shadow"
              >
                <span
                  className="flex size-10 shrink-0 items-center justify-center rounded-[9px] border-[1.5px] border-edge-strong font-mono text-[15px] font-black text-[var(--on-pastel)]"
                  style={{ background: PILLARS[guide.pillar].color }}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px] font-extrabold"><InlineText text={guide.title} /></span>
                  <span className="block truncate text-[13.5px] text-ink-3"><InlineText text={guide.summary} /></span>
                </span>
                <span className="text-ink-4" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* All guides */}
      <section id="guides" className="mt-16 scroll-mt-20">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <p className="label">All guides</p>
            <h2 className="mt-1 text-[30px] font-extrabold tracking-[-0.03em]">Pick a system to build</h2>
          </div>
          <label className="field-frame ms-auto flex h-10 w-full items-center gap-2 rounded-md border border-edge bg-field px-3 shadow-sm sm:w-72">
            <svg className="size-4 text-ink-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by name or chapter"
              className="h-full flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:text-ink-4"
              aria-label="Filter guides"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
          <button type="button" onClick={() => setPillar(null)} className={`chip ${pillar === null ? 'chip-on' : ''}`}>
            All
          </button>
          {pillarsInUse.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPillar(pillar === p ? null : p)}
              className={`chip ${pillar === p ? 'chip-on' : ''}`}
              aria-pressed={pillar === p}
            >
              <span className="swatch" style={{ background: PILLARS[p].color }} aria-hidden="true" />
              {PILLARS[p].label}
            </button>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((guide) => (
            <GuideCard key={guide.name} guide={guide} index={guides.indexOf(guide)} />
          ))}
        </div>
        {visible.length === 0 && (
          <p className="card-flat mt-6 px-5 py-8 text-center text-[15px] text-ink-3">No guide matches that filter.</p>
        )}
      </section>
    </div>
  );
}
