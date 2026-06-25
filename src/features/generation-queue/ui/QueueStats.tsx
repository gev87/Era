import type { CountableStatus } from '@/entities/generation-task';
import { cn } from '@/shared/lib/cn';

interface QueueStatsProps {
  counts: Record<CountableStatus, number>;
}

const CARDS: Array<{ key: CountableStatus; label: string; dot: string }> = [
  { key: 'queued', label: 'В очереди', dot: 'bg-neutral' },
  { key: 'running', label: 'Идёт', dot: 'bg-accent' },
  { key: 'done', label: 'Готово', dot: 'bg-success' },
  { key: 'failed', label: 'Ошибка', dot: 'bg-danger' },
];

/**
 * Four live counters — colored status dot + label on top, large value below.
 * Values update as the engine progresses tasks.
 */
export function QueueStats({ counts }: QueueStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {CARDS.map(({ key, label, dot }) => (
        <div key={key} className="rounded-2xl border border-border bg-surface px-5 py-4">
          <div className="flex items-center gap-2">
            <span className={cn('h-2 w-2 rounded-full', dot, key === 'running' && 'animate-pulse')} />
            <span className="text-sm text-muted">{label}</span>
          </div>
          <div className="mt-2 text-3xl font-semibold tabular-nums leading-none text-text">
            {counts[key]}
          </div>
        </div>
      ))}
    </div>
  );
}
