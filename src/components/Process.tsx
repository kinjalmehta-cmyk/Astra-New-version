import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Fragment, useLayoutEffect, useRef } from 'react';
import { HEADLINE, INTRO, NOTES, STAGES } from '../data/stages';
import { useReducedMotion } from '../lib/hooks';
import { ARRIVE, buildStage, buildTransfer } from '../lib/stageTimelines';
import { useMedia } from '../lib/useMedia';
import { Pile } from './Pile';
import { Transfer } from './Transfer';
import { Type } from './Type';

gsap.registerPlugin(ScrollTrigger);

const LAST = STAGES.length - 1;

function Notes() {
  return (
    <ul className="notes">
      {NOTES.map((n) => (
        <li key={n.top} className={`note note--${n.side}`} style={{ '--at': n.top } as React.CSSProperties}>
          <h3>
            <Type cut="medium">{HEADLINE}</Type>
          </h3>
          <p>
            <Type cut="regular-snug">{INTRO}</Type>
          </p>
        </li>
      ))}
    </ul>
  );
}

export function Process() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const wide = useMedia('(min-width: 1000px)');
  /** Highest stage that has finished. Stages play once, in order, whatever the scroll does. */
  const played = useRef(-1);

  useLayoutEffect(() => {
    if (reduced) {
      played.current = LAST;
      root.current!.dataset.finished = String(STAGES.length);
      return;
    }
    let target = -1;
    let playing = -1;
    let active: gsap.core.Timeline[] = [];

    const ctx = gsap.context(() => {
      const piles = gsap.utils.toArray<HTMLElement>('.pile', root.current);
      const gaps = gsap.utils.toArray<HTMLElement>('.transfer', root.current);
      const stages = STAGES.map((s, i) => buildStage(s.id, piles[i]));
      const links = gaps.map((gap, i) => buildTransfer(gap, piles[i + 1]));
      for (let i = 0; i <= played.current; i++) {
        stages[i].progress(1);
        links[i - 1]?.progress(1);
      }

      // Someone scrolling ahead should not have to wait: the sequence speeds up to catch them.
      const pace = () => active.forEach((tl) => tl.timeScale(target > playing + 1 ? 3 : target > playing ? 1.6 : 1));

      const next = () => {
        if (playing >= 0) return pace();
        if (played.current >= target) return;
        const n = played.current + 1;
        playing = n;
        const stage = stages[n];
        stage.eventCallback('onComplete', () => {
          played.current = n;
          root.current!.dataset.finished = String(n + 1);
          playing = -1;
          next();
        });
        if (n === 0) {
          active = [stage];
          stage.play(0);
        } else {
          active = [links[n - 1], stage];
          links[n - 1].call(() => stage.play(0), [], ARRIVE).play(0);
        }
        pace();
      };

      // The piles keep their arrangement. When it is taller than the window, the whole picture
      // glides up while it is held in place, so the active pile stays in view.
      const move = gsap.quickSetter(scene.current, 'y', 'px');
      const sync = () => {
        const { top, height } = track.current!.getBoundingClientRect();
        const view = window.innerHeight;
        const progress = gsap.utils.clamp(0, 1, -top / (height - view));
        const room = view - scene.current!.offsetHeight;
        move(room >= 0 ? room / 2 : room * progress);
        const n = top > view * 0.45 ? -1 : Math.min(LAST, Math.floor(progress * STAGES.length));
        if (n !== target) {
          target = n;
          next();
        }
      };
      ScrollTrigger.create({ trigger: track.current, start: 'top bottom', end: 'bottom top', onUpdate: sync, onRefresh: sync, onToggle: sync });
      sync();
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    return () => ctx.revert();
  }, [reduced, wide]);

  return (
    <section ref={root} className={`band process ${reduced ? 'is-still' : 'is-pinned'}`} aria-labelledby="process-title">
      <header className="process__head">
        <h2 id="process-title">
          <Type cut="medium">{HEADLINE}</Type>
        </h2>
        <p>
          <Type cut="regular-tight">{INTRO}</Type>
        </p>
      </header>
      <div ref={track} className="process__track">
        <div className="process__view">
          <div ref={scene} className="process__scene">
            {STAGES.map((s, i) => (
              <Fragment key={s.id}>
                <div className="process__layer" style={{ '--n': i } as React.CSSProperties}>
                  <Pile {...s} />
                </div>
                {i < LAST && (
                  <div className="process__layer process__layer--gap" style={{ '--n': i } as React.CSSProperties}>
                    <Transfer />
                  </div>
                )}
              </Fragment>
            ))}
            {wide && <Notes />}
          </div>
        </div>
      </div>
      {!wide && <Notes />}
    </section>
  );
}
