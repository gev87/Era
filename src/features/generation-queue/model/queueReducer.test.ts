import { describe, expect, it } from 'vitest';
import type { GenerationTask, TaskStatus } from '@/entities/generation-task';
import { queueReducer, type QueueState } from './queueReducer';

function task(overrides: Partial<GenerationTask> & { id: string; status: TaskStatus }): GenerationTask {
  return {
    type: 'text',
    prompt: 'p',
    model: 'GPT-5',
    progress: 0,
    createdAt: 1000,
    durationMs: 5000,
    credits: 5,
    ...overrides,
  };
}

const ready = (tasks: GenerationTask[]): QueueState => ({ phase: 'ready', tasks });

describe('queueReducer — finite state machine', () => {
  it('promotes queued → running and stamps startedAt', () => {
    const s = ready([task({ id: 'a', status: 'queued' })]);
    const next = queueReducer(s, {
      type: 'ENGINE_TICK',
      at: 2000,
      promote: ['a'],
      progress: [],
      complete: [],
      fail: [],
    });
    expect(next.tasks[0].status).toBe('running');
    expect(next.tasks[0].startedAt).toBe(2000);
  });

  it('advances progress but caps running progress at 99', () => {
    const s = ready([task({ id: 'a', status: 'running', progress: 50 })]);
    const next = queueReducer(s, {
      type: 'ENGINE_TICK',
      at: 1,
      promote: [],
      progress: [{ id: 'a', progress: 250 }],
      complete: [],
      fail: [],
    });
    expect(next.tasks[0].progress).toBe(99);
  });

  it('never decreases progress', () => {
    const s = ready([task({ id: 'a', status: 'running', progress: 80 })]);
    const next = queueReducer(s, {
      type: 'ENGINE_TICK',
      at: 1,
      promote: [],
      progress: [{ id: 'a', progress: 10 }],
      complete: [],
      fail: [],
    });
    expect(next.tasks[0].progress).toBe(80);
  });

  it('completes running → done at 100', () => {
    const s = ready([task({ id: 'a', status: 'running', progress: 90 })]);
    const next = queueReducer(s, {
      type: 'ENGINE_TICK',
      at: 5,
      promote: [],
      progress: [],
      complete: ['a'],
      fail: [],
    });
    expect(next.tasks[0].status).toBe('done');
    expect(next.tasks[0].progress).toBe(100);
    expect(next.tasks[0].finishedAt).toBe(5);
  });

  it('fails running → failed with an error message', () => {
    const s = ready([task({ id: 'a', status: 'running', progress: 30 })]);
    const next = queueReducer(s, {
      type: 'ENGINE_TICK',
      at: 7,
      promote: [],
      progress: [],
      complete: [],
      fail: [{ id: 'a', error: 'Недостаточно кредитов' }],
    });
    expect(next.tasks[0].status).toBe('failed');
    expect(next.tasks[0].error).toBe('Недостаточно кредитов');
  });

  it('does not complete a queued task (guards illegal transition)', () => {
    const s = ready([task({ id: 'a', status: 'queued' })]);
    const next = queueReducer(s, {
      type: 'ENGINE_TICK',
      at: 1,
      promote: [],
      progress: [],
      complete: ['a'],
      fail: [],
    });
    expect(next.tasks[0].status).toBe('queued');
  });

  it('cancels only active tasks', () => {
    const s = ready([
      task({ id: 'a', status: 'running' }),
      task({ id: 'b', status: 'done', progress: 100 }),
    ]);
    const afterRunning = queueReducer(s, { type: 'CANCEL', id: 'a', at: 9 });
    expect(afterRunning.tasks[0].status).toBe('canceled');

    const afterDone = queueReducer(s, { type: 'CANCEL', id: 'b', at: 9 });
    expect(afterDone.tasks[1].status).toBe('done'); // unchanged
  });

  it('retries only failed/canceled tasks and re-queues them at the back', () => {
    const s = ready([task({ id: 'a', status: 'failed', progress: 40, error: 'x', createdAt: 1000 })]);
    const next = queueReducer(s, { type: 'RETRY', id: 'a', at: 9999 });
    expect(next.tasks[0].status).toBe('queued');
    expect(next.tasks[0].progress).toBe(0);
    expect(next.tasks[0].error).toBeUndefined();
    expect(next.tasks[0].createdAt).toBe(9999);
  });

  it('clears done tasks only', () => {
    const s = ready([
      task({ id: 'a', status: 'done', progress: 100 }),
      task({ id: 'b', status: 'queued' }),
    ]);
    const next = queueReducer(s, { type: 'CLEAR_DONE' });
    expect(next.tasks.map((t) => t.id)).toEqual(['b']);
  });

  it('restores tasks without duplicating existing ids (undo)', () => {
    const removed = task({ id: 'a', status: 'done', progress: 100 });
    const s = ready([task({ id: 'b', status: 'queued' })]);
    const next = queueReducer(s, { type: 'RESTORE', tasks: [removed] });
    expect(next.tasks.map((t) => t.id).sort()).toEqual(['a', 'b']);

    const again = queueReducer(next, { type: 'RESTORE', tasks: [removed] });
    expect(again.tasks.filter((t) => t.id === 'a')).toHaveLength(1);
  });
});
