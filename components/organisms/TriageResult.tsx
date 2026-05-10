'use client';

import { IconAlertTriangle, IconHome, IconCalendarEvent } from '@tabler/icons-react';
import { Tier } from '@/lib/a2ui/tiers';
import { cn } from '@/lib/utils';

export const TRIAGERESULT_TIER = Tier.Declarative;

export type TriagePath = 'clinic' | 'home-care';

export interface TriageResultProps {
  urgencyLabel: string;
  sevLevel: 1 | 2 | 3 | 4 | 5;
  assessment: string;
  recommendation: TriagePath;
  clinicReason?: string;
  homeReason?: string;
  onChoose?: (path: TriagePath) => void;
  className?: string;
}

const SEV_COLORS: Record<number, string> = {
  1: 'var(--color-sev-1)',
  2: 'var(--color-sev-2)',
  3: 'var(--color-sev-3)',
  4: 'var(--color-sev-4)',
  5: 'var(--color-sev-5)',
};

export function TriageResult({
  urgencyLabel,
  sevLevel,
  assessment,
  recommendation,
  clinicReason,
  homeReason,
  onChoose,
  className,
}: TriageResultProps) {
  return (
    <div className={cn('space-y-4', className)}>
      {/* Assessment header */}
      <div
        className="rounded-xl p-4 space-y-2"
        style={{ backgroundColor: SEV_COLORS[sevLevel] }}
      >
        <div className="flex items-center gap-2">
          <IconAlertTriangle size={16} className="text-[var(--color-ink-soft)]" />
          <span className="text-xs font-semibold text-[var(--color-ink-soft)] uppercase tracking-wider">
            {urgencyLabel}
          </span>
        </div>
        <p
          className="text-sm leading-relaxed text-[var(--color-ink)]"
          style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}
        >
          {assessment}
        </p>
      </div>

      {/* Path options */}
      <p className="text-xs font-semibold text-[var(--color-ink-muted)] uppercase tracking-wide">
        We recommend
      </p>
      <div className="grid grid-cols-2 gap-3">
        {/* Clinic path */}
        <button
          onClick={() => onChoose?.('clinic')}
          className={cn(
            'flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-center transition-all duration-150',
            recommendation === 'clinic'
              ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)]'
              : 'border-[var(--color-line)] bg-[var(--color-surface)] hover:border-[var(--color-brand)] opacity-60',
          )}
        >
          <IconCalendarEvent size={22} className={recommendation === 'clinic' ? 'text-[var(--color-brand)]' : 'text-[var(--color-ink-muted)]'} />
          <span className={cn('text-sm font-semibold', recommendation === 'clinic' ? 'text-[var(--color-brand-deep)]' : 'text-[var(--color-ink-muted)]')}>
            Visit a clinic
          </span>
          {clinicReason && (
            <span className="text-[11px] text-[var(--color-ink-muted)] leading-snug">{clinicReason}</span>
          )}
          {recommendation === 'clinic' && (
            <span className="text-[10px] font-bold text-[var(--color-brand)] uppercase tracking-wide">Recommended</span>
          )}
        </button>

        {/* Home care path */}
        <button
          onClick={() => onChoose?.('home-care')}
          className={cn(
            'flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-center transition-all duration-150',
            recommendation === 'home-care'
              ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)]'
              : 'border-[var(--color-line)] bg-[var(--color-surface)] hover:border-[var(--color-brand)] opacity-60',
          )}
        >
          <IconHome size={22} className={recommendation === 'home-care' ? 'text-[var(--color-brand)]' : 'text-[var(--color-ink-muted)]'} />
          <span className={cn('text-sm font-semibold', recommendation === 'home-care' ? 'text-[var(--color-brand-deep)]' : 'text-[var(--color-ink-muted)]')}>
            Home care
          </span>
          {homeReason && (
            <span className="text-[11px] text-[var(--color-ink-muted)] leading-snug">{homeReason}</span>
          )}
          {recommendation === 'home-care' && (
            <span className="text-[10px] font-bold text-[var(--color-brand)] uppercase tracking-wide">Recommended</span>
          )}
        </button>
      </div>
    </div>
  );
}
