import { useEffect, useRef } from 'react';
import { fitCanvas, runWhileVisible } from '../lib/canvas';
import { clamp01, rgba, type RGB } from '../lib/color';
import { useLatest, useReducedMotion } from '../lib/hooks';

const BLUE: RGB = [99, 151, 255];
const CYAN: RGB = [2, 171, 255];
const PITCH = 6.155;
const BAR = 3.32;
/** One repeat of the light pattern measured from the design: blue, cyan, cyan, blue. */
const PERIOD = 366;
const HUMPS: [number, number, RGB][] = [
  [44, 38, BLUE],
  [144, 42, CYAN],
  [222, 42, CYAN],
  [320, 38, BLUE],
];

function light(p: number): [number, RGB] {
  const m = ((p % PERIOD) + PERIOD) % PERIOD;
  let best = 0;
  let color = BLUE;
  for (const [centre, width, c] of HUMPS) {
    const v = clamp01(1 - Math.abs(m - centre) / width);
    const s = v * v * (3 - 2 * v);
    if (s > best) {
      best = s;
      color = c;
    }
  }
  return [best, color];
}

/**
 * The scanning rails and light bands on one edge of the page. Coordinates are design pixels from
 * the page edge; the right side is the same drawing mirrored.
 */
export function SideField({ side, on }: { side: 'left' | 'right'; on: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const onRef = useLatest(on);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current!;
    const hero = canvas.closest<HTMLElement>('.hero')!;
    let ctx = canvas.getContext('2d')!;
    let u = 1;
    let w = 0;
    let railX = 130;
    let railEnd = 0;
    let stage = 0;
    let shift = 0;
    let compact = false;
    let fade = 0;
    let flares: { at: number; life: number }[] = [];

    const measure = () => {
      u = hero.querySelector<HTMLElement>('.u-probe')!.offsetWidth / 100;
      const heroW = hero.clientWidth;
      compact = heroW < 1000;
      const top = canvas.offsetTop;
      stage = hero.querySelector<HTMLElement>('.scene')!.offsetTop + hero.querySelector<HTMLElement>('.stage')!.offsetTop - top;
      w = compact ? 40 : 345 * u;
      const h = compact ? stage - 16 : stage + (1229 - 528) * u + 2;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx = fitCanvas(canvas, w, h);
      shift = compact ? 0 : Math.min(0, (heroW - 1240 * u) / 2 - 250 * u);
      railX = compact ? 8 : Math.max(8, 130 * u + shift);
      railEnd = compact ? h : stage - 24 * u;
    };

    const draw = (dt: number, now: number) => {
      const h = canvas.clientHeight;
      fade = clamp01(fade + (onRef.current ? dt / 1.2 : 0));
      ctx.save();
      ctx.clearRect(0, 0, w, h);
      if (side === 'right') {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      if (Math.random() < dt * 0.9 && flares.length < 5) flares.push({ at: Math.random(), life: 0 });
      flares = flares.filter((f) => (f.life += dt / 1.4) < 1);

      const k = compact ? 0.72 : u;
      const railTop = compact ? 0 : 36 * u;
      const grow = railTop + (railEnd - railTop) * clamp01(fade * 1.3);

      // Dashed guides around the rail.
      ctx.setLineDash([6 * k, 6 * k]);
      ctx.strokeStyle = rgba([227, 227, 227], 1);
      ctx.lineWidth = 1;
      const guides = compact ? [0, 24] : [0, 8, 16, 24];
      for (const g of guides) {
        const x = Math.round(railX + g * k) + 0.5;
        ctx.beginPath();
        ctx.moveTo(x, railTop);
        ctx.lineTo(x, grow);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Rail: light travels down it.
      const tx = railX + 8 * k;
      for (let y = railTop + 14 * k, i = 0; y < grow - 6 * k; y += PITCH * k, i++) {
        const [v, c] = light((i * PITCH - now * 42) * 1.68 + (side === 'right' ? 60 : 0));
        let a = v * 0.62;
        for (const f of flares) {
          const near = Math.abs(f.at * (railEnd - railTop) - (y - railTop)) / (16 * k);
          if (near < 1) a = Math.max(a, Math.sin(f.life * Math.PI) * (1 - near * 0.5));
        }
        if (a > 0.02) {
          ctx.fillStyle = rgba(c, a * fade * (compact ? 0.7 : 1));
          ctx.fillRect(tx, y, 8 * k, BAR * k);
        }
      }

      // Cap where the rail meets the navigation line.
      if (!compact) {
        ctx.globalAlpha = fade;
        ctx.fillStyle = '#fff';
        ctx.fillRect(railX - 18 * u, 4 * u, 60 * u, 32 * u);
        ctx.setLineDash([6 * u, 6 * u]);
        ctx.strokeRect(railX - 18 * u + 0.5, 4 * u + 0.5, 60 * u, 32 * u);
        ctx.setLineDash([]);
        const beat = 0.5 + 0.5 * Math.sin(now * 1.6 + (side === 'right' ? 2 : 0));
        ctx.fillStyle = rgba([240 - beat * 24, 240 - beat * 8, 240 + beat * 12]);
        ctx.fillRect(railX - 12 * u, 10 * u, 48 * u, 20 * u);
        ctx.globalAlpha = 1;
      }

      if (!compact) {
        const near = clamp01(fade * 1.6 - 0.4);
        const bandY = side === 'left' ? 657 : 638;
        const bandH = side === 'left' ? 20 : 18;
        band(stage + (bandY - 528) * u, bandH * u, now * 26, 0.38 * near);
        band(stage + (1183 - 528) * u, 45 * u, -now * 34, 0.62 * near);
      }
      ctx.restore();
    };

    // Horizontal strips of bars: light travels along them towards the dashboard and back.
    const band = (y: number, h: number, offset: number, gain: number) => {
      if (gain <= 0) return;
      for (let x = -1.5; x < 343; x += PITCH) {
        const px = x * u + shift;
        if (px < -4) continue;
        const [v, c] = light(x - offset);
        if (v < 0.03) continue;
        // Blue bars are shorter at the edges of each hump, which gives the domed shape.
        const dip = c === BLUE ? (1 - v) * h * 0.5 : 0;
        ctx.fillStyle = rgba(c, v * gain);
        ctx.fillRect(px, y + dip, BAR * u, h - dip);
      }
    };

    measure();
    const ro = new ResizeObserver(() => {
      measure();
      if (reduced) draw(10, 0);
    });
    ro.observe(hero);
    if (reduced) {
      draw(10, 0);
      return () => ro.disconnect();
    }
    const stop = runWhileVisible(canvas, draw, 30);
    return () => {
      ro.disconnect();
      stop();
    };
  }, [side, reduced, onRef]);

  return <canvas ref={ref} className={`side-field side-field--${side}`} aria-hidden="true" />;
}
