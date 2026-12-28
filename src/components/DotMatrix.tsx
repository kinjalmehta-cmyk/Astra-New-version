import { useEffect, useRef, useState } from 'react';
import type { PhaseId } from '../data/phases';
import { fitCanvas, runWhileVisible } from '../lib/canvas';
import { clamp01, easeOut, mix, rgba, type RGB } from '../lib/color';
import { COLS, DOT, ROWS, columnValue, dotColor, dotDelay, type Range } from '../lib/dots';
import { useLatest, useReducedMotion } from '../lib/hooks';

interface Props { phase: PhaseId; range: Range; live: boolean; label: string }

const BEAM: Record<PhaseId, RGB | null> = {
  discover: [2, 171, 255],
  exploit: [244, 114, 27],
  validate: [10, 213, 65],
  fix: [255, 255, 255],
};

/**
 * The 41 x 30 grid of squares. The grid itself never goes away: each phase only recolours the
 * squares, so the chart in one phase visibly turns into the chart of the next.
 */
export function DotMatrix({ phase, range, live, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [tip, setTip] = useState<{ col: number; text: string } | null>(null);
  const reduced = useReducedMotion();
  const cells = useRef<{ from: RGB; to: RGB; cur: RGB; at: number }[]>([]);
  const clock = useRef(0);
  const view = useLatest({ phase, live });
  const redraw = useRef<() => void>(() => {});

  if (!cells.current.length) {
    cells.current = Array.from({ length: COLS * ROWS }, () => ({ from: DOT.empty, to: DOT.empty, cur: DOT.empty, at: 0 }));
  }

  useEffect(() => {
    const color = dotColor(phase, range);
    cells.current.forEach((cell, i) => {
      const col = i % COLS;
      const row = (i / COLS) | 0;
      const to = live || reduced ? color(col, row) : DOT.empty;
      cell.from = cell.cur;
      cell.to = to;
      cell.at = clock.current + dotDelay(phase, col, row);
      if (reduced) cell.cur = cell.from = to;
    });
    redraw.current();
    setTip(null);
  }, [phase, range, live, reduced]);

  useEffect(() => {
    const canvas = ref.current!;
    let ctx = canvas.getContext('2d')!;
    let pitch = 9;
    let height = 0;
    const measure = () => {
      const w = canvas.offsetWidth;
      height = canvas.offsetHeight;
      ctx = fitCanvas(canvas, w, height);
      pitch = w / (COLS - 1 / 3);
    };
    const draw = (dt: number) => {
      clock.current += dt;
      const now = clock.current;
      const size = (pitch * 2) / 3;
      ctx.clearRect(0, 0, canvas.offsetWidth, height);
      const beam = view.current.live && !reduced ? BEAM[view.current.phase] : null;
      // The beam crosses the chart, then waits off screen before the next pass.
      const beamCol = ((now * 13) % (COLS * 1.7)) - 3;
      for (let i = 0; i < cells.current.length; i++) {
        const cell = cells.current[i];
        const col = i % COLS;
        const row = (i / COLS) | 0;
        const t = clamp01((now - cell.at) / 0.42);
        cell.cur = t >= 1 ? cell.to : mix(cell.from, cell.to, easeOut(t));
        let c = cell.cur;
        const filled = cell.to !== DOT.empty;
        if (beam) {
          const near = 1 - Math.abs(col - beamCol) / 2.4;
          if (near > 0) c = mix(c, beam, near * (filled ? 0.55 : 0.12));
        }
        // Squares pop slightly while they change hands.
        const pop = t > 0 && t < 1 && cell.from !== cell.to ? Math.sin(t * Math.PI) * 0.22 : 0;
        const s = size * (1 + pop);
        ctx.fillStyle = rgba(c);
        ctx.fillRect(col * pitch - (s - size) / 2, height - size - row * pitch - (s - size) / 2, s, s);
      }
    };
    measure();
    redraw.current = () => reduced && draw(0);
    const ro = new ResizeObserver(() => {
      measure();
      draw(0);
    });
    ro.observe(canvas);
    if (reduced) {
      draw(0);
      return () => ro.disconnect();
    }
    const stop = runWhileVisible(canvas, draw, 40);
    return () => {
      ro.disconnect();
      stop();
    };
  }, [reduced, view]);

  return (
    <div
      className="dots"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const col = Math.min(COLS - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * COLS)));
        const text = columnValue(phase, range, col);
        setTip(text && live ? { col, text } : null);
      }}
      onPointerLeave={() => setTip(null)}
    >
      <canvas ref={ref} role="img" aria-label={label} />
      {tip && (
        <span className="dots__tip" style={{ left: `${((tip.col + 0.5) / COLS) * 100}%` }}>
          {tip.text}
        </span>
      )}
    </div>
  );
}
