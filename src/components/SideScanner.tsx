import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { useLatest, useReducedMotion } from '../lib/hooks';

interface CodeLine { x: number; y: number; w: number; size: number; text: string; clip: number }
/** Code that scrolls up through a row of circles once the scan is finished. */
interface Flow {
  rings: number[];
  /** First baseline and line spacing; `slots` lines make one seamless loop. */
  y: number;
  pitch: number;
  slots: number;
  size: number;
  /** Width of one character. */
  char: number;
  /**
   * Lines that follow the ones revealed by the scan: slot, left edge, text. Leave the last slots
   * empty where the first line starts below the top of the circle, so the loop has no visible seam.
   */
  more: [number, number, string][];
}
interface ScannerArt {
  color: string;
  /** Left edge of the drawing in page coordinates (1920 wide artboard). */
  x0: number;
  hull: string[];
  hullClip: string;
  blobs: { x: number; y: number; d: string }[];
  dots: { cx: number; cy: number; r: number }[];
  box: { x: number; y: number; w: number; h: number; path: string };
  head: { x: number; y: number };
  rings: { x: number; y: number; d: string }[];
  code: CodeLine[];
  /** For each `clip` value: the circles the line shows through, and the flow it belongs to. */
  clips: { rings: number[]; flow: number }[];
  flows: Flow[];
}

const LONG =
  'M67 0C79.33 0 89.33 9.99 89.33 22.33C89.33 34.66 79.33 44.66 67 44.66C62.13 44.66 57.63 43.1 53.96 40.46C51.2 38.47 48.06 36.84 44.66 36.84C41.26 36.84 38.13 38.47 35.37 40.46C31.7 43.1 27.19 44.66 22.33 44.66C9.99 44.66 0 34.66 0 22.33C0 9.99 9.99 0 22.33 0C28.03 0 33.23 2.13 37.17 5.64C39.27 7.51 41.85 8.92 44.66 8.92C47.48 8.92 50.05 7.51 52.15 5.64C56.1 2.13 61.3 0 67 0Z';
const R_LONG =
  'M110.17 0C118.81 0 126.13 5.61 128.69 13.39C131.25 5.61 138.58 0 147.22 0C157.99 0 166.72 8.73 166.72 19.5C166.72 30.26 157.99 38.99 147.22 38.99C138.58 38.99 131.26 33.38 128.69 25.6C126.13 33.38 118.81 38.99 110.17 38.99L51.67 38.99C44.99 38.99 39.1 35.64 35.58 30.51C32.07 35.63 26.17 38.99 19.5 38.99C8.73 38.99 0 30.26 0 19.5C0 8.73 8.73 0 19.5 0C26.17 0 32.07 3.35 35.58 8.47C39.1 3.35 44.99 0 51.67 0L110.17 0ZM186.22 0C196.99 0 205.72 8.73 205.72 19.5C205.72 30.26 196.99 38.99 186.22 38.99C175.45 38.99 166.72 30.26 166.72 19.5C166.72 8.73 175.45 0 186.22 0Z';
const R_PAIR =
  'M58.5 0C69.26 0 77.99 8.73 77.99 19.5C77.99 30.26 69.26 38.99 58.5 38.99C54.25 38.99 50.31 37.63 47.11 35.33C44.7 33.59 41.96 32.17 38.99 32.17C36.02 32.17 33.29 33.59 30.88 35.33C27.68 37.63 23.74 38.99 19.5 38.99C8.73 38.99 0 30.26 0 19.5C0 8.73 8.73 0 19.5 0C24.47 0 29.01 1.86 32.45 4.93C34.29 6.56 36.54 7.79 38.99 7.79C41.45 7.79 43.7 6.56 45.53 4.93C48.98 1.86 53.52 0 58.5 0Z';
