import { GLYPHS, type GlyphName } from '../data/glyphs';

/** Filled icon sized in design pixels, coloured by the text around it. */
export function Glyph({ name, size, className }: { name: GlyphName; size: number; className?: string }) {
  const { box, d } = GLYPHS[name];
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      style={{ width: `calc(${size} * var(--u))`, height: `calc(${size} * var(--u))` }}
      viewBox={box.join(' ')}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={d} fillRule="evenodd" />
    </svg>
  );
}
