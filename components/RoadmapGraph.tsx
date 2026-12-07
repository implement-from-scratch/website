'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import rough from 'roughjs';
import type { Roadmap } from '@/lib/roadmap';
import { PILLARS } from '@/config/repos';
import InlineText from '@/components/InlineText';

interface Props {
  roadmap: Roadmap;
}

const ROW_H = 132;
const NODE_H = 96;
const PAD = 20;
/** Room above the nodes for the step labels. */
const TOP = 34;

/**
 * The roadmap as a hand-drawn graph: guides are real links, positioned over
 * an SVG of rough.js arrows. The arrows are drawn after mounting (rough.js
 * needs no DOM, but its output need not match between server and client), so
 * the page is usable before they appear.
 */
export default function RoadmapGraph({ roadmap }: Props) {
  // Narrower columns when there are many steps, so the graph still fits the
  // page width (about 1090 pixels) without scrolling: 2 * PAD + (levels - 1)
  // * COL_W + NODE_W must stay below it. Six steps need smaller titles too.
  const size = roadmap.levels <= 4 ? 'wide' : roadmap.levels <= 5 ? 'narrow' : 'compact';
  const COL_W = { wide: 270, narrow: 218, compact: 178 }[size];
  const NODE_W = { wide: 214, narrow: 184, compact: 156 }[size];
  // A compact title may take a third line, which still fits in NODE_H.
  const titleSize = size === 'compact' ? 'line-clamp-3 text-[13.5px]' : 'line-clamp-2 text-[15px]';
  const width = PAD * 2 + Math.max(0, roadmap.levels - 1) * COL_W + NODE_W;
  const height = TOP + PAD * 2 + Math.max(0, roadmap.maxRows - 1) * ROW_H + NODE_H;

  // Each column is centered vertically.
  const columnRows = new Map<number, number>();
  roadmap.nodes.forEach((n) => columnRows.set(n.level, (columnRows.get(n.level) ?? 0) + 1));
  const position = new Map(
    roadmap.nodes.map((n) => {
      const offset = ((roadmap.maxRows - (columnRows.get(n.level) ?? 1)) * ROW_H) / 2;
      return [n.guide.name, { x: PAD + n.level * COL_W, y: TOP + PAD + offset + n.row * ROW_H }];
    })
  );

  const [paths, setPaths] = useState<string[]>([]);
  useEffect(() => {
    const generator = rough.generator();
    const out: string[] = [];
    roadmap.edges.forEach((edge, i) => {
      const a = position.get(edge.from);
      const b = position.get(edge.to);
      if (!a || !b) return;
      const x0 = a.x + NODE_W + 4;
      const y0 = a.y + NODE_H / 2;
      const x1 = b.x - 8;
      const y1 = b.y + NODE_H / 2;
      const mid = (x0 + x1) / 2;
      const options = { seed: 7 + i, roughness: 0.9, bowing: 0.8, strokeWidth: 1.6 };
      const curve = generator.path(`M ${x0} ${y0} C ${mid} ${y0}, ${mid} ${y1}, ${x1} ${y1}`, options);
      const heads = [-1, 1].map((side) => {
        const angle = Math.PI - side * 0.45;
        return generator.line(x1, y1, x1 + 11 * Math.cos(angle), y1 + 11 * Math.sin(angle), {
          ...options,
          roughness: 0.5,
        });
      });
      for (const drawable of [curve, ...heads]) {
        for (const info of generator.toPaths(drawable)) out.push(info.d);
      }
    });
    setPaths(out);
    // position is derived from roadmap; recompute only when it changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roadmap]);

  return (
    <div className="card-flat overflow-x-auto" data-testid="roadmap-graph">
      <div className="relative" style={{ width, height }}>
        <svg className="absolute inset-0 text-ink-3" width={width} height={height} aria-hidden="true">
          {paths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="currentColor" strokeLinecap="round" />
          ))}
        </svg>
        {Array.from({ length: roadmap.levels }, (_, level) => (
          <span
            key={level}
            className="label absolute"
            style={{ left: PAD + level * COL_W + 2, top: PAD - 2 }}
            aria-hidden="true"
          >
            Step {level + 1}
          </span>
        ))}
        {roadmap.nodes.map(({ guide }) => {
          const p = position.get(guide.name)!;
          const color = PILLARS[guide.pillar].color;
          return (
            <Link
              key={guide.name}
              href={`/${guide.name}`}
              data-testid="roadmap-node"
              className="absolute flex flex-col justify-between rounded-[10px] border-[1.5px] border-edge-strong px-3.5 py-3 shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow"
              style={{
                left: p.x,
                top: p.y,
                width: NODE_W,
                height: NODE_H,
                background: `color-mix(in srgb, ${color} 30%, var(--surface))`,
              }}
            >
              <span className={`${titleSize} font-extrabold leading-tight`}>
                <InlineText text={guide.title} />
              </span>
              <span className="flex items-center gap-1.5 text-[12px] font-bold text-ink-3">
                <span className="swatch" style={{ background: color }} aria-hidden="true" />
                {PILLARS[guide.pillar].label} · {guide.variants.map((v) => v.language).join(' · ')}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
