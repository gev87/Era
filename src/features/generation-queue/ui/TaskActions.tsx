import { useEffect, useRef, useState } from 'react';
import { Download, MoreHorizontal, RotateCcw, Trash2, X } from 'lucide-react';
import type { GenerationTask } from '@/entities/generation-task';
import { Button, IconButton } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';

interface TaskActionsProps {
  task: GenerationTask;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
  onDownload: (task: GenerationTask) => void;
  /** Icon-only primary action (desktop rows). Cards use labeled buttons. */
  compact?: boolean;
  className?: string;
}

/** Per-status primary action + an overflow menu (always at least "Удалить"). */
export function TaskActions({
  task,
  onCancel,
  onRetry,
  onRemove,
  onDownload,
  compact = false,
  className,
}: TaskActionsProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const isActive = task.status === 'running' || task.status === 'queued';
  const canRetry = task.status === 'failed' || task.status === 'canceled';

  return (
    <div className={cn('flex items-center gap-1', className)}>
      {/* Primary action */}
      {compact ? (
        <>
          {isActive && (
            <IconButton label="Отмена" onClick={() => onCancel(task.id)}>
              <X className="h-4 w-4" />
            </IconButton>
          )}
          {canRetry && (
            <IconButton label="Повторить" onClick={() => onRetry(task.id)}>
              <RotateCcw className="h-4 w-4" />
            </IconButton>
          )}
          {task.status === 'done' && (
            <IconButton label="Скачать" className="text-accent hover:text-accent" onClick={() => onDownload(task)}>
              <Download className="h-4 w-4" />
            </IconButton>
          )}
        </>
      ) : (
        <>
          {isActive && (
            <Button variant="secondary" size="sm" onClick={() => onCancel(task.id)}>
              <X className="h-4 w-4" />
              Отмена
            </Button>
          )}
          {canRetry && (
            <Button variant="secondary" size="sm" onClick={() => onRetry(task.id)}>
              <RotateCcw className="h-4 w-4" />
              Повторить
            </Button>
          )}
          {task.status === 'done' && (
            <Button variant="secondary" size="sm" onClick={() => onDownload(task)}>
              <Download className="h-4 w-4" />
              Скачать
            </Button>
          )}
        </>
      )}

      {/* Overflow menu */}
      <div className="relative" ref={menuRef}>
        <IconButton
          label="Ещё"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <MoreHorizontal className="h-4 w-4" />
        </IconButton>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 z-20 mt-1 w-44 animate-fade-in overflow-hidden rounded-xl border border-border bg-surface-2 p-1 shadow-xl shadow-black/40"
          >
            {task.status === 'done' && (
              <MenuItem onClick={() => { onDownload(task); setMenuOpen(false); }}>
                <Download className="h-4 w-4" />
                Скачать
              </MenuItem>
            )}
            {canRetry && (
              <MenuItem onClick={() => { onRetry(task.id); setMenuOpen(false); }}>
                <RotateCcw className="h-4 w-4" />
                Повторить
              </MenuItem>
            )}
            <MenuItem destructive onClick={() => { onRemove(task.id); setMenuOpen(false); }}>
              <Trash2 className="h-4 w-4" />
              Удалить
            </MenuItem>
          </div>
        )}
      </div>
    </div>
  );
}

function MenuItem({
  children,
  onClick,
  destructive = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <button
      role="menuitem"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors',
        destructive ? 'text-danger hover:bg-danger/10' : 'text-text hover:bg-surface-3',
      )}
    >
      {children}
    </button>
  );
}
