import gsap from 'gsap';
import type { StageId } from '../data/stages';
import { LOOKS, decode } from './decode';

type Timeline = gsap.core.Timeline;
type Pick = (selector: string) => SVGGraphicsElement[];

/** Seconds, from the motion brief. */
const HEADLINE = 0.4;
const TEXT = 0.3;
const BOX = 0.3;
const STAGGER = 0.12;
const SCAN = 0.9;
export const TRANSFER = 1.1;
/** When the next pile wakes, counted from the start of the transfer. */
export const ARRIVE = 0.9;

const pick = (root: Element, selector: string) => gsap.utils.toArray<SVGGraphicsElement>(selector, root);

/** Swaps the first child of `el` for the second (`Flip` component). */
export function flip(tl: Timeline, el: HTMLElement, at: number) {
  const [from, to] = Array.from(el.children);
  tl.to(from, { autoAlpha: 0, y: -6, duration: 0.18, ease: 'power2.in' }, at).fromTo(
    to,
    { autoAlpha: 0, y: 6 },
    { autoAlpha: 1, y: 0, duration: 0.24, ease: 'power2.out' },
    at + 0.14,
  );
}

/** Each tween starts from the hidden state and ends on the artwork as drawn, so a finished pile is the design. */
function heading(tl: Timeline, q: Pick) {
  decode(tl, q('[data-p="title"]'), 0, LOOKS.headline);
  decode(tl, q('[data-p="lead"]'), 0.22, LOOKS.text);
}

/** A box settles onto the pile, its icon appears, then its name and note are decoded one after another. */
function box(tl: Timeline, card: Element, at: number, parts = ['icon', 'name', 'note']) {
  tl.from(card, { opacity: 0, y: -16, duration: BOX }, at);
  parts.forEach((p, i) => {
    const part = pick(card, `[data-p="${p}"]`);
    if (p === 'icon') tl.from(part, { opacity: 0, duration: 0.22 }, at + 0.16);
    else decode(tl, part, at + 0.14 + i * 0.1, LOOKS.label);
  });
}

/** Depth of a point across the pile: 0 at the back edge, 340 at the front (see the artwork's grid). */
function depth(el: SVGGraphicsElement) {
  const { x, y, width, height } = el.getBBox();
  return (x + width / 2 - 18.2) / 1.732 + (y + height / 2 - 170);
}

/** One pass of the scanner. `lit` runs for every target when the edge of light reaches it. */
function scan(tl: Timeline, pile: Element, at: number, from: number, travel: number, targets: SVGGraphicsElement[], lit: (el: SVGGraphicsElement, at: number) => void) {
  const rig = pick(pile, '.scan')[0];
  const sheet = pick(pile, '.scan__sheet');
  const tile = pick(pile, '.scan__rig');
  tl.fromTo(rig, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, ease: 'none', immediateRender: false }, at)
    .fromTo(sheet, { yPercent: 100 }, { yPercent: 0, duration: SCAN, ease: 'sine.inOut', immediateRender: false }, at)
    .fromTo(tile, { xPercent: 0, yPercent: 0 }, { xPercent: -100, yPercent: -100, duration: SCAN, ease: 'sine.inOut', immediateRender: false }, at)
    .to(rig, { autoAlpha: 0, duration: 0.2, ease: 'none' }, at + SCAN - 0.08);
  targets.forEach((el) => {
    const p = gsap.utils.clamp(0, 1, (from - depth(el)) / travel);
    lit(el, at + (Math.acos(1 - 2 * p) / Math.PI) * SCAN);
  });
}

function broad(tl: Timeline, q: Pick, pile: Element) {
  const cards = ['login', 'checkout', 'search', 'files', 'api'].map((k) => q(`[data-card="${k}"]`)[0]);
  cards.forEach((card, i) => box(tl, card, 0.52 + i * STAGGER));
  decode(tl, q('[data-p="total"]'), 1.1, LOOKS.text);
  scan(tl, pile, 1.45, 340, 340, cards, (card, at) => {
    tl.to(pick(card, '[data-p="face"]'), { fill: '#cfe0ff', duration: 0.12, yoyo: true, repeat: 1, repeatDelay: 0.08 }, at - 0.06).to(
      pick(card, '[data-p="icon"] path'),
      { fill: '#1d4dc4', duration: 0.12, yoyo: true, repeat: 1, repeatDelay: 0.14 },
      at - 0.06,
    );
  });
}

