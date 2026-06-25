import type { GenerationTask } from '@/entities/generation-task';

const STORAGE_KEY = 'era2.generation-queue.v1';

/**
 * Persist the task list. We deliberately store only the domain data — never the
 * `running` runtime, which can't survive a reload (see `loadTasks`).
 */
export function saveTasks(tasks: GenerationTask[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Storage full / unavailable (private mode) — non-fatal for a demo.
  }
}

/**
 * Restore the task list.
 *
 * Decision on `running` tasks: there is no background worker that survived the
 * reload, so any task that was mid-flight is demoted back to `queued` with its
 * progress reset. The engine will pick it up again in FIFO order. This keeps the
 * invariant "running means actively ticking" honest after a refresh.
 */
export function loadTasks(): GenerationTask[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return null;

    return (parsed as GenerationTask[]).map((task) =>
      task.status === 'running'
        ? { ...task, status: 'queued', progress: 0, startedAt: undefined }
        : task,
    );
  } catch {
    return null;
  }
}

export function clearTasks(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* noop */
  }
}
