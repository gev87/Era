import type {
  CountableStatus,
  GenType,
  GenerationTask,
  TaskStatus,
} from '@/entities/generation-task';

export type StatusFilter = TaskStatus | 'all';
export type TypeFilter = GenType | 'all';
export type SortMode = 'newest' | 'oldest' | 'progress' | 'status';

export interface QueueFilters {
  status: StatusFilter;
  type: TypeFilter;
  sort: SortMode;
  /** Debounced search query over the prompt text. */
  query: string;
}

export const defaultFilters: QueueFilters = {
  status: 'all',
  type: 'all',
  sort: 'newest',
  query: '',
};

/** Live counts for the four summary cards. */
export function selectCounts(tasks: GenerationTask[]): Record<CountableStatus, number> {
  const counts: Record<CountableStatus, number> = { queued: 0, running: 0, done: 0, failed: 0 };
  for (const t of tasks) {
    if (t.status === 'queued' || t.status === 'running' || t.status === 'done' || t.status === 'failed') {
      counts[t.status] += 1;
    }
  }
  return counts;
}

/** Tasks that still occupy / want a slot — drives the global status bar. */
export const selectActiveTasks = (tasks: GenerationTask[]): GenerationTask[] =>
  tasks.filter((t) => t.status === 'running' || t.status === 'queued');

export const selectActiveCount = (tasks: GenerationTask[]): number =>
  selectActiveTasks(tasks).length;

export const selectDoneCount = (tasks: GenerationTask[]): number =>
  tasks.reduce((n, t) => (t.status === 'done' ? n + 1 : n), 0);

/**
 * Averaged progress across active tasks (queued counts as 0). Used by the status
 * bar; kept as a derived value so the bar can't drift from the queue page.
 */
export function selectAverageActiveProgress(tasks: GenerationTask[]): number {
  const active = selectActiveTasks(tasks);
  if (active.length === 0) return 0;
  const sum = active.reduce((acc, t) => acc + (t.status === 'running' ? t.progress : 0), 0);
  return Math.round(sum / active.length);
}

/** FIFO position (1-based) of a queued task among other queued tasks. */
export function selectQueuePosition(tasks: GenerationTask[], id: string): number | null {
  const queued = tasks
    .filter((t) => t.status === 'queued')
    .sort((a, b) => a.createdAt - b.createdAt);
  const idx = queued.findIndex((t) => t.id === id);
  return idx === -1 ? null : idx + 1;
}

// Ordering used by the "status" sort mode.
const STATUS_ORDER: Record<TaskStatus, number> = {
  running: 0,
  queued: 1,
  failed: 2,
  done: 3,
  canceled: 4,
};

/** Apply status filter, type filter, search and sort to produce the visible list. */
export function selectVisibleTasks(
  tasks: GenerationTask[],
  filters: QueueFilters,
): GenerationTask[] {
  const query = filters.query.trim().toLowerCase();

  const filtered = tasks.filter((t) => {
    if (filters.status !== 'all' && t.status !== filters.status) return false;
    if (filters.type !== 'all' && t.type !== filters.type) return false;
    if (query && !t.prompt.toLowerCase().includes(query) && !t.model.toLowerCase().includes(query)) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (filters.sort) {
    case 'newest':
      sorted.sort((a, b) => b.createdAt - a.createdAt);
      break;
    case 'oldest':
      sorted.sort((a, b) => a.createdAt - b.createdAt);
      break;
    case 'progress':
      sorted.sort((a, b) => b.progress - a.progress);
      break;
    case 'status':
      sorted.sort(
        (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || b.createdAt - a.createdAt,
      );
      break;
  }
  return sorted;
}
