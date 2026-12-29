import type { ReactNode } from 'react';

/** Two states in one spot. The timeline swaps `from` for `to`; when `still`, only the result is shown. */
export function Flip({ from, to, still, className = '' }: { from: ReactNode; to: ReactNode; still: boolean; className?: string }) {
  return (
    <span className={`flip ${className}`} data-flip>
      {!still && <span data-from>{from}</span>}
      <span data-to>{to}</span>
    </span>
  );
}
