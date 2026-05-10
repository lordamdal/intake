'use client';

import { motion } from 'framer-motion';
import { IconCheck, IconClock } from '@tabler/icons-react';
import { Tier } from '@/lib/a2ui/tiers';
import { cn } from '@/lib/utils';

export const APPOINTMENTFINDER_TIER = Tier.OpenEnded;

export interface TimeSlot {
  time: string;
  label?: string;
}

export interface ClinicCard {
  id: string;
  name: string;
  distance: string;
  waitMinutes: number;
  specialty?: string;
  slots: TimeSlot[];
}

export interface AppointmentFinderProps {
  clinics: ClinicCard[];
  selectedClinicId?: string;
  selectedTime?: string;
  onSelect?: (clinicId: string, time: string) => void;
  className?: string;
}

function waitColor(minutes: number): string {
  if (minutes <= 20) return 'var(--color-sev-1)';
  if (minutes <= 45) return 'var(--color-sev-2)';
  return 'var(--color-sev-3)';
}

export function AppointmentFinder({
  clinics,
  selectedClinicId,
  selectedTime,
  onSelect,
  className,
}: AppointmentFinderProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {clinics.map((clinic) => {
        const isSelectedClinic = selectedClinicId === clinic.id;
        return (
          <motion.div
            key={clinic.id}
            className={cn(
              'rounded-xl border overflow-hidden',
              isSelectedClinic ? 'border-[var(--color-brand)]' : 'border-[var(--color-line)]',
            )}
            animate={isSelectedClinic ? { boxShadow: '0 0 0 2px var(--color-brand-soft)' } : { boxShadow: 'none' }}
            transition={{ duration: 0.2 }}
          >
            {/* Clinic header */}
            <div className="px-4 py-3 bg-[var(--color-surface)] flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--color-ink)] truncate">{clinic.name}</p>
                {clinic.specialty && (
                  <p className="text-xs text-[var(--color-ink-muted)]">{clinic.specialty}</p>
                )}
                <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">{clinic.distance} away</p>
              </div>
              <div
                className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium flex-shrink-0"
                style={{ backgroundColor: waitColor(clinic.waitMinutes), color: 'var(--color-ink-soft)' }}
              >
                <IconClock size={11} />
                <span>~{clinic.waitMinutes} min</span>
              </div>
            </div>

            {/* Time slots */}
            <div className="px-4 py-3 bg-[var(--color-paper)] border-t border-[var(--color-line)] flex flex-wrap gap-2">
              {clinic.slots.map((slot) => {
                const isSelected = isSelectedClinic && selectedTime === slot.time;
                return (
                  <button
                    key={slot.time}
                    onClick={() => onSelect?.(clinic.id, slot.time)}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-150',
                      isSelected
                        ? 'bg-[var(--color-brand)] text-white border-[var(--color-brand)]'
                        : 'bg-[var(--color-surface)] text-[var(--color-ink-soft)] border-[var(--color-line)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]',
                    )}
                  >
                    {isSelected && <IconCheck size={12} />}
                    {slot.time}
                    {slot.label && <span className="opacity-70">· {slot.label}</span>}
                  </button>
                );
              })}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
