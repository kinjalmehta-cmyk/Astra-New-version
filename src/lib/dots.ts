import type { PhaseId } from '../data/phases';
import { hex, type RGB } from './color';

export const COLS = 41;
export const ROWS = 30;
export type Range = '1m' | '3m' | '6m';

export const DOT = {
  empty: hex('#f7f7f7'),
  aging: hex('#e09d18'),
  amber: hex('#f7b04a'),
  ember: hex('#e8590c'),
  green: hex('#21be6d'),
  red: hex('#e5484d'),
  grey: hex('#d9dce2'),
  blue: hex('#3076f8'),
  pale: hex('#c3d8fd'),
} satisfies Record<string, RGB>;

/** Column heights read from the Figma chart (6m) plus two shorter ranges. */
export const AGING: Record<Range, number[]> = {
  '6m': [1, 2, 5, 6, 3, 2, 1, 1, 4, 2, 6, 3, 21, 21, 17, 19, 6, 3, 1, 1, 2, 2, 3, 3, 12, 6, 5, 5, 15, 2, 2, 1, 5, 7, 3, 2, 1, 3, 5, 9, 6],
  '3m': [3, 2, 4, 7, 9, 12, 8, 5, 3, 2, 2, 4, 6, 11, 16, 14, 9, 5, 4, 2, 1, 1, 3, 5, 6, 10, 13, 8, 4, 3, 2, 2, 5, 9, 12, 7, 4, 3, 6, 9, 6],
  '1m': [1, 1, 2, 1, 3, 2, 4, 3, 2, 1, 1, 2, 5, 7, 4, 3, 2, 2, 1, 1, 3, 4, 6, 5, 3, 2, 1, 2, 2, 4, 8, 6, 3, 2, 1, 1, 2, 3, 5, 7, 6],
};

const ATTEMPTS = [4, 7, 5, 9, 13, 11, 8, 6, 12, 17, 15, 10, 7, 9, 14, 21, 25, 19, 12, 8, 6, 11, 16, 14, 9, 7, 10, 18, 23, 20, 13, 9, 6, 8, 12, 15, 11, 7, 5, 8, 10];
const HITS = [0, 1, 0, 2, 4, 3, 1, 0, 2, 5, 4, 1, 0, 1, 3, 8, 11, 6, 2, 0, 0, 2, 5, 3, 1, 0, 1, 6, 9, 7, 3, 1, 0, 0, 2, 4, 2, 0, 0, 1, 2];

/** Stable pseudo-random order, so a dot keeps its role between visits to a phase. */
const noise = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const ranked = (n: number) => {
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => noise(a) - noise(b));
  const rank = new Array<number>(n);
  order.forEach((i, r) => (rank[i] = r));
  return rank;
};

/** Fills the grid from the bottom row up, left to right, with exactly `n` squares. */
const stack = (n: number) => (col: number, row: number) => {
  const i = row * COLS + col;
  return i < n ? i : -1;
};

const FINDINGS = 700;
const DISMISSED = 152;
const URGENT = 37;
const CONFIRMED = FINDINGS - DISMISSED;
const RESOLVED = 431;
const findingRank = ranked(FINDINGS);

/** Burn-down silhouette for the Fix phase; column heights add up to the confirmed findings. */
const BURN = (() => {
  const raw = Array.from({ length: COLS }, (_, c) => 4 + 22 * Math.exp(-c / 13));
  const scale = CONFIRMED / raw.reduce((a, b) => a + b, 0);
  const out = raw.map((h) => Math.round(h * scale));
  for (let i = 0, diff = CONFIRMED - out.reduce((a, b) => a + b, 0); diff !== 0; i = (i + 1) % COLS) {
    out[i] += Math.sign(diff);
    diff -= Math.sign(diff);
  }
  return out;
})();
const burnStart = BURN.map((_, c) => BURN.slice(0, c).reduce((a, b) => a + b, 0));

const heights = (list: number[]) => (tone: (col: number, row: number) => RGB) => (col: number, row: number) =>
  row < list[col] ? tone(col, row) : DOT.empty;

/** Colour of every square for a phase. Row 0 is the bottom row. */
export function dotColor(phase: PhaseId, range: Range): (col: number, row: number) => RGB {
  switch (phase) {
    case 'discover':
      return heights(AGING[range])(() => DOT.aging);
    case 'exploit':
      return heights(ATTEMPTS)((c, r) => (r < HITS[c] ? DOT.ember : DOT.amber));
    case 'validate': {
      const at = stack(FINDINGS);
      return (c, r) => {
        const i = at(c, r);
        if (i < 0) return DOT.empty;
        const rank = findingRank[i];
        return rank < URGENT ? DOT.red : rank < CONFIRMED ? DOT.green : DOT.grey;
      };
    }
    case 'fix':
      return heights(BURN)((c, r) => (burnStart[c] + r < RESOLVED ? DOT.blue : DOT.pale));
  }
}

/** Seconds a square waits before changing, which is what makes each phase read differently. */
export function dotDelay(phase: PhaseId, col: number, row: number) {
  const jitter = noise(row * COLS + col) * 0.18;
  switch (phase) {
    case 'discover':
      return col * 0.018 + row * 0.02 + jitter;
    case 'exploit':
      return Math.abs(col - COLS / 2) * 0.02 + row * 0.018 + jitter;
    case 'validate':
      return col * 0.024 + jitter * 1.6;
    case 'fix':
      return (row + col) * 0.014 + jitter;
  }
}

export const columnValue = (phase: PhaseId, range: Range, col: number) => {
  if (phase === 'discover') return `${Math.round((AGING[range][col] / ROWS) * 235)} open vulnerabilities`;
  if (phase === 'exploit') return `${Math.round((ATTEMPTS[col] / ROWS) * 85)} attempts, ${Math.round((HITS[col] / ROWS) * 85)} exploited`;
  return null;
};
