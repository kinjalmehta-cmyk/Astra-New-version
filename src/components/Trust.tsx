import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef, useState } from 'react';
import g2 from '../assets/g2-white.png';
import { useReducedMotion } from '../lib/hooks';
import { flip } from '../lib/stageTimelines';
import { Flip } from './Flip';
import { Glyph } from './Glyph';
import { Num } from './Num';

gsap.registerPlugin(ScrollTrigger);

const POINTS = [
  'Built by practitioners with 10+ years and 100+ CVEs under their belt.',
  'Insights from 8,000+ real, human pentests.',
  'Human in the loop, always. Expert pentesters got your back.',
  '20M+ vulnerabilities discovered across Astra’s lifetime.',
];

const FINDINGS = [
  { name: 'Account takeover', detail: 'Session token reused', severity: 'critical', result: 'Confirmed' },
  { name: 'Order data exposed', detail: 'IDOR on /orders/{id}', severity: 'high', result: 'Confirmed' },
  { name: 'Open redirect', detail: 'Login return address', severity: 'low', result: 'Dismissed' },
];

export function Trust() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [live, setLive] = useState(reduced);

  useLayoutEffect(() => {
    if (reduced) {
      setLive(true);
      return;
    }
    const ctx = gsap.context((self) => {
      const q = self.selector!;
      const ease = 'power3.out';
      const copy = gsap.timeline({ paused: true, defaults: { ease } });
      copy
        .from(q('.trust__title'), { autoAlpha: 0, y: 26, duration: 0.5 })
        .from(q('.trust__badges li'), { autoAlpha: 0, y: 14, duration: 0.35, stagger: 0.09 }, 0.22)
        .from(q('.trust__rule'), { scaleX: 0, duration: 0.5 }, 0.42)
        .from(q('.trust__points li'), { autoAlpha: 0, y: 12, duration: 0.35, stagger: 0.1 }, 0.5);

      const art = gsap.timeline({ paused: true, defaults: { ease } });
      art
        .from(q('.trust__dots'), { autoAlpha: 0, duration: 0.8 }, 0)
        .from(q('.review'), { autoAlpha: 0, y: 70, duration: 0.8 }, 0.05)
        .from(q('.ghost-panel--left'), { autoAlpha: 0, x: 90, duration: 0.8 }, 0.25)
        .from(q('.ghost-panel--right'), { autoAlpha: 0, x: -90, duration: 0.8 }, 0.25)
        .call(() => setLive(true), [], 0.35)
        .from(q('.review [data-i]'), { autoAlpha: 0, y: 12, duration: 0.35, stagger: 0.07 }, 0.4)
        .from(q('.trust__mark'), { autoAlpha: 0, y: -18, duration: 0.5 }, 0.55)
        .from(q('.trust__wires i'), { scaleY: 0, duration: 0.35, stagger: 0.05 }, 0.8)
        .fromTo(q('.trust__wires b'), { yPercent: -100, autoAlpha: 1 }, { yPercent: 420, duration: 0.7, stagger: 0.12, ease: 'power1.inOut' }, 1)
        .from(q('.review__bar i'), { scaleX: 0, duration: 1, ease: 'power2.inOut' }, 0.8);
      const chips = q('.review [data-flip]') as HTMLElement[];
      flip(art, chips[0], 1.25);
      flip(art, chips[2], 1.45);
      // The expert reaches the second finding and signs it off.
      art
        .from(q('.trust__cursor'), { autoAlpha: 0, x: 70, y: 80, duration: 0.8, ease: 'power2.out' }, 1.1)
        .to(q('.trust__cursor svg'), { scale: 0.82, duration: 0.1, yoyo: true, repeat: 1 }, 1.95)
        .fromTo(q('.review__row--signed'), { '--lit': 0 }, { '--lit': 1, duration: 0.25, yoyo: true, repeat: 1, repeatDelay: 0.3 }, 1.98);
      flip(art, chips[1], 2);

      ScrollTrigger.create({ trigger: q('.trust__copy')[0], start: 'top 82%', once: true, onEnter: () => copy.play() });
      ScrollTrigger.create({ trigger: q('.trust__art')[0], start: 'top 75%', once: true, onEnter: () => art.play() });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} className="band trust" aria-labelledby="trust-title">
      <div className="trust__inner">
        <div className="trust__copy">
          <h2 id="trust-title" className="trust__title">
            Security teams don’t trust easily. 1,200+ of them chose us for a reason.
          </h2>
          <ul className="trust__badges">
            <li>
              <span className="trust__badge">
                <span className="mark" />
              </span>
              10+ Years
            </li>
            <li>
              <img src={g2} alt="" />
              G2 Leader
            </li>
            <li>
              <Glyph name="owasp" size={32} />
              OWASP APTS
            </li>
          </ul>
          <span className="trust__rule" />
          <ul className="trust__points">
            {POINTS.map((p) => (
              <li key={p}>
                <Glyph name="seal" size={20} />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="trust__art" aria-hidden="true">
          <div className="trust__canvas">
            <span className="trust__dots" />
            <div className="ghost-panel ghost-panel--left">
              <span>Human pentests</span>
              <strong>8,000+</strong>
              <div className="ghost-panel__bars">
                {[34, 46, 42, 58, 66, 74, 92].map((h, i) => (
                  <i key={i} style={{ height: `${h}%` }} />
                ))}
              </div>
              <span>CVEs published</span>
              <strong>100+</strong>
            </div>
            <div className="ghost-panel ghost-panel--right">
              <span>Vulnerabilities found</span>
              <strong>20M+</strong>
              <div className="ghost-panel__grid">
                {Array.from({ length: 35 }, (_, i) => (
                  <i key={i} style={{ opacity: 0.25 + ((i * 7) % 10) / 14 }} />
                ))}
              </div>
              <span>Security teams</span>
              <strong>1,200+</strong>
            </div>

            <div className="review">
              <header data-i>
                <span className="mark" />
                <span className="review__path">Pentest review</span>
                <span className="review__live">Expert on it</span>
              </header>
              <h3 data-i>Findings</h3>
              <dl data-i>
                <div>
                  <dt>Confirmed</dt>
                  <dd>
                    <Num value={548} live={live} />
                  </dd>
                </div>
                <div>
                  <dt>Urgent</dt>
                  <dd>
                    <Num value={37} live={live} />
                  </dd>
                </div>
                <div>
                  <dt>Fixed</dt>
                  <dd>
                    <Num value={431} live={live} />
                  </dd>
                </div>
              </dl>
              <ul>
                {FINDINGS.map((f, i) => (
                  <li key={f.name} data-i className={i === 1 ? 'review__row review__row--signed' : 'review__row'}>
                    <i className={`review__sev review__sev--${f.severity}`} />
                    <span>
                      <b>{f.name}</b>
                      <small>{f.detail}</small>
                    </span>
                    <Flip
                      still={reduced}
                      className="review__chip"
                      from={<em>In review</em>}
                      to={<em className={f.result === 'Confirmed' ? 'is-ok' : 'is-off'}>{f.result}</em>}
                    />
                  </li>
                ))}
              </ul>
              <footer data-i>
                <span>Checked by a person</span>
                <span className="review__bar">
                  <i />
                </span>
              </footer>
            </div>

            <span className="trust__wires">
              {[0, 1, 2, 3].map((i) => (
                <i key={i}>
                  <b />
                </i>
              ))}
            </span>
            <span className="trust__mark">
              <span>
                <span className="mark" />
              </span>
            </span>
            <span className="trust__cursor">
              <Glyph name="cursor" size={21.3} />
              <span>Bounty Hunter</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
