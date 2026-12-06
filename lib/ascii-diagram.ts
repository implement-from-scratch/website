/**
 * Parses an ASCII (or Unicode box-drawing) diagram into boxes, connector
 * lines, and text, so it can be redrawn in a hand-drawn style.
 *
 * Coordinates are grid cells: r = line index, c = column index.
 *
 *   +--------+        +--------+
 *   | client | -----> | server |
 *   +--------+        +--------+
 *
 * parses into two boxes, one line with an arrowhead at its end, and two text
 * runs ("client", "server"), each assigned to the box that contains it.
 */

export interface DiagramBox {
  r0: number;
  c0: number;
  r1: number;
  c1: number;
  /** True when another box lies inside this one. */
  container: boolean;
}

export interface DiagramLine {
  /** Endpoints in cell coordinates (fractions allowed, 0.5 = cell edge). */
  r0: number;
  c0: number;
  r1: number;
  c1: number;
  arrowStart: boolean;
  arrowEnd: boolean;
}

export interface DiagramText {
  r: number;
  c0: number;
  /** Last column, inclusive. */
  c1: number;
  text: string;
  /** Index into boxes of the innermost box containing the text, or -1. */
  box: number;
}

export interface ParsedDiagram {
  rows: number;
  cols: number;
  boxes: DiagramBox[];
  lines: DiagramLine[];
  texts: DiagramText[];
}

const HORIZONTAL = new Set(['-', '─', '━', '═']);
const VERTICAL = new Set(['|', '│', '┃', '║']);
const CORNER = new Set([
  '+', '┌', '┐', '└', '┘', '├', '┤', '┬', '┴', '┼', '╭', '╮', '╯', '╰',
  '╔', '╗', '╚', '╝', '╠', '╣', '╦', '╩', '╬', '┏', '┓', '┗', '┛',
]);
const ARROW_RIGHT = new Set(['>', '►', '▶', '→']);
const ARROW_LEFT = new Set(['<', '◄', '◀', '←']);
const ARROW_DOWN = new Set(['v', 'V', '▼', '↓']);
const ARROW_UP = new Set(['^', '▲', '↑']);

const isWordChar = (ch: string | undefined): boolean => !!ch && /[A-Za-z0-9_]/.test(ch);

