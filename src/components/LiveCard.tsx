import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import type { Phase } from '../data/phases';
import { useReducedMotion } from '../lib/hooks';
import { Icon } from './Icon';
import { Num } from './Num';
import { Swap } from './Swap';
import { Type } from './Type';

const BARS = 60;

export function LiveCard({ phase, live, run }: { phase: Phase; live: boolean; run: number }) {
  const fill = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  // Fill to where the design shows it, then keep scanning bar by bar and start the next pass.
  useEffect(() => {
    const el = fill.current!;
    const set = (n: number) => el.style.setProperty('--fill', String(Math.round(n) / BARS));
    if (reduced) return set(phase.live.lit);
    if (!live) return set(0);
    const p = { n: parseFloat(el.style.getPropertyValue('--fill') || '0') * BARS };
    const update = () => set(p.n);
    const tl = gsap.timeline();
    tl.to(p, { n: 0, duration: 0.3, ease: 'power2.in', onUpdate: update })
      .to(p, { n: phase.live.lit, duration: 1.4, ease: 'power2.out', onUpdate: update })
      .to(p, { n: BARS, duration: (BARS - phase.live.lit) * 0.8, ease: 'none', onUpdate: update })
      .add(
        gsap
          .timeline({ repeat: -1 })
          .to(p, { n: 0, duration: 0.4, ease: 'power2.in', onUpdate: update }, '+=1.4')
          .to(p, { n: BARS, duration: BARS * 0.45, ease: 'none', onUpdate: update }),
      );
    return () => void tl.kill();
  }, [phase, live, reduced, run]);

  const { eyebrow, title, body, stats } = phase.live;
  return (
    <section className="live" data-slot="live" aria-label={eyebrow}>
      <div className="live__eyebrow">
        <Icon name="web" size={14.842} />
        <Swap k={phase.id}>
          <Type cut="regesto-light" caps>
            {eyebrow}
          </Type>
        </Swap>
      </div>
      <div className="live__bars" aria-hidden="true">
        <span ref={fill} className="live__fill" />
        {live && !reduced && <span className="live__sweep" />}
      </div>
      <hr />
      <Swap k={phase.id} className="live__title" delay={60}>
        <h2>
          <Type cut="regesto">{title}</Type>
        </h2>
      </Swap>
      <Swap k={phase.id} className="live__body" delay={110}>
        <p>
          <Type cut="regesto">{body}</Type>
        </p>
      </Swap>
      <dl className="live__stats">
        {stats.map((s, i) => (
          <div key={i}>
            <dt>
              <Swap k={phase.id + s.label} delay={140 + i * 50}>
                <Type cut="regesto-light">{s.label}</Type>
              </Swap>
            </dt>
            <dd>
              <Num cut="regesto-figures" value={s.value} live={live} delay={0.15 + i * 0.08} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
