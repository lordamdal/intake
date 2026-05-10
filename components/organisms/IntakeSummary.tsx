'use client';

import { IconEdit } from '@tabler/icons-react';
import { Tier } from '@/lib/a2ui/tiers';
import { SummaryRow } from '@/components/molecules/SummaryRow';
import { cn } from '@/lib/utils';

export const INTAKESUMMARY_TIER = Tier.Controlled;

export interface SummarySection {
  title: string;
  rows: Array<{ label: string; value: string; highlight?: boolean }>;
  onEdit?: () => void;
}

export interface IntakeSummaryProps {
  sections: SummarySection[];
  className?: string;
}

export function IntakeSummary({ sections, className }: IntakeSummaryProps) {
  return (
    <div className={cn('space-y-4', className)}>
      <p className="text-sm font-semibold text-[var(--color-ink)]" style={{ fontFamily: 'var(--font-display)' }}>
        Review your intake
      </p>
      {sections.map((section) => (
        <div
          key={section.title}
          className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--color-paper-tint)] border-b border-[var(--color-line)]">
            <span className="text-xs font-semibold text-[var(--color-ink-muted)] uppercase tracking-wider">
              {section.title}
            </span>
            {section.onEdit && (
              <button
                onClick={section.onEdit}
                className="flex items-center gap-1 text-xs text-[var(--color-brand)] hover:text-[var(--color-brand-deep)] transition-colors"
              >
                <IconEdit size={12} />
                Edit
              </button>
            )}
          </div>
          <div className="px-4 py-1">
            {section.rows.map((row) => (
              <SummaryRow key={row.label} label={row.label} value={row.value} highlight={row.highlight} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
