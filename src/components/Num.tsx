import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { CUTS, type Cut } from '../data/type';
import { prefersReducedMotion } from '../lib/hooks';

/** The figures of one of the design's typefaces, as outlines. */
const draw = (text: string, cut: Cut) =>
  `<span class="type">${Array.from(text, (c) => {
    const [width, d] = CUTS[cut].words[c];
    return `<svg viewBox="0 -70 ${width} 70" style="width:${width / 100}em"><path d="${d}"/></svg>`;
  }).join('')}</span>`;

const format = (n: number) => Math.round(n).toLocaleString('en-US');

/** Counts from whatever it currently shows to `value`, so numbers carry over between phases. */
export function Num({ value, live, delay = 0, suffix = '', cut }: { value: number; live: boolean; delay?: number; suffix?: string; cut?: Cut }) {
  const ref = useRef<HTMLSpanElement>(null);
  // A number that arrives mid-story starts close to its value instead of flashing 0.
  const state = useRef({ n: live && !prefersReducedMotion() ? value * 0.6 : 0 });

  useEffect(() => {
    const target = live ? value : 0;
    let shown = '';
    const write = () => {
      const text = format(state.current.n) + suffix;
      if (!ref.current || text === shown) return;
      shown = text;
      if (cut) ref.current.innerHTML = draw(text, cut);
      else ref.current.textContent = text;
    };
    if (prefersReducedMotion()) {
      state.current.n = value;
      write();
      return;
    }
    const tween = gsap.to(state.current, { n: target, duration: 1.1, delay, ease: 'power3.out', onUpdate: write });
    write();
    return () => void tween.kill();
  }, [value, live, delay, suffix, cut]);

  return (
    <>
      <span ref={ref} className="num" aria-hidden="true" />
      <span className="sr-only">{format(value) + suffix}</span>
    </>
  );
}
