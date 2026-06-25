import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, Loader2 } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { useQueue } from '../model/useQueue';
import { TYPE_META } from '../lib/taskMeta';
import { ProgressBar } from './ProgressBar';

const QUEUE_PATH = '/queue';

/**
 * Global floating "downloads manager" for generations. Reads the SAME store as
 * the queue page (via useQueue) so its counters/progress can never drift.
 *
 * - 0 active            → hidden
 * - 1 active            → compact card (spinner, model, mini progress)
 * - 2+ active           → expanded widget (avg %, mini-list, "Открыть очередь →")
 * - collapsed (toggle)  → compact pill "N генераций · X%"
 *
 * Hidden on the queue page itself, where it would duplicate the screen.
 */
export function GenerationStatusBar() {
  const { activeTasks, activeCount, averageProgress } = useQueue();
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (activeCount === 0 || location.pathname === QUEUE_PATH) return null;

  const goToQueue = () => navigate(QUEUE_PATH);

  const shell =
    'fixed z-40 animate-slide-up ' +
    // desktop / tablet: pinned bottom-right
    'bottom-6 right-6 w-[360px] max-w-[calc(100vw-3rem)] ' +
    // mobile: full-width bottom panel, above input/nav, safe-area aware
    'max-sm:inset-x-0 max-sm:bottom-0 max-sm:right-0 max-sm:w-auto max-sm:max-w-none';

  // --- Collapsed pill (bonus) ---
  if (collapsed) {
    return (
      <div className={cn(shell, 'max-sm:px-3 max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom))]')}>
        <button
          onClick={() => setCollapsed(false)}
          className={cn(
            'group flex w-full items-center gap-2.5 rounded-full border border-border bg-surface-2/95 px-4 py-2.5',
            'shadow-xl shadow-black/30 backdrop-blur transition-colors hover:border-accent/40 sm:w-auto',
          )}
        >
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
          <span className="text-sm font-medium text-text">
            {activeCount} {pluralize(activeCount)} · {averageProgress}%
          </span>
          <ChevronDown className="h-4 w-4 rotate-180 text-faint" />
        </button>
      </div>
    );
  }

  const card =
    'rounded-2xl border border-border bg-surface-2/95 shadow-2xl shadow-black/40 backdrop-blur ' +
    'max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0 ' +
    'max-sm:pb-[env(safe-area-inset-bottom)]';

  // --- Single active task: compact card ---
  if (activeCount === 1) {
    const task = activeTasks[0];
    const { Icon, label } = TYPE_META[task.type];
    return (
      <div className={shell}>
        <button onClick={goToQueue} className={cn(card, 'block w-full p-4 text-left transition-colors hover:border-accent/40')}>
          <div className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-3">
              <Icon className="h-4 w-4 text-muted" />
              <Loader2 className="absolute inset-0 m-auto h-9 w-9 animate-spin text-accent/40" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-text">{label} · {task.model}</p>
              <p className="truncate text-xs text-muted">{task.prompt}</p>
            </div>
            <span className="shrink-0 font-mono text-sm tabular-nums text-accent">
              {task.status === 'running' ? `${task.progress}%` : 'в очереди'}
            </span>
          </div>
          <ProgressBar
            value={task.status === 'running' ? task.progress : 0}
            tone={task.status === 'running' ? 'accent' : 'muted'}
            size="sm"
            className="mt-3"
          />
        </button>
      </div>
    );
  }

  // --- Several active tasks: expanded widget ---
  const preview = activeTasks.slice(0, 3);
  const hiddenCount = activeCount - preview.length;

  return (
    <div className={shell}>
      <div className={cn(card, 'overflow-hidden')}>
        <div className="flex items-center gap-2.5 px-4 pt-3.5 pb-2.5">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-accent" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-text">Генерации идут</p>
            <p className="text-xs text-muted">
              {activeCount} {pluralize(activeCount)} · {averageProgress}%
            </p>
          </div>
          <button
            aria-label="Свернуть"
            onClick={() => setCollapsed(true)}
            className="rounded-md p-1 text-faint transition-colors hover:bg-surface-3 hover:text-text"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        <ul className="space-y-2 px-4 pb-2">
          {preview.map((task) => {
            const { Icon } = TYPE_META[task.type];
            return (
              <li key={task.id} className="flex items-center gap-2.5">
                <Icon className="h-3.5 w-3.5 shrink-0 text-faint" />
                <span className="min-w-0 flex-1 truncate text-xs text-muted">{task.prompt}</span>
                <div className="flex w-24 shrink-0 items-center gap-2">
                  <ProgressBar
                    value={task.status === 'running' ? task.progress : 0}
                    tone={task.status === 'running' ? 'accent' : 'muted'}
                    size="sm"
                  />
                  <span className="w-8 text-right font-mono text-[11px] tabular-nums text-faint">
                    {task.status === 'running' ? `${task.progress}%` : '—'}
                  </span>
                </div>
              </li>
            );
          })}
          {hiddenCount > 0 && (
            <li className="pt-0.5 text-xs text-faint">и ещё {hiddenCount}…</li>
          )}
        </ul>

        <button
          onClick={goToQueue}
          className="flex w-full items-center justify-center gap-1.5 border-t border-border px-4 py-3 text-sm font-medium text-accent transition-colors hover:bg-accent/10"
        >
          Открыть очередь
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/** Russian plural for "генерация". */
function pluralize(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'генерация активна';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'генерации активны';
  return 'генераций активны';
}
