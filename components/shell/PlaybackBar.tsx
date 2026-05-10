'use client';

import { IconPlayerPlay, IconPlayerPause } from '@tabler/icons-react';
import { cn } from '@/lib/utils';

interface SceneMeta {
  id: string;
  name: string;
}

interface PlaybackBarProps {
  scenes: SceneMeta[];
  currentScene: number;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onGoTo: (index: number) => void;
  className?: string;
}

export function PlaybackBar({ scenes, currentScene, isPlaying, onPlay, onPause, onGoTo, className }: PlaybackBarProps) {
  return (
    <div
      className={cn(
        'fixed bottom-0 inset-x-0 z-50 flex items-center gap-3 px-4 py-3 border-t border-[var(--color-line)] bg-[var(--color-surface)]',
        className,
      )}
    >
      {/* Play / Pause */}
      <button
        onClick={isPlaying ? onPause : onPlay}
        aria-label={isPlaying ? 'Pause demo' : 'Play demo'}
        className="w-9 h-9 rounded-full bg-[var(--color-brand)] text-white flex items-center justify-center hover:bg-[var(--color-brand-deep)] transition-colors flex-shrink-0"
      >
        {isPlaying ? <IconPlayerPause size={16} /> : <IconPlayerPlay size={16} />}
      </button>

      {/* Scene jumps */}
      <div className="flex items-center gap-2 flex-1 min-w-0 overflow-x-auto no-scrollbar">
        {scenes.map((scene, i) => (
          <button
            key={scene.id}
            onClick={() => onGoTo(i)}
            aria-label={`Jump to scene ${i + 1}: ${scene.name}`}
            aria-current={i === currentScene ? 'true' : undefined}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 flex-shrink-0',
              i === currentScene
                ? 'bg-[var(--color-brand)] text-white'
                : 'bg-[var(--color-paper-tint)] text-[var(--color-ink-soft)] hover:bg-[var(--color-line)]',
            )}
          >
            <span
              className={cn(
                'w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold',
                i === currentScene ? 'bg-white text-[var(--color-brand)]' : 'bg-[var(--color-line-strong)] text-[var(--color-ink-muted)]',
              )}
            >
              {i + 1}
            </span>
            {scene.name}
          </button>
        ))}
      </div>

      {/* Scene counter */}
      <span className="flex-shrink-0 text-xs text-[var(--color-ink-faint)]">
        {currentScene + 1} / {scenes.length}
      </span>
    </div>
  );
}
