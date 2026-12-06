'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTheme } from '@/components/ThemeProvider';

/** Mermaid's hand-drawn look, with the same palette as the ASCII diagrams. */
const PALETTES = {
  light: {
    background: 'transparent',
    primaryColor: '#e7f5ff',
    secondaryColor: '#fff3bf',
    tertiaryColor: '#e6fcf5',
    primaryTextColor: '#1e1e1e',
    secondaryTextColor: '#1e1e1e',
    tertiaryTextColor: '#1e1e1e',
    primaryBorderColor: '#1e1e1e',
    secondaryBorderColor: '#1e1e1e',
    tertiaryBorderColor: '#1e1e1e',
    lineColor: '#1e1e1e',
    textColor: '#1e1e1e',
    mainBkg: '#e7f5ff',
    nodeBorder: '#1e1e1e',
    clusterBkg: '#fdfcf9',
    clusterBorder: '#1e1e1e',
    edgeLabelBackground: '#fdfcf9',
    noteBkgColor: '#fff3bf',
    noteBorderColor: '#1e1e1e',
    actorBkg: '#e7f5ff',
    actorBorder: '#1e1e1e',
    signalColor: '#1e1e1e',
  },
  dark: {
    background: 'transparent',
    primaryColor: '#1f3347',
    secondaryColor: '#3d3420',
    tertiaryColor: '#1d3b33',
    primaryTextColor: '#ece8e0',
    secondaryTextColor: '#ece8e0',
    tertiaryTextColor: '#ece8e0',
    primaryBorderColor: '#e6e2da',
    secondaryBorderColor: '#e6e2da',
    tertiaryBorderColor: '#e6e2da',
    lineColor: '#e6e2da',
    textColor: '#ece8e0',
    mainBkg: '#1f3347',
    nodeBorder: '#e6e2da',
    clusterBkg: '#1e1d1b',
    clusterBorder: '#e6e2da',
    edgeLabelBackground: '#1e1d1b',
    noteBkgColor: '#3d3420',
    noteBorderColor: '#e6e2da',
    actorBkg: '#1f3347',
    actorBorder: '#e6e2da',
    signalColor: '#e6e2da',
  },
};

let renderCount = 0;

export default function MermaidDiagram({ code }: { code: string }) {
  const { theme } = useTheme();
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Mermaid's hand-drawn nodes are filled with hatching (hard-coded in
  // Mermaid). Swap it for a solid fill so they match the other diagrams: hide
  // the hatch strokes and fill the rough outline with the same color.
  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root || !svg) return;
    const palette = PALETTES[theme];
    // Colors may come back as "#e7f5ff" or "rgb(231, 245, 255)"; compare as "r,g,b".
    const normalize = (color: string): string => {
      const c = color.trim().toLowerCase();
      const hex = c.match(/^#([0-9a-f]{6})$/);
      if (hex) {
        const n = parseInt(hex[1], 16);
        return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
      }
      const rgb = c.match(/^rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/);
      return rgb ? `${rgb[1]},${rgb[2]},${rgb[3]}` : c;
    };
    const fills = new Set(
      [palette.primaryColor, palette.secondaryColor, palette.tertiaryColor, palette.mainBkg].map(normalize)
    );
    const strokeOf = (el: SVGPathElement) =>
      normalize(el.style.stroke || el.getAttribute('stroke') || getComputedStyle(el).stroke || '');
    root.querySelectorAll<SVGGElement>('.node').forEach((node) => {
      const paths = Array.from(node.querySelectorAll<SVGPathElement>('path'));
      // Hatch strokes are drawn in the fill color; the outline in the border color.
      const hatches = paths.filter((p) => fills.has(strokeOf(p)));
      const outline = paths.find((p) => !fills.has(strokeOf(p)));
      if (hatches.length === 0 || !outline) return;
      const [r, g, b] = strokeOf(hatches[0]).split(',');
      hatches.forEach((p) => (p.style.display = 'none'));
      outline.style.fill = `rgb(${r}, ${g}, ${b})`;
    });
  }, [svg, theme]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import('mermaid')).default;
        await document.fonts?.load('16px Virgil').catch(() => undefined);
        mermaid.initialize({
          startOnLoad: false,
          theme: 'base',
          look: 'handDrawn',
          handDrawnSeed: 7,
          fontFamily: 'Virgil, "Comic Sans MS", cursive',
          themeVariables: { ...PALETTES[theme], fontFamily: 'Virgil, "Comic Sans MS", cursive', fontSize: '16px' },
          securityLevel: 'strict',
          // SVG text, so Mermaid measures labels in the same font it draws them.
          flowchart: { htmlLabels: false },
          htmlLabels: false,
        });
        const { svg: rendered } = await mermaid.render(`mermaid-${++renderCount}`, code);
        if (!cancelled) {
          setSvg(rendered);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to render diagram');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code, theme]);

  if (error) {
    return (
      <figure className="card my-8 p-4">
        <p className="label mb-2">Diagram source</p>
        <pre className="m-0 overflow-x-auto border-0 bg-transparent p-0 text-[13px] shadow-none">{code}</pre>
      </figure>
    );
  }

  return (
    <figure className="card my-8 overflow-x-auto p-4">
      {svg ? (
        <div ref={containerRef} className="mermaid-hand flex min-w-max justify-center" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <div className="h-40 animate-pulse rounded bg-surface-2" aria-label="Loading diagram" />
      )}
    </figure>
  );
}
