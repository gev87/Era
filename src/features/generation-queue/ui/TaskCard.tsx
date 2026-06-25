import { AlertCircle, Clock, Coins, Hash } from 'lucide-react';
import type { GenerationTask } from '@/entities/generation-task';
import { StatusBadge } from './StatusBadge';
import { ProgressBar } from './ProgressBar';
import { TaskActions } from './TaskActions';
import { TaskThumb } from './TaskThumb';
import { ModelPill } from './ModelPill';
import { formatCredits, formatDuration, formatEta } from '../lib/formatEta';

interface TaskCardProps {
  task: GenerationTask;
  position: number | null;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
  onDownload: (task: GenerationTask) => void;
}

/** Stacked card used on mobile (≤640px). */
export function TaskCard({ task, position, onCancel, onRetry, onRemove, onDownload }: TaskCardProps) {
  return (
    <article className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-start gap-3">
        <TaskThumb type={task.type} size="sm" />
        <p className="min-w-0 flex-1 line-clamp-3 text-sm leading-snug text-text">{task.prompt}</p>
        <StatusBadge status={task.status} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
        <ModelPill model={task.model} />
        {task.status === 'running' && (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-faint" />
            {formatEta(task)}
          </span>
        )}
        {task.status === 'done' && (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-faint" />
            {formatDuration(task.durationMs)}
          </span>
        )}
        {task.status === 'queued' && position !== null && (
          <span className="inline-flex items-center gap-1">
            <Hash className="h-3.5 w-3.5 text-faint" />
            {position} в очереди
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <Coins className="h-3.5 w-3.5 text-faint" />
          <span className="font-mono">{formatCredits(task.credits)}</span> кр.
        </span>
      </div>

      {task.status === 'running' && (
        <div className="mt-3 flex items-center gap-3">
          <ProgressBar value={task.progress} />
          <span className="w-9 shrink-0 text-right font-mono text-xs tabular-nums text-accent">
            {task.progress}%
          </span>
        </div>
      )}

      {task.status === 'failed' && task.error && (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-danger">
          <AlertCircle className="h-3.5 w-3.5" />
          {task.error}
        </p>
      )}

      <div className="mt-4 flex justify-end border-t border-border pt-3">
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
