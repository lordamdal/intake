'use client';

import { useState } from 'react';
import { Tier } from '@/lib/a2ui/tiers';
import { ConsentRow } from '@/components/molecules/ConsentRow';
import { cn } from '@/lib/utils';

export const CONSENTSTACK_TIER = Tier.Controlled;

export interface ConsentItem {
  id: string;
  label: string;
  description?: string;
  tooltip?: string;
  required?: boolean;
}

export interface ConsentStackProps {
  items: ConsentItem[];
  onComplete?: (allChecked: boolean) => void;
  className?: string;
}

export function ConsentStack({ items, onComplete, className }: ConsentStackProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const handleChange = (id: string, value: boolean) => {
    const next = { ...checked, [id]: value };
    setChecked(next);
    const requiredItems = items.filter((item) => item.required);
    const allRequired = requiredItems.every((item) => next[item.id]);
    onComplete?.(allRequired);
  };

  const requiredItems = items.filter((item) => item.required);
  const allRequiredChecked = requiredItems.every((item) => checked[item.id]);

  return (
    <div className={cn('space-y-4', className)}>
      <p className="text-sm font-medium text-[var(--color-ink-soft)]">Consent & Acknowledgments</p>
      <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] px-4 py-2">
        {items.map((item) => (
          <ConsentRow
            key={item.id}
            id={item.id}
            label={item.label}
            description={item.description}
            tooltip={item.tooltip}
            required={item.required}
            checked={checked[item.id] ?? false}
            onCheckedChange={(v) => handleChange(item.id, v)}
          />
        ))}
      </div>
      <button
        disabled={!allRequiredChecked}
        className={cn(
          'w-full py-3 px-6 rounded-xl text-sm font-semibold transition-all duration-200',
          allRequiredChecked
            ? 'bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-deep)] shadow-sm'
            : 'bg-[var(--color-paper-tint)] text-[var(--color-ink-faint)] cursor-not-allowed',
        )}
      >
        Sign &amp; Continue
      </button>
    </div>
  );
}
