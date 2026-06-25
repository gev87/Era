import { AudioLines, ImageIcon, Type, Video, type LucideIcon } from 'lucide-react';
import type { GenType, TaskStatus } from '@/entities/generation-task';

interface TypeMeta {
  label: string;
  Icon: LucideIcon;
  /** Tailwind classes for the type avatar/thumbnail tint. */
  tint: string;
}

export const TYPE_META: Record<GenType, TypeMeta> = {
  text: { label: 'Текст', Icon: Type, tint: 'bg-sky-500/15 text-sky-300' },
  image: { label: 'Изображение', Icon: ImageIcon, tint: 'bg-violet-500/15 text-violet-300' },
  video: { label: 'Видео', Icon: Video, tint: 'bg-rose-500/15 text-rose-300' },
  audio: { label: 'Аудио', Icon: AudioLines, tint: 'bg-emerald-500/15 text-emerald-300' },
};

interface StatusMeta {
  label: string;
  /** Badge text + background + dot classes (token-based). */
  badge: string;
  dot: string;
}

export const STATUS_META: Record<TaskStatus, StatusMeta> = {
  queued: { label: 'В очереди', badge: 'bg-neutral/15 text-muted', dot: 'bg-neutral' },
  running: { label: 'Идёт', badge: 'bg-accent/15 text-accent', dot: 'bg-accent' },
  done: { label: 'Готово', badge: 'bg-success/15 text-success', dot: 'bg-success' },
  failed: { label: 'Ошибка', badge: 'bg-danger/15 text-danger', dot: 'bg-danger' },
  canceled: { label: 'Отменено', badge: 'bg-faint/15 text-faint', dot: 'bg-faint' },
};
