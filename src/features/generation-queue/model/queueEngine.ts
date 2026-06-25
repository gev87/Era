import type { GenerationTask } from '@/entities/generation-task';
import type { QueueAction, QueueState } from './queueReducer';

/** Max tasks allowed in `running` at once. Free a slot → pull next queued (FIFO). */
export const MAX_CONCURRENT = 2;

/** Probability a given task fails somewhere mid-flight (~15%). */
export const FAILURE_RATE = 0.15;

/** How often the engine advances the world. */
const TICK_MS = 500;

const FAILURE_MESSAGES = [
  'Недостаточно кредитов',
  'Превышено время ожидания',
  'Модель временно недоступна',
  'Ошибка генерации, попробуйте снова',
];

interface EngineDeps {
  getState: () => QueueState;
  dispatch: (action: QueueAction) => void;
  /** Injectable for tests; defaults to Math.random. */
  random?: () => number;
  /** Injectable for tests; defaults to Date.now. */
  now?: () => number;
}

interface TaskPlan {
  willFail: boolean;
  /** Progress (%) at which a doomed task gives up. */
  failAt: number;
  error: string;
}

export interface QueueEngine {
  start: () => void;
  stop: () => void;
  isRunning: () => boolean;
}

/**
 * The mock processing engine. It owns NO state of its own beyond per-run
 * bookkeeping (failure plans + the interval handle); the reducer remains the
 * single source of truth. Every tick it reads the latest state, computes the
 * batch of transitions, and dispatches exactly one `ENGINE_TICK`.
 */
export function createQueueEngine({
  getState,
  dispatch,
  random = Math.random,
  now = Date.now,
}: EngineDeps): QueueEngine {
  let handle: ReturnType<typeof setInterval> | null = null;
  // Failure plan per task, decided the first time we see it running.
  const plans = new Map<string, TaskPlan>();

  const planFor = (task: GenerationTask): TaskPlan => {
    let plan = plans.get(task.id);
    if (!plan) {
      const willFail = random() < FAILURE_RATE;
      plan = {
        willFail,
        failAt: 15 + Math.floor(random() * 70), // 15–85%
        error: FAILURE_MESSAGES[Math.floor(random() * FAILURE_MESSAGES.length)],
      };
      plans.set(task.id, plan);
    }
    return plan;
  };

  const tick = () => {
    const { tasks } = getState();
    const at = now();

    const running = tasks.filter((t) => t.status === 'running');
    const queued = tasks
      .filter((t) => t.status === 'queued')
      .sort((a, b) => a.createdAt - b.createdAt); // FIFO

    // 1. Fill free slots with the oldest queued tasks.
    const freeSlots = Math.max(0, MAX_CONCURRENT - running.length);
    const promote = queued.slice(0, freeSlots).map((t) => t.id);

    // 2. Advance currently-running tasks.
    const progress: Array<{ id: string; progress: number }> = [];
    const complete: string[] = [];
    const fail: Array<{ id: string; error: string }> = [];

    for (const task of running) {
      const plan = planFor(task);
      // Step size derived from the task's total duration + a little jitter,
      // so video/audio crawl while text/image sprint.
      const baseStep = (TICK_MS / task.durationMs) * 100;
      const step = baseStep * (0.6 + random() * 0.7);
      const next = task.progress + step;

      if (plan.willFail && next >= plan.failAt) {
        fail.push({ id: task.id, error: plan.error });
      } else if (next >= 100) {
        complete.push(task.id);
      } else {
        progress.push({ id: task.id, progress: Math.round(next) });
      }
    }

    // 3. Forget plans for tasks that are no longer running (done/failed/canceled/removed).
    const stillRunning = new Set(running.map((t) => t.id));
    for (const id of plans.keys()) {
      if (!stillRunning.has(id)) plans.delete(id);
    }

    // 4. One batched, atomic transition.
    if (promote.length || progress.length || complete.length || fail.length) {
      dispatch({ type: 'ENGINE_TICK', at, promote, progress, complete, fail });
    }
  };

  return {
    start() {
      if (handle !== null) return;
      handle = setInterval(tick, TICK_MS);
    },
    stop() {
      if (handle !== null) {
        clearInterval(handle);
        handle = null;
      }
      plans.clear();
    },
    isRunning() {
      return handle !== null;
    },
  };
}
