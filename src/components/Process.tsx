import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef, useState } from 'react';
import { STAGES } from '../data/stages';
import { useReducedMotion } from '../lib/hooks';
import { ARRIVE, buildStage, buildTransfer } from '../lib/stageTimelines';
import { useMedia } from '../lib/useMedia';
import { StageContent } from './StageContent';
import { Tier } from './Tier';

gsap.registerPlugin(ScrollTrigger);

const LAST = STAGES.length - 1;
/** Layer positions for each active stage: the stack opens above the active layer so nothing covers it. */
const STACK = [
  [0, 180, 360, 540],
  [0, 380, 464, 548],
  [0, 84, 464, 548],
  [0, 84, 168, 548],
];

export function Process() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const wide = useMedia('(min-width: 1000px) and (min-height: 540px)');
  const pinned = wide && !reduced;

  const [focus, setFocus] = useState(0);
  /** Highest layer switched on, and highest layer whose sequence has finished. */
  const [reached, setReached] = useState(reduced ? LAST : -1);
  const [done, setDone] = useState(reduced ? LAST : -1);
  const played = useRef(reduced ? LAST : -1);

  useLayoutEffect(() => {
    if (reduced) {
      played.current = LAST;
      setReached(LAST);
      setDone(LAST);
      return;
    }
    let target = -1;
    let playing = -1;
    let active: gsap.core.Timeline[] = [];

    const ctx = gsap.context(() => {
      const tiers = gsap.utils.toArray<HTMLElement>('.tier', root.current);
      const stages = STAGES.map((s, i) => buildStage(s.id, tiers[i]));
      const links = tiers.slice(1).map((next, i) => buildTransfer(tiers[i], next, i));
      for (let i = 0; i <= played.current; i++) stages[i].progress(1);

      // Someone scrolling ahead should not have to wait: the sequence speeds up to catch them.
      const pace = () => active.forEach((tl) => tl.timeScale(target > playing + 1 ? 4.5 : target > playing ? 2.4 : 1));

      const next = () => {
        if (playing >= 0) return pace();
        if (played.current >= target) return setFocus(Math.max(0, target));
        const n = played.current + 1;
        playing = n;
        const stage = stages[n];
        stage.eventCallback('onComplete', () => {
          played.current = n;
          playing = -1;
          setDone(n);
          next();
        });
        const begin = () => {
          setReached(n);
          stage.play(0);
        };
        setFocus(n);
        if (n === 0) {
          active = [stage];
          begin();
        } else {
          active = [links[n - 1], stage];
          links[n - 1].call(begin, [], ARRIVE).play(0);
        }
        pace();
      };
      const aim = (n: number) => {
        if (n === target) return;
        target = n;
        next();
      };

      if (pinned) {
        const sync = () => {
          const box = track.current!.getBoundingClientRect();
          const range = box.height - window.innerHeight;
          aim(box.top > window.innerHeight * 0.5 ? -1 : gsap.utils.clamp(0, LAST, Math.floor((-box.top / range) * STAGES.length)));
        };
        ScrollTrigger.create({ trigger: track.current, start: 'top bottom', end: 'bottom top', onUpdate: sync, onRefresh: sync, onToggle: sync });
      } else {
        const measure = () =>
          tiers.slice(0, -1).forEach((tier, i) => {
            const y = (el: HTMLElement) => el.querySelector('.tier__iso')!.getBoundingClientRect().top;
            tier.style.setProperty('--rail', `${y(tiers[i + 1]) - y(tier)}px`);
          });
        tiers.forEach((tier, i) =>
          ScrollTrigger.create({
            trigger: tier.querySelector('.tier__iso'),
            start: 'top 68%',
            onEnter: () => aim(Math.max(target, i)),
            onRefresh: i === 0 ? measure : undefined,
          }),
        );
      }
    }, root);

    // A sequence cut short by a layout change starts again from its beginning.
    setReached(played.current);
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    return () => ctx.revert();
  }, [pinned, reduced]);

  const jump = (i: number) => {
    const el = track.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const to = pinned
      ? top + ((i + 0.5) / STAGES.length) * (el.offsetHeight - window.innerHeight)
      : root.current!.querySelectorAll('.tier')[i].getBoundingClientRect().top + window.scrollY - 24;
    window.scrollTo({ top: to, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section ref={root} className={`band process ${pinned ? 'is-pinned' : 'is-flow'}`} aria-labelledby="process-title">
      <header className="process__head">
        <h2 id="process-title">Hundreds of agents. Thousands of attack scenarios covered in hours.</h2>
        <p>Find in hours what could stay hidden for years. Built on insights from 8,000+ real-world pentests.</p>
      </header>
      <div ref={track} className="process__track">
        <div className="process__view">
          <div className="process__stack">
            {STAGES.map((s, i) => (
              <Tier
                key={s.id}
                {...s}
                index={i}
                at={STACK[focus][i]}
                gap={(STACK[focus][i + 1] ?? 0) - STACK[focus][i]}
                state={i <= done ? 'done' : i <= reached || i === 0 ? 'live' : 'idle'}
                focused={pinned ? i === focus : i <= reached}
                onJump={() => jump(i)}
              >
                <StageContent id={s.id} live={i <= reached} still={reduced} />
              </Tier>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
