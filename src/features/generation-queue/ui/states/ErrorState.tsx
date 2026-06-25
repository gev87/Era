import { RotateCcw, ServerCrash } from 'lucide-react';
import { Button } from '@/shared/ui';

/** Shown when the simulated initial load fails (e.g. `?failInit`). */
export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-danger/30 bg-danger/5 px-6 py-16 text-center animate-fade-in">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10">
        <ServerCrash className="h-7 w-7 text-danger" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-text">Не удалось загрузить очередь</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">
        Произошёл сбой при инициализации. Проверьте соединение и попробуйте снова.
      </p>
      <Button className="mt-5" onClick={onRetry}>
        <RotateCcw className="h-4 w-4" />
        Повторить
      </Button>
    </div>
  );
}
