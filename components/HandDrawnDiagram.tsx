'use client';

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import rough from 'roughjs';
import type { Options } from 'roughjs/bin/core';
import { parseAsciiDiagram, ParsedDiagram } from '@/lib/ascii-diagram';

/** Width and height of one character cell, in SVG pixels. */
const CELL_W = 9.4;
const CELL_H = 23;
const PAD = 16;
const FONT_SIZE = 15.5;
const FILLS = 6;

interface HandDrawnDiagramProps {
  source: string;
  /** Narrowest the drawing may shrink to before the card scrolls (px). */
  minWidth?: number;
}

interface Shape {
  d: string;
  kind: 'fill' | 'stroke';
  fill?: string;
}

interface Label {
  x: number;
  y: number;
  maxWidth: number;
  text: string;
  inBox: boolean;
}

/** Small stable hash so a diagram always gets the same wobble. */
function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 2147483647 || 1;
}

const cx = (c: number) => PAD + c * CELL_W + CELL_W / 2;
const cy = (r: number) => PAD + r * CELL_H + CELL_H / 2;

function roundedRect(x: number, y: number, w: number, h: number): string {
  const r = Math.min(9, w / 4, h / 4);
  return [
    `M ${x + r} ${y}`,
    `L ${x + w - r} ${y}`,
    `Q ${x + w} ${y} ${x + w} ${y + r}`,
    `L ${x + w} ${y + h - r}`,
    `Q ${x + w} ${y + h} ${x + w - r} ${y + h}`,
    `L ${x + r} ${y + h}`,
    `Q ${x} ${y + h} ${x} ${y + h - r}`,
    `L ${x} ${y + r}`,
    `Q ${x} ${y} ${x + r} ${y}`,
    'Z',
  ].join(' ');
}

function buildScene(diagram: ParsedDiagram, seed: number): { shapes: Shape[]; labels: Label[] } {
  const generator = rough.generator();
  const base: Options = {
    seed,
    roughness: 1.15,
    bowing: 0.9,
    strokeWidth: 1.7,
    stroke: '#000',
    disableMultiStroke: false,
  };
  const shapes: Shape[] = [];
  const push = (drawable: ReturnType<typeof generator.path>, fill?: string) => {
    for (const info of generator.toPaths(drawable)) {
      const isFill = info.fill !== undefined && info.fill !== 'none' && info.stroke === 'none';
      shapes.push({ d: info.d, kind: isFill ? 'fill' : 'stroke', fill: isFill ? fill : undefined });
    }
  };

  // Containers first so nested boxes are drawn on top of them.
  const order = diagram.boxes
    .map((box, index) => ({ box, index }))
    .sort((a, b) => Number(b.box.container) - Number(a.box.container));
  let colorIndex = 0;
  for (const { box } of order) {
    const x = cx(box.c0);
    const y = cy(box.r0);
    const w = cx(box.c1) - x;
    const h = cy(box.r1) - y;
    const fill = box.container ? 'var(--d-fill-outer)' : `var(--d-fill-${colorIndex++ % FILLS})`;
    push(generator.path(roundedRect(x, y, w, h), { ...base, fill: '#000', fillStyle: 'solid' }), fill);
  }

  for (const line of diagram.lines) {
    const x0 = cx(line.c0);
    const y0 = cy(line.r0);
    const x1 = cx(line.c1);
    const y1 = cy(line.r1);
    push(generator.line(x0, y0, x1, y1, { ...base, roughness: 0.9 }));
    const head = (tipX: number, tipY: number, fromX: number, fromY: number) => {
      const angle = Math.atan2(tipY - fromY, tipX - fromX);
      for (const side of [-1, 1]) {
        const a = angle + Math.PI - side * 0.45;
        push(generator.line(tipX, tipY, tipX + 10 * Math.cos(a), tipY + 10 * Math.sin(a), { ...base, roughness: 0.6 }));
      }
    };
    if (line.arrowEnd) head(x1, y1, x0, y0);
    if (line.arrowStart) head(x0, y0, x1, y1);
  }

  // Center each row of text inside its box, keeping the runs of one row
  // together, the way you would place labels by hand.
  const shift = new Map<number, number>();
  const rowsByBox = new Map<string, number[]>();
  diagram.texts.forEach((text, index) => {
    if (text.box < 0) return;
    const key = `${text.box}:${text.r}`;
    rowsByBox.set(key, [...(rowsByBox.get(key) ?? []), index]);
  });
  rowsByBox.forEach((indexes, key) => {
    const box = diagram.boxes[Number(key.split(':')[0])];
    const start = Math.min(...indexes.map((i) => diagram.texts[i].c0));
    const end = Math.max(...indexes.map((i) => diagram.texts[i].c1));
    const offset = (box.c0 + box.c1) / 2 - (start + end) / 2;
    indexes.forEach((i) => shift.set(i, offset));
  });

  const labels: Label[] = diagram.texts.map((text, index) => {
    const span = text.c1 - text.c0 + 1;
    const center = (cx(text.c0) + cx(text.c1)) / 2 + (shift.get(index) ?? 0) * CELL_W;
    return {
      x: center,
      y: cy(text.r) + FONT_SIZE * 0.35,
      maxWidth: span * CELL_W + CELL_W,
      text: text.text,
      inBox: text.box >= 0,
    };
  });

  return { shapes, labels };
}

