'use client';

import { Tier } from '@/lib/a2ui/tiers';
import { cn } from '@/lib/utils';

export const TIMELINEPICKER_TIER = Tier.Controlled;

export interface TimelineOption {
  id: string;
  label: string;
  description?: string;
}

export interface TimelinePickerProps {
  options?: TimelineOption[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

const DEFAULT_OPTIONS: TimelineOption[] = [
  { id: 'just-now', label: 'Just now', description: 'Within the last hour' },
  { id: 'today', label: 'Today', description: 'Earlier today' },
  { id: 'yesterday', label: 'Yesterday', description: '24–48 hours ago' },
  { id: 'few-days', label: 'A few days ago', description: '2–7 days ago' },
  { id: 'week-plus', label: 'More than a week', description: 'Ongoing or recurring' },
];

export function TimelinePicker({ options = DEFAULT_OPTIONS, selectedId, onSelect, className }: TimelinePickerProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <p className="text-sm font-medium text-[var(--color-ink-soft)]">When did this start?</p>
      <div className="space-y-2">
        {options.map((opt) => {
          const isSelected = opt.id === selectedId;
          return (
            <button
              key={opt.id}
              onClick={() => onSelect?.(opt.id)}
              className={cn(
                'w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-150',
                isSelected
                  ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)]'
                  : 'border-[var(--color-line)] bg-[var(--color-surface)] hover:border-[var(--color-line-strong)]',
              )}
              aria-pressed={isSelected}
            >
              <div className="flex items-center justify-between">
                <span className={cn('text-sm font-medium', isSelected ? 'text-[var(--color-brand)]' : 'text-[var(--color-ink-soft)]')}>
                  {opt.label}
                </span>
                {isSelected && (
                  <div className="w-4 h-4 rounded-full bg-[var(--color-brand)] flex items-center justify-center">
                    <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                      <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                )}
              </div>
              {opt.description && (
                <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{opt.description}</p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
