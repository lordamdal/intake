'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IconStethoscope, IconUser, IconWaveSine } from '@tabler/icons-react';
import type { ChatMessage } from '@/lib/demo/store';
import { cn } from '@/lib/utils';

interface TranscriptPaneProps {
  history: ChatMessage[];
  busy?: boolean;
  className?: string;
}

export function TranscriptPane({ history, busy, className }: TranscriptPaneProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Pin to bottom as new turns arrive.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [history.length, busy]);

  return (
    <div className={cn('flex flex-col h-full bg-[var(--color-surface)]', className)}>
      <div className="flex-shrink-0 px-4 py-3 border-b border-[var(--color-line)] flex items-center gap-2">
        <IconWaveSine size={14} className="text-[var(--color-brand)]" />
        <p
          className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-ink-muted)]"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Live Transcript
        </p>
        {busy && (
          <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-[var(--color-brand)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand)] animate-pulse" />
            agent thinking
          </span>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {history.length === 0 && (
          <p className="text-xs italic text-[var(--color-ink-muted)] text-center mt-6">
            The conversation will appear here as you talk with Aria.
          </p>
        )}
        <AnimatePresence initial={false}>
          {history.map((msg, i) => (
            <motion.div
              key={`${i}-${msg.role}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="flex items-start gap-2"
            >
              <div
                className={cn(
                  'mt-0.5 w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center',
                  msg.role === 'agent'
                    ? 'bg-[var(--color-brand-soft)] text-[var(--color-brand-deep)]'
                    : 'bg-[var(--color-paper-tint)] text-[var(--color-ink-muted)]',
                )}
              >
                {msg.role === 'agent' ? <IconStethoscope size={12} /> : <IconUser size={12} />}
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    'text-[10px] uppercase tracking-wider mb-0.5',
                    msg.role === 'agent'
                      ? 'text-[var(--color-brand)] font-semibold'
                      : 'text-[var(--color-ink-muted)] font-medium',
                  )}
                >
                  {msg.role === 'agent' ? 'Aria' : 'You'}
                </p>
                <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed break-words">
                  {msg.text}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
