import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Phase, Slot } from '../data/phases';
import pointer from '../assets/pointer.svg';
import { Type } from './Type';

interface Box { x: number; y: number; w: number; h: number }
interface Layout { u: number; w: number; bottom: number; ring: Box; tip: { x: number; y: number } }

/** Where the pointer rests on each element, in design pixels from its top-left corner. */
const REST: Record<Slot, (b: Box, u: number) => { x: number; y: number }> = {
  m1: (b, u) => ({ x: b.x + 135 * u, y: b.y + b.h - 17 * u }),
  m2: (b, u) => ({ x: b.x + 135 * u, y: b.y + b.h - 17 * u }),
  m3: (b, u) => ({ x: b.x + 60 * u, y: b.y + b.h - 17 * u }),
  a: (b, u) => ({ x: b.x + 218 * u, y: b.y + 120 * u }),
  b: (b, u) => ({ x: b.x + 104 * u, y: b.y + 176 * u }),
  c: (b, u) => ({ x: b.x + 230 * u, y: b.y + 34 * u }),
  d: (b, u) => ({ x: b.x + 150 * u, y: b.y + 56 * u }),
  live: (b, u) => ({ x: b.x + 250 * u, y: b.y + 60 * u }),
};

interface Props { phase: Phase; ready: boolean; onOpen: () => void; onOpenChange: (open: boolean) => void }

/** The arrow from the design, turned into a guide: it moves to each key element and explains it. */
export function GuidedTour({ phase, ready, onOpen, onOpenChange }: Props) {
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [pop, setPop] = useState<{ x: number; y: number; above: boolean } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const current = phase.tour[step];

  useEffect(() => onOpenChange(open), [open, onOpenChange]);

  // A new phase has its own walkthrough: go back to its first stop.
  useEffect(() => {
    setStep(0);
    setOpen(false);
    setClosing(false);
  }, [phase]);

  const measure = useCallback(() => {
    const scene = root.current!.parentElement!;
    const el = scene.querySelector<HTMLElement>(`[data-slot="${current.slot}"]`);
    const card = scene.querySelector<HTMLElement>('[data-net="card"]')!;
    const u = scene.querySelector<HTMLElement>('.u-probe')!.offsetWidth / 100;
    if (!el) return;
    const o = scene.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const box = { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
    const bottom = c.bottom - o.top;
    const ring = { ...box, h: Math.min(box.h, bottom - box.y - 4 * u) };
    setLayout({ u, w: o.width, bottom, ring, tip: REST[current.slot](box, u) });
  }, [current.slot]);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root.current!.parentElement!);
    return () => ro.disconnect();
  }, [measure, ready]);

  useLayoutEffect(() => {
    if (!open || !layout || !popRef.current) return;
    const { offsetWidth: w, offsetHeight: h } = popRef.current;
    const { tip, u, ring } = layout;
    // The live card is what the last stop explains, so sit beside it rather than on top of it.
    if (current.slot === 'live' && ring.x > w + 16 * u) {
      setPop({ x: ring.x - w - 16 * u, y: ring.y, above: false });
      return;
    }
    const x = Math.max(0, Math.min(tip.x + 24 * u, layout.w - w));
    const below = tip.y + 46 * u;
    const above = below + h > layout.bottom - 8 * u;
    setPop({ x, y: above ? tip.y - h - 12 * u : below, above });
  }, [open, layout, step, current.slot]);

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 220);
    button.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!open) return;
    popRef.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close();
    const outside = (e: PointerEvent) => !root.current!.contains(e.target as Node) && close();
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', outside);
    };
  }, [open, close]);

  const show = () => {
    onOpen();
    if (open) close();
    else setOpen(true);
  };
  const last = step === phase.tour.length - 1;
  const popId = 'tour-popup';

  return (
    <div ref={root} className={ready && layout ? 'tour is-ready' : 'tour'}>
      {layout && (
        <>
          <div
            className={open ? 'tour__ring is-open' : 'tour__ring'}
            style={{ transform: `translate(${layout.ring.x}px, ${layout.ring.y}px)`, width: layout.ring.w, height: layout.ring.h }}
            onClick={show}
          />
          <button
            ref={button}
            type="button"
            className="tour__pointer"
            style={{ transform: `translate(${layout.tip.x}px, ${layout.tip.y}px)` }}
            aria-expanded={open}
            aria-controls={open ? popId : undefined}
            aria-label={`Guide: what ${phase.label} does`}
            onClick={show}
          >
            <img src={pointer} alt="" />
          </button>
          {open && (
            <div
              ref={popRef}
              id={popId}
              role="dialog"
              aria-label={current.title}
              tabIndex={-1}
              className={`tour__pop${closing ? ' is-closing' : ''}${pop?.above ? ' is-above' : ''}`}
              style={{ left: pop?.x ?? 0, top: pop?.y ?? 0, visibility: pop ? 'visible' : 'hidden' }}
            >
              <div key={step} className="tour__text">
                <span className="tour__phase">{phase.label}</span>
                <h3>
                  <Type cut="season">{current.title}</Type>
                </h3>
                <p>{current.body}</p>
              </div>
              <footer>
                <span className="tour__dots" aria-label={`Step ${step + 1} of ${phase.tour.length}`} role="img">
                  {phase.tour.map((t, i) => (
                    <i key={t.title} className={i === step ? 'is-on' : ''} />
                  ))}
                </span>
                {step > 0 && (
                  <button type="button" className="tour__link" onClick={() => setStep(step - 1)}>
                    Back
                  </button>
                )}
                <button type="button" className="tour__next" onClick={() => (last ? close() : setStep(step + 1))}>
                  {last ? 'Got it' : 'Next'}
                </button>
              </footer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
