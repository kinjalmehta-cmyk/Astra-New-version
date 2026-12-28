import { PHASES } from '../data/phases';
import { fitCanvas } from './canvas';
import { clamp01, easeInOut, easeOut, hex, mix, rgba, type RGB } from './color';

interface Point { x: number; y: number }

const PALETTES = PHASES.map((p) => p.packets.map(hex) as [RGB, RGB, RGB]);
const LANES = 14;

interface Packet {
  path: Point[];
  length: number;
  d: number;
  speed: number;
  /** Extra squares that follow the leader along the same path. */
  tail: number;
  tone: 0 | 1 | 2;
  from: RGB;
  to: RGB;
  /** Path distance over which the colour changes hands; 0 means no change in progress. */
  blend: number;
  /** Seconds left before entering from the tab. */
  rest: number;
  size: number;
  seed: number;
}

/**
 * The illuminated squares. They live only in the strip between the tabs and the dashboard: down the
 * dashed connectors of the active tab, and along the line that joins them. When the phase changes,
 * the same squares follow that line to the next tab and change colour on the way.
 */
export class PacketNetwork {
  private ctx!: CanvasRenderingContext2D;
  private lanes: number[][] = [];
  private packets: Packet[] = [];
  private connectors = PHASES.map(() => 0);
  private box = { w: 0, h: 0 };
  private u = 1;
  private bus = 0;
  private bottom = 0;
  private reveal = 0;
  private flash = 0;
  private lineColor: RGB;
  private started = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private scene: HTMLElement,
    private phase: number,
  ) {
    this.lineColor = PALETTES[phase][0];
    this.measure();
  }

  measure() {
    const { canvas, scene } = this;
    // Layout offsets, not getBoundingClientRect, so reveal transforms never skew the lines.
    const tabs = PHASES.map((p) => scene.querySelector<HTMLElement>(`[data-tab="${p.id}"]`)!);
    const list = tabs[0].offsetParent as HTMLElement;
    const card = scene.querySelector<HTMLElement>('[data-net="card"]')!;
    const u = (this.u = scene.querySelector<HTMLElement>('.u-probe')!.offsetWidth / 100);
    const y = list.offsetTop + tabs[0].offsetTop + tabs[0].offsetHeight;

    // The canvas covers exactly the strip, so nothing can be drawn over the tabs or the dashboard.
    this.box = { w: scene.offsetWidth, h: Math.max(1, card.offsetTop - y) };
    canvas.style.top = `${y}px`;
    this.ctx = fitCanvas(canvas, this.box.w, this.box.h);
    this.bottom = this.box.h;
    this.bus = this.box.h / 2;

    this.lanes = tabs.map((t) => {
      const w = Math.min(143 * u, t.offsetWidth * 0.7);
      const left = list.offsetLeft + t.offsetLeft + (t.offsetWidth > 200 * u ? 76 * u : (t.offsetWidth - w) / 2);
      return Array.from({ length: LANES }, (_, i) => left + (w / (LANES - 1)) * i);
    });
    // Old paths no longer line up after a resize; let the squares enter again.
    this.packets.forEach((p) => this.enter(p, Math.random() * 0.5));
  }

  start(count: number) {
    if (this.started) return;
    this.started = true;
    for (let i = 0; i < count; i++) {
      const p = {
        tail: i % 4 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
        tone: (i % 3) as 0 | 1 | 2,
        size: [5, 4, 3][i % 3],
        seed: Math.random() * 10,
      } as Packet;
      this.enter(p, 0.4 + (i / count) * 1.8);
      this.packets.push(p);
    }
  }

  setPhase(next: number) {
    if (next === this.phase) return;
    this.phase = next;
    this.flash = 1;
    for (const p of this.packets) {
      const color = PALETTES[next][p.tone];
      if (p.rest > 0) {
        p.from = p.to = color;
        this.route(p);
        continue;
      }
      const at = this.at(p, p.d);
      p.from = this.colorOf(p);
      p.to = color;
      const x = this.lane();
      p.path = [at, { x: at.x, y: this.bus }, { x, y: this.bus }, { x, y: this.exit(p) }];
      p.length = pathLength(p.path);
      p.d = 0;
      p.blend = Math.abs(x - at.x) + 1;
      p.speed = p.length / (0.7 + Math.random() * 0.4);
    }
  }

  private lane() {
    const xs = this.lanes[this.phase];
    return xs[(Math.random() * xs.length) | 0];
  }

  /** Far enough below the strip for the whole trail to leave. */
  private exit(p: Packet) {
    return this.bottom + (p.tail * 8 + p.size * 2) * this.u;
  }

  /** Down one connector, across the joining line, and down another. */
  private route(p: Packet) {
    const xs = this.lanes[this.phase];
    const i = (Math.random() * LANES) | 0;
    const step = (2 + ((Math.random() * 6) | 0)) * (i < LANES / 2 ? 1 : -1);
    p.path = [
      { x: xs[i], y: -p.size * this.u * 2 },
      { x: xs[i], y: this.bus },
      { x: xs[i + step], y: this.bus },
      { x: xs[i + step], y: this.exit(p) },
    ];
    p.length = pathLength(p.path);
    p.d = 0;
    p.blend = 0;
  }

  private enter(p: Packet, rest: number) {
    p.from = p.to = PALETTES[this.phase][p.tone];
    p.rest = Math.max(rest, 0.01);
    p.speed = (42 + Math.random() * 34) * this.u;
    this.route(p);
  }

  private at(p: Packet, d: number): Point {
    const { path } = p;
    if (d <= 0) return path[0];
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const b = path[i];
      const len = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
      if (d <= len) {
        const t = len ? d / len : 0;
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      }
      d -= len;
    }
    return path[path.length - 1];
  }

  private colorOf(p: Packet): RGB {
    if (!p.blend) return p.to;
    // Hold the old colour, then hand over during the second half of the crossing.
    return mix(p.from, p.to, easeInOut(clamp01((p.d / p.blend - 0.3) / 0.7)));
  }

  frame(dt: number, now: number) {
    const { ctx, u } = this;
    if (!this.started) return;
    ctx.clearRect(0, 0, this.box.w, this.box.h);
    this.lineColor = mix(this.lineColor, PALETTES[this.phase][0], Math.min(1, dt * 4));
    this.reveal = Math.min(1, this.reveal + dt / 1.5);
    this.flash = Math.max(0, this.flash - dt / 1.1);
    this.drawLines(now, dt);

    for (const p of this.packets) {
      if (p.rest > 0) {
        p.rest -= dt;
        continue;
      }
      p.d += p.speed * dt;
      const color = this.colorOf(p);
      const pulse = 0.72 + 0.28 * Math.sin(now * 3.1 + p.seed * 7);
      for (let k = p.tail; k >= 0; k--) {
        const back = p.d - k * 8 * u;
        if (back >= 0) this.square(this.at(p, back), p.size * u * (1 - k * 0.12), color, pulse * (1 - k * 0.24));
      }
      if (p.d >= p.length) this.enter(p, Math.random() * 0.6);
    }
  }

  private square(p: Point, size: number, color: RGB, alpha: number) {
    const { ctx } = this;
    const white = color[0] + color[1] + color[2] > 720;
    const halo = size * 2.6;
    ctx.fillStyle = rgba(white ? [126, 168, 255] : color, alpha * (white ? 0.34 : 0.16));
    ctx.fillRect(p.x - halo / 2, p.y - halo / 2, halo, halo);
    ctx.fillStyle = rgba(color, alpha);
    ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
    if (white) {
      ctx.strokeStyle = rgba([31, 94, 255], alpha);
      ctx.lineWidth = 1;
      ctx.strokeRect(p.x - size / 2, p.y - size / 2, size, size);
    }
  }

  private drawLines(now: number, dt: number) {
    const { ctx, u } = this;
    const c = this.lineColor;
    ctx.lineWidth = 1;
    ctx.setLineDash([3 * u, 3 * u]);
    ctx.lineDashOffset = -now * 10 * u;

    const x1 = this.lanes[0][0];
    const x2 = this.lanes[PHASES.length - 1][LANES - 1];
    ctx.strokeStyle = rgba(c, 0.28 + this.flash * 0.5);
    ctx.beginPath();
    ctx.moveTo(x1, this.bus);
    ctx.lineTo(x1 + (x2 - x1) * easeOut(this.reveal), this.bus);
    ctx.stroke();

    this.lanes.forEach((xs, tab) => {
      const want = tab === this.phase ? this.reveal : 0;
      this.connectors[tab] += (want - this.connectors[tab]) * Math.min(1, dt * 5);
      const grow = this.connectors[tab];
      if (grow < 0.02) return;
      xs.forEach((x, k) => {
        const t = clamp01(grow * 1.6 - (k / LANES) * 0.6);
        ctx.strokeStyle = rgba(c, (k % 2 ? 1 : 0.4) * grow);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.bottom * t);
        ctx.stroke();
      });
    });
    ctx.setLineDash([]);
  }
}

function pathLength(path: Point[]) {
  let sum = 0;
  for (let i = 1; i < path.length; i++) sum += Math.abs(path[i].x - path[i - 1].x) + Math.abs(path[i].y - path[i - 1].y);
  return sum;
}
