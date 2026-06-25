import { X } from 'lucide-react';
import { Button, IconButton } from '@/shared/ui';

interface ToastProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onClose: () => void;
}

/** Bottom-centered toast with an optional action (used for undo / download). */
export function Toast({ message, actionLabel, onAction, onClose }: ToastProps) {
  return (
    <div
      role="status"
      className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-border bg-surface-2/95 px-4 py-3 shadow-2xl shadow-black/40 backdrop-blur animate-slide-up max-sm:left-4 max-sm:right-4 max-sm:translate-x-0"
    >
      <span className="text-sm text-text">{message}</span>
      {actionLabel && onAction && (
        <Button variant="ghost" size="sm" className="text-accent hover:text-accent" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
      <IconButton label="Закрыть" className="h-7 w-7" onClick={onClose}>
        <X className="h-4 w-4" />
      </IconButton>
    </div>
  );
}
