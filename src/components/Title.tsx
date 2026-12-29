import type { Cut } from '../data/type';
import { HAS_HEADLINE_FONT } from '../lib/headlineFont';
import { Type } from './Type';

/** A section headline in Season Mix. `strong` is the part set in semibold. */
export function Title({ children, cut, weight, strong }: { children: string; cut: Cut; weight: number; strong?: string }) {
  if (!HAS_HEADLINE_FONT) return <Type cut={cut}>{children}</Type>;
  const [before, after] = strong ? children.split(strong) : [children, ''];
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className="title" aria-hidden="true" style={{ fontWeight: weight }}>
        {before}
        {strong && <b>{strong}</b>}
        {after}
      </span>
    </>
  );
}