const R_CHAIN =
  'M147.22 0C155.36 0 162.34 4.99 165.26 12.08C168.18 4.99 175.15 0 183.3 0C194.07 0 202.8 8.73 202.8 19.5C202.8 30.26 194.07 38.99 183.3 38.99C175.15 38.99 168.18 34 165.26 26.91C162.34 34 155.36 38.99 147.22 38.99L88.72 38.99C82.04 38.99 76.15 35.64 72.63 30.51C69.12 35.63 63.23 38.99 56.55 38.99C47.91 38.99 40.58 33.38 38.02 25.59C35.46 33.37 28.13 38.99 19.5 38.99C8.73 38.99 0 30.26 0 19.5C0 8.73 8.73 0 19.5 0C28.13 0 35.46 5.61 38.02 13.4C40.58 5.61 47.91 0 56.55 0C63.23 0 69.12 3.35 72.63 8.47C76.15 3.35 82.04 0 88.72 0L147.22 0Z';

/** Geometry traced from the Figma frame (nodes 61968:32309 and 61968:28841). */
const ART: Record<'left' | 'right', ScannerArt> = {
  left: {
    color: '#f59d22',
    x0: 0,
    hull: [
      'M0 503.5H205C233.5 503.5 259.8 518.6 274.1 543.3L345 665',
      'M0 638H329',
      'M0 656.5H343',
      'M0 677H343',
      'M0 795H212.2C239.5 795 264.9 780.6 279.6 757.6L345 657',
      'M0 1137.5H700M0 1183.5H700M0 1229.5H700M0 1275.5H700',
    ],
    hullClip: 'M0 504H205C233.48 504 259.81 519.14 274.14 543.75L329 638H0Z',
    blobs: [
      {
        x: 160.92,
        y: 597.32,
        d: 'M126.18 0C135.5 0 143.49 5.71 146.84 13.83C150.18 5.71 158.17 0 167.5 0C179.83 0 189.83 9.99 189.83 22.33C189.83 34.66 179.83 44.66 167.5 44.66C158.17 44.66 150.18 38.94 146.84 30.82C143.49 38.94 135.51 44.66 126.18 44.66L59.18 44.66C51.53 44.66 44.78 40.81 40.75 34.95C36.73 40.81 29.98 44.66 22.33 44.66C9.99 44.66 0 34.66 0 22.33C0 9.99 9.99 0 22.33 0C29.98 0 36.73 3.84 40.75 9.71C44.78 3.84 51.53 0 59.18 0L126.18 0Z',
      },
      { x: 216.75, y: 504, d: LONG },
      { x: 239.09, y: 548.67, d: LONG },
      { x: 71.59, y: 597.32, d: LONG },
    ],
    dots: [
      { cx: 4.6, cy: 619.7, r: 22.3 },
      { cx: 49.3, cy: 619.7, r: 22.3 },
    ],
    box: { x: -14.4, y: 504, w: 254.3, h: 90.5, path: 'M-14.4 504H218.8A21 21 0 0 1 239.8 525V594.5H-14.4Z' },
    head: { x: 136, y: 484 },
    rings: [
      {
        x: -18.86,
        y: 504,
        d: 'M126.18 0C136.07 0 144.46 6.43 147.39 15.34C150.33 6.43 158.72 0 168.61 0C180.94 0 190.94 9.99 190.94 22.33C190.94 34.66 180.94 44.66 168.61 44.66C158.72 44.66 150.33 38.23 147.39 29.32C144.46 38.23 136.07 44.66 126.18 44.66L59.18 44.66C51.53 44.66 44.78 40.81 40.75 34.95C36.73 40.81 29.98 44.66 22.33 44.66C9.99 44.66 0 34.66 0 22.33C0 9.99 9.99 0 22.33 0C29.98 0 36.73 3.84 40.75 9.71C44.78 3.84 51.53 0 59.18 0L126.18 0Z',
      },
      {
        x: 172.08,
        y: 504,
        d: 'M22.34 0C34.67 0 44.67 9.99 44.67 22.33C44.67 34.66 34.67 44.66 22.34 44.66C10 44.66 0 34.66 0 22.33C0 9.99 10 0 22.34 0Z',
      },
      {
        x: 6.83,
        y: 548.67,
        d: 'M168.62 0C177.94 0 185.93 5.71 189.27 13.83C192.62 5.71 200.61 0 209.93 0C222.27 0 232.27 9.99 232.27 22.33C232.27 34.66 222.27 44.66 209.93 44.66C200.61 44.66 192.62 38.94 189.27 30.82C185.93 38.94 177.94 44.66 168.62 44.66L101.62 44.66C93.97 44.66 87.22 40.81 83.19 34.95C79.17 40.81 72.42 44.66 64.77 44.66C54.87 44.66 46.48 38.22 43.55 29.31C40.62 38.22 32.22 44.66 22.33 44.66C9.99 44.66 0 34.66 0 22.33C0 9.99 9.99 0 22.33 0C32.22 0 40.62 6.43 43.55 15.35C46.48 6.43 54.87 0 64.77 0C72.42 0 79.17 3.84 83.19 9.71C87.22 3.84 93.97 0 101.62 0L168.62 0Z',
      },
      {
        x: 216.75,
        y: 504,
        d: 'M22.33 0C9.99 0 0 9.99 0 22.33C0 34.66 9.99 44.66 22.33 44.66',
      },
    ],
    code: [
      { x: 14, y: 512, w: 197, size: 11.5, text: 'class GenerateDummyCode { pu', clip: 0 },
      { x: 0, y: 524, w: 216, size: 11.5, text: 'tring[] args) { String classN', clip: 0 },
      { x: 13, y: 535.7, w: 196, size: 11.5, text: 'newLine = "\\n"; String tab', clip: 0 },
      { x: 0, y: 547.4, w: 214, size: 11.5, text: 'ta = "public class " + ssName', clip: 0 },
      { x: 7, y: 566.6, w: 214, size: 10, text: 'lass="console-content" id="astraLogs">', clip: 1 },
      { x: 8, y: 576.6, w: 231, size: 10, text: 'v class="log-line">INITIALIZING SECURITY', clip: 1 },
      { x: 9, y: 586.6, w: 65, size: 10, text: 'ENT...</div>', clip: 1 },
      { x: 219, y: 526.4, w: 26, size: 10, text: 'NG</d', clip: 2 },
      { x: 219, y: 536.4, w: 26, size: 10, text: 'NG</d', clip: 2 },
    ],
    clips: [{ rings: [0, 1], flow: 0 }, { rings: [2], flow: 1 }, { rings: [3], flow: 2 }],
    flows: [
      {
        rings: [0, 1],
        y: 512,
        pitch: 11.8,
        slots: 12,
        size: 11.5,
        char: 7.1,
        more: [
          [4, 13, 'for (String arg : args) {'],
          [5, 27, 'out.append(tab + arg);'],
          [6, 27, 'out.append(newLine);'],
          [7, 13, '}'],
          [8, 0, 'String body = out.toString();'],
          [9, 13, 'if (body.isEmpty()) return;'],
          [10, 0, 'System.out.println(body);'],
          [11, 0, '}'],
        ],
      },
      {
        rings: [2],
        y: 566.6,
        pitch: 10,
        slots: 11,
        size: 10,
        char: 5.7,
        more: [
          [3, 7, '<div class="log-line">MAPPING ENDPOINTS'],
          [4, 8, '<span class="ok">186 FOUND</span>'],
          [5, 9, '</div>'],
          [6, 7, '<div class="log-line">CHECKING SESSIONS'],
          [7, 8, '<span class="ok">DONE</span></div>'],
          [8, 7, '<div class="log-line">TESTING INPUTS...'],
          [9, 9, '</div>'],
        ],
      },
      {
        rings: [3],
        y: 526.4,
        pitch: 10,
        slots: 8,
        size: 10,
        char: 5.4,
        more: [
          [2, 219, '</div'],
          [3, 219, 'OK</s'],
          [4, 219, 'TS</d'],
          [5, 219, '</div'],
        ],
      },
    ],
  },
  right: {
    color: '#0ad541',
    x0: 1575,
    hull: [
      'M1920 503.5H1715C1686.5 503.5 1660.2 518.6 1645.9 543.3L1575 657',
      'M1920 638H1591',
      'M1920 656.5H1577',
      'M1920 677H1577',
      'M1920 795H1707.8C1680.5 795 1655.1 780.6 1640.4 757.6L1575 657',
      'M1920 1137.5H1220M1920 1183.5H1220M1920 1229.5H1220M1920 1275.5H1220',
    ],
    hullClip: 'M1640.4 757.6L1588.5 676.5H1920.5V794.5H1707.8C1680.5 794.5 1655.1 780.6 1640.4 757.6Z',
    blobs: [
      { x: 1600, y: 677, d: R_LONG },
      { x: 1805.72, y: 677, d: R_PAIR },
      { x: 1623, y: 716, d: R_LONG },
      { x: 1756.97, y: 755, d: R_LONG },
      { x: 1678.98, y: 755, d: R_PAIR },
    ],
    dots: [
      { cx: 1620.5, cy: 774.5, r: 19.5 },
      { cx: 1659.5, cy: 774.5, r: 19.5 },
      { cx: 1903.5, cy: 696.5, r: 19.5 },
      { cx: 1922.5, cy: 735.5, r: 19.5 },
    ],
    box: { x: 1716, y: 716, w: 188, h: 79, path: 'M1716 716H1904V795H1716Z' },
    head: { x: 1716, y: 696 },
    rings: [
      { x: 1622.43, y: 716, d: R_CHAIN },
      { x: 1825.22, y: 716, d: R_PAIR },
      { x: 1756.97, y: 755, d: R_CHAIN },
      { x: 1678.98, y: 755, d: R_PAIR },
    ],
    code: [
      { x: 1729, y: 723.4, w: 35, size: 10, text: '</div>', clip: 0 },
      { x: 1764, y: 747, w: 24, size: 10, text: '<div', clip: 0 },
      { x: 1810, y: 747, w: 94, size: 10, text: 'class="console-con', clip: 1 },
      { x: 1719, y: 758.8, w: 66, size: 10, text: 'id="astraLogs">', clip: 3 },
      { x: 1746, y: 771, w: 158, size: 10, text: '<div class="log-line">INITIAL', clip: 2 },
      { x: 1718, y: 783, w: 164, size: 10, text: 'SECURITY ENVIRONMENT...</div>', clip: 2 },
      { x: 1729, y: 794.6, w: 35, size: 10, text: '</div>', clip: 3 },
    ],
    clips: [{ rings: [0, 1], flow: 0 }, { rings: [1], flow: 0 }, { rings: [2], flow: 1 }, { rings: [3], flow: 1 }],
    flows: [
      {
        rings: [0, 1],
        y: 723.4,
        pitch: 11.8,
        slots: 10,
        size: 10,
        char: 5.6,
        more: [
          [3, 1729, '<div class="log-line">REPLAYING'],
          [4, 1719, 'FINDINGS...</div>'],
          [5, 1746, '<span class="ok">CONFIRMED'],
          [6, 1719, '</span>'],
          [7, 1729, '<div class="log-line">CLOSING'],
          [8, 1719, 'SESSION...</div>'],
          [9, 1764, '<section id="report">'],
        ],
      },
      {
        rings: [2, 3],
        y: 758.8,
        pitch: 11.95,
        slots: 10,
        size: 10,
        char: 5.6,
        more: [
          [4, 1746, '<div class="log-line">LOADING'],
          [5, 1718, 'TEST CASES...</div>'],
          [6, 1746, '<span class="ok">READY</span>'],
          [7, 1729, '</div>'],
          [8, 1746, '<div class="log-line">CHECKS'],
          [9, 1718, 'PASSED</div>'],
        ],
      },
    ],
  },
};

