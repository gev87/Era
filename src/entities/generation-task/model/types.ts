/**
 * Domain types for a generation task. These are the single source of truth for
 * the shape of a task and are re-used across features/widgets/pages.
 */

/** What kind of model output the task produces. */
export type GenType = 'text' | 'image' | 'video' | 'audio';

/** Finite set of states a task can be in. Transitions live in the queue reducer. */
export type TaskStatus = 'queued' | 'running' | 'done' | 'failed' | 'canceled';

export interface GenerationTask {
  id: string;
  type: GenType;
  /** User prompt text (may be long — truncated in the UI). */
  prompt: string;
  /** Human-readable model name, e.g. "FLUX 1.1 Pro". */
  model: string;
  status: TaskStatus;
  /** 0–100. Only meaningful while running / when done. */
  progress: number;
  /** Epoch ms — used for FIFO ordering and "newest/oldest" sorting. */
  createdAt: number;
  /** Epoch ms the task entered `running`. */
  startedAt?: number;
  /** Epoch ms the task reached a terminal state. */
  finishedAt?: number;
  /** Total simulated processing time in ms (depends on type). */
  durationMs: number;
  /** Credits the task costs. */
  credits: number;
  /** Present only when `status === 'failed'`. */
  error?: string;
}

/** The four statuses we surface as live counters. */
export type CountableStatus = 'queued' | 'running' | 'done' | 'failed';
