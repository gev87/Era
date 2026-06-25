// Public API of the generation-queue feature. Import ONLY from here
// (no deep imports): `@/features/generation-queue`.

export { QueueProvider } from './model/QueueProvider';
export { useQueue } from './model/useQueue';
export type { UseQueueResult } from './model/useQueue';

export {
  selectVisibleTasks,
  selectQueuePosition,
  defaultFilters,
} from './model/selectors';
export type {
  QueueFilters,
  SortMode,
  StatusFilter,
  TypeFilter,
} from './model/selectors';

export { MAX_CONCURRENT } from './model/queueEngine';

// UI
export { GenerationStatusBar } from './ui/GenerationStatusBar';
export { QueueStats } from './ui/QueueStats';
export { QueueToolbar } from './ui/QueueToolbar';
export { TaskRow } from './ui/TaskRow';
export { TaskCard } from './ui/TaskCard';
export { EmptyState } from './ui/states/EmptyState';
export { LoadingState } from './ui/states/LoadingState';
export { ErrorState } from './ui/states/ErrorState';
