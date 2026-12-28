import { ICONS, type IconDef, type IconName } from '../data/icons';

export function Icon({ name, size, className }: { name: IconName; size?: number; className?: string }) {
  const icon: IconDef = ICONS[name];
  const box = size ?? icon.size;
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      style={{ width: `calc(${box} * var(--u))`, height: `calc(${box} * var(--u))` }}
      viewBox={`0 0 ${icon.size} ${icon.size}`}
      fill="none"
      aria-hidden="true"
    >
      {icon.stroke ? (
        <path d={icon.d} stroke="currentColor" strokeWidth={icon.stroke} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d={icon.d} fill="currentColor" />
      )}
    </svg>
  );
}
