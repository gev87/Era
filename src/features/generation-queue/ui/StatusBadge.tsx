import type { TaskStatus } from '@/entities/generation-task';
import { cn } from '@/shared/lib/cn';
import { STATUS_META } from '../lib/taskMeta';

interface StatusBadgeProps {
  status: TaskStatus;
  className?: string;
}

/** Colored pill reflecting a task's status. */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        meta.badge,
        className,
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          meta.dot,
          status === 'running' && 'animate-pulse',
        )}
      />
      {meta.label}
    </span>
  );
}
