import { useEffect, useRef, useState } from 'react';
import { ArrowUpDown, Search, X } from 'lucide-react';
import type { CountableStatus } from '@/entities/generation-task';
import { Chip } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import type { QueueFilters, SortMode, StatusFilter, TypeFilter } from '../model/selectors';

interface QueueToolbarProps {
  filters: QueueFilters;
  counts: Record<CountableStatus, number>;
  total: number;
  onStatusChange: (status: StatusFilter) => void;
  onTypeChange: (type: TypeFilter) => void;
  onSortChange: (sort: SortMode) => void;
  onQueryChange: (query: string) => void;
}

const STATUS_CHIPS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'queued', label: 'В очереди' },
  { value: 'running', label: 'Идёт' },
  { value: 'done', label: 'Готово' },
  { value: 'failed', label: 'Ошибка' },
];

const SORT_OPTIONS: Array<{ value: SortMode; label: string }> = [
  { value: 'newest', label: 'Сначала новые' },
  { value: 'oldest', label: 'Сначала старые' },
  { value: 'progress', label: 'По прогрессу' },
  { value: 'status', label: 'По статусу' },
];

const TYPE_OPTIONS: Array<{ value: TypeFilter; label: string }> = [
  { value: 'all', label: 'Все типы' },
  { value: 'text', label: 'Текст' },
  { value: 'image', label: 'Изображение' },
  { value: 'video', label: 'Видео' },
  { value: 'audio', label: 'Аудио' },
];

const SEARCH_DEBOUNCE_MS = 250;

export function QueueToolbar({
  filters,
  counts,
  total,
  onStatusChange,
  onTypeChange,
  onSortChange,
  onQueryChange,
}: QueueToolbarProps) {
  // Local input mirror so typing stays snappy; the query is debounced outward.
  const [draft, setDraft] = useState(filters.query);
  const onQueryRef = useRef(onQueryChange);
  onQueryRef.current = onQueryChange;

  useEffect(() => {
    const id = setTimeout(() => onQueryRef.current(draft), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [draft]);

  const chipCount = (value: StatusFilter): number => {
    if (value === 'all') return total;
    if (value === 'canceled') return 0;
    return counts[value as CountableStatus] ?? 0;
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Status filter chips — horizontally scrollable on mobile */}
      <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-0.5">
        {STATUS_CHIPS.map((chip) => (
          <Chip
            key={chip.value}
            active={filters.status === chip.value}
            count={chipCount(chip.value)}
            onClick={() => onStatusChange(chip.value)}
          >
            {chip.label}
          </Chip>
        ))}
      </div>

      {/* Search + sort + type */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <input
            type="search"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Поиск по промпту или модели…"
            aria-label="Поиск по промпту"
            className={cn(
              'h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-9 text-sm text-text',
              'placeholder:text-faint outline-none transition-colors',
              'focus-visible:border-accent/60 focus-visible:ring-2 focus-visible:ring-accent/30',
            )}
          />
          {draft && (
            <button
              type="button"
              aria-label="Очистить поиск"
              onClick={() => setDraft('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-faint hover:text-text"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <Select
          label="Тип"
          value={filters.type}
          onChange={(v) => onTypeChange(v as TypeFilter)}
          options={TYPE_OPTIONS}
        />

        <Select
          icon={<ArrowUpDown className="h-4 w-4 text-faint" />}
          label="Сортировка"
          value={filters.sort}
          onChange={(v) => onSortChange(v as SortMode)}
          options={SORT_OPTIONS}
        />
      </div>
    </div>
  );
}

interface SelectProps {
  label: string;
  value: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  onChange: (value: string) => void;
  icon?: React.ReactNode;
}

function Select({ label, value, options, onChange, icon }: SelectProps) {
  return (
    <div className="relative inline-flex items-center">
      {icon && <span className="pointer-events-none absolute left-3">{icon}</span>}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'h-10 cursor-pointer appearance-none rounded-lg border border-border bg-surface',
          'pr-8 text-sm text-text outline-none transition-colors',
          'focus-visible:border-accent/60 focus-visible:ring-2 focus-visible:ring-accent/30',
          icon ? 'pl-9' : 'pl-3',
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 text-faint">▾</span>
    </div>
  );
}
