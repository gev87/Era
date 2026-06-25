import { Inbox, SearchX } from 'lucide-react';
import { Button } from '@/shared/ui';

interface EmptyStateProps {
  /** Empty because a filter/search matched nothing (vs. truly no tasks). */
  filtered: boolean;
  onReset?: () => void;
}

/** Meaningful empty view — never a bare div. */
export function EmptyState({ filtered, onReset }: EmptyStateProps) {
  const Icon = filtered ? SearchX : Inbox;
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/50 px-6 py-16 text-center animate-fade-in">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-2">
        <Icon className="h-7 w-7 text-faint" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-text">
        {filtered ? 'Ничего не найдено' : 'Очередь пуста'}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-muted">
        {filtered
          ? 'Под выбранные фильтры или поиск нет задач. Попробуйте изменить условия.'
          : 'Здесь появятся ваши генерации. Отправьте задачу — и она встанет в очередь.'}
      </p>
      {filtered && onReset && (
        <Button variant="secondary" size="sm" className="mt-5" onClick={onReset}>
          Сбросить фильтры
        </Button>
      )}
    </div>
  );
}
