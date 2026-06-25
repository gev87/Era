import { useCallback, useMemo, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { GenerationTask } from '@/entities/generation-task';
import { Button } from '@/shared/ui';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  MAX_CONCURRENT,
  QueueStats,
  QueueToolbar,
  TaskCard,
  TaskRow,
  defaultFilters,
  selectQueuePosition,
  selectVisibleTasks,
  useQueue,
  type QueueFilters,
} from '@/features/generation-queue';
import { Toast } from './Toast';

/**
 * Whole "Очередь генераций" screen, assembled here. Holds only view-state
 * (filters + a transient toast); all task logic lives in the feature model.
 */
export function GenerationQueue() {
  const { phase, tasks, counts, actions } = useQueue();
  const [filters, setFilters] = useState<QueueFilters>(defaultFilters);
  const [toast, setToast] = useState<{ message: string; actionLabel?: string; onAction?: () => void } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((next: NonNullable<typeof toast>) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(next);
    toastTimer.current = setTimeout(() => setToast(null), 6000);
  }, []);

  const visible = useMemo(() => selectVisibleTasks(tasks, filters), [tasks, filters]);

  // "Очистить готовые" with undo (optimistic + restore).
  const handleClearDone = useCallback(() => {
    const removed = tasks.filter((t) => t.status === 'done');
    if (removed.length === 0) return;
    actions.clearDone();
    showToast({
      message: `Удалено готовых: ${removed.length}`,
      actionLabel: 'Отменить',
      onAction: () => {
        actions.restore(removed);
        setToast(null);
      },
    });
  }, [tasks, actions, showToast]);

  const handleDownload = useCallback(
    (task: GenerationTask) => {
      showToast({ message: `Скачивание «${task.model}» — заглушка` });
    },
    [showToast],
  );

  const resetFilters = useCallback(() => setFilters(defaultFilters), []);

  const doneCount = counts.done;
  const isFiltering =
    filters.status !== 'all' || filters.type !== 'all' || filters.query.trim() !== '';

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            Очередь генераций
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Задачи обрабатываются автоматически — не более {MAX_CONCURRENT} одновременно.
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={handleClearDone}
          disabled={doneCount === 0}
          className="shrink-0"
        >
          <Trash2 className="h-4 w-4" />
          Очистить готовые{doneCount > 0 ? ` (${doneCount})` : ''}
        </Button>
      </header>

      {/* Live summary */}
      <div className="mt-6">
        <QueueStats counts={counts} />
      </div>

      {/* Toolbar */}
      <div className="mt-5">
        <QueueToolbar
          filters={filters}
          counts={counts}
          total={tasks.length}
          onStatusChange={(status) => setFilters((f) => ({ ...f, status }))}
          onTypeChange={(type) => setFilters((f) => ({ ...f, type }))}
          onSortChange={(sort) => setFilters((f) => ({ ...f, sort }))}
          onQueryChange={(query) => setFilters((f) => ({ ...f, query }))}
        />
      </div>

      {/* List / states */}
      <div className="mt-5">
        {phase === 'loading' && <LoadingState />}
        {phase === 'error' && <ErrorState onRetry={actions.reinitialize} />}
        {phase === 'ready' &&
          (visible.length === 0 ? (
            <EmptyState filtered={isFiltering} onReset={isFiltering ? resetFilters : undefined} />
          ) : (
            <ul className="space-y-3">
              {visible.map((task) => {
                const position = selectQueuePosition(tasks, task.id);
                return (
                  <li key={task.id} className="animate-fade-in">
                    <div className="hidden sm:block">
                      <TaskRow
                        task={task}
                        position={position}
                        onCancel={actions.cancel}
                        onRetry={actions.retry}
                        onRemove={actions.remove}
                        onDownload={handleDownload}
                      />
                    </div>
                    <div className="sm:hidden">
                      <TaskCard
                        task={task}
                        position={position}
                        onCancel={actions.cancel}
                        onRetry={actions.retry}
                        onRemove={actions.remove}
                        onDownload={handleDownload}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          ))}
      </div>

      {toast && (
        <Toast
          message={toast.message}
          actionLabel={toast.actionLabel}
          onAction={toast.onAction}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
