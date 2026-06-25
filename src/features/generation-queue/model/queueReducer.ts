import type { GenerationTask, TaskStatus } from '@/entities/generation-task';

/**
 * Finite-state machine for the queue. The reducer is the single source of truth
 * and the ONLY place task-status transitions happen. It is a pure function
 * (no Date.now / no randomness) so it is fully unit-testable — every action that
 * needs the clock carries an `at` timestamp.
 *
 * Allowed transitions:
 *   queued   → running | canceled | (removed)
 *   running  → done | failed | canceled
 *   failed   → queued (retry)
 *   canceled → queued (retry)
 *   done     → (removed)
 */

export type InitPhase = 'loading' | 'ready' | 'error';

export interface QueueState {
  phase: InitPhase;
  tasks: GenerationTask[];
}

export const initialQueueState: QueueState = {
  phase: 'loading',
  tasks: [],
};

export type QueueAction =
  // --- init lifecycle (simulated seed load) ---
  | { type: 'INIT_START' }
  | { type: 'INIT_SUCCESS'; tasks: GenerationTask[] }
  | { type: 'INIT_ERROR' }
  | { type: 'HYDRATE'; tasks: GenerationTask[] }
  // --- engine: one batched transition per tick (single source of truth) ---
  | {
      type: 'ENGINE_TICK';
      at: number;
      promote: string[];
      progress: Array<{ id: string; progress: number }>;
      complete: string[];
      fail: Array<{ id: string; error: string }>;
    }
  // --- user actions ---
  | { type: 'CANCEL'; id: string; at: number }
  | { type: 'RETRY'; id: string; at: number }
  | { type: 'REMOVE'; id: string }
  | { type: 'CLEAR_DONE' }
  | { type: 'RESTORE'; tasks: GenerationTask[] };

const isActive = (s: TaskStatus): boolean => s === 'queued' || s === 'running';

export function queueReducer(state: QueueState, action: QueueAction): QueueState {
  switch (action.type) {
    case 'INIT_START':
      return { ...state, phase: 'loading' };

    case 'INIT_SUCCESS':
      return { phase: 'ready', tasks: action.tasks };

    case 'INIT_ERROR':
      return { ...state, phase: 'error' };

    case 'HYDRATE':
      return { phase: 'ready', tasks: action.tasks };

    case 'ENGINE_TICK': {
      const promote = new Set(action.promote);
      const complete = new Set(action.complete);
      const failById = new Map(action.fail.map((f) => [f.id, f.error]));
      const progressById = new Map(action.progress.map((p) => [p.id, p.progress]));

      let changed = false;
      const tasks = state.tasks.map((task) => {
        // Promote: queued → running
        if (promote.has(task.id) && task.status === 'queued') {
          changed = true;
          return { ...task, status: 'running' as const, startedAt: action.at, progress: 0 };
        }
        // Only running tasks can complete / fail / advance.
        if (task.status !== 'running') return task;

        if (failById.has(task.id)) {
          changed = true;
          return {
            ...task,
            status: 'failed' as const,
            error: failById.get(task.id),
            finishedAt: action.at,
          };
        }
        if (complete.has(task.id)) {
          changed = true;
          return { ...task, status: 'done' as const, progress: 100, finishedAt: action.at };
        }
        if (progressById.has(task.id)) {
          const next = Math.min(99, Math.max(task.progress, progressById.get(task.id)!));
          if (next !== task.progress) {
            changed = true;
            return { ...task, progress: next };
          }
        }
        return task;
      });

      return changed ? { ...state, tasks } : state;
    }

    case 'CANCEL':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id && isActive(t.status)
            ? { ...t, status: 'canceled', finishedAt: action.at }
            : t,
        ),
      };

    case 'RETRY':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id && (t.status === 'failed' || t.status === 'canceled')
            ? {
                ...t,
                status: 'queued',
                progress: 0,
                error: undefined,
                startedAt: undefined,
                finishedAt: undefined,
                // Re-queued tasks go to the back of the FIFO line.
                createdAt: action.at,
              }
            : t,
        ),
      };

    case 'REMOVE':
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) };

    case 'CLEAR_DONE':
      return { ...state, tasks: state.tasks.filter((t) => t.status !== 'done') };

    case 'RESTORE': {
      const existing = new Set(state.tasks.map((t) => t.id));
      const restored = action.tasks.filter((t) => !existing.has(t.id));
      return { ...state, tasks: [...state.tasks, ...restored] };
    }

    default:
      return state;
  }
}