export function parseAsciiDiagram(source: string): ParsedDiagram {
  const rawLines = source.replace(/\t/g, '    ').replace(/\s+$/, '').split('\n');
  const rows = rawLines.length;
  const cols = Math.max(0, ...rawLines.map((line) => [...line].length));
  const grid: string[][] = rawLines.map((line) => {
    const chars = [...line];
    while (chars.length < cols) chars.push(' ');
    return chars;
  });
  const at = (r: number, c: number): string =>
    r >= 0 && r < rows && c >= 0 && c < cols ? grid[r][c] : ' ';

  const isTopEdge = (ch: string) => HORIZONTAL.has(ch) || CORNER.has(ch);
  const isSideEdge = (ch: string) => VERTICAL.has(ch) || CORNER.has(ch);

  // ---- Boxes: smallest rectangle starting at each top-left corner. ----
  const boxes: DiagramBox[] = [];
  const used: boolean[][] = grid.map((row) => row.map(() => false));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!CORNER.has(at(r, c))) continue;
      let found = false;
      for (let c2 = c + 1; c2 < cols && isTopEdge(at(r, c2)) && !found; c2++) {
        if (!CORNER.has(at(r, c2)) || c2 < c + 2) continue;
        for (let r2 = r + 1; r2 < rows && isSideEdge(at(r2, c)) && isSideEdge(at(r2, c2)); r2++) {
          if (r2 < r + 2 || !CORNER.has(at(r2, c)) || !CORNER.has(at(r2, c2))) continue;
          let bottomOk = true;
          for (let k = c + 1; k < c2; k++) {
            if (!isTopEdge(at(r2, k))) {
              bottomOk = false;
              break;
            }
          }
          if (bottomOk) {
            boxes.push({ r0: r, c0: c, r1: r2, c1: c2, container: false });
            found = true;
            break;
          }
        }
      }
    }
  }

  for (const box of boxes) {
    for (let c = box.c0; c <= box.c1; c++) {
      used[box.r0][c] = true;
      used[box.r1][c] = true;
    }
    for (let r = box.r0; r <= box.r1; r++) {
      used[r][box.c0] = true;
      used[r][box.c1] = true;
    }
  }
  for (const outer of boxes) {
    outer.container = boxes.some(
      (inner) =>
        inner !== outer &&
        inner.r0 > outer.r0 && inner.r1 < outer.r1 &&
        inner.c0 > outer.c0 && inner.c1 < outer.c1
    );
  }

  const lines: DiagramLine[] = [];
  const consumed: boolean[][] = used.map((row) => [...row]);

  // ---- Horizontal connectors: runs like "---->", "<---", "──►". ----
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      const ch = at(r, c);
      const startsRun =
        !used[r][c] && (HORIZONTAL.has(ch) || ARROW_LEFT.has(ch) || (CORNER.has(ch) && HORIZONTAL.has(at(r, c + 1))));
      if (!startsRun) {
        c++;
        continue;
      }
      let end = c;
      let dashes = 0;
      while (end < cols && !used[r][end]) {
        const e = at(r, end);
        if (HORIZONTAL.has(e)) dashes++;
        else if (!(CORNER.has(e) || (end === c && ARROW_LEFT.has(e)))) break;
        end++;
      }
      // Include a trailing arrowhead.
      let arrowEnd = false;
      if (end < cols && !used[r][end] && ARROW_RIGHT.has(at(r, end))) {
        arrowEnd = true;
        end++;
      }
      const last = end - 1;
      const arrowStart = ARROW_LEFT.has(at(r, c));
      // A connector needs at least two dashes (so "a-b" or "x->y" in prose
      // stays text) and must not be glued to a word.
      const glued = isWordChar(at(r, c - 1)) || isWordChar(at(r, last + 1));
      if (dashes >= 2 && !glued) {
        for (let k = c; k <= last; k++) consumed[r][k] = true;
        // Extend to touch an adjacent box border.
        const touchesLeft = used[r][c - 1] ?? false;
        const touchesRight = used[r][last + 1] ?? false;
        lines.push({
          r0: r,
          c0: touchesLeft ? c - 0.5 : c,
          r1: r,
          c1: touchesRight ? last + 0.5 : last,
          arrowStart,
          arrowEnd,
        });
      }
      c = Math.max(end, c + 1);
    }
  }

  // ---- Vertical connectors: columns of "|" with optional "v" or "^". ----
  for (let c = 0; c < cols; c++) {
    let r = 0;
    while (r < rows) {
      const ch = at(r, c);
      const isArrowCell = (row: number) => {
        const a = at(row, c);
        return (ARROW_DOWN.has(a) || ARROW_UP.has(a)) && !isWordChar(at(row, c - 1)) && !isWordChar(at(row, c + 1));
      };
      const startsRun =
        !consumed[r][c] && (VERTICAL.has(ch) || (isArrowCell(r) && ARROW_UP.has(ch)) || (CORNER.has(ch) && VERTICAL.has(at(r + 1, c))));
      // A lone arrowhead right under (or over) a box border is a short arrow.
      if (!consumed[r][c] && isArrowCell(r) && ARROW_DOWN.has(ch) && used[r - 1]?.[c]) {
        consumed[r][c] = true;
        lines.push({ r0: r - 0.5, c0: c, r1: r + 0.3, c1: c, arrowStart: false, arrowEnd: true });
        r++;
        continue;
      }
      if (!startsRun) {
        r++;
        continue;
      }
      let end = r;
      let bars = 0;
      const arrowStart = ARROW_UP.has(ch);
      if (arrowStart) end++;
      while (end < rows && !consumed[end][c]) {
        const e = at(end, c);
        if (VERTICAL.has(e)) bars++;
        else if (!CORNER.has(e)) break;
        end++;
      }
      let arrowEnd = false;
      if (end < rows && !consumed[end][c] && ARROW_DOWN.has(at(end, c)) && isArrowCell(end)) {
        arrowEnd = true;
        end++;
      }
      const last = end - 1;
      // A single "|" between words (a | b) is text, not a line.
      const isLine = bars >= 2 || (bars >= 1 && (arrowStart || arrowEnd || used[r - 1]?.[c] || used[last + 1]?.[c]));
      if (isLine) {
        for (let k = r; k <= last; k++) consumed[k][c] = true;
        // Touch a box border or another line directly above or below.
        const touchesTop = consumed[r - 1]?.[c] ?? false;
        const touchesBottom = consumed[last + 1]?.[c] ?? false;
        lines.push({
          r0: touchesTop ? r - 0.5 : r,
          c0: c,
          r1: touchesBottom ? last + 0.5 : last,
          c1: c,
          arrowStart,
          arrowEnd,
        });
      }
      r = Math.max(end, r + 1);
    }
  }

  // ---- Text: everything left, split into runs at two or more spaces. ----
  const texts: DiagramText[] = [];
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      if (consumed[r][c] || at(r, c) === ' ') {
        c++;
        continue;
      }
      let end = c;
      while (end < cols && !consumed[r][end]) {
        if (at(r, end) === ' ' && (at(r, end + 1) === ' ' || consumed[r][end + 1] || end + 1 >= cols)) break;
        end++;
      }
      const text = grid[r].slice(c, end).join('').trimEnd();
      if (text) {
        const last = c + [...text].length - 1;
        texts.push({ r, c0: c, c1: last, text, box: innermostBox(boxes, r, c, last) });
      }
      c = end + 1;
    }
  }

  return { rows, cols, boxes, lines, texts };
}

function innermostBox(boxes: DiagramBox[], r: number, c0: number, c1: number): number {
  let best = -1;
  let bestArea = Infinity;
  boxes.forEach((box, index) => {
    if (r > box.r0 && r < box.r1 && c0 > box.c0 && c1 < box.c1) {
      const area = (box.r1 - box.r0) * (box.c1 - box.c0);
      if (area < bestArea) {
        best = index;
        bestArea = area;
      }
    }
  });
  return best;
}

/** True if the block is worth drawing as a diagram (it has at least one box). */
export function isAsciiDiagram(source: string): boolean {
  if (!/[+┌┐└┘╭╮╰╯╔╗╚╝]/.test(source)) return false;
  if (source.split('\n').length < 3) return false;
  return parseAsciiDiagram(source).boxes.length > 0;
}
