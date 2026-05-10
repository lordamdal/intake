'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface WaveformProps {
  active?: boolean;
  barCount?: number;
  className?: string;
}

const DELAYS = [0, 0.15, 0.3, 0.15, 0];

export function Waveform({ active, barCount = 5, className }: WaveformProps) {
  const prefersReducedMotion = useReducedMotion();
  const animated = active && !prefersReducedMotion;

  return (
    <div
      className={cn('flex items-center gap-0.5', className)}
      aria-hidden="true"
      style={{ height: 24 }}
    >
      {Array.from({ length: barCount }).map((_, i) => (
        <motion.div
          key={i}
          className="rounded-full"
          style={{
            width: 3,
            backgroundColor: 'var(--color-brand)',
          }}
          animate={
            animated
              ? { height: [6, 22, 6], opacity: 1 }
              : { height: 6, opacity: 0.4 }
          }
          transition={
            animated
              ? {
                  duration: 0.9,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: DELAYS[i % DELAYS.length],
                }
              : { duration: 0.3 }
          }
        />
      ))}
    </div>
  );
}
