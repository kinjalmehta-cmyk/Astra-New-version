import gsap from 'gsap';
import type { StageId } from '../data/stages';

type Timeline = gsap.core.Timeline;
const OUT = 'power3.out';

/** Swap a <Flip> from its first state to its result. */
export function flip(tl: Timeline, el: HTMLElement, at: number) {
  tl.to(el.querySelector('[data-from]'), { autoAlpha: 0, duration: 0.14 }, at).from(
    el.querySelector('[data-to]'),
    { autoAlpha: 0, scale: 0.86, duration: 0.28, ease: OUT },
    at + 0.08,
  );
}

/** Mark an element with its result so the stylesheet can colour it; undone when the timeline is reverted. */
const settle = (tl: Timeline, el: Element, at: number) => tl.set(el, { attr: { 'data-state': 'result' } }, at);

/**
 * One paused timeline per layer. Everything rises out of the slab: on an isometric plane, straight
 * up on screen is one step along x and one step back along y.
 */
export function buildStage(id: StageId, tier: HTMLElement): Timeline {
  const q = gsap.utils.selector(tier);
  const unit = tier.querySelector<HTMLElement>('.tier__plane')!.offsetWidth / 440;
  const below = (z: number) => ({ x: -z * unit, y: z * unit });
  const tl = gsap.timeline({ paused: true, defaults: { ease: OUT } });

  tl.to(q('.tier__ghost'), { autoAlpha: 0, duration: 0.35, ease: 'none' }, 0)
    .from(q('[data-title]'), { autoAlpha: 0, ...below(12), duration: 0.42 }, 0.08)
    .from(q('[data-lead]'), { autoAlpha: 0, ...below(9), duration: 0.34 }, 0.22);

  if (id === 'broad') {
    const START = 1.45;
    const SWEEP = 1.15;
    tl.from(q('.surface'), { autoAlpha: 0, ...below(20), duration: 0.5 }, 0.36)
      .from(q('[data-i]'), { autoAlpha: 0, ...below(8), duration: 0.3, stagger: 0.075 }, 0.6)
      .from(q('.surface__cover i'), { opacity: 0, duration: 0.12, stagger: 0.022, ease: 'none' }, START + 0.1)
      // The scanner crosses the layer; whatever it passes lights up.
      .fromTo(q('.scan__light, .scan__tile'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, START - 0.15)
      .fromTo(q('.scan__light, .scan__run'), { yPercent: -80 }, { yPercent: -3, duration: SWEEP, ease: 'sine.inOut' }, START)
      .to(q('.scan__light, .scan__tile'), { autoAlpha: 0, duration: 0.25 }, START + SWEEP);
    (q('[data-at]') as HTMLElement[]).forEach((el) => {
      const at = START + SWEEP * gsap.utils.clamp(0.05, 0.9, (Number(el.dataset.at) - 0.18) / 0.8);
      tl.fromTo(el, { '--lit': 0 }, { '--lit': 1, duration: 0.14, ease: 'none' }, at).to(el, { '--lit': 0, duration: 0.5, ease: 'none' }, at + 0.2);
    });
    (q('[data-flip]') as HTMLElement[]).forEach((el) => flip(tl, el, START + SWEEP - 0.15));
  }

  if (id === 'deep') {
    const cards = q('[data-i]') as HTMLElement[];
    cards.forEach((card, i) => {
      const at = 0.45 + i * 0.16;
      tl.from(card, { autoAlpha: 0, ...below(14), duration: 0.36 }, at);
      tl.from(card.querySelector('.probe__level i'), { scaleX: 0, duration: 0.5 }, at + 0.15);
    });
    tl.fromTo(q('.chain path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.28, ease: 'power1.inOut', stagger: 0.18 }, 0.68)
      .from(q('.chain circle'), { scale: 0, transformOrigin: 'center', duration: 0.2, stagger: 0.09 }, 0.7)
      .from(q('.deep__say'), { autoAlpha: 0, ...below(9), duration: 0.4 }, 1.3)
      // The link that matters is cut.
      .from(q('.chain__cut'), { autoAlpha: 0, scale: 0.6, transformOrigin: 'center', duration: 0.25 }, 1.55);
  }

  if (id === 'again') {
    tl.from(q('.retest'), { autoAlpha: 0, ...below(16), duration: 0.42 }, 0.36);
    (q('.retest__tab') as HTMLElement[]).forEach((tab, r) => {
      const at = 0.7 + r * 1.02;
      const SWEEP = 0.72;
      const band = q(`[data-band="${r}"]`)[0] as Element;
      const b = gsap.utils.selector(band);
      const cols = b('.tiles__col');
      const each = SWEEP / cols.length;
      tl.from(tab, { autoAlpha: 0, ...below(9), duration: 0.28 }, at)
        .from(b('.tiles__wire'), { scaleX: 0, transformOrigin: 'left', duration: 0.18 }, at + 0.14)
        // One light passes over the band; each column wakes up as it goes by.
        .fromTo(b('.tiles__beam'), { x: -34, opacity: 1 }, { x: 226, duration: SWEEP, ease: 'none' }, at + 0.2)
        .to(b('.tiles__beam'), { opacity: 0, duration: 0.12 }, at + 0.2 + SWEEP)
        .from(cols, { opacity: 0, duration: 0.18, stagger: each, ease: 'none' }, at + 0.24)
        .fromTo(b('.tiles__flash'), { opacity: 0 }, { opacity: 0.95, duration: 0.1, stagger: each, ease: 'none' }, at + 0.24)
        .to(b('.tiles__flash'), { opacity: 0, duration: 0.34, stagger: each, ease: 'none' }, at + 0.36);
      if (r > 0) tl.from(q(`.retest__spine--${r}`), { scaleY: 0, duration: 0.2 }, at);
      const found = at + 0.24 + each * 8;
      if (r === 1) {
        tl.from(b('.tiles__bad'), { opacity: 0, duration: 0.2, stagger: 0.05 }, found).fromTo(
          b('.tiles__ring'),
          { opacity: 0.9, scale: 0.8, transformOrigin: 'center' },
          { opacity: 0, scale: 1.5, duration: 0.6, immediateRender: false },
          found + 0.05,
        );
      }
      if (r === 2) {
        // The same tiles start out red, are checked, and come back green.
        tl.from(b('.tiles__bad'), { opacity: 0, duration: 0.2 }, at + 0.12)
          .from(b('.tiles__good'), { opacity: 0, duration: 0.34, stagger: 0.05 }, found)
          .fromTo(b('.tiles__ring'), { opacity: 0.9, scale: 0.8, transformOrigin: 'center' }, { opacity: 0, scale: 1.5, duration: 0.6, immediateRender: false }, found + 0.1);
      }
      settle(tl, tab, at + 0.92);
      flip(tl, tab.querySelector<HTMLElement>('[data-flip]')!, at + 0.88);
      flip(tl, tab.querySelectorAll<HTMLElement>('[data-flip]')[1], at + 0.88);
    });
  }

  if (id === 'real') {
    (q('.verdict') as HTMLElement[]).forEach((card, i) => {
      const at = 0.45 + i * 0.66;
      tl.from(card, { autoAlpha: 0, ...below(14), duration: 0.34 }, at).fromTo(
        card.querySelector('.verdict__beam i'),
        { xPercent: -100, autoAlpha: 1 },
        { xPercent: 460, duration: 0.5, ease: 'sine.inOut' },
        at + 0.16,
      );
      settle(tl, card, at + 0.56);
      card.querySelectorAll<HTMLElement>('[data-flip]').forEach((el) => flip(tl, el, at + 0.52));
    });
  }
  return tl;
}

/** When, in seconds, the data reaches the next layer and that layer may start. */
export const ARRIVE = 0.78;

/** Which corner (left, front, right) leads each hand-off, so the three read as one ongoing flow. */
const LEAD = [[0, 1, 2], [2, 1, 0], [1, 0, 1]];

/** Data leaves one layer and runs down the corners to the next. */
export function buildTransfer(from: HTMLElement, to: HTMLElement, step: number): Timeline {
  const q = gsap.utils.selector(from);
  const tl = gsap.timeline({ paused: true });
  tl.set(q('.tier__rails'), { autoAlpha: 1 }, 0)
    .fromTo(q('.rail__line'), { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: 'power2.inOut' }, 0)
    .fromTo(q('.rail'), { '--glow': 0 }, { '--glow': 1, duration: 0.35, ease: 'none' }, 0.2);
  (q('.rail') as HTMLElement[]).forEach((rail, i) => {
    tl.fromTo(
      rail.querySelectorAll('.rail__bit'),
      { top: '-14%' },
      { top: '104%', duration: 0.6, stagger: 0.075, ease: 'power1.in' },
      0.12 + LEAD[step][i] * 0.05,
    );
  });
  tl.fromTo(to.querySelector('.tier__pulse'), { opacity: 0 }, { opacity: 1, duration: 0.18, ease: 'none' }, ARRIVE)
    .to(to.querySelector('.tier__pulse'), { opacity: 0, duration: 0.6, ease: 'none' }, ARRIVE + 0.2)
    .to(q('.tier__rails'), { autoAlpha: 0, duration: 0.3 }, 0.98);
  return tl;
}
