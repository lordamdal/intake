'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { IconSparkles } from '@tabler/icons-react';
import { ProgressDots } from '@/components/molecules/ProgressDots';
import { OrganismRenderer } from '@/components/organisms/OrganismRenderer';
import type { CanvasState } from '@/lib/a2ui/types';
import { cn } from '@/lib/utils';

interface CanvasPaneProps {
  canvas: CanvasState;
  sceneKey: string | number;
  className?: string;
}

export function CanvasPane({ canvas, sceneKey, className }: CanvasPaneProps) {
  const isEmpty = canvas.organisms.length === 0;

  return (
    <div className={cn('flex flex-col h-full bg-[var(--color-paper)]', className)}>
      <div className="flex-shrink-0 px-8 pt-6 pb-4 border-b border-[var(--color-line)] flex items-center justify-between gap-4">
        <ProgressDots steps={canvas.progress} label={canvas.stepLabel} />
        <span className="text-[10px] uppercase tracking-widest text-[var(--color-ink-faint)] font-mono">
          A2UI Canvas
        </span>
      </div>

      {canvas.question && !isEmpty && (
        <div className="flex-shrink-0 px-8 pt-6 pb-3">
          <AnimatePresence mode="wait">
            <motion.h2
              key={`question-${sceneKey}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="text-2xl font-semibold text-[var(--color-ink)] leading-snug"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {canvas.question}
            </motion.h2>
          </AnimatePresence>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-8 py-6">
        {isEmpty ? (
          <EmptyState />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`organisms-${sceneKey}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-5 max-w-5xl mx-auto"
            >
              {canvas.organisms.map((org, i) => (
                <div
                  key={i}
                  className={cn(
                    'rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-5',
                    (org.component === 'DoctorReviewPacket' ||
                      org.component === 'TriageResult' ||
                      org.component === 'IntakeSummary' ||
                      org.component === 'AppointmentFinder') &&
                      'lg:col-span-2',
                  )}
                >
                  <OrganismRenderer component={org.component} props={org.props} />
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="max-w-md text-center space-y-4">
        <div className="inline-flex w-14 h-14 rounded-full items-center justify-center bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
          <IconSparkles size={26} />
        </div>
        <h3
          className="text-2xl font-semibold text-[var(--color-ink)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Your intake will build itself here
        </h3>
        <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
          Tell the receptionist what brought you in. As you talk, this canvas will
          fill with the right tools — body map, photo upload, symptom checklist —
          and end with a packet the doctor can review before you walk in.
        </p>
        <p className="text-[11px] text-[var(--color-ink-faint)] uppercase tracking-widest pt-2">
          Speak or type to begin
        </p>
      </div>
    </div>
  );
}
