import { AlertCircle, Clock, Coins, Hash } from 'lucide-react';
import type { GenerationTask } from '@/entities/generation-task';
import { cn } from '@/shared/lib/cn';
import { StatusBadge } from './StatusBadge';
import { ProgressBar } from './ProgressBar';
import { TaskActions } from './TaskActions';
import { TaskThumb } from './TaskThumb';
import { ModelPill } from './ModelPill';
import { formatCredits, formatDuration, formatEta } from '../lib/formatEta';

interface TaskRowProps {
  task: GenerationTask;
  /** FIFO position among queued tasks (1-based), if applicable. */
  position: number | null;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
  onDownload: (task: GenerationTask) => void;
}

/** List row used on tablet/desktop (≥768px). */
export function TaskRow({ task, position, onCancel, onRetry, onRemove, onDownload }: TaskRowProps) {
  return (
    <article
      className={cn(
        'group flex items-start gap-4 rounded-2xl border border-border bg-surface px-4 py-4',
        'transition-colors hover:border-surface-3',
      )}
    >
      <TaskThumb type={task.type} />

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 pr-4 text-sm leading-snug text-text" title={task.prompt}>
          {task.prompt}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
          <ModelPill model={task.model} />

          {task.status === 'running' && (
            <Meta icon={Clock}>{formatEta(task)}</Meta>
          )}
          {task.status === 'done' && (
            <Meta icon={Clock}>{formatDuration(task.durationMs)}</Meta>
          )}
          {task.status === 'queued' && position !== null && (
            <Meta icon={Hash}>{position} в очереди</Meta>
          )}
          <Meta icon={Coins}>
            <span className="font-mono">{formatCredits(task.credits)}</span> кр.
          </Meta>
        </div>

        {task.status === 'running' && (
          <div className="mt-3 flex items-center gap-3">
            <ProgressBar value={task.progress} className="max-w-md" />
            <span className="w-9 shrink-0 text-right font-mono text-xs tabular-nums text-accent">
              {task.progress}%
            </span>
          </div>
        )}

        {task.status === 'failed' && task.error && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-danger">
            <AlertCircle className="h-3.5 w-3.5" />
            {task.error}
          </p>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-3">
        <StatusBadge status={task.status} />
        <TaskActions
          task={task}
          onCancel={onCancel}
          onRetry={onRetry}
          onRemove={onRemove}
          onDownload={onDownload}
        />
      </div>
    </article>
  );
}

function Meta({
  icon: Icon,
  children,
}: {
  icon: typeof Clock;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1">
      <Icon className="h-3.5 w-3.5 text-faint" />
      {children}
    </span>
  );
}
