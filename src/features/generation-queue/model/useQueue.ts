import { useCallback, useContext, useMemo } from 'react';
import { QueueContext } from './QueueProvider';
import {
  selectActiveTasks,
  selectAverageActiveProgress,
  selectCounts,
} from './selectors';

/**
 * Public access hook for the generation queue. Both the queue page and the
 * global status bar consume this — they read the SAME store, so counters and
 * progress can never drift apart.
 */
export function useQueue() {
  const ctx = useContext(QueueContext);
  if (!ctx) {
    throw new Error('useQueue must be used within <QueueProvider>');
  }
  const { state, dispatch, reinitialize } = ctx;
  const { tasks, phase } = state;

  // --- Action creators: this is where the clock/IO lives, keeping the reducer pure. ---
  const cancel = useCallback(
    (id: string) => dispatch({ type: 'CANCEL', id, at: Date.now() }),
    [dispatch],
  );
  const retry = useCallback(
    (id: string) => dispatch({ type: 'RETRY', id, at: Date.now() }),
    [dispatch],
  );
  const remove = useCallback((id: string) => dispatch({ type: 'REMOVE', id }), [dispatch]);
  const clearDone = useCallback(() => dispatch({ type: 'CLEAR_DONE' }), [dispatch]);
  const restore = useCallback(
    (restored: typeof tasks) => dispatch({ type: 'RESTORE', tasks: restored }),
    [dispatch],
  );

  // --- Derived, shared values ---
  const counts = useMemo(() => selectCounts(tasks), [tasks]);
  const activeTasks = useMemo(() => selectActiveTasks(tasks), [tasks]);
  const averageProgress = useMemo(() => selectAverageActiveProgress(tasks), [tasks]);

  const actions = useMemo(
    () => ({ cancel, retry, remove, clearDone, restore, reinitialize }),
    [cancel, retry, remove, clearDone, restore, reinitialize],
  );

  return {
    phase,
    tasks,
    counts,
    activeTasks,
    activeCount: activeTasks.length,
    averageProgress,
    actions,
  };
}

export type UseQueueResult = ReturnType<typeof useQueue>;
