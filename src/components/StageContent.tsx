import { ASSETS, DEEP_CARDS, DEEP_STATEMENT, RELEASES, SURFACE, VERDICTS, type StageId } from '../data/stages';
import { BAND, TILE, bandColumns } from '../lib/tiles';
import { Flip } from './Flip';
import { Glyph } from './Glyph';
import { Icon } from './Icon';
import { Num } from './Num';

interface Props { live: boolean; still: boolean }

/** `data-at` is how far down the layer an element sits, so the scanner knows when it passes. */
function Broad({ live, still }: Props) {
  return (
    <>
      <div className="surface">
        <header data-i data-at={0.32}>
          <b>Attack surface</b>
          <Flip still={still} className="surface__status" from={<em>Discovering</em>} to={<em className="is-ok">Mapped</em>} />
        </header>
        <dl>
          {SURFACE.map((s) => (
            <div key={s.label} data-i data-at={0.46}>
              <Icon name={s.icon} size={18} />
              <dd>
                <Num value={s.value} live={live} />
              </dd>
              <dt>{s.label}</dt>
            </div>
          ))}
        </dl>
        <ul>
          {ASSETS.map((a, i) => (
            <li key={a.host} data-i data-at={0.63 + i * 0.075}>
              <i />
              <b>{a.host}</b>
              <span>{a.kind}</span>
              <Flip still={still} from={<em>Scanning</em>} to={<em className="is-found">{a.found}</em>} />
            </li>
          ))}
        </ul>
        <footer data-i data-at={0.88}>
          <span>Coverage</span>
          <span className="surface__cover">
            {Array.from({ length: 34 }, (_, i) => (
              <i key={i} />
            ))}
          </span>
        </footer>
      </div>
      <div className="scan">
        <span className="scan__light" />
      </div>
      <span className="scan__run">
        <span className="scan__tile">
          <span className="mark" />
        </span>
      </span>
    </>
  );
}

function Deep() {
  return (
    <>
      <svg className="chain" viewBox="0 0 440 440">
        <path d="M212 173H228" pathLength={1} />
        <path d="M320 222V233H120V244" pathLength={1} />
        <path d="M212 293H228" pathLength={1} />
        {[[212, 173], [228, 173], [320, 222], [120, 244], [212, 293], [228, 293]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={3.4} />
        ))}
        <g className="chain__cut">
          <circle cx={220} cy={293} r={9} />
          <path d="M216.5 289.5l7 7M223.5 289.5l-7 7" />
        </g>
      </svg>
      <div className="deep">
        {DEEP_CARDS.map((c, i) => (
          <article key={c.title} data-i className={i === 3 ? 'probe probe--main' : 'probe'}>
            <header>
              <span className="probe__icon">
                <Icon name={c.icon} size={16} />
              </span>
              <em>{c.meta}</em>
            </header>
            <b>{c.title}</b>
            <p>{c.note}</p>
            <span className="probe__level">
              <i style={{ width: `${c.level * 100}%` }} />
            </span>
          </article>
        ))}
      </div>
      <p className="deep__say">
        <Glyph name="link" size={20} />
        {DEEP_STATEMENT}
      </p>
    </>
  );
}

const TILES = RELEASES.map((_, r) => bandColumns(r));

