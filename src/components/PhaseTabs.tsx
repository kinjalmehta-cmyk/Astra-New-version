import { useRef } from 'react';
import { PHASES } from '../data/phases';
import { Icon } from './Icon';
import { Type } from './Type';

interface Props {
  phase: number;
  /** Shows the timer line and moves on when it runs out. */
  auto: boolean;
  paused: boolean;
  onSelect: (index: number) => void;
  onTimer: () => void;
}

export function PhaseTabs({ phase, auto, paused, onSelect, onTimer }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (index: number) => {
    const next = (index + PHASES.length) % PHASES.length;
    refs.current[next]?.focus();
    onSelect(next);
  };
  return (
    <div className="tabs" role="tablist" aria-label="Pentest phases">
      {PHASES.map((p, i) => (
        <button
          key={p.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="tab"
          id={`tab-${p.id}`}
          aria-selected={i === phase}
          aria-controls="phase-panel"
          tabIndex={i === phase ? 0 : -1}
          className="tab"
          data-tab={p.id}
          data-reveal="tab"
          onClick={() => onSelect(i)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') move(i + 1);
            else if (e.key === 'ArrowLeft') move(i - 1);
            else if (e.key === 'Home') move(0);
            else if (e.key === 'End') move(PHASES.length - 1);
            else return;
            e.preventDefault();
          }}
        >
          <Icon name={p.icon} size={20} />
          <Type cut="caps" caps>
            {p.label}
          </Type>
          {auto && i === phase && <span className={paused ? 'tab__timer is-paused' : 'tab__timer'} onAnimationEnd={onTimer} />}
        </button>
      ))}
    </div>
  );
}
