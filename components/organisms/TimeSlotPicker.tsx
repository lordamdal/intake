'use client';

import { IconCheck, IconClock } from '@tabler/icons-react';
import { Tier } from '@/lib/a2ui/tiers';
import { cn } from '@/lib/utils';

export const TIMESLOTPICKER_TIER = Tier.Controlled;

export interface TimeSlot {
  id: string;
  time: string;
  provider: string;
  available: boolean;
}

export interface TimeSlotPickerProps {
  urgency: 'same-day' | 'this-week' | 'flexible';
  department: 'urgent-care' | 'vet-urgent' | 'pediatric';
  slots: TimeSlot[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

const URGENCY_LABELS: Record<TimeSlotPickerProps['urgency'], string> = {
  'same-day': 'Same-day appointment',
  'this-week': 'This week',
  'flexible': 'Flexible timing',
};

export function TimeSlotPicker({ urgency, department, slots, selectedId, onSelect, className }: TimeSlotPickerProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[var(--color-ink-soft)]">Choose a time slot</p>
        <span className="text-xs text-[var(--color-ink-faint)] bg-[var(--color-paper-tint)] px-2 py-0.5 rounded-full">
          {URGENCY_LABELS[urgency]}
        </span>
      </div>
      <div className="space-y-2">
        {slots.map((slot) => {
          const isSelected = slot.id === selectedId;
          return (
            <button
              key={slot.id}
              onClick={() => slot.available && onSelect?.(slot.id)}
              disabled={!slot.available}
              className={cn(
                'w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-150',
                !slot.available && 'opacity-40 cursor-not-allowed',
                isSelected
                  ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)]'
                  : slot.available
                  ? 'border-[var(--color-line)] bg-[var(--color-surface)] hover:border-[var(--color-brand)]'
                  : 'border-[var(--color-line)] bg-[var(--color-paper-tint)]',
              )}
            >
              <div className="flex items-center gap-3">
                <IconClock
                  size={16}
                  className={isSelected ? 'text-[var(--color-brand)]' : 'text-[var(--color-ink-faint)]'}
                />
                <div className="flex-1">
                  <p className={cn('text-sm font-medium', isSelected ? 'text-[var(--color-brand)]' : 'text-[var(--color-ink-soft)]')}>
                    {slot.time}
                  </p>
                  <p className="text-xs text-[var(--color-ink-muted)]">{slot.provider}</p>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-[var(--color-brand)] flex items-center justify-center flex-shrink-0">
                    <IconCheck size={12} className="text-white" strokeWidth={3} />
                  </div>
                )}
                {!slot.available && (
                  <span className="text-xs text-[var(--color-ink-faint)]">Unavailable</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
