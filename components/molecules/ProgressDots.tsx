'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type StepState = 'done' | 'active' | 'pending';

interface ProgressDotsProps {
  steps: StepState[];
  label?: string;
  className?: string;
}

export function ProgressDots({ steps, label, className }: ProgressDotsProps) {
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {steps.map((state, i) => (
        <motion.div
          key={i}
          className="rounded-full"
          animate={
            state === 'active'
              ? { width: 32, opacity: 1, backgroundColor: 'var(--color-brand)' }
              : state === 'done'
              ? { width: 18, opacity: 0.4, backgroundColor: 'var(--color-brand)' }
              : { width: 18, opacity: 1, backgroundColor: 'var(--color-line-strong)' }
          }
          style={{ height: 4 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        />
      ))}
      {label && (
        <span className="ml-2 text-xs font-medium text-[var(--color-ink-muted)]">
          {label}
        </span>
      )}
    </div>
  );
}
