import { describe, expect, it } from 'vitest';
import type { GenerationTask, TaskStatus } from '@/entities/generation-task';
import {
  defaultFilters,
  selectActiveCount,
  selectAverageActiveProgress,
  selectCounts,
  selectQueuePosition,
  selectVisibleTasks,
} from './selectors';

function task(o: Partial<GenerationTask> & { id: string; status: TaskStatus }): GenerationTask {
  return {
    type: 'text',
    prompt: 'hello world',
    model: 'GPT-5',
    progress: 0,
    createdAt: 1000,
    durationMs: 5000,
    credits: 5,
    ...o,
  };
}

const sample: GenerationTask[] = [
  task({ id: 'a', status: 'running', progress: 60, createdAt: 5 }),
  task({ id: 'b', status: 'running', progress: 20, createdAt: 4 }),
  task({ id: 'c', status: 'queued', createdAt: 3 }),
  task({ id: 'd', status: 'queued', createdAt: 2 }),
  task({ id: 'e', status: 'done', progress: 100, createdAt: 1 }),
  task({ id: 'f', status: 'failed', progress: 30, createdAt: 0, error: 'boom' }),
];

describe('selectors', () => {
  it('counts the four statuses', () => {
    expect(selectCounts(sample)).toEqual({ queued: 2, running: 2, done: 1, failed: 1 });
  });

  it('active = running + queued', () => {
    expect(selectActiveCount(sample)).toBe(4);
  });

  it('averages progress over active tasks (queued counts as 0)', () => {
    // (60 + 20 + 0 + 0) / 4 = 20
    expect(selectAverageActiveProgress(sample)).toBe(20);
  });

  it('computes FIFO queue position by createdAt', () => {
    expect(selectQueuePosition(sample, 'd')).toBe(1); // oldest queued
    expect(selectQueuePosition(sample, 'c')).toBe(2);
    expect(selectQueuePosition(sample, 'a')).toBeNull(); // not queued
  });

  it('filters by status', () => {
    const visible = selectVisibleTasks(sample, { ...defaultFilters, status: 'queued' });
    expect(visible.map((t) => t.id).sort()).toEqual(['c', 'd']);
  });

  it('searches by prompt text (case-insensitive)', () => {
    const visible = selectVisibleTasks(
      [task({ id: 'x', status: 'queued', prompt: 'A Cat' }), task({ id: 'y', status: 'queued', prompt: 'dog' })],
      { ...defaultFilters, query: 'cat' },
    );
    expect(visible.map((t) => t.id)).toEqual(['x']);
  });

  it('sorts newest / oldest by createdAt', () => {
    const newest = selectVisibleTasks(sample, { ...defaultFilters, sort: 'newest' });
    expect(newest[0].id).toBe('a');
    const oldest = selectVisibleTasks(sample, { ...defaultFilters, sort: 'oldest' });
    expect(oldest[0].id).toBe('f');
  });
});
