'use client';

import { IconCamera, IconX } from '@tabler/icons-react';
import { cn } from '@/lib/utils';

interface PhotoTileProps {
  imageUrl?: string;
  onRemove?: () => void;
  onCapture?: () => void;
  className?: string;
}

export function PhotoTile({ imageUrl, onRemove, onCapture, className }: PhotoTileProps) {
  if (imageUrl) {
    return (
      <div className={cn('relative rounded-lg overflow-hidden aspect-square bg-[var(--color-paper-tint)]', className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt="Captured" className="w-full h-full object-cover" />
        {onRemove && (
          <button
            onClick={onRemove}
            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[var(--color-ink)] bg-opacity-60 flex items-center justify-center text-white hover:bg-opacity-80 transition-opacity"
            aria-label="Remove photo"
          >
            <IconX size={12} />
          </button>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={onCapture}
      className={cn(
        'aspect-square rounded-lg border-2 border-dashed border-[var(--color-line-strong)] flex flex-col items-center justify-center gap-2 text-[var(--color-ink-faint)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] transition-colors bg-[var(--color-paper-tint)]',
        className,
      )}
      aria-label="Add photo"
    >
      <IconCamera size={20} />
      <span className="text-xs">Add photo</span>
    </button>
  );
}
