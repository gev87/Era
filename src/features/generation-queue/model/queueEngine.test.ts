import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GenerationTask } from '@/entities/generation-task';
import { createQueueEngine, MAX_CONCURRENT } from './queueEngine';
import { queueReducer, type QueueState } from './queueReducer';

function task(id: string, createdAt: number): GenerationTask {
  return {
    id,
    type: 'text',
    prompt: 'p',
    model: 'GPT-5',
    status: 'queued',
    progress: 0,
    createdAt,
    durationMs: 1000, // small so it finishes within a few ticks
    credits: 5,
  };
}

describe('queueEngine', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function harness(initial: GenerationTask[]) {
    let state: QueueState = { phase: 'ready', tasks: initial };
    const engine = createQueueEngine({
      getState: () => state,
      dispatch: (action) => {
        state = queueReducer(state, action);
      },
      random: () => 0.99, // never triggers the ~15% failure
      now: () => 1,
    });
    return { engine, get: () => state };
  }

  it('runs no more than MAX_CONCURRENT tasks at once', () => {
    const { engine, get } = harness([task('a', 1), task('b', 2), task('c', 3), task('d', 4)]);
    engine.start();
    vi.advanceTimersByTime(500); // one tick promotes up to the limit
    const running = get().tasks.filter((t) => t.status === 'running');
    expect(running.length).toBe(MAX_CONCURRENT);
    engine.stop();
  });

  it('eventually completes all tasks when none fail', () => {
    const { engine, get } = harness([task('a', 1), task('b', 2), task('c', 3)]);
    engine.start();
    vi.advanceTimersByTime(20_000); // plenty of ticks
    engine.stop();
    expect(get().tasks.every((t) => t.status === 'done')).toBe(true);
  });

  it('stop() clears the interval (no further dispatches)', () => {
    const { engine, get } = harness([task('a', 1)]);
    engine.start();
    vi.advanceTimersByTime(500);
    engine.stop();
    const snapshot = JSON.stringify(get());
    vi.advanceTimersByTime(5_000);
    expect(JSON.stringify(get())).toBe(snapshot);
    expect(engine.isRunning()).toBe(false);
  });
});