function deep(tl: Timeline, q: Pick) {
  const at = 0.52;
  q('[data-p="card"]').forEach((card, i) => box(tl, card, at + i * 0.15));
  tl.from(q('[data-p="link"]'), { opacity: 0, duration: 0.25, stagger: STAGGER }, at + 0.35)
    .from(q('[data-p="chain"]'), { opacity: 0, duration: 0.25 }, at + 0.85)
    .from(q('[data-p="break"]'), { opacity: 0, y: -8, duration: 0.25 }, at + 1)
    .from(q('[data-p="halo"]'), { opacity: 0, duration: 0.25 }, at + 1.08);
  decode(tl, q('[data-p="say"]'), at + 1.08, LOOKS.text);
}

function again(tl: Timeline, q: Pick, pile: Element) {
  const rows = q('[data-row]');
  const spot = q('[data-p="spot"]');
  tl.from(q('[data-p="grid"]'), { opacity: 0, duration: TEXT }, 0.45);
  tl.set(spot, { opacity: 0 }, 0);
  ['r24', 'r25', 'r26'].forEach((key, n) => {
    const at = 0.65 + n * 1.38;
    const card = q(`[data-card="${key}"]`)[0];
    tl.from(card, { opacity: 0, y: -16, duration: BOX }, at);
    decode(tl, pick(card, '[data-p="name"]'), at + 0.14, LOOKS.label);
    scan(tl, pile, at + 0.26, 313, 173, rows, (row, t) => {
      // Lighter squares answer first, darker ones a moment later.
      tl.fromTo(
        pick(row, '[data-p="lit"]'),
        { opacity: 0 },
        { opacity: 1, duration: 0.12, stagger: 0.04, yoyo: true, repeat: 1, repeatDelay: 0.1, ease: 'none', immediateRender: false },
        t - 0.05,
      );
    });
    const hit = at + 0.26 + SCAN * 0.46;
    if (n === 1) tl.set(spot, { fill: '#e5484d' }, hit).to(spot, { opacity: 1, duration: 0.15 }, hit);
    if (n === 2) tl.to(spot, { fill: '#259f5c', duration: 0.25 }, hit);
    const end = at + 0.26 + SCAN - 0.05;
    tl.from(pick(card, '[data-p="icon"]'), { opacity: 0, scale: 0.4, transformOrigin: '50% 50%', duration: 0.25, ease: 'back.out(2)' }, end);
    decode(tl, pick(card, '[data-p="note"]'), end + 0.04, LOOKS.label);
  });
}

function real(tl: Timeline, q: Pick) {
  const card = (key: string) => q(`[data-card="${key}"]`)[0];
  // Orders is checked, turns out to be a false alarm and is dropped.
  let at = 0.55;
  const verify = (key: string, tint: string, back: string) => {
    const el = card(key);
    box(tl, el, at, ['icon', 'name']);
    tl.to(pick(el, '[data-p="face"] rect[fill]:first-child'), { fill: tint, duration: 0.14, yoyo: true, repeat: 1 }, at + 0.32)
      .set(pick(el, '[data-p="face"] rect[fill]:first-child'), { fill: back }, at + 0.62);
    decode(tl, pick(el, '[data-p="note"]'), at + 0.46, LOOKS.label);
  };
  verify('orders', '#dfe9ff', '#fff');
  at = 1.5;
  box(tl, card('login'), at - 0.12);
  verify('accounts', '#5b8ff7', '#2c6cf0');
  at = 2.45;
  tl.from(q('[data-p="finding"] > g:first-child'), { opacity: 0, duration: 0.22 }, at)
    .from(q('[data-p="panel"]'), { opacity: 0, y: -12, duration: BOX }, at + 0.1)
    .from(q('[data-p="fix"]'), { opacity: 0, y: -14, duration: BOX }, at + 0.62);
  decode(tl, q('[data-p="finding"]'), at, LOOKS.label);
  q('[data-p="agent"]').forEach((el, i) => decode(tl, [el], at + 0.22 + i * STAGGER, LOOKS.label));
  q('[data-p="got"]').forEach((el, i) => decode(tl, [el], at + 0.38 + i * STAGGER, LOOKS.label));
  decode(tl, q('[data-p="fix"]'), at + 0.74, LOOKS.label);
}

