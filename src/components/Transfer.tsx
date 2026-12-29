import { memo } from 'react';
import { CHARS, COLUMNS, EDGES, WALLS } from '../data/stream';

/** Dashes down the outer corners between two piles. They stay; the front corner is part of the pile artwork. */
export const Rails = memo(function Rails() {
  return (
    <div className="rails" aria-hidden="true">
      {['left', 'right'].map((side) => (
        <div key={side} className={`rail rail--${side}`}>
          <i />
        </div>
      ))}
    </div>
  );
});

/** Data running down the space between two piles: code on both walls. */
export const Transfer = memo(function Transfer() {
  return (
    <div className="transfer" aria-hidden="true">
      {WALLS.map((lines, w) => (
        <div key={w} className={`wall wall--${w ? 'right' : 'left'}`}>
          {Array.from({ length: COLUMNS }, (_, c) => (
            <div key={c} className="wall__column">
              <div className="wall__run" style={{ '--from': `${EDGES[(c + w * 2) % 5][0]}%`, '--to': `${EDGES[(c + w * 2) % 5][1]}%` } as React.CSSProperties}>
                <pre>{lines.map((l) => l.slice(c * CHARS, (c + 1) * CHARS)).join('\n')}</pre>
                <i style={{ left: `${18 + ((c * 37 + w * 23) % 60)}%`, top: `${22 + ((c * 29 + w * 17) % 45)}%` }} />
                <b style={{ left: `${10 + ((c * 53 + w * 31) % 70)}%`, top: `${25 + ((c * 41 + w * 13) % 45)}%` }} />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
});
