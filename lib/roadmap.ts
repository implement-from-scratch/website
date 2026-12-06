import type { GuideSummary } from '@/lib/site';

export interface RoadmapNode {
  guide: GuideSummary;
  /** Column: the length of the longest chain of guides before this one. */
  level: number;
  /** Position within the column, top to bottom. */
  row: number;
}

export interface RoadmapEdge {
  from: string;
  to: string;
}

export interface Roadmap {
  nodes: RoadmapNode[];
  edges: RoadmapEdge[];
  levels: number;
  /** Rows in the tallest column. */
  maxRows: number;
}

/**
 * Lays the guides out as a left-to-right graph. A guide goes one column to
 * the right of the furthest guide it builds on, so every arrow points right.
 * Within a column, guides are ordered by where their prerequisites sit, which
 * keeps most arrows from crossing; ties keep the reading order.
 */
export function buildRoadmap(guides: GuideSummary[]): Roadmap {
  const byName = new Map(guides.map((g) => [g.name, g]));
  const order = new Map(guides.map((g, i) => [g.name, i]));
  const prereqs = (g: GuideSummary) => g.after.filter((name) => byName.has(name) && name !== g.name);

  const levelOf = new Map<string, number>();
  const visiting = new Set<string>();
  const level = (g: GuideSummary): number => {
    const known = levelOf.get(g.name);
    if (known !== undefined) return known;
    if (visiting.has(g.name)) return 0; // a cycle in the config: break it here
    visiting.add(g.name);
    const parents = prereqs(g).map((name) => level(byName.get(name)!));
    visiting.delete(g.name);
    const result = parents.length ? Math.max(...parents) + 1 : 0;
    levelOf.set(g.name, result);
    return result;
  };
  guides.forEach(level);

  const levels = guides.length ? Math.max(...levelOf.values()) + 1 : 0;
  const rowOf = new Map<string, number>();
  const columns: GuideSummary[][] = [];
  for (let l = 0; l < levels; l++) {
    const column = guides.filter((g) => levelOf.get(g.name) === l);
    const weight = (g: GuideSummary) => {
      const rows = prereqs(g).map((name) => rowOf.get(name) ?? 0);
      return rows.length ? rows.reduce((a, b) => a + b, 0) / rows.length : 0;
    };
    column.sort((a, b) => weight(a) - weight(b) || order.get(a.name)! - order.get(b.name)!);
    column.forEach((g, row) => rowOf.set(g.name, row));
    columns.push(column);
  }

  return {
    nodes: guides.map((g) => ({ guide: g, level: levelOf.get(g.name)!, row: rowOf.get(g.name)! })),
    edges: guides.flatMap((g) => prereqs(g).map((from) => ({ from, to: g.name }))),
    levels,
    maxRows: Math.max(0, ...columns.map((c) => c.length)),
  };
}
