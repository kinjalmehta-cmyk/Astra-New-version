import { HEADLINE_WORDS } from '../data/headline';
import { HAS_HEADLINE_FONT } from '../lib/headlineFont';

const LINE = 70.4;
/** Top of the text box relative to the outlines, from the Figma export. */
const TOP = -12.6;
/** Left edge of each gold word inside the "#1 pentest" gradient box. */
const GOLD_OFFSET = [1.27, 78.6];
/** With the Season Mix files present the words are live text: their widths at 64px, and the baseline. */
const LIVE_WIDTHS = [64.45, 214.98, 244.54, 80.13, 359.42, 43.78, 182.4, 88, 244.35, 54.66, 246.98, 188.03];
const BASELINE = 45.67;

/**
 * The headline is set in Season Mix when its files are there (lib/headlineFont.ts), otherwise it
 * ships as outlines exported from the design. The real text stays in the heading for search engines and screen readers.
 */
export function Headline() {
  return (
    <h1 className={HAS_HEADLINE_FONT ? 'headline headline--live' : 'headline'}>
      <span className="sr-only">{HEADLINE_WORDS.map((w) => w.text).join(' ')}</span>
      <span className="headline__words" aria-hidden="true">
        {HEADLINE_WORDS.map((word, i) => {
          const gold = i < 2;
          const o = GOLD_OFFSET[i];
          const width = HAS_HEADLINE_FONT ? LIVE_WIDTHS[i] : word.w;
          const draw = (fill: string) => (HAS_HEADLINE_FONT ? <text y={BASELINE} fill={fill}>{word.text}</text> : <path d={word.d} fill={fill} />);
          return (
            <span key={i} className={gold ? 'word word--gold' : 'word'} data-word style={{ width: `calc(${width} * var(--h))` }}>
              <svg viewBox={`0 ${TOP} ${width} ${LINE}`}>
                {gold && (
                  <defs>
                    <linearGradient id={`gold-${i}`} gradientUnits="userSpaceOnUse" x1={70.1 - o} y1={-68.6} x2={215.9 - o} y2={113.8}>
                      <stop offset=".371" stopColor="#fab42a" />
                      <stop offset=".74" stopColor="#f48c1b" />
                      <stop offset=".895" stopColor="#ffe7da" />
                    </linearGradient>
                    <linearGradient id={`shine-${i}`} data-shine={o} gradientUnits="userSpaceOnUse" x1={-200} y1={0} x2={-100} y2={26}>
                      <stop offset="0" stopColor="#fff" stopOpacity="0" />
                      <stop offset=".5" stopColor="#fffbe6" />
                      <stop offset="1" stopColor="#fff" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                )}
                {draw(gold ? `url(#gold-${i})` : '#000')}
                {gold && draw(`url(#shine-${i})`)}
              </svg>
            </span>
          );
        })}
        <span className="headline__caret" data-caret />
      </span>
    </h1>
  );
}
