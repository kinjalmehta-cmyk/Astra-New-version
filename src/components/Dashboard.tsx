import { useState } from 'react';
import type { IconName } from '../data/icons';
import type { Phase } from '../data/phases';
import type { Range } from '../lib/dots';
import { DotMatrix } from './DotMatrix';
import { Icon } from './Icon';
import { Num } from './Num';
import { PanelB } from './PanelB';
import { Swap } from './Swap';
import { Type } from './Type';

const NAV: [IconName, string][] = [
  ['home', 'Home'],
  ['pentest', 'Pentest (PTaaS)'],
  ['web', 'Web DAST'],
  ['api', 'API Security'],
  ['cloud', 'Cloud Security'],
  ['mobile', 'Mobile Security'],
];
const NAV_LOWER: [IconName, string][] = [
  ['target', 'Manage Targets'],
  ['shield', 'Vulnerabilities'],
  ['report', 'Reports'],
];
const RANGES: Range[] = ['1m', '3m', '6m'];

function SideItem({ icon, label, active }: { icon: IconName; label: string; active: boolean }) {
  return (
    <li className={active ? 'is-active' : ''} data-reveal="side">
      <Icon name={icon} size={16} />
      <span>{label}</span>
      <Icon name="down" size={11} className="side__chev" />
    </li>
  );
}

interface Props { phase: Phase; live: boolean; onScan: () => void }

/** The product window. Every region keeps its place through all four phases; only content morphs. */
export function Dashboard({ phase, live, onScan }: Props) {
  const [range, setRange] = useState<Range>('6m');
  const { a, b, c, d } = phase;
  const discover = phase.id === 'discover';

  return (
    <div className="frame">
      <div className="dash">
        <aside className="side" data-reveal="panel" aria-hidden="true">
          <div className="side__top">
            <span className="logo logo--blue" />
            <Icon name="search" size={24} className="side__search" />
          </div>
          <hr />
          <ul>
            {NAV.map(([icon, label]) => (
              <SideItem key={label} icon={icon} label={label} active={label === phase.sidebar} />
            ))}
          </ul>
          <hr className="side__rule" />
          <ul>
            {NAV_LOWER.map(([icon, label]) => (
              <SideItem key={label} icon={icon} label={label} active={label === phase.sidebar} />
            ))}
          </ul>
        </aside>

        <div className="main" data-reveal="panel">
          <header className="main__head" data-reveal="item">
            <Swap k={phase.title}>
              <h2>
                <Type cut="season">{phase.title}</Type>
              </h2>
            </Swap>
            <span className="main__settings">
              <Icon name="scan" size={20} />
            </span>
            <button type="button" className="main__scan" onClick={onScan}>
              <Type cut="bolton">Start a Scan</Type> <Icon name="play" size={14} />
            </button>
          </header>

          <dl className="metrics">
            {phase.metrics.map((m, i) => (
              <div key={i} data-slot={`m${i + 1}`} data-reveal="item">
                <dt>
                  <Swap k={phase.id + m.label} delay={60 + i * 60}>
                    <Icon name={m.icon} size={17.6} />
                    {m.label}
                  </Swap>
                </dt>
                <dd>
                  {typeof m.value === 'number' ? (
                    <Num cut="season" value={m.value} live={live} delay={0.1 + i * 0.1} />
                  ) : (
                    <Swap k={m.value} delay={200}>
                      <Type cut="season">{m.value}</Type>
                    </Swap>
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <section className="panel panel--a" data-slot="a" data-reveal="item">
            <header>
              <Swap k={a.title} delay={120}>
                <h3>{a.title}</h3>
              </Swap>
              <Swap k={phase.id} delay={160} className="panel__tools">
                {a.legend ? (
                  <span className="legend">
                    {a.legend.map((l) => (
                      <span key={l.tone} className={`legend__item tone-${l.tone}`}>
                        {l.label}
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="pills" role="group" aria-label="Time range">
                    {RANGES.map((r) => (
                      <button key={r} type="button" className="pill" aria-pressed={r === range} onClick={() => setRange(r)}>
                        {r}
                      </button>
                    ))}
                    <span className="pill pill--icon">
                      <Icon name="calendar" size={13.5} />
                    </span>
                  </span>
                )}
              </Swap>
            </header>
            <div className="chart">
              <Swap k={a.yLabel} className="chart__y" delay={120}>
                {a.yLabel}
              </Swap>
              <Swap k={phase.id} className="chart__ticks" delay={120}>
                {a.ticks.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </Swap>
              <DotMatrix phase={phase.id} range={range} live={live} label={`${a.title}. ${a.yLabel} by ${a.xLabel}.`} />
              <Swap k={a.xLabel} className="chart__x" delay={160}>
                {a.xLabel}
              </Swap>
            </div>
          </section>

          <section className="panel panel--b" data-slot="b" data-reveal="item">
            <header>
              <Swap k={b.title} delay={200}>
                <h3>{b.title}</h3>
              </Swap>
            </header>
            {live && (
              <Swap k={phase.id} delay={200} className="panel__plot">
                <PanelB phase={phase.id} />
              </Swap>
            )}
          </section>

          <section className="panel panel--c" data-slot="c" data-reveal="item">
            <header>
              <Swap k={c.title} delay={240}>
                <h3>{c.title}</h3>
              </Swap>
            </header>
            <Swap k={phase.id} delay={280} className="panel__chips">
              {discover ? (
                <span className="pills">
                  <span className="pill pill--select">
                    By Target <Icon name="down" size={13.5} />
                  </span>
                  <span className="pill is-on">1m</span>
                  <span className="pill is-dim">3m</span>
                  <span className="pill is-dim">6m</span>
                  <span className="pill pill--icon is-dim">
                    <Icon name="calendar" size={13.5} />
                  </span>
                </span>
              ) : (
                <span className="pills">
                  {c.chips.map((chip, i) => (
                    <span key={chip} className={i ? 'pill' : 'pill pill--phase'}>
                      {chip}
                    </span>
                  ))}
                </span>
              )}
            </Swap>
            <hr />
          </section>

          <section className="panel panel--d" data-slot="d" data-reveal="item">
            <header>
              <Swap k={d.title} delay={280}>
                <h3>{d.title}</h3>
              </Swap>
              <span className="panel__value">
                <Num value={d.value} live={live} delay={0.3} suffix="%" />
              </span>
            </header>
            <div className="progress" style={{ '--value': live ? d.value / 100 : 0 } as React.CSSProperties}>
              <span />
            </div>
            <hr />
          </section>
        </div>
      </div>
    </div>
  );
}
