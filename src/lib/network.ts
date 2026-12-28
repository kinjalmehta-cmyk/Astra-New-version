import { PHASES, type Slot } from '../data/phases';
import { clamp01, easeInOut, easeOut, hex, mix, rgba, type RGB } from './color';
import { fitCanvas } from './canvas';
import { Graph, type Point, type Segment } from './graph';

const PALETTES = PHASES.map((p) => p.packets.map(hex) as [RGB, RGB, RGB]);
const LANES = 14;
const SLOTS: Slot[] = ['m1', 'm2', 'm3', 'a', 'b', 'c', 'd', 'live'];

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
  /** Seconds left resting inside an element before setting off again. */
  rest: number;
  target: Slot | 'tab';
  leg: number;
  size: number;
  seed: number;
  born: number;
}

interface Spark { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; color: RGB }

/**
 * The illuminated squares. One pool of packets lives for the whole visit: they circulate between the
 * active tab and the dashboard, and when the phase changes the same packets turn around, cross the
 * bus to the next tab, change colour on the way and carry on into the dashboard.
 */
export class PacketNetwork {
  private ctx!: CanvasRenderingContext2D;
  private graph!: Graph;
  private lines: Segment[] = [];
  private lanes: number[][] = [];
  private tabs: DOMRect[] = [];
  private ports: Partial<Record<Slot, Point>> = {};
  private packets: Packet[] = [];
  private sparks: Spark[] = [];
  private connectors: number[];
  private origin = { x: 0, y: 0 };
  private box = { w: 0, h: 0 };
  private u = 1;
  private reveal = 0;
  private phase: number;
  private lineColor: RGB;
  private started = false;
  private flash = 0;
  private lanesTop = 0;
  private lanesBottom = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private scene: HTMLElement,
    phase: number,
    private onArrive: (slot: Slot, color: string) => void,
  ) {
    this.phase = phase;
    this.lineColor = PALETTES[phase][0];
    this.connectors = PHASES.map(() => 0);
    this.measure();
  }

  private rect(selector: string) {
    const el = this.scene.querySelector<HTMLElement>(selector);
    if (!el || el.offsetParent === null) return null;
    // Layout boxes, not getBoundingClientRect, so reveal transforms never skew the routes.
    let x = 0;
    let y = 0;
    for (let n: HTMLElement | null = el; n && n !== this.scene; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft;
      y += n.offsetTop;
      if (n !== el) {
        x += n.clientLeft;
        y += n.clientTop;
      }
    }
    return new DOMRect(x - this.origin.x, y - this.origin.y, el.offsetWidth, el.offsetHeight);
  }

  measure() {
    this.origin = { x: this.canvas.offsetLeft, y: this.canvas.offsetTop };
    this.box = { w: this.canvas.offsetWidth, h: this.canvas.offsetHeight };
    this.ctx = fitCanvas(this.canvas, this.box.w, this.box.h);

    this.tabs = PHASES.map((p) => this.rect(`[data-tab="${p.id}"]`)!);
    const card = this.rect('[data-net="card"]')!;
    const frame = this.rect('[data-net="frame"]')!;
    const main = this.rect('[data-net="main"]')!;
    const sidebar = this.rect('[data-net="sidebar"]');
    const slots = Object.fromEntries(SLOTS.map((s) => [s, this.rect(`[data-slot="${s}"]`)])) as Record<Slot, DOMRect | null>;
    if (this.tabs.some((t) => !t) || !card || !frame || !main || !slots.a) return;

    this.u = this.scene.querySelector<HTMLElement>('.u-probe')!.offsetWidth / 100;
    const u = this.u;
    const mid = (a: number, b: number) => (a + b) / 2;
    const busY = mid(this.tabs[0].bottom, card.top);
    const inY = mid(card.top, frame.top);
    const bottom = card.bottom;
    const xl = mid(card.left, frame.left);
    const xr = mid(frame.right, card.right);
    const xm = sidebar ? main.left : xl;
    this.lanesTop = this.tabs[0].bottom;
    this.lanesBottom = card.top;

    const segs: Segment[] = [];
    const h = (y: number, x1: number, x2: number, kind: Segment['kind'] = 'lane') => segs.push({ x1, y1: y, x2, y2: y, kind });
    const v = (x: number, y1: number, y2: number, kind: Segment['kind'] = 'lane') => segs.push({ x1: x, y1, x2: x, y2, kind });

    // Dashed connectors under each tab (geometry from the design), bus between tabs and card.
    this.lanes = this.tabs.map((t) => {
      const w = Math.min(143 * u, t.width * 0.7);
      const left = t.width > 200 * u ? t.left + 76 * u : t.left + (t.width - w) / 2;
      return Array.from({ length: LANES }, (_, i) => left + (w / (LANES - 1)) * i);
    });
    this.lanes.forEach((xs) => xs.forEach((x) => v(x, this.lanesTop, inY, 'tab')));
    h(busY, this.lanes[0][0], this.lanes[3][LANES - 1], 'bus');
    this.tabs.forEach((t) => {
      h(t.top, t.left, t.right, 'tab');
      h(t.bottom, t.left, t.right, 'tab');
      v(t.left, t.top, t.bottom, 'tab');
      v(t.right, t.top, t.bottom, 'tab');
    });

    // Lanes inside the card run in the margins and in the gutters between panels.
    h(inY, xl, xr);
    v(xl, inY, bottom);
    v(xr, inY, bottom);
    if (sidebar) v(xm, inY, bottom);
    const gutters: number[] = [];
    const gutter = (y: number) => {
      const known = gutters.find((g) => Math.abs(g - y) < 2);
      if (known !== undefined) return known;
      gutters.push(y);
      h(y, xm, xr);
      return y;
    };
    this.ports = {};
    const metricsY = gutter(slots.a.top - 9 * u);
    (['m1', 'm2', 'm3'] as const).forEach((s) => {
      const r = slots[s];
      if (!r) return;
      const x = r.left + 28 * u;
      v(x, r.bottom, metricsY);
      this.ports[s] = { x, y: r.bottom };
    });
    (['a', 'b', 'c', 'd'] as const).forEach((s) => {
      const r = slots[s];
      if (!r) return;
      const y = r.top === slots.a!.top ? metricsY : gutter(r.top - 6 * u);
      const x = r.left + Math.min(r.width * 0.3, 70 * u);
      v(x, y, r.top);
      this.ports[s] = { x, y: r.top };
    });
    if (slots.b && slots.b.left > slots.a.right) v(mid(slots.a.right, slots.b.left), metricsY, bottom);
    if (slots.live) this.ports.live = { x: xr, y: Math.min(slots.live.top, bottom - 2) };

    this.lines = segs;
    this.graph = new Graph(segs, Object.values(this.ports));

    // Keep packets alive across a resize: drop them on the nearest node and send them on.
    if (this.started) {
      this.packets.forEach((p) => {
        const at = this.at(p, p.d);
        p.path = [this.graph.nodes[this.graph.nearest(at)]];
        p.length = p.d = p.blend = 0;
        this.advance(p);
      });
    }
  }

  /** Squares gather on the active tab, then the first ones head for the dashboard. */
  start(count: number) {
    if (this.started) return;
    this.started = true;
    const palette = PALETTES[this.phase];
    for (let i = 0; i < count; i++) {
      const tone = (i % 3) as 0 | 1 | 2;
      const lane = this.lanePoint(this.phase);
      this.packets.push({
        path: this.orbit(this.phase, lane),
        length: 0,
        d: 0,
        speed: 260 + Math.random() * 160,
        tail: i % 4 === 0 ? 3 : i % 3 === 0 ? 1 : 0,
        tone,
        from: palette[tone],
        to: palette[tone],
        blend: 0,
        rest: Math.random() * 0.9 + (i / count) * 1.1,
        target: 'tab',
        leg: i % 6,
        size: [5, 4, 3][i % 3],
        seed: Math.random() * 10,
        born: 0,
      });
      const p = this.packets[i];
      p.length = pathLength(p.path);
    }
  }

  setPhase(next: number) {
    if (next === this.phase) return;
    this.phase = next;
    this.flash = 1;
    const palette = PALETTES[next];
    this.packets.forEach((p) => {
      const at = this.at(p, p.d);
      const now = this.colorOf(p);
      const lane = this.lanePoint(next);
      const start = this.graph.nearest(at);
      // Turn around where they are, cross the bus to the next tab.
      const there = [at, ...this.graph.route(start, this.graph.nearest(lane))];
      const travel = pathLength(there);
      const orbit = Math.random() < 0.4 ? this.orbit(next, lane).slice(1) : [];
      p.path = [...there, ...orbit];
      p.length = pathLength(p.path);
      p.d = 0;
      p.speed = Math.max(420 * this.u, travel / (0.65 + Math.random() * 0.4)) / this.u;
      p.from = now;
      p.to = palette[p.tone];
      p.blend = Math.max(travel, 1);
      p.rest = p.rest > 0 && p.born === 0 ? p.rest : 0;
      p.target = 'tab';
      p.leg = (Math.random() * 6) | 0;
    });
  }

  private lanePoint(tab: number): Point {
    const xs = this.lanes[tab];
    return { x: xs[(Math.random() * xs.length) | 0], y: this.lanesTop };
  }

  private orbit(tab: number, lane: Point): Point[] {
    const t = this.tabs[tab];
    const right = Math.random() < 0.5;
    const a = right ? t.right : t.left;
    const b = right ? t.left : t.right;
    return [lane, { x: a, y: t.bottom }, { x: a, y: t.top }, { x: b, y: t.top }, { x: b, y: t.bottom }, lane];
  }

  /** Choose the next stop. Packets follow the phase's own route rather than wandering. */
  private advance(p: Packet) {
    const route = PHASES[this.phase].route;
    const here = p.path[p.path.length - 1];
    p.leg += 1 + ((Math.random() * 1.6) | 0);
    let target: Slot | 'tab' = p.leg >= route.length ? 'tab' : route[p.leg];
    let to: Point | undefined = target === 'tab' ? this.lanePoint(this.phase) : this.ports[target];
    if (!to) {
      target = 'tab';
      to = this.lanePoint(this.phase);
    }
    if (target === 'tab') p.leg = -1;
    p.target = target;
    p.path = this.graph.route(this.graph.nearest(here), this.graph.nearest(to));
    if (target === 'tab' && Math.random() < 0.3) p.path.push(...this.orbit(this.phase, to).slice(1));
    p.length = pathLength(p.path);
    p.d = 0;
    p.blend = 0;
    p.from = p.to = PALETTES[this.phase][p.tone];
    p.speed = 170 + Math.random() * 150;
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

  /** A packet reaching an element lights up and splits into smaller squares. */
  private burst(p: Packet, at: Point) {
    const color = p.to;
    const n = 2 + p.tail;
    for (let i = 0; i < n && this.sparks.length < 60; i++) {
      const dir = i % 2 ? 1 : -1;
      this.sparks.push({
        x: at.x,
        y: at.y,
        vx: dir * (18 + Math.random() * 34) * this.u,
        vy: 0,
        life: 0,
        max: 0.55 + Math.random() * 0.4,
        size: (2 + Math.random() * 2) * this.u,
        color,
      });
    }
  }

  frame(dt: number, now: number) {
    const { ctx, u } = this;
    if (!this.graph) return;
    ctx.clearRect(0, 0, this.box.w, this.box.h);
    const palette = PALETTES[this.phase];
    this.lineColor = mix(this.lineColor, palette[0], Math.min(1, dt * 4));
    if (this.started) this.reveal = Math.min(1, this.reveal + dt / 1.5);
    this.flash = Math.max(0, this.flash - dt / 1.1);

    this.drawLines(now, dt);

    for (const p of this.packets) {
      if (p.rest > 0) {
        p.rest -= dt;
        if (p.rest <= 0 && p.born > 0) this.advance(p);
        continue;
      }
      p.born += dt;
      p.d += p.speed * u * dt;
      const lead = this.at(p, p.d);
      const color = this.colorOf(p);
      const fade = Math.min(1, p.born * 3);
      const pulse = 0.72 + 0.28 * Math.sin(now * 3.1 + p.seed * 7);
      for (let k = p.tail; k >= 0; k--) {
        const back = p.d - k * 8 * u;
        if (back < 0) continue;
        const pt = k ? this.at(p, back) : lead;
        this.square(pt, p.size * u * (1 - k * 0.12), color, fade * pulse * (1 - k * 0.24));
      }
      if (p.d >= p.length) {
        const target = p.target;
        if (target === 'tab') {
          this.advance(p);
        } else {
          this.burst(p, lead);
          this.onArrive(target, rgba(p.to));
          p.path = [lead];
          p.length = p.d = p.blend = 0;
          p.rest = 0.25 + Math.random() * 0.7;
        }
      }
    }

    this.sparks = this.sparks.filter((s) => (s.life += dt) < s.max);
    for (const s of this.sparks) {
      const t = easeOut(s.life / s.max);
      this.square({ x: s.x + s.vx * t, y: s.y + s.vy * t }, s.size * (1 - t * 0.5), s.color, 1 - t);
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
    if (!this.started) return;
    const c = this.lineColor;
    ctx.lineWidth = 1;
    ctx.setLineDash([3 * u, 3 * u]);
    ctx.lineDashOffset = -now * 10 * u;

    // Lanes draw themselves outwards from the tab, one after another.
    let i = 0;
    for (const s of this.lines) {
      if (s.kind === 'tab') continue;
      const bus = s.kind === 'bus';
      const t = easeOut(clamp01(this.reveal * 2.4 - i++ * 0.12));
      if (t <= 0) continue;
      ctx.strokeStyle = rgba(c, bus ? 0.28 + this.flash * 0.5 : 0.2);
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x1 + (s.x2 - s.x1) * t, s.y1 + (s.y2 - s.y1) * t);
      ctx.stroke();
    }

    ctx.setLineDash([3 * u, 3 * u]);
    this.lanes.forEach((xs, tab) => {
      const want = tab === this.phase ? this.reveal : 0;
      this.connectors[tab] += (want - this.connectors[tab]) * Math.min(1, dt * 5);
      const grow = this.connectors[tab];
      if (grow < 0.02) return;
      xs.forEach((x, k) => {
        const t = clamp01(grow * 1.6 - (k / LANES) * 0.6);
        ctx.strokeStyle = rgba(c, (k % 2 ? 1 : 0.4) * grow);
        ctx.beginPath();
        ctx.moveTo(x, this.lanesTop);
        ctx.lineTo(x, this.lanesTop + (this.lanesBottom - this.lanesTop) * t);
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
