'use client';

import { motion } from 'framer-motion';
import { Tier } from '@/lib/a2ui/tiers';
import { cn } from '@/lib/utils';

export const QUICKQUESTIONS_TIER = Tier.Declarative;

export interface QuickQuestion {
  id: string;
  text: string;
  type: 'yesno' | 'choice';
  options?: string[];
}

export interface QuickQuestionsProps {
  questions: QuickQuestion[];
  answers?: Record<string, string>;
  onAnswer?: (id: string, value: string) => void;
  className?: string;
}

export function QuickQuestions({ questions, answers = {}, onAnswer, className }: QuickQuestionsProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {questions.map((q) => {
        const opts = q.type === 'yesno' ? ['Yes', 'No'] : (q.options ?? []);
        const answered = answers[q.id];
        return (
          <div key={q.id} className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--color-line)]">
              <p className="text-sm font-medium text-[var(--color-ink)]">{q.text}</p>
            </div>
            <div className="px-4 py-3 flex flex-wrap gap-2">
              {opts.map((opt) => {
                const isSelected = answered === opt;
                return (
                  <motion.button
                    key={opt}
                    onClick={() => onAnswer?.(q.id, opt)}
                    animate={isSelected ? { scale: 1.0 } : { scale: 1.0 }}
                    whileTap={{ scale: 0.97 }}
                    className={cn(
                      'px-4 py-2 rounded-lg text-sm font-medium border transition-all duration-150',
                      isSelected
                        ? 'bg-[var(--color-brand)] text-white border-[var(--color-brand)]'
                        : 'bg-[var(--color-paper-tint)] text-[var(--color-ink-soft)] border-[var(--color-line)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]',
                    )}
                    aria-pressed={isSelected}
                  >
                    {opt}
                  </motion.button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
