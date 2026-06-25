import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  /** Optional trailing count badge. */
  count?: number;
  children: ReactNode;
}

/** Toggle chip used for status filters. */
export function Chip({ active = false, count, className, children, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full',
        'h-9 px-3.5 text-sm font-medium transition-colors outline-none',
        'focus-visible:ring-2 focus-visible:ring-accent/60',
        active
          ? 'bg-accent text-white'
          : 'bg-surface-2 text-muted hover:text-text hover:bg-surface-3 border border-border',
        className,
      )}
      {...props}
    >
      {children}
      {count !== undefined && (
        <span
          className={cn(
            'rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums leading-none',
            active ? 'bg-white/20 text-white' : 'bg-surface-3 text-muted',
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}
