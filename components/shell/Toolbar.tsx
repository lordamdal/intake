'use client';

import { IconStethoscope } from '@tabler/icons-react';
import { cn } from '@/lib/utils';

interface ToolbarProps {
  showProtocol: boolean;
  onToggleProtocol: () => void;
  className?: string;
}

export function Toolbar({ showProtocol, onToggleProtocol, className }: ToolbarProps) {
  return (
    <header
      className={cn(
        'flex items-center justify-between px-5 h-12 border-b border-[var(--color-line)] bg-[var(--color-surface)] flex-shrink-0',
        className,
      )}
    >
      {/* Wordmark */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-[var(--color-brand)] flex items-center justify-center">
          <IconStethoscope size={16} className="text-white" />
        </div>
        <span
          className="text-base font-semibold tracking-tight text-[var(--color-ink)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Intake
        </span>
        <span className="text-xs text-[var(--color-ink-faint)] bg-[var(--color-paper-tint)] px-2 py-0.5 rounded-full ml-1">
          A2UI Demo
        </span>
      </div>

      {/* Protocol toggle */}
      <button
        onClick={onToggleProtocol}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150',
          showProtocol
            ? 'bg-[var(--color-ink)] text-[var(--color-paper)] hover:bg-[var(--color-ink-soft)]'
            : 'bg-[var(--color-paper-tint)] text-[var(--color-ink-soft)] hover:bg-[var(--color-line)]',
        )}
      >
        <span className="font-mono text-[10px]">{'</>'}</span>
        Protocol
      </button>
    </header>
  );
}
