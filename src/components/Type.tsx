import { Fragment } from 'react';
import { CUTS, type Cut } from '../data/type';

interface Props {
  children: string;
  cut: Cut;
  /** Shows capitals, while screen readers still get the text as written. */
  caps?: boolean;
}

/**
 * Text set in the design's own typefaces. Each word is an outline, so lines wrap as usual and the
 * size and colour come from CSS. Screen readers get the plain sentence.
 */
export function Type({ children, cut, caps }: Props) {
  const { words, space, weight, tracking } = CUTS[cut];
  const plain = children.replaceAll('\n', ' ');
  const shown = caps ? children.toUpperCase() : children;
  if (!shown.split(/\s/).every((w) => words[w]))
    return <span style={{ fontWeight: weight, letterSpacing: `${tracking}em`, textTransform: caps ? 'uppercase' : undefined }}>{plain}</span>;
  return (
    <>
      <span className="sr-only">{plain}</span>
      <span className="type" aria-hidden="true" style={{ margin: `0 ${-space / 200}em` }}>
        {shown.split('\n').map((line, i) => (
          <Fragment key={i}>
            {i > 0 && <br />}
            {line.split(' ').map((word, j) => {
              const [width, d] = words[word];
              return (
                <svg key={j} viewBox={`0 -70 ${width} 70`} style={{ width: `${width / 100}em`, margin: `0 ${space / 200}em` }}>
                  {d.split('|').map((letter, n) => (
                    <path key={n} d={letter} />
                  ))}
                </svg>
              );
            })}
          </Fragment>
        ))}
      </span>
    </>
  );
}
