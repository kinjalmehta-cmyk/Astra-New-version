import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/hooks';

const format = (n: number) => Math.round(n).toLocaleString('en-US');

/** Counts from whatever it currently shows to `value`, so numbers carry over between phases. */
export function Num({ value, live, delay = 0, suffix = '' }: { value: number; live: boolean; delay?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  // A number that arrives mid-story starts close to its value instead of flashing 0.
  const state = useRef({ n: live && !prefersReducedMotion() ? value * 0.6 : 0 });

  useEffect(() => {
    const target = live ? value : 0;
    const write = () => {
      if (ref.current) ref.current.textContent = format(state.current.n) + suffix;
    };
    if (prefersReducedMotion()) {
      state.current.n = value;
      write();
      return;
    }
    const tween = gsap.to(state.current, { n: target, duration: 1.1, delay, ease: 'power3.out', onUpdate: write });
    write();
    return () => void tween.kill();
  }, [value, live, delay, suffix]);

  return (
    <>
      <span ref={ref} className="num" aria-hidden="true" />
      <span className="sr-only">{format(value) + suffix}</span>
    </>
  );
}
