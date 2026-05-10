'use client';

import { Tier } from '@/lib/a2ui/tiers';
import { PhotoTile } from '@/components/molecules/PhotoTile';
import { cn } from '@/lib/utils';

export const PHOTOCAPTURE_TIER = Tier.Controlled;

export interface PhotoCaptureProps {
  captured?: string[];
  onCapture?: () => void;
  onRemove?: (index: number) => void;
  maxPhotos?: number;
  className?: string;
}

export function PhotoCapture({ captured = [], onCapture, onRemove, maxPhotos = 3, className }: PhotoCaptureProps) {
  const slots = Array.from({ length: maxPhotos });

  return (
    <div className={cn('space-y-3', className)}>
      <p className="text-sm font-medium text-[var(--color-ink-soft)]">Add photos (optional)</p>
      <div className="grid grid-cols-3 gap-3">
        {slots.map((_, i) => (
          <PhotoTile
            key={i}
            imageUrl={captured[i]}
            onCapture={captured[i] ? undefined : onCapture}
            onRemove={captured[i] ? () => onRemove?.(i) : undefined}
          />
        ))}
      </div>
      <p className="text-xs text-[var(--color-ink-muted)]">
        Photos help the care team assess your situation before you arrive.
      </p>
    </div>
  );
}
