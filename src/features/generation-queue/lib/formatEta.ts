import type { GenerationTask } from '@/entities/generation-task';

/** "1m 20s" / "45s" — compact duration from milliseconds. */
export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min === 0) return `${sec}s`;
  if (sec === 0) return `${min}m`;
  return `${min}m ${sec}s`;
}

/** Estimated time remaining for a running task, based on progress vs duration. */
export function formatEta(task: GenerationTask): string {
  if (task.status !== 'running') return '—';
  const remainingFraction = Math.max(0, 100 - task.progress) / 100;
  return `~${formatDuration(task.durationMs * remainingFraction)}`;
}

/** Credits with a thin-space thousands separator, e.g. "1 240". */
export function formatCredits(credits: number): string {
  return credits.toLocaleString('ru-RU').replace(/ /g, ' ');
}

/** "только что" / "5 мин назад" / "2 ч назад" — relative time. */
export function formatRelativeTime(timestamp: number, now: number = Date.now()): string {
  const diffSec = Math.max(0, Math.round((now - timestamp) / 1000));
  if (diffSec < 45) return 'только что';
  const min = Math.round(diffSec / 60);
  if (min < 60) return `${min} мин назад`;
  const hours = Math.round(min / 60);
  if (hours < 24) return `${hours} ч назад`;
  const days = Math.round(hours / 24);
  return `${days} дн назад`;
}
