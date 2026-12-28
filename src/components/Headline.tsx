import { HEADLINE_WORDS } from '../data/headline';

const LINE = 70.4;
/** Top of the text box relative to the outlines, from the Figma export. */
const TOP = -12.6;
/** Left edge of each gold word inside the "#1 pentest" gradient box. */
const GOLD_OFFSET = [1.27, 78.6];

/**
 * The headline is set in Regesto Grotesk, which is a licensed font, so it ships as outlines
 * exported from the design. The real text stays in the heading for search engines and screen readers.
 */
export function Headline() {
  return (
    <h1 className="headline">
      <span className="sr-only">{HEADLINE_WORDS.map((w) => w.text).join(' ')}</span>
      <span className="headline__words" aria-hidden="true">
        {HEADLINE_WORDS.map((word, i) => {
          const gold = i < 2;
          const o = GOLD_OFFSET[i];
          return (
            <span key={i} className={gold ? 'word word--gold' : 'word'} data-word style={{ width: `calc(${word.w} * var(--h))` }}>
              <svg viewBox={`0 ${TOP} ${word.w} ${LINE}`}>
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
                <path d={word.d} fill={gold ? `url(#gold-${i})` : '#000'} />
                {gold && <path d={word.d} fill={`url(#shine-${i})`} />}
              </svg>
            </span>
          );
        })}
        <span className="headline__caret" data-caret />
      </span>
    </h1>
  );
}
