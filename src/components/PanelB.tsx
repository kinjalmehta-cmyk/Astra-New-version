import type { PhaseId } from '../data/phases';

/** Grid lines measured from the design, relative to the 353 x 349 panel. */
const ROWS = [94.8, 137.8, 181.8, 224.8, 267.8, 311.3];
const GRADES = ['A+', 'A', 'B', 'C', 'D', 'E'];

const LINES: Record<'discover' | 'fix', { points: [number, number][]; color: string }> = {
  discover: { points: [[60.8, 202.5], [328.7, 225.4]], color: '#55b8ff' },
  fix: { points: [[60.8, 267.8], [104, 238], [160, 224.8], [230, 196], [328.7, 181.8]], color: '#3076f8' },
};

const PATH = ['Public login', 'Weak token', 'IDOR', 'Admin API', 'Order data', 'Proof saved'];
const CHECKS: { name: string; tone: 'ok' | 'urgent' | 'no'; status: string }[] = [
  { name: 'SQL injection', tone: 'urgent', status: 'Real, urgent' },
  { name: 'IDOR', tone: 'ok', status: 'Real' },
  { name: 'Open redirect', tone: 'no', status: 'False positive' },
  { name: 'SSRF', tone: 'ok', status: 'Real' },
  { name: 'Stored XSS', tone: 'ok', status: 'Real' },
  { name: 'Clickjacking', tone: 'no', status: 'False positive' },
];

const delay = (s: number) => ({ '--d': `${s}s` }) as React.CSSProperties;

function Grade({ phase }: { phase: 'discover' | 'fix' }) {
  const { points, color } = LINES[phase];
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
  const first = points[0];
  const last = points[points.length - 1];
  return (
    <g>
      <path className="b-area" d={`${d}L${last[0]} 310H${first[0]}Z`} fill={`url(#grade-${phase})`} />
      <path className="b-line" d={d} pathLength={1} stroke={color} />
      {[first, last].map(([x, y], i) => (
        <circle key={i} className="b-dot" cx={x} cy={y} r={3.6} stroke={color} style={delay(0.2 + i * 0.8)} />
      ))}
      <defs>
        <linearGradient id={`grade-${phase}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".36" />
          <stop offset="1" stopColor={color} stopOpacity=".03" />
        </linearGradient>
      </defs>
    </g>
  );
}

/** The six dotted rows stay put; what is plotted on them changes with the phase. */
export function PanelB({ phase }: { phase: PhaseId }) {
  const chart = phase === 'discover' || phase === 'fix';
  return (
    <svg className="panel-b" viewBox="0 0 353 349" aria-hidden="true">
      <g className={chart ? 'b-axis is-on' : 'b-axis'}>
        {GRADES.map((g, i) => (
          <text key={g} x={24} y={ROWS[i] + 4.5} textAnchor="middle">
            {g}
          </text>
        ))}
      </g>
      {ROWS.map((y) => (
        <path key={y} className="b-row" d={`M${chart ? 46.3 : 20} ${y}H333.3`} />
      ))}
      {chart && <Grade key={phase} phase={phase} />}
      {phase === 'exploit' && (
        <g key="exploit">
          <path className="b-line b-line--chain" d={`M27 ${ROWS[0] - 16}V${ROWS[5] - 16}`} pathLength={1} />
          {PATH.map((name, i) => (
            <g key={name} className="b-step" style={delay(0.15 + i * 0.22)}>
              <rect className="b-node" x={21} y={ROWS[i] - 22} width={12} height={12} />
              <text x={44} y={ROWS[i] - 11.5}>
                {name}
              </text>
            </g>
          ))}
        </g>
      )}
      {phase === 'validate' && (
        <g key="validate">
          {CHECKS.map((c, i) => (
            <g key={c.name} className={`b-step b-step--${c.tone}`} style={delay(0.15 + i * 0.2)}>
              <rect className="b-box" x={20} y={ROWS[i] - 24} width={15} height={15} rx={2} />
              <path className="b-mark" d={c.tone === 'no' ? `M24 ${ROWS[i] - 20}l7 7m0 -7l-7 7` : `M23.5 ${ROWS[i] - 16.5}l3 3l5.5 -6`} pathLength={1} />
              <text x={44} y={ROWS[i] - 11.5}>
                {c.name}
              </text>
              <text className="b-status" x={333} y={ROWS[i] - 11.5} textAnchor="end">
                {c.status}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
