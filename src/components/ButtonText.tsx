import { BUTTON_LABELS } from '../data/labels';

/** Font size the outlines were exported at. */
const SIZE = 18;

/** Button text as exact outlines from the design, scaling with font-size. Real text stays for screen readers. */
export function ButtonText({ label }: { label: keyof typeof BUTTON_LABELS }) {
  const { text, box, d } = BUTTON_LABELS[label];
  return (
    <>
      <span className="sr-only">{text}</span>
      <svg viewBox={box.join(' ')} style={{ width: `${box[2] / SIZE}em`, height: `${box[3] / SIZE}em` }} aria-hidden="true">
        <path d={d} fill="currentColor" />
      </svg>
    </>
  );
}
