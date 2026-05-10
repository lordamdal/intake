'use client';

import { AnimatePresence, motion } from 'framer-motion';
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
  return (
    <div className={cn('flex flex-col h-full bg-[var(--color-paper)]', className)}>
      {/* Progress header */}
      <div className="flex-shrink-0 px-6 pt-5 pb-4 border-b border-[var(--color-line)] flex items-center gap-4">
        <ProgressDots steps={canvas.progress} label={canvas.stepLabel} />
      </div>

      {/* Question */}
      <div className="flex-shrink-0 px-6 pt-4 pb-2">
        <AnimatePresence mode="wait">
          <motion.h2
            key={`question-${sceneKey}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="text-xl font-semibold text-[var(--color-ink)] leading-snug"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {canvas.question}
          </motion.h2>
        </AnimatePresence>
      </div>

      {/* Organisms */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={`organisms-${sceneKey}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-5"
          >
            {canvas.organisms.map((org, i) => (
              <OrganismRenderer key={i} component={org.component} props={org.props} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