function Again({ still }: Props) {
  const width = TILE.cols * TILE.pitch;
  return (
    <div className="retest">
      <svg className="tiles" viewBox="0 0 392 290">
        <defs>
          <linearGradient id="tiles-beam" x1="0" x2="1">
            <stop offset="0" stopColor="#bcd3ff" stopOpacity="0" />
            <stop offset=".92" stopColor="#dbe7ff" stopOpacity=".75" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
        </defs>
        {TILES.map((cols, r) => {
          const y = BAND.y + r * BAND.pitch;
          return (
            <g key={r} data-band={r}>
              <path className="tiles__wire" d={`M136 ${y + 35}H${BAND.x - 5}`} />
              {cols.map((col, c) => (
                <g key={c}>
                  {col.map((t, i) => (
                    <rect key={i} className="tiles__base" x={t.x} y={t.y} width={TILE.size} height={TILE.size} rx={2.5} />
                  ))}
                  <g className="tiles__col">
                    {col.map((t, i) => (
                      <rect key={i} x={t.x} y={t.y} width={TILE.size} height={TILE.size} rx={2.5} fillOpacity={t.shade} />
                    ))}
                  </g>
                  <g className="tiles__flash" opacity={0}>
                    {col.filter((t) => t.blink).map((t) => (
                      <rect key={t.y} x={t.x} y={t.y} width={TILE.size} height={TILE.size} rx={2.5} />
                    ))}
                  </g>
                </g>
              ))}
              {r > 0 &&
                cols.flat().filter((t) => t.bad).map((t) => (
                  <g key={`${t.x}-${t.y}`}>
                    <rect className="tiles__bad" x={t.x} y={t.y} width={TILE.size} height={TILE.size} rx={2.5} />
                    {r === 2 && <rect className="tiles__good" x={t.x} y={t.y} width={TILE.size} height={TILE.size} rx={2.5} />}
                    <rect className={`tiles__ring tiles__ring--${r}`} x={t.x - 2} y={t.y - 2} width={TILE.size + 4} height={TILE.size + 4} rx={4} opacity={0} />
                  </g>
                ))}
              <svg x={BAND.x - 3} y={y - 4} width={width + 2} height={TILE.rows * TILE.pitch + 5}>
                <rect className="tiles__beam" width={34} height="100%" fill="url(#tiles-beam)" opacity={0} />
              </svg>
            </g>
          );
        })}
      </svg>
      {RELEASES.map((rel, r) => (
        <div key={rel.name} className={`retest__tab retest__tab--${rel.tone}`} style={{ '--row': r } as React.CSSProperties} data-state={still ? 'result' : undefined}>
          {r > 0 && <span className={`retest__spine retest__spine--${r}`} />}
          <span className="retest__icon">
            <Flip still={still} from={<i className="retest__scan" />} to={<Mark kind={rel.tone === 'red' ? 'cross' : 'check'} />} />
          </span>
          <span>
            <b>{rel.name}</b>
            <Flip still={still} from={<small>Testing now</small>} to={<small>{rel.status}</small>} />
          </span>
        </div>
      ))}
    </div>
  );
}

function Mark({ kind }: { kind: 'check' | 'cross' }) {
  return (
    <svg className="status-mark" viewBox="0 0 16 16">
      <path d={kind === 'check' ? 'M3.5 8.4l3 3 6-6.6' : 'M4.4 4.4l7.2 7.2M11.6 4.4l-7.2 7.2'} />
    </svg>
  );
}

function Real({ still }: Props) {
  return (
    <div className="verdicts">
      {VERDICTS.map((v) => (
        <article key={v.name} className={`verdict verdict--${v.tone}`} data-state={still ? 'result' : undefined}>
          <span className="verdict__beam">
            <i />
          </span>
          <span className="verdict__icon">
            <Glyph name={v.icon} size={22} />
          </span>
          <span className="verdict__text">
            <b>
              {v.name}
              <Flip still={still} from={<em>Checking</em>} to={<em className="verdict__result">{v.verdict}</em>} />
            </b>
            <small>{v.detail}</small>
          </span>
          <Flip
            still={still}
            className="verdict__status"
            from={<span className="verdict__wait" />}
            to={
              <span className="verdict__tag">
                <Mark kind={v.tone === 'grey' ? 'cross' : 'check'} />
                {v.status}
              </span>
            }
          />
        </article>
      ))}
    </div>
  );
}

export function StageContent({ id, ...props }: Props & { id: StageId }) {
  if (id === 'broad') return <Broad {...props} />;
  if (id === 'deep') return <Deep />;
  if (id === 'again') return <Again {...props} />;
  return <Real {...props} />;
}

const box = (x: number, y: number, w: number, h: number) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={6} />;

/** Dotted outline of what a layer will hold, shown while it waits for its turn. */
export function StageGhost({ id }: { id: StageId }) {
  return (
    <svg className="tier__ghost" viewBox="0 0 440 440">
      <path d="M38 50H150M38 76H290" />
      {id === 'broad' && [box(34, 106, 372, 300), box(50, 154, 106, 74), box(167, 154, 106, 74), box(284, 154, 106, 74)]}
      {id === 'broad' && <path d="M50 262H390M50 294H390M50 326H390M50 374H390" />}
      {id === 'deep' && [box(28, 124, 184, 98), box(228, 124, 184, 98), box(28, 244, 184, 98), box(228, 244, 184, 98)]}
      {id === 'deep' && <path d="M38 376H280" />}
      {id === 'again' && [0, 1, 2].map((r) => box(34, 129 + r * 94, 126, 52))}
      {id === 'again' && [0, 1, 2].map((r) => box(182, 120 + r * 94, 220, 70))}
      {id === 'real' && [0, 1, 2].map((r) => box(34, 128 + r * 90, 372, 74))}
    </svg>
  );
}