export function buildStage(id: StageId, pile: Element) {
  const q: Pick = (s) => pick(pile, s);
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  heading(tl, q);
  ({ broad, deep, again, real })[id](tl, q, pile);
  return tl;
}

/** The text beside a pile arrives with the pile's own headline, then stays. */
export const buildNote = (note: Element) =>
  gsap
    .timeline({ defaults: { ease: 'power3.out' } })
    .from(note.children[0], { opacity: 0, y: 14, duration: HEADLINE }, 0)
    .from(note.children[1], { opacity: 0, y: 10, duration: TEXT }, 0.2);

/** On arrival the piles land one by one, each followed by the dashes that lead down to the next. */
export function buildIntro(piles: Element[], rails: Element[]) {
  const step = 0.42;
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  piles.forEach((pile, i) => {
    tl.from(pile, { opacity: 0, yPercent: -9, duration: 0.4 }, i * step);
    if (i === 0) return;
    const at = (i - 1) * step + 0.22;
    tl.fromTo(pick(rails[i - 1], '.rail'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.4, ease: 'power1.inOut' }, at).from(
      pick(pile, '[data-p="post-clip"]'),
      { attr: { height: 0 }, duration: 0.34, ease: 'power1.inOut' },
      at + 0.16,
    );
  });
  return tl;
}

/** Only the active pile is blue. The finished one goes back to grey as the data leaves it, then the next one lights up. */
function handOver(tl: Timeline, from: Element, to: Element, at: number) {
  tl.to(pick(from, '[data-p="edge"]'), { opacity: 0, duration: 0.4, ease: 'sine.inOut' }, at - 0.35)
    .to(pick(from, '[data-p="body"]'), { opacity: 0.55, duration: 0.5, ease: 'sine.inOut' }, at - 0.35)
    .to(pick(to, '[data-p="edge"]'), { opacity: 1, duration: 0.4, ease: 'sine.inOut' }, at);
}

/** Data leaves the finished pile, runs down the walls and wakes the next pile as it lands. */
export function buildTransfer(gap: Element, rails: Element, from: Element, next: Element) {
  const tl = gsap.timeline();
  const runs = pick(gap, '.wall__run');
  tl.fromTo(gap, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, immediateRender: false }, 0);
  // The walls run a beat apart. 52.4 is the height of the wall in percent of the code.
  runs.forEach((run, i) => tl.fromTo(run, { yPercent: -100 }, { yPercent: 52.4, duration: TRANSFER - 0.1, ease: 'none' }, i < runs.length / 2 ? 0 : 0.1));
  // The dashes run down by exactly one pattern length, so they end where they rest.
  tl.fromTo(pick(rails, '.rail i'), { yPercent: -50 }, { yPercent: 0, duration: TRANSFER, ease: 'none', immediateRender: false }, 0)
    .fromTo(pick(next, '[data-p="post"]'), { y: 0 }, { y: 219, duration: TRANSFER, ease: 'none', immediateRender: false }, 0)
    .to(pick(next, '[data-p="dots"]'), { opacity: 0, duration: 0.35, ease: 'none' }, 0.3)
    .to(pick(next, '[data-p="veil"]'), { opacity: 0, duration: 0.35, ease: 'power1.inOut' }, ARRIVE - 0.2)
    .set(gap, { autoAlpha: 0 }, TRANSFER);
  handOver(tl, from, next, ARRIVE - 0.1);
  return tl;
}