export default function HandDrawnDiagram({ source, minWidth = 520 }: HandDrawnDiagramProps) {
  const [showAscii, setShowAscii] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const { diagram, scene } = useMemo(() => {
    const parsed = parseAsciiDiagram(source);
    return { diagram: parsed, scene: buildScene(parsed, hashSeed(source)) };
  }, [source]);

  const width = PAD * 2 + diagram.cols * CELL_W;
  const height = PAD * 2 + diagram.rows * CELL_H;

  // The handwriting font is proportional; squeeze any label that would run
  // past the space the ASCII gave it. Measured once the font has loaded.
  useLayoutEffect(() => {
    if (showAscii) return;
    let cancelled = false;
    const fit = () => {
      if (cancelled || !svgRef.current) return;
      svgRef.current.querySelectorAll<SVGTextElement>('text[data-max]').forEach((el) => {
        el.removeAttribute('textLength');
        const max = Number(el.dataset.max);
        if (el.getComputedTextLength() > max) {
          el.setAttribute('textLength', String(max));
          el.setAttribute('lengthAdjust', 'spacingAndGlyphs');
        }
      });
    };
    fit();
    document.fonts?.load(`${FONT_SIZE}px Virgil`).then(fit).catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [scene, showAscii]);

  return (
    <figure className="group relative my-8">
      <div className="card overflow-x-auto p-3 sm:p-4">
        {showAscii ? (
          <pre className="m-0 border-0 bg-transparent p-2 text-[13px] leading-[1.45] text-ink shadow-none">{source}</pre>
        ) : (
          <svg
            ref={svgRef}
            className="diagram-hand mx-auto block h-auto w-full"
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={diagram.texts.map((t) => t.text).join(', ')}
            // Shrink to fit the column, but not so far that the handwriting
            // becomes unreadable: below that the card scrolls sideways.
            style={{ maxWidth: width, minWidth: Math.min(width, minWidth) }}
          >
            {scene.shapes.map((shape, i) =>
              shape.kind === 'fill' ? (
                <path key={i} d={shape.d} style={{ fill: shape.fill, stroke: 'none' }} />
              ) : (
                <path
                  key={i}
                  d={shape.d}
                  style={{ fill: 'none', stroke: 'var(--d-stroke)', strokeWidth: 1.7, strokeLinecap: 'round' }}
                />
              )
            )}
            {scene.labels.map((label, i) => (
              <text
                key={i}
                x={label.x}
                y={label.y}
                data-max={label.maxWidth}
                textAnchor="middle"
                fontSize={FONT_SIZE}
                style={{ fill: label.inBox ? 'var(--d-text)' : 'var(--d-label)', whiteSpace: 'pre' }}
              >
                {label.text}
              </text>
            ))}
          </svg>
        )}
      </div>
      <button
        type="button"
        onClick={() => setShowAscii((value) => !value)}
        className="chip absolute right-3 top-3 opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100"
        aria-pressed={showAscii}
      >
        {showAscii ? 'Drawing' : 'ASCII'}
      </button>
    </figure>
  );
}
