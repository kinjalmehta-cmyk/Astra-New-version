import { memo } from 'react';
import type { StageId } from '../data/stages';

/** The Astra scanner: a lit sheet lying on the pile with the "a" tile riding its leading edge. */
function Scanner() {
  return (
    <div className="scan">
      <div className="scan__face">
        <i className="scan__sheet" />
      </div>
      <div className="scan__rig">
        <div className="scan__tile">
          <svg className="scan__body" viewBox="0 0 96 82">
            <defs>
              <linearGradient id="scan-body" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#a4beff" />
                <stop offset="1" stopColor="#89aaff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M3 54V26.5L50 3L92.5 26.5V54L46 78.5L3 54Z" fill="url(#scan-body)" />
          </svg>
          <span className="scan__top">
            <span>
              <i className="mark" />
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

/** One pile, drawn from its Figma artwork. Never moves; only its sides turn blue while it is the active one. */
export const Pile = memo(function Pile({ id, art, label }: { id: StageId; art: string; label: string }) {
  return (
    <div className={`pile pile--${id}`} role="img" aria-label={label}>
      <div className="pile__art" dangerouslySetInnerHTML={{ __html: art }} />
      {(id === 'broad' || id === 'again') && <Scanner />}
    </div>
  );
});
