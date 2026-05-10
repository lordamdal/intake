'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { AvatarPortrait } from '@/lib/svg/avatar-portrait';
import { cn } from '@/lib/utils';

export type AvatarMode = 'speaking' | 'listening' | 'adapting' | 'idle';
export type AvatarTone = 'human' | 'pet' | 'transition';

interface AvatarProps {
  mode: AvatarMode;
  tone?: AvatarTone;
  size?: number;
  className?: string;
}

export function Avatar({ mode, size = 96, className }: AvatarProps) {
  const prefersReducedMotion = useReducedMotion();
  const isSpeaking = mode === 'speaking';
  const isListening = mode === 'listening';
  const isAdapting = mode === 'adapting';
  const showRings = (isSpeaking || isListening || isAdapting) && !prefersReducedMotion;

  const ringColor = isAdapting
    ? 'var(--color-brand)'
    : isListening
    ? 'var(--color-ink-faint)'
    : 'var(--color-brand)';

  return (
    <div
      className={cn('relative flex items-center justify-center', className)}
      style={{ width: size + 48, height: size + 48 }}
      aria-label={`Avatar — ${mode}`}
    >
      {/* Pulse rings */}
      {showRings && (
        <>
          {[0, 0.4].map((delay, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: size + 16,
                height: size + 16,
                border: `2px solid ${ringColor}`,
                top: '50%',
                left: '50%',
                translateX: '-50%',
                translateY: '-50%',
              }}
              animate={{ scale: [1, 1.25], opacity: [0.5, 0] }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: 'easeOut',
                delay,
              }}
            />
          ))}
        </>
      )}

      {/* Portrait */}
      <motion.div
        style={{ width: size, height: size }}
        animate={isAdapting ? { opacity: [1, 0.7, 1] } : { opacity: 1 }}
        transition={isAdapting ? { duration: 0.8, repeat: 2 } : {}}
      >
        <AvatarPortrait
          mouthOpen={isSpeaking}
          className="w-full h-full rounded-full"
        />
      </motion.div>
    </div>
  );
}
