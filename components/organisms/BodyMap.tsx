'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Tier } from '@/lib/a2ui/tiers';
import { BodyMapHumanAdult } from '@/lib/svg/bodymap-human-adult';
import { BodyMapHumanChild } from '@/lib/svg/bodymap-human-child';
import { BodyMapHumanPregnant } from '@/lib/svg/bodymap-human-pregnant';
import { BodyMapHumanSenior } from '@/lib/svg/bodymap-human-senior';
import { BodyMapDog } from '@/lib/svg/bodymap-dog';
import { BodyMapCat } from '@/lib/svg/bodymap-cat';
import { BodyMapBird } from '@/lib/svg/bodymap-bird';
import { BodyMapReptile } from '@/lib/svg/bodymap-reptile';
import { useDemoStore } from '@/lib/demo/store';
import { cn } from '@/lib/utils';

export const BODYMAP_TIER = Tier.OpenEnded;

export type BodyMapSpecies =
  | 'human-adult' | 'human-child' | 'human-pregnant' | 'human-senior'
  | 'dog' | 'cat' | 'bird' | 'reptile';

export interface MarkedPoint {
  x: number;
  y: number;
  severity?: 1 | 2 | 3 | 4 | 5;
}

export interface BodyMapProps {
  species: BodyMapSpecies;
  marked?: MarkedPoint[];
  onMark?: (point: { x: number; y: number }) => void;
  morphing?: boolean;
  narrator?: 'self' | 'parent' | 'owner';
  patientName?: string;
  interactive?: boolean;
  className?: string;
}

const SEV_COLORS: Record<number, string> = {
  1: 'var(--color-sev-1)',
  2: 'var(--color-sev-2)',
  3: 'var(--color-sev-3)',
  4: 'var(--color-sev-4)',
  5: 'var(--color-sev-5)',
};

function describeRegion(species: BodyMapSpecies, x: number, y: number): string {
  // Coarse 3x3 grid → human-friendly region name.
  const lateral = x < 35 ? 'right' : x > 65 ? 'left' : 'center';
  const vertical =
    y < 18 ? 'head'
      : y < 38 ? 'upper torso / chest'
      : y < 58 ? 'lower torso / abdomen'
      : y < 78 ? (species.startsWith('human') ? 'pelvis / upper leg' : 'hindquarters')
      : 'lower leg / foot';
  return `${lateral} side, ${vertical}`;
}

const SPECIES_LABELS: Record<BodyMapSpecies, string> = {
  'human-adult': 'Adult',
  'human-child': 'Child',
  'human-pregnant': 'Pregnant',
  'human-senior': 'Senior',
  dog: 'Dog',
  cat: 'Cat',
  bird: 'Bird',
  reptile: 'Reptile',
};

function BodySvg({
  species,
  onMark,
  className,
}: {
  species: BodyMapSpecies;
  onMark?: (point: { x: number; y: number }) => void;
  className?: string;
}) {
  const handleClick = onMark
    ? (x: number, y: number) => onMark({ x, y })
    : undefined;
  const props = { className, onClick: handleClick };
  switch (species) {
    case 'human-adult': return <BodyMapHumanAdult {...props} />;
    case 'human-child': return <BodyMapHumanChild {...props} />;
    case 'human-pregnant': return <BodyMapHumanPregnant {...props} />;
    case 'human-senior': return <BodyMapHumanSenior {...props} />;
    case 'dog': return <BodyMapDog {...props} />;
    case 'cat': return <BodyMapCat {...props} />;
    case 'bird': return <BodyMapBird {...props} />;
    case 'reptile': return <BodyMapReptile {...props} />;
  }
}

export function BodyMap({ species, marked = [], onMark, morphing, narrator, patientName, interactive, className }: BodyMapProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const addBodyMark = useDemoStore((s) => s.addBodyMark);
  const sendUserMessage = useDemoStore((s) => s.sendUserMessage);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFeedbackCount = useRef(marked.length);

  // After a brief silence following body marks, notify the agent
  // so it can ask follow-up questions about that location.
  useEffect(() => {
    if (!interactive) return;
    if (marked.length === lastFeedbackCount.current) return;
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => {
      const newest = marked[marked.length - 1];
      if (newest) {
        const region = describeRegion(species, newest.x, newest.y);
        sendUserMessage(`I tapped on the body map: ${region}.`);
      }
      lastFeedbackCount.current = marked.length;
    }, 1500);
    return () => {
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    };
  }, [marked, species, interactive, sendUserMessage]);

  const handleSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive && !onMark) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    if (onMark) onMark({ x, y });
    if (interactive) addBodyMark({ x, y, severity: 3 });
  };

  const showShimmer = morphing && !prefersReducedMotion;

  const narratorLabel =
    narrator && narrator !== 'self'
      ? narrator === 'parent'
        ? `Describing symptoms for ${patientName ?? 'child'}`
        : `Describing symptoms for ${patientName ?? 'pet'}`
      : null;

  const clickable = interactive || !!onMark;

  return (
    <div className={cn('flex flex-col items-center gap-3', className)}>
      <div
        ref={containerRef}
        onClick={handleSurfaceClick}
        className={cn('relative w-full max-w-xs select-none', clickable && 'cursor-crosshair')}
      >
        {/* Body map with morph animation */}
        <AnimatePresence mode="wait">
          <motion.div
            key={species}
            initial={prefersReducedMotion ? {} : { opacity: 0, scale: 0.92, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={prefersReducedMotion ? {} : { opacity: 0, scale: 0.92, rotate: -2 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.6,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative pointer-events-none"
          >
            <BodySvg
              species={species}
              className={cn('w-full', clickable && 'cursor-crosshair')}
            />

            {/* Marked points overlay */}
            <div className="absolute inset-0 pointer-events-none">
              {marked.map((pt, i) => (
                <div
                  key={i}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm"
                  style={{
                    left: `${pt.x}%`,
                    top: `${pt.y}%`,
                    width: 16 + (pt.severity ?? 1) * 2,
                    height: 16 + (pt.severity ?? 1) * 2,
                    backgroundColor: SEV_COLORS[pt.severity ?? 1],
                  }}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Shimmer overlay (Open Ended generation indicator) */}
        {showShimmer && (
          <motion.div
            className="absolute inset-0 rounded-lg pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.7, times: [0, 0.2, 0.8, 1], ease: 'easeInOut' }}
            style={{
              background: 'linear-gradient(90deg, transparent, var(--color-brand-soft), transparent)',
              backgroundSize: '200% 100%',
            }}
          />
        )}
      </div>

      {/* Species label */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-[var(--color-ink-faint)] uppercase tracking-wider">
          {SPECIES_LABELS[species]}
        </span>
        {clickable && (
          <span className="text-[10px] text-[var(--color-brand)] uppercase tracking-wider">
            · tap where it hurts
          </span>
        )}
      </div>

      {/* Narrator label */}
      {narratorLabel && (
        <p className="text-xs text-[var(--color-ink-muted)] italic text-center">
          {narratorLabel}
        </p>
      )}
    </div>
  );
}
