import type { ReactNode } from 'react';
import type { StageId } from '../data/stages';
import { StageGhost } from './StageContent';

interface Props {
  id: StageId;
  index: number;
  title: string;
  lead: string;
  aside: string;
  /** Where the layer sits in the stack and how far below the next one is, in design pixels. */
  at: number;
  gap: number;
  state: 'idle' | 'live' | 'done';
  focused: boolean;
  onJump: () => void;
  children: ReactNode;
}

const BITS = [0, 1, 2, 3];

/** One slab of the stack: a 440 x 440 plane in the design's isometric projection, 24 deep. */
export function Tier({ id, index, title, lead, aside, at, gap, state, focused, onJump, children }: Props) {
  return (
    <article
      className={`tier tier--${id} is-${state}${focused ? ' is-focused' : ''}`}
      style={{ '--at': at, '--gap': gap, zIndex: 4 - index } as React.CSSProperties}
      data-tier={index}
    >
      <div className="tier__caption">
        <h3>
          <button type="button" onClick={onJump} aria-current={focused ? 'step' : undefined}>
            {title}
          </button>
        </h3>
        <div className="tier__aside">
          <div>
            <p className="tier__say">{lead}</p>
            <p>{aside}</p>
          </div>
        </div>
      </div>

      <div className="tier__iso" aria-hidden="true">
        <svg className="tier__slab" viewBox="0 0 762 464">
          <defs>
            <linearGradient id={`edge-${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="440" y2="440">
              <stop className="edge-a" offset=".5" />
              <stop className="edge-b" offset=".5" />
            </linearGradient>
          </defs>
          <g transform="matrix(.866025 -.5 .866025 .5 0 220)">
            <path
              className="tier__edge"
              fill={`url(#edge-${id})`}
              d="M4.1 4.1L-19.9 28.1A14 14 0 0 0 -24 38V450A14 14 0 0 0 -10 464H402A14 14 0 0 0 411.9 459.9L435.9 435.9Z"
            />
            <path className="tier__crease" d="M0 426L-24 450M14 440L-10 464" />
            <rect className="tier__top" x=".5" y=".5" width="439" height="439" rx="14" />
            <rect className="tier__pulse" x="1.5" y="1.5" width="437" height="437" rx="13" />
            {[[20, 20], [420, 20], [420, 420], [20, 420]].map(([x, y]) => (
              <circle key={`${x}-${y}`} className="tier__screw" cx={x} cy={y} r="5.5" />
            ))}
          </g>
        </svg>
        <div className="tier__plane">
          <StageGhost id={id} />
          <p className="tier__title" data-title>
            {title}
          </p>
          <p className="tier__lead" data-lead>
            {lead}
          </p>
          {children}
        </div>
        {index < 3 && (
          <div className="tier__rails">
            {['left', 'front', 'right'].map((side) => (
              <span key={side} className={`rail rail--${side}`}>
                <span className="rail__line" />
                {BITS.map((b) => (
                  <span key={b} className="rail__bit" />
                ))}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
