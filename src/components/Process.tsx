import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Fragment, useLayoutEffect, useRef } from 'react';
import { HEADLINE, INTRO, NOTES, STAGES } from '../data/stages';
import { decodeTitle, settle } from '../lib/decode';
import { useReducedMotion } from '../lib/hooks';
import { ARRIVE, buildIntro, buildNote, buildStage, buildTransfer } from '../lib/stageTimelines';
import { useMedia } from '../lib/useMedia';
import { Pile } from './Pile';
import { Rails, Transfer } from './Transfer';
import { Title } from './Title';
import { Type } from './Type';

gsap.registerPlugin(ScrollTrigger);

const LAST = STAGES.length - 1;

function Notes() {
  return (
    <ul className="notes">
      {NOTES.map((n) => (
        <li key={n.top} className={`note note--${n.side}`} style={{ '--at': n.top } as React.CSSProperties}>
          <h3>
            <Type cut="medium">{n.title}</Type>
          </h3>
          <p>
            <Type cut="regular-snug">{n.text}</Type>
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
  /** How far the story has played, in seconds, so a layout change picks up where it was. */
  const reached = useRef(0);

  useLayoutEffect(() => {
    if (reduced) {
      reached.current = Infinity;
      root.current!.dataset.finished = String(STAGES.length);
      return;
    }
    const story = gsap.timeline({ paused: true });
    const ctx = gsap.context(() => {
      const all = (s: string) => gsap.utils.toArray<HTMLElement>(s, root.current);
      const piles = all('.pile');
      const rails = all('.rails');
      const gaps = all('.transfer');
      const notes = all('.note');

      // When the picture is taller than the window it glides up with the active pile, or with the
      // scroll once the visitor is further along. `hold` is the active pile's share of that way.
      let hold = 0;
      const glide = gsap.quickTo(scene.current, 'y', { duration: 0.7, ease: 'power2.out' });
      const place = () => {
        const { top, height } = track.current!.getBoundingClientRect();
        const view = window.innerHeight;
        const room = view - scene.current!.offsetHeight;
        glide(room >= 0 ? room / 2 : room * Math.max(hold, gsap.utils.clamp(0, 1, -top / (height - view))));
        return { top, bottom: top + height, view };
      };

      // One continuous story: the piles land, then stage, transfer, stage, and so on without a break.
      story.add(buildIntro(piles, rails));
      STAGES.forEach((s, i) => {
        if (i > 0) {
          const start = story.duration();
          story.add(buildTransfer(gaps[i - 1], rails[i - 1], piles[i - 1], piles[i]), start);
          story.addLabel(s.id, start + ARRIVE);
        } else story.addLabel(s.id);
        story.call(
          () => {
            hold = i / LAST;
            place();
          },
          [],
          s.id,
        );
        if (wide) story.add(buildNote(notes[i]), s.id);
        story.add(buildStage(s.id, piles[i]), s.id);
        story.call(() => void (root.current!.dataset.finished = String(i + 1)));
      });
      // Below the piles on small screens, the texts come in as they are reached.
      if (!wide)
        notes.forEach((note) => ScrollTrigger.create({ trigger: note, start: 'top 88%', once: true, animation: buildNote(note) }));

      // Arriving starts the story. It waits while the section is off screen and never starts over.
      let begun = reached.current > 0;
      if (begun) story.time(Math.min(reached.current, story.duration()), false);
      const sync = () => {
        const { top, bottom, view } = place();
        if (top < view * 0.55) begun = true;
        if (begun) story.paused(top > view * 0.9 || bottom < view * 0.15);
        // Scrolled away above the finished section: the next visit starts from the top pile.
        if (top > view * 0.6 && story.progress() === 1) hold = 0;
      };
      ScrollTrigger.create({ trigger: track.current, start: 'top bottom', end: 'bottom top', onUpdate: sync, onRefresh: sync, onToggle: sync });
      sync();
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    return () => {
      reached.current = story.time();
      story.kill();
      ctx.revert();
      settle(root.current!);
    };
  }, [reduced, wide]);

  // The section headline is decoded once, as it scrolls into view.
  useLayoutEffect(() => {
    const title = root.current!.querySelector<HTMLElement>('.title');
    if (reduced || !title) return;
    const { tl, restore } = decodeTitle(title);
    const trigger = ScrollTrigger.create({ trigger: title, start: 'top 82%', once: true, onEnter: () => tl.play() });
    return () => {
      trigger.kill();
      tl.kill();
      restore();
    };
  }, [reduced]);

  return (
    <section ref={root} className={`band process ${reduced ? 'is-still' : 'is-pinned'}`} aria-labelledby="process-title">
      <header className="process__head">
        <h2 id="process-title">
          <Title cut="medium" weight={500}>
            {HEADLINE}
          </Title>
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
                    <Rails />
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
