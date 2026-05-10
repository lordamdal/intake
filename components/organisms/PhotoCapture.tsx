'use client';

import { useRef, type ChangeEvent } from 'react';
import { IconCamera, IconX } from '@tabler/icons-react';
import { Tier } from '@/lib/a2ui/tiers';
import { useDemoStore } from '@/lib/demo/store';
import { cn } from '@/lib/utils';

let __lastPhotoFeedback = 0;

export const PHOTOCAPTURE_TIER = Tier.Controlled;

export interface PhotoCaptureProps {
  captured?: string[];
  onCapture?: () => void;
  onRemove?: (index: number) => void;
  maxPhotos?: number;
  prompt?: string;
  interactive?: boolean;
  className?: string;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function PhotoCapture({
  captured = [],
  onCapture,
  onRemove,
  maxPhotos = 3,
  prompt,
  interactive,
  className,
}: PhotoCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addPhoto = useDemoStore((s) => s.addPhoto);
  const removePhoto = useDemoStore((s) => s.removePhoto);
  const sendUserMessage = useDemoStore((s) => s.sendUserMessage);

  const slots = Array.from({ length: maxPhotos });
  const remaining = maxPhotos - captured.length;

  const handleSlotClick = () => {
    if (onCapture) return onCapture();
    if (interactive) fileInputRef.current?.click();
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    let added = 0;
    for (const file of files.slice(0, remaining)) {
      try {
        const url = await readFileAsDataUrl(file);
        addPhoto(url);
        added += 1;
      } catch {
        /* ignore unreadable files */
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
    // Loop back into the agent so it knows photos arrived (debounced across mounts).
    if (added > 0 && interactive) {
      const now = Date.now();
      if (now - __lastPhotoFeedback > 1500) {
        __lastPhotoFeedback = now;
        const noun = added === 1 ? 'photo' : 'photos';
        sendUserMessage(`I just uploaded ${added} ${noun} from the canvas.`);
      }
    }
  };

  const handleRemove = (i: number) => {
    if (onRemove) return onRemove(i);
    if (interactive) removePhoto(i);
  };

  return (
    <div className={cn('space-y-3', className)}>
      <p className="text-sm font-medium text-[var(--color-ink-soft)]">
        {prompt ?? 'Add photos (optional)'}
      </p>
      <div className="grid grid-cols-3 gap-3">
        {slots.map((_, i) => {
          const url = captured[i];
          if (url) {
            return (
              <div
                key={i}
                className="relative aspect-square rounded-xl overflow-hidden border border-[var(--color-line)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Upload ${i + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={() => handleRemove(i)}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
                >
                  <IconX size={12} />
                </button>
              </div>
            );
          }
          const enabled = interactive || !!onCapture;
          return (
            <button
              key={i}
              type="button"
              onClick={handleSlotClick}
              disabled={!enabled}
              className={cn(
                'aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-all',
                enabled
                  ? 'border-[var(--color-line-strong)] bg-[var(--color-paper-tint)] text-[var(--color-ink-muted)] hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-soft)] hover:text-[var(--color-brand)] cursor-pointer'
                  : 'border-[var(--color-line)] bg-[var(--color-paper-tint)] text-[var(--color-ink-faint)] cursor-not-allowed',
              )}
            >
              <IconCamera size={20} />
              <span className="text-[10px] font-medium uppercase tracking-wider">Add</span>
            </button>
          );
        })}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
      <p className="text-xs text-[var(--color-ink-muted)]">
        Photos help the doctor assess your situation before you arrive.
      </p>
    </div>
  );
}
