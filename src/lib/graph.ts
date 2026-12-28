export interface Point { x: number; y: number }
export interface Segment { x1: number; y1: number; x2: number; y2: number; kind: 'bus' | 'lane' | 'tab' }
export interface GraphNode extends Point { id: number; links: { to: number; len: number }[] }

const EPS = 0.75;

/**
 * Turns a set of horizontal and vertical segments into a graph: every crossing becomes a node and
 * neighbouring nodes on a segment are linked. `points` are extra stops that must exist as nodes.
 */
export class Graph {
  nodes: GraphNode[] = [];
  private trees = new Map<number, Int32Array>();

  constructor(segments: Segment[], points: Point[]) {
    const stops: Point[][] = segments.map((s) => [
      { x: s.x1, y: s.y1 },
      { x: s.x2, y: s.y2 },
    ]);
    const on = (s: Segment, p: Point) =>
      p.x >= Math.min(s.x1, s.x2) - EPS &&
      p.x <= Math.max(s.x1, s.x2) + EPS &&
      p.y >= Math.min(s.y1, s.y2) - EPS &&
      p.y <= Math.max(s.y1, s.y2) + EPS;

    segments.forEach((a, i) => {
      points.forEach((p) => on(a, p) && stops[i].push(p));
      if (a.y1 !== a.y2) return;
      segments.forEach((b, j) => {
        if (b.x1 !== b.x2) return;
        const p = { x: b.x1, y: a.y1 };
        if (on(a, p) && on(b, p)) {
          stops[i].push(p);
          stops[j].push(p);
        }
      });
    });

    segments.forEach((s, i) => {
      const horizontal = s.y1 === s.y2;
      const line = stops[i].sort((p, q) => (horizontal ? p.x - q.x : p.y - q.y)).map((p) => this.add(p));
      for (let k = 1; k < line.length; k++) this.link(line[k - 1], line[k]);
    });
  }

  private add(p: Point) {
    const found = this.nodes.find((n) => Math.abs(n.x - p.x) < EPS && Math.abs(n.y - p.y) < EPS);
    if (found) return found.id;
    this.nodes.push({ id: this.nodes.length, x: p.x, y: p.y, links: [] });
    return this.nodes.length - 1;
  }

  private link(a: number, b: number) {
    if (a === b || this.nodes[a].links.some((l) => l.to === b)) return;
    const len = Math.abs(this.nodes[a].x - this.nodes[b].x) + Math.abs(this.nodes[a].y - this.nodes[b].y);
    this.nodes[a].links.push({ to: b, len });
    this.nodes[b].links.push({ to: a, len });
  }

  nearest(p: Point) {
    let best = 0;
    let dist = Infinity;
    for (const n of this.nodes) {
      const d = Math.abs(n.x - p.x) + Math.abs(n.y - p.y);
      if (d < dist) {
        dist = d;
        best = n.id;
      }
    }
    return best;
  }

  /** Shortest-path tree towards `target`, cached because many packets share a destination. */
  private tree(target: number) {
    const cached = this.trees.get(target);
    if (cached) return cached;
    const n = this.nodes.length;
    const dist = new Float64Array(n).fill(Infinity);
    const next = new Int32Array(n).fill(-1);
    const done = new Uint8Array(n);
    dist[target] = 0;
    for (let step = 0; step < n; step++) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
      if (u < 0 || dist[u] === Infinity) break;
      done[u] = 1;
      for (const l of this.nodes[u].links) {
        if (dist[u] + l.len < dist[l.to]) {
          dist[l.to] = dist[u] + l.len;
          next[l.to] = u;
        }
      }
    }
    this.trees.set(target, next);
    return next;
  }

  route(from: number, to: number): Point[] {
    const next = this.tree(to);
    const out: Point[] = [];
    for (let id = from, guard = 0; id >= 0 && guard < this.nodes.length; id = next[id], guard++) {
      out.push({ x: this.nodes[id].x, y: this.nodes[id].y });
      if (id === to) break;
    }
    return out;
  }
}
