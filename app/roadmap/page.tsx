import type { Metadata } from 'next';
import Link from 'next/link';
import { getGuides, primaryGuides } from '@/lib/site';
import { buildRoadmap } from '@/lib/roadmap';
import { PILLARS } from '@/config/repos';
import RoadmapGraph from '@/components/RoadmapGraph';
import InlineText, { plainText } from '@/components/InlineText';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Roadmap',
  description: 'How the guides build on each other, and which to read first.',
};

export default async function RoadmapPage() {
  const guides = primaryGuides(await getGuides());
  const roadmap = buildRoadmap(guides);
  const titleOf = new Map(guides.map((g) => [g.name, g.title]));
  const steps = Array.from({ length: roadmap.levels }, (_, level) =>
    roadmap.nodes.filter((n) => n.level === level).sort((a, b) => a.row - b.row)
  );

  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/" className="text-[13px] font-bold text-ink-3 hover:text-ink">
        ← All guides
      </Link>
      <header className="mt-4">
        <p className="label">Roadmap</p>
        <h1 className="mt-1 text-[36px] font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-[46px]">
          How the guides fit together
        </h1>
        <p className="mt-3 max-w-3xl text-[16.5px] leading-relaxed text-ink-2">
          An arrow means the guide on the left introduces ideas the one on the right uses: system calls and file
          descriptors before processes, an event loop before the servers built on it. Start anywhere in the first
          column.
        </p>
      </header>

      {/* Wide screens: the graph. */}
      <section className="mt-8 hidden md:block" aria-label="Roadmap graph">
        <RoadmapGraph roadmap={roadmap} />
      </section>

      {/* Narrow screens: the same order as steps. */}
      <ol className="mt-8 space-y-6 md:hidden" aria-label="Roadmap steps">
        {steps.map((step, i) => (
          <li key={i}>
            <p className="label mb-2">Step {i + 1}</p>
            <div className="space-y-3">
              {step.map(({ guide }) => (
                <Link
                  key={guide.name}
                  href={`/${guide.name}`}
                  className="card-flat block px-4 py-3.5"
                  style={{ background: `color-mix(in srgb, ${PILLARS[guide.pillar].color} 16%, var(--surface))` }}
                >
                  <span className="block text-[15.5px] font-extrabold">
                    <InlineText text={guide.title} />
                  </span>
                  {guide.after.length > 0 && (
                    <span className="mt-1 block text-[13px] text-ink-3">
                      After{' '}
                      {guide.after
                        .filter((name) => titleOf.has(name))
                        .map((name) => plainText(titleOf.get(name)!))
                        .join(', ')}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
