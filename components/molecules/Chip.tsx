'use client';

import { cn } from '@/lib/utils';
import { Tier, TIER_META } from '@/lib/a2ui/tiers';

type ChipVariant = 'default' | 'selected' | 'muted';

interface ChipProps {
  label: string;
  variant?: ChipVariant;
  tier?: Tier;
  onClick?: () => void;
  className?: string;
}

export function Chip({ label, variant = 'default', tier, onClick, className }: ChipProps) {
  const isClickable = !!onClick;

  const baseStyles = 'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium transition-all duration-150 select-none';

  let colorStyles = '';
  if (tier) {
    colorStyles = 'text-[var(--color-ink-soft)]';
  } else if (variant === 'selected') {
    colorStyles = 'bg-[var(--color-brand)] text-white border border-[var(--color-brand)]';
  } else if (variant === 'muted') {
    colorStyles = 'bg-[var(--color-paper-tint)] text-[var(--color-ink-muted)] border border-[var(--color-line)]';
  } else {
    colorStyles = 'bg-[var(--color-paper-tint)] text-[var(--color-ink-soft)] border border-[var(--color-line)] hover:border-[var(--color-line-strong)]';
  }

  const style = tier
    ? { backgroundColor: TIER_META[tier].color, border: `1px solid ${TIER_META[tier].color}` }
    : undefined;

  return (
    <span
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={onClick}
      onKeyDown={isClickable ? (e) => e.key === 'Enter' && onClick() : undefined}
      className={cn(baseStyles, colorStyles, isClickable && 'cursor-pointer', className)}
      style={style}
    >
      {label}
    </span>
  );
}
