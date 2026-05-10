'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface LiveTranscriptProps {
  text: string;
  className?: string;
}

export function LiveTranscript({ text, className }: LiveTranscriptProps) {
  return (
    <div className={cn('relative flex flex-col items-center', className)}>
      {/* Tail pointer */}
      <div
        className="w-0 h-0"
        style={{
          borderLeft: '6px solid transparent',
          borderRight: '6px solid transparent',
          borderBottom: '7px solid var(--color-surface)',
          filter: 'drop-shadow(0 -1px 0 var(--color-line))',
        }}
      />
      <AnimatePresence mode="wait">
        <motion.div
          key={text}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="bg-[var(--color-surface)] border border-[var(--color-line)] rounded-xl px-4 py-2.5 shadow-sm max-w-xs text-center"
          role="status"
          aria-live="polite"
          aria-label="Agent speaking"
        >
          <p
            className="text-sm leading-relaxed text-[var(--color-ink-soft)]"
            style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}
          >
            {text}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
