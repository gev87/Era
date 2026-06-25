import { cn } from '@/shared/lib/cn';

interface ProgressBarProps {
  /** 0–100. */
  value: number;
  className?: string;
  /** Visual tone — accent while running, muted otherwise. */
  tone?: 'accent' | 'muted';
  size?: 'sm' | 'md';
}

/** Thin animated progress track. */
export function ProgressBar({ value, className, tone = 'accent', size = 'md' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-full bg-surface-3',
        size === 'sm' ? 'h-1' : 'h-1.5',
        className,
      )}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-500 ease-out',
          tone === 'accent' ? 'bg-accent' : 'bg-muted',
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