/** Design pixels per second. */
const SCROLL_SPEED = 10;

interface Props {
  side: 'left' | 'right';
  /** Fades in the dashed hull and grey pattern. */
  shown: boolean;
  /** Starts the scan. */
  scan: boolean;
  onDone?: () => void;
}

export function SideScanner({ side, shown, scan, onDone }: Props) {
  const art = ART[side];
  const ref = useRef<SVGSVGElement>(null);
  const done = useLatest(onDone);
  const reduced = useReducedMotion();
  const { box, head } = art;
  const id = (name: string) => `scan-${side}-${name}`;

  // Everything starts hidden: only the empty grey panel is visible until the scanner enters.
  useEffect(() => {
    if (reduced || !scan) return;
    const svg = ref.current!;
    const q = gsap.utils.selector(svg);
    const span = box.w + 40;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: () => done.current?.() });
      const ease = 'power2.inOut';
      const enter = side === 'left' ? -span : span;
      tl.set(q('.scan-head, .scan-beam'), { autoAlpha: 1 })
        // The head slides in along the top edge with its beam and wipes the grey panel clear.
        .fromTo(q('.scan-head'), { x: side === 'left' ? -230 : 200 }, { x: side === 'left' ? 20 : 0, duration: 0.95, ease }, 0)
        .to(q('.scan-head'), { x: 0, duration: 0.5, ease: 'power2.out' }, 0.95)
        .fromTo(q('.scan-beam'), { x: side === 'left' ? 0 : span }, { x: side === 'left' ? span : 0, duration: 0.95, ease }, 0)
        .to(q('.scan-beam'), { autoAlpha: 0, duration: 0.25 }, 0.9)
        .fromTo(q('.scan-wipe'), { x: 0 }, { x: -enter, duration: 0.95, ease }, 0)
        // Outline and circles draw themselves behind the beam.
        .fromTo(q('.scan-outline'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.5, ease }, 0.3)
        .fromTo(q('.scan-ring'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.05, ease, stagger: 0.12 }, 0.45)
        .fromTo(q('.scan-code'), { attr: { width: 0 } }, { attr: { width: 270 }, duration: 0.55, ease: 'none', stagger: 0.12 }, 0.5)
        .fromTo(q('.scan-lens'), { fillOpacity: 0 }, { fillOpacity: 0.22, duration: 0.18, stagger: 0.1, yoyo: true, repeat: 1 }, 1.2);

      // The scan runs once. After it, the code keeps scrolling up behind the circles.
      const end = tl.duration();
      const scroll = gsap.timeline({ paused: true });
      art.flows.forEach((f, i) => {
        const loop = f.slots * f.pitch;
        scroll.to(q(`.scan-flow-${i}`), { y: -loop, duration: loop / SCROLL_SPEED, ease: 'none', repeat: -1 }, 0);
      });
      gsap.fromTo(q('.scan-more'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, delay: end });
      gsap.fromTo(
        scroll,
        { timeScale: 0.05 },
        { timeScale: 1, duration: 1.2, ease: 'power1.in', delay: end, immediateRender: false, onStart: () => void scroll.play() },
      );
      gsap.to(q('.scan-eye'), { fillOpacity: 0.35, duration: 0.6, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: 0.3 });
    }, svg);
    return () => ctx.revert();
  }, [scan, side, reduced, box.w, art, done]);

  const settled = reduced;

  return (
    <svg
      ref={ref}
      className={`side-art side-art--${side}${shown || settled ? ' is-on' : ''}${settled ? ' is-settled' : ''}`}
      viewBox={`${art.x0} 480 345 800`}
      style={{ '--scan': art.color } as React.CSSProperties}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={id('hull')}>
          <path d={art.hullClip} />
        </clipPath>
        <clipPath id={id('box')}>
          <path d={box.path} />
        </clipPath>
        <linearGradient id={id('beam')} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={art.color} stopOpacity={side === 'left' ? 0 : 0.5} />
          <stop offset="1" stopColor={art.color} stopOpacity={side === 'left' ? 0.5 : 0} />
        </linearGradient>
        {art.rings.map((r, i) => (
          <clipPath key={i} id={id(`ring${i}`)}>
            <path d={i === 3 && side === 'left' ? 'M22.33 0C9.99 0 0 9.99 0 22.33C0 34.66 9.99 44.66 22.33 44.66Z' : r.d} transform={`translate(${r.x} ${r.y})`} />
          </clipPath>
        ))}
        {art.code.map((c, i) => (
          <clipPath key={i} id={id(`line${i}`)}>
            <rect className="scan-code" x={c.x - 2} y={c.y - 11} width={settled ? 270 : 0} height={15} />
          </clipPath>
        ))}
      </defs>

      {art.hull.map((d) => (
        <path key={d} className="hull" d={d} />
      ))}
      <g clipPath={`url(#${id('hull')})`} className="blobs">
        {art.blobs.map((b, i) => (
          <path key={i} d={b.d} transform={`translate(${b.x} ${b.y})`} style={{ '--i': i } as React.CSSProperties} />
        ))}
        {art.dots.map((d, i) => (
          <circle key={i} {...d} style={{ '--i': i + art.blobs.length } as React.CSSProperties} />
        ))}
      </g>

      <path d={box.path} fill="#fff" />
      <g clipPath={`url(#${id('box')})`}>
        {art.rings.map((r, i) => (
          <path key={i} className="scan-lens" d={r.d} transform={`translate(${r.x} ${r.y})`} fill={art.color} fillOpacity={0} />
        ))}
        {art.flows.map((flow, f) => {
          const loop = flow.slots * flow.pitch;
          return flow.rings.map((ring) => {
            const scanned = art.code.map((c, i) => ({ c, i })).filter(({ c }) => art.clips[c.clip].flow === f && art.clips[c.clip].rings.includes(ring));
            return (
              // The circle stays put as a window; the code moves behind it.
              <g key={`${f}-${ring}`} clipPath={`url(#${id(`ring${ring}`)})`}>
                <g className={`scan-flow-${f}`}>
                  {scanned.map(({ c, i }) => (
                    <text key={i} x={c.x} y={c.y} fontSize={c.size} textLength={c.w} lengthAdjust="spacing" clipPath={`url(#${id(`line${i}`)})`}>
                      {c.text}
                    </text>
                  ))}
                  {!settled && (
                    <g className="scan-more">
                      {[0, loop].map((dy) =>
                        flow.more.map(([slot, x, text]) => (
                          <text key={`${dy}-${slot}`} x={x} y={flow.y + slot * flow.pitch + dy} fontSize={flow.size} textLength={text.length * flow.char} lengthAdjust="spacing">
                            {text}
                          </text>
                        )),
                      )}
                      {scanned.map(({ c, i }) => (
                        <text key={i} x={c.x} y={c.y + loop} fontSize={c.size} textLength={c.w} lengthAdjust="spacing">
                          {c.text}
                        </text>
                      ))}
                    </g>
                  )}
                </g>
              </g>
            );
          });
        })}
        {art.rings.map((r, i) => (
          <path key={i} className="scan-ring" pathLength={1} d={r.d} transform={`translate(${r.x} ${r.y})`} />
        ))}
        {!settled && (
          <g className="scan-wipe">
            <rect x={box.x - 2} y={box.y - 1} width={box.w + 4} height={box.h + 2} fill="#f0f0f0" />
          </g>
        )}
        <rect className="scan-beam" x={side === 'left' ? box.x - 40 : box.x - 38} y={box.y} width={40} height={box.h} fill={`url(#${id('beam')})`} />
      </g>
      <path className="scan-outline" pathLength={1} d={box.path} />
      <g className="scan-head">
        <rect x={head.x} y={head.y} width={84} height={20} fill={art.color} />
        <circle className="scan-eye" cx={head.x + 11} cy={head.y + 10} r={7} />
        <rect x={head.x + 20} y={head.y + 3} width={44} height={14} rx={7} fill="#fff" />
        <circle className="scan-eye" cx={head.x + 73} cy={head.y + 10} r={7} />
      </g>
    </svg>
  );
}
