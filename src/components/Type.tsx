import { Fragment } from 'react';
import { CUTS, type Cut } from '../data/type';

/**
 * Text set in the design's own typeface. Each word is an outline, so lines wrap as usual and the
 * size and colour come from CSS. Screen readers get the plain sentence.
 */
export function Type({ children, cut }: { children: string; cut: Cut }) {
  const { words, space, weight, tracking } = CUTS[cut];
  const plain = children.replaceAll('\n', ' ');
  if (!plain.split(' ').every((w) => words[w])) return <span style={{ fontWeight: weight, letterSpacing: `${tracking}em` }}>{plain}</span>;
  return (
    <>
      <span className="sr-only">{plain}</span>
      <span className="type" aria-hidden="true" style={{ margin: `0 ${-space / 200}em` }}>
        {children.split('\n').map((line, i) => (
          <Fragment key={i}>
            {i > 0 && <br />}
            {line.split(' ').map((word, j) => {
              const [width, d] = words[word];
              return (
                <svg key={j} viewBox={`0 -70 ${width} 70`} style={{ width: `${width / 100}em`, margin: `0 ${space / 200}em` }}>
                  <path d={d} />
                </svg>
              );
            })}
          </Fragment>
        ))}
      </span>
    </>
  );
}
