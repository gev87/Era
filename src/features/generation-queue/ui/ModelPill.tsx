import { cn } from '@/shared/lib/cn';

/** Monospace pill with an accent dot, showing the model name (Geist Mono). */
export function ModelPill({ model, className }: { model: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-2 px-2 py-0.5',
        'font-mono text-xs text-muted',
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      {model}
    </span>
  );
}
