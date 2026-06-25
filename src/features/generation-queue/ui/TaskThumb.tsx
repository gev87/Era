import { AudioLines, Contrast, Play, Type, type LucideIcon } from 'lucide-react';
import type { GenType } from '@/entities/generation-task';
import { cn } from '@/shared/lib/cn';
import { TYPE_META } from '../lib/taskMeta';

const THUMB_ICON: Record<GenType, LucideIcon> = {
  text: Type,
  image: Contrast,
  video: Play,
  audio: AudioLines,
};

interface TaskThumbProps {
  type: GenType;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Type tile — a warm gradient square with the type icon in accent. (image/video
 * have no real preview asset, so the icon stands in for the thumbnail.)
 */
export function TaskThumb({ type, size = 'md', className }: TaskThumbProps) {
  const Icon = THUMB_ICON[type];
  const box = size === 'md' ? 'h-14 w-14 rounded-xl' : 'h-11 w-11 rounded-lg';
  return (
    <div
      aria-label={TYPE_META[type].label}
      className={cn(
        'flex shrink-0 items-center justify-center border border-border',
        'bg-gradient-to-br from-surface-3 to-surface-2 text-accent',
        box,
        className,
      )}
    >
      <Icon
        className={size === 'md' ? 'h-5 w-5' : 'h-4 w-4'}
        fill={type === 'video' ? 'currentColor' : 'none'}
      />
    </div>
  );
}
