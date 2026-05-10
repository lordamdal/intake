'use client';

import { motion } from 'framer-motion';
import { Tier } from '@/lib/a2ui/tiers';
import { cn } from '@/lib/utils';

export const URGENCYSCALE_TIER = Tier.Declarative;

const BANDS = [
  { value: 1 as const, range: '1–2', sevColor: 'var(--color-sev-1)', humanLabel: 'Mild', petLabel: 'Normal' },
  { value: 2 as const, range: '3–4', sevColor: 'var(--color-sev-2)', humanLabel: 'Noticeable', petLabel: 'Slightly off' },
  { value: 3 as const, range: '5–6', sevColor: 'var(--color-sev-3)', humanLabel: 'Uncomfortable', petLabel: 'Noticeably off' },
  { value: 4 as const, range: '7–8', sevColor: 'var(--color-sev-4)', humanLabel: 'Severe', petLabel: 'Distressed' },
  { value: 5 as const, range: '9–10', sevColor: 'var(--color-sev-5)', humanLabel: 'Critical', petLabel: 'Critical' },
];

export interface UrgencyScaleProps {
  value?: 1 | 2 | 3 | 4 | 5;
  onChange?: (value: 1 | 2 | 3 | 4 | 5) => void;
  context?: 'human' | 'pet';
  className?: string;
}

export function UrgencyScale({ value, onChange, context = 'human', className }: UrgencyScaleProps) {
  const question = context === 'human'
    ? 'How would you rate your pain?'
    : 'How is your pet behaving?';

  return (
    <div className={cn('space-y-3', className)}>
      <p className="text-sm font-medium text-[var(--color-ink-soft)]">{question}</p>
      <div className="flex gap-1.5">
        {BANDS.map((band) => {
          const isSelected = value === band.value;
          const label = context === 'human' ? band.humanLabel : band.petLabel;
          return (
            <motion.button
              key={band.value}
              onClick={() => onChange?.(band.value)}
              animate={isSelected ? { y: -2 } : { y: 0 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className={cn(
                'flex-1 flex flex-col items-center gap-1 py-3 rounded-lg border transition-all duration-150',
                isSelected
                  ? 'border-[var(--color-ink-soft)] shadow-md'
                  : 'border-[var(--color-line)] hover:border-[var(--color-line-strong)]',
              )}
              style={{
                backgroundColor: isSelected ? band.sevColor : 'var(--color-paper-tint)',
              }}
              aria-label={`${band.range}: ${label}`}
              aria-pressed={isSelected}
            >
              <span className="text-[11px] font-bold text-[var(--color-ink)]">{band.range}</span>
              <span className="text-[9px] text-center leading-tight text-[var(--color-ink-soft)] font-medium">
                {label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
