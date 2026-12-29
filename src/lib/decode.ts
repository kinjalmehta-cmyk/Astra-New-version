import gsap from 'gsap';
import { CODE_GLYPHS, CODE_WIDTH, FRAGMENTS } from '../data/codeGlyphs';

/**
 * Text that is decoded into place. A label fills with small data fragments, which turn into code
 * characters, drift into position and settle on the right letters from left to right. Labels on the piles are outlines (`data-t`), so the
 * characters are too; headlines on the page are live text.
 */
interface Look {
  duration: number;
  /** Share of the time the first letter needs; the rest is the sweep across the line. */
  span: number;
  /** How far the cells open ahead of the sweep: 0 fills the whole label at once, 1 keeps pace with it. */
  lead: number;
  /** Seconds a character stays before it changes. */
  hold: number;
  /** Start from fragments and code. Without it a cell only runs through the label's own letters. */
  code: boolean;
}
const HEADLINE: Look = { duration: 0.55, span: 0.4, lead: 0.8, hold: 0.11, code: false };
const TEXT: Look = { duration: 0.68, span: 0.28, lead: 0.3, hold: 0.065, code: true };
const LABEL: Look = { duration: 0.5, span: 0.45, lead: 0.2, hold: 0.06, code: true };
export const LOOKS = { headline: HEADLINE, text: TEXT, label: LABEL };

const BLUE = '#2862fa';
const K = 0.8660254;
const originals = new WeakMap<Element, string>();

/** Stands for a cell that shows nothing yet, and for one that has settled. */
const HIDDEN = -1;
const DONE = -2;

/** Same input, same character: the effect can be paused, resumed or skipped through at any point. */
const pickFrom = (cell: number, flip: number, count: number) => (cell * 7 + flip * 5 + ((cell * flip) % 3)) % count;

/** Tells `draw` for every cell which character it is on, or that it is hidden or done. `left` runs from 1 to 0. */
function run(tl: gsap.core.Timeline, at: number, cells: number, look: Look, draw: (cell: number, flip: number, left: number) => void) {
  const shown: number[] = [];
  const state = { p: 0 };
  const render = () => {
    for (let i = 0; i < cells; i++) {
      const sweep = (i / Math.max(1, cells - 1)) * (1 - look.span);
      const open = sweep * look.lead;
      const done = sweep + look.span;
      const flip = state.p >= Math.min(1, done) ? DONE : state.p <= open ? HIDDEN : Math.floor(((state.p - open) * look.duration) / look.hold);
      if (shown[i] === flip) continue;
      shown[i] = flip;
      draw(i, flip, (done - state.p) / (done - open));
    }
  };
  render();
  tl.to(state, { p: 1, duration: look.duration, ease: 'none', onUpdate: render }, at);
}

/** Decodes every label inside `targets`, all starting at `at`. */
export function decode(tl: gsap.core.Timeline, targets: Element[], at: number, look: Look) {
  targets.forEach((target) =>
    gsap.utils.toArray<SVGGElement>('[data-t]', target).forEach((label) => {
      const size = Number(label.dataset.t);
      const letters = Array.from(label.children) as SVGPathElement[];
      const cells = label.dataset.g!.split(',').map((c) => c.split(' ').map(Number));
      const final = letters.map((l) => originals.get(l) ?? l.getAttribute('d')!);
      letters.forEach((l, i) => originals.set(l, final[i]));
      const onColour = /^#(fff|ffffff)$/i.test(label.getAttribute('fill') ?? '');
      const s = size / 100;

      run(tl, at, letters.length, look, (i, flip, left) => {
        const el = letters[i];
        if (flip === HIDDEN) return el.setAttribute('visibility', 'hidden');
        el.removeAttribute('visibility');
        if (flip === DONE) {
          el.setAttribute('d', final[i]);
          ['transform', 'fill', 'opacity'].forEach((a) => el.removeAttribute(a));
          return;
        }
        // Along the pile: u runs with the text, v across it. Cells arrive from slightly further on.
        const [u, v, w] = cells[i];
        const drift = left * size * 0.12;
        if (look.code && left > 0.45) {
          const sx = Math.max(w, size * 0.2) / 100;
          const [x, y] = [u + drift, v];
          el.setAttribute('d', FRAGMENTS[pickFrom(i, flip, FRAGMENTS.length)]);
          el.setAttribute('transform', `matrix(${K * sx} ${-0.5 * sx} ${K * s} ${0.5 * s} ${K * (x + y)} ${0.5 * (y - x)})`);
        } else if (look.code && (i + flip) % 3 !== 2) {
          const [x, y] = [u + (w - CODE_WIDTH * s) / 2 + drift, v];
          el.setAttribute('d', CODE_GLYPHS[pickFrom(i, flip, CODE_GLYPHS.length)]);
          el.setAttribute('transform', `matrix(${K * s} ${-0.5 * s} ${K * s} ${0.5 * s} ${K * (x + y)} ${0.5 * (y - x)})`);
        } else {
          const j = pickFrom(i, flip + 1, letters.length);
          const du = u + w / 2 - cells[j][0] - cells[j][2] / 2 + drift;
          const dv = v - cells[j][1];
          el.setAttribute('d', final[j]);
          el.setAttribute('transform', `translate(${K * (du + dv)} ${0.5 * (dv - du)})`);
        }
        if (!onColour) el.setAttribute('fill', BLUE);
        el.setAttribute('opacity', (look.code ? 0.85 - left * 0.5 : 1 - left * 0.55).toFixed(2));
      });
    }),
  );
}

/** Puts every label under `root` back to the artwork as drawn. */
export function settle(root: Element) {
  root.querySelectorAll<SVGPathElement>('[data-t] > path').forEach((el) => {
    const d = originals.get(el);
    if (d) el.setAttribute('d', d);
    ['transform', 'fill', 'opacity', 'visibility'].forEach((a) => el.removeAttribute(a));
  });
}

/** Decodes a live headline. The real letters hold their place throughout, so no line ever moves. */
export function decodeTitle(title: HTMLElement) {
  const source = title.innerHTML;
  const cells: HTMLElement[] = [];
  const walk = (node: Node) => {
    if (node.nodeType !== Node.TEXT_NODE) return Array.from(node.childNodes).forEach(walk);
    const parts = document.createDocumentFragment();
    for (const char of node.textContent!) {
      if (char === ' ') {
        parts.append(' ');
        continue;
      }
      const cell = document.createElement('span');
      cell.className = 'title__cell';
      cell.textContent = char;
      cells.push(cell);
      parts.append(cell);
    }
    (node as ChildNode).replaceWith(parts);
  };
  walk(title);
  const letters = cells.map((c) => c.textContent!);
  const restore = () => void (title.innerHTML = source);
  const tl = gsap.timeline({ paused: true, onComplete: restore });
  run(tl, 0, cells.length, { duration: 0.9, span: 0.22, lead: 0.85, hold: 0.07, code: false }, (i, flip) => {
    const cell = cells[i];
    cell.classList.toggle('is-open', flip === DONE);
    cell.dataset.c = flip < 0 ? '' : letters[pickFrom(i, flip, letters.length)];
  });
  return { tl, restore };
}
