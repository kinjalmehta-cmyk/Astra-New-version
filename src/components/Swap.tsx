import { useEffect, useRef, useState, type ReactNode } from 'react';

interface Props {
  /** Changing this key crossfades from the old children to the new ones. */
  k: string;
  children: ReactNode;
  className?: string;
  /** Stagger, in milliseconds. */
  delay?: number;
}

/** Keeps the outgoing content on screen while the incoming content slides into the same spot. */
export function Swap({ k, children, className = '', delay = 0 }: Props) {
  const last = useRef({ k, children });
  const [old, setOld] = useState<{ k: string; children: ReactNode } | null>(null);

  // Adjusting state during render keeps the outgoing copy in the same paint as the new content.
  if (last.current.k !== k) setOld(last.current);
  last.current = { k, children };

  useEffect(() => {
    if (!old) return;
    const id = setTimeout(() => setOld(null), 340 + delay);
    return () => clearTimeout(id);
  }, [old, delay]);

  return (
    <span className={`swap ${className}`} style={{ '--delay': `${delay}ms` } as React.CSSProperties}>
      {old && old.k !== k && (
        <span key={`out-${old.k}`} className="swap__out" aria-hidden="true">
          {old.children}
        </span>
      )}
      <span key={k} className="swap__in">
        {children}
      </span>
    </span>
  );
}
