import gsap from 'gsap';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import g2 from '../assets/g2.svg';
import { PHASES } from '../data/phases';
import { useReducedMotion } from '../lib/hooks';
import { ButtonText } from './ButtonText';
import { Dashboard } from './Dashboard';
import { GuidedTour } from './GuidedTour';
import { Headline } from './Headline';
import { Icon } from './Icon';
import { LiveCard } from './LiveCard';
import { Nav } from './Nav';
import { PacketLayer } from './PacketLayer';
import { PhaseTabs } from './PhaseTabs';
import { SideField } from './SideField';
import { SideScanner } from './SideScanner';
import { Type } from './Type';

/** Time for the squares to reach the next tab before the dashboard starts to change. */
const TRAVEL = 420;

type Stage = 'field' | 'scanLeft' | 'scanRight' | 'network' | 'live' | 'tour';
const NONE: Record<Stage, boolean> = { field: false, scanLeft: false, scanRight: false, network: false, live: false, tour: false };
const ALL: Record<Stage, boolean> = { field: true, scanLeft: true, scanRight: true, network: true, live: true, tour: true };

export function Hero() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(reduced ? ALL : NONE);
  /** `phase` drives the tabs and squares; `shown` is the dashboard, which follows a beat later. */
  const [phase, setPhase] = useState(0);
  const [shown, setShown] = useState(0);
  const [auto, setAuto] = useState(!reduced);
  const [hover, setHover] = useState(false);
  const [touring, setTouring] = useState(false);
  const [inView, setInView] = useState(true);
  const [run, setRun] = useState(0);

  const reach = useCallback((s: Stage) => setStage((v) => (v[s] ? v : { ...v, [s]: true })), []);

  // First load: everything arrives in order, once.
  useLayoutEffect(() => {
    if (reduced) {
      setStage(ALL);
      return;
    }
    const ctx = gsap.context((self) => {
      const q = self.selector!;
      const words = q('[data-word]') as HTMLElement[];
      const caret = q('[data-caret]')[0] as HTMLElement;
      const gold = q('.word--gold');
      const shines = q('[data-shine]') as SVGLinearGradientElement[];
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // 1. Navigation
      tl.from(q('[data-intro="logo"]'), { autoAlpha: 0, duration: 0.45 }, 0.1)
        .from(q('[data-intro="link"]'), { autoAlpha: 0, y: -8, duration: 0.4, stagger: 0.05 }, 0.2)
        .from(q('[data-intro="end"]'), { autoAlpha: 0, y: -8, duration: 0.4, stagger: 0.08 }, 0.45)
        .from(q('.hero__rule'), { scaleX: 0, duration: 0.9, ease: 'power2.inOut' }, 0.3)
        // 2. Badge
        .from(q('.badge'), { autoAlpha: 0, scale: 0.86, duration: 0.5, ease: 'back.out(1.6)' }, 0.75);

      // 3. Headline: a small lit square writes each word, then the gold catches the light once.
      const write = 1.05;
      const writing = 1.15;
      const each = writing / words.length;
      gsap.set(words, { clipPath: 'inset(-20% 104% -20% -2%)' });
      words.forEach((w, i) => {
        const at = write + i * each;
        tl.to(w, { clipPath: 'inset(-20% -2% -20% -2%)', duration: each * 1.15, ease: 'power1.inOut' }, at).fromTo(
          caret,
          { x: () => w.offsetLeft, y: () => w.offsetTop + w.offsetHeight * 0.78 },
          { x: () => w.offsetLeft + w.offsetWidth + 4, duration: each * 0.95, ease: 'power1.inOut', immediateRender: false },
          at,
        );
      });
      const written = write + writing + 0.05;
      tl.set(caret, { autoAlpha: 1 }, write)
        .to(caret, { autoAlpha: 0, scale: 0.3, duration: 0.25 }, written)
        .set(words, { clearProps: 'clipPath' }, written + 0.1);
      const shine = { x: -90 };
      tl.to(
        shine,
        {
          x: 400,
          duration: 0.95,
          ease: 'power1.inOut',
          onUpdate: () =>
            shines.forEach((g) => {
              const o = Number(g.dataset.shine);
              g.setAttribute('x1', String(shine.x - o - 55));
              g.setAttribute('x2', String(shine.x - o + 55));
            }),
        },
        written,
      )
        .fromTo(
          gold,
          { filter: 'drop-shadow(0 0 0px rgba(250,180,42,0))' },
          { filter: 'drop-shadow(0 0 14px rgba(250,180,42,.55))', duration: 0.45, yoyo: true, repeat: 1, ease: 'sine.inOut', clearProps: 'filter' },
          written,
        )
        // 4. Calls to action
        .from(q('.cta > *'), { autoAlpha: 0, y: 16, duration: 0.55, stagger: 0.12 }, written + 0.1);

      // 5. Environment, tabs and product window
      const scene = written + 0.45;
      tl.call(reach, ['field'], scene)
        .from(q('[data-reveal="tab"]'), { autoAlpha: 0, y: 18, duration: 0.5, stagger: 0.09, clearProps: 'transform' }, scene + 0.1)
        .from(q('.card'), { autoAlpha: 0, y: 34, duration: 0.8 }, scene + 0.3)
        .call(reach, ['network'], scene + 0.6)
        .call(reach, ['scanLeft'], scene + 0.7)
        .from(q('.frame'), { autoAlpha: 0, y: 26, duration: 0.7 }, scene + 0.75)
        .from(q('[data-reveal="panel"]'), { autoAlpha: 0, duration: 0.45, stagger: 0.12 }, scene + 1.05)
        .from(q('[data-reveal="side"]'), { autoAlpha: 0, x: -10, duration: 0.35, stagger: 0.045 }, scene + 1.15)
        .call(reach, ['live'], scene + 1.35)
        .from(q('[data-reveal="item"]'), { autoAlpha: 0, y: 16, duration: 0.5, stagger: 0.11, clearProps: 'transform' }, scene + 1.25)
        .from(q('.live'), { autoAlpha: 0, x: 36, duration: 0.7, clearProps: 'transform' }, scene + 1.75)
        .call(reach, ['tour'], scene + 2.9);
    }, root);
    return () => ctx.revert();
  }, [reduced, reach]);

  // Phones have no room for the side scanners, so the sequence must not wait for them.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 });
    io.observe(root.current!.querySelector('.scene')!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced) {
      setShown(phase);
      return;
    }
    const id = setTimeout(() => setShown(phase), phase === shown ? 0 : TRAVEL);
    return () => clearTimeout(id);
    // `shown` only matters at the moment the phase changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, reduced]);

  const select = (index: number) => {
    setAuto(false);
    setPhase(index);
  };
  // Left alone, the story plays through the four phases once and returns to Discover.
  const onTimer = () => {
    if (phase === PHASES.length - 1) setAuto(false);
    setPhase((phase + 1) % PHASES.length);
  };
  const stopAuto = useCallback(() => setAuto(false), []);

  const active = PHASES[phase];
  const view = PHASES[shown];

  return (
    <div ref={root} className="hero" id="top">
      <span className="u-probe" />
      <Nav />
      <span className="hero__rule" />
      <SideField side="left" on={stage.field} />
      <SideField side="right" on={stage.field} />

      <main>
        <div className="hero__copy">
          <p className="badge">
            <img src={g2} alt="G2" />
            <Type cut="badge" caps>
              G2 Leader, Fall 2026
            </Type>
          </p>
          <Headline />
          <div className="cta">
            <a href="#demo" className="btn btn--cta">
              <ButtonText label="demo" />
              <span className="btn__arrow">
                <Icon name="chevron" size={16} />
              </span>
            </a>
            <a href="#start" className="cta__link">
              <Type cut="medium">Start using in 3 minutes</Type>
            </a>
          </div>
        </div>

        <div className="stage" data-phase={active.id}>
          <SideScanner side="left" shown={stage.field} scan={stage.scanLeft} onDone={() => reach('scanRight')} />
          <SideScanner side="right" shown={stage.field} scan={stage.scanRight} />
          <div className="scene" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
            <span className="u-probe" />
            <PhaseTabs phase={phase} auto={auto && stage.tour} paused={hover || touring || !inView} onSelect={select} onTimer={onTimer} />
            <div className="card" id="phase-panel" role="tabpanel" aria-labelledby={`tab-${active.id}`} data-net="card">
              <Dashboard phase={view} live={stage.live} onScan={() => setRun((r) => r + 1)} />
            </div>
            {!reduced && <PacketLayer phase={phase} on={stage.network} />}
            <LiveCard phase={view} live={stage.live} run={run} />
            <GuidedTour phase={view} ready={stage.tour} onOpen={stopAuto} onOpenChange={setTouring} />
          </div>
        </div>
      </main>
    </div>
  );
}
