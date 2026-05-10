'use client';

import { IconArrowRight, IconCalendar, IconMapPin, IconClock } from '@tabler/icons-react';
import { Tier } from '@/lib/a2ui/tiers';
import { cn } from '@/lib/utils';

export const NEXTSTEPSCARD_TIER = Tier.Declarative;

export interface NextStepsCardProps {
  heading: string;
  body: string;
  provider?: string;
  location?: string;
  time?: string;
  ctaLabel?: string;
  onCta?: () => void;
  steps?: string[];
  className?: string;
}

export function NextStepsCard({ heading, body, provider, location, time, ctaLabel, onCta, steps, className }: NextStepsCardProps) {
  return (
    <div
      className={cn('rounded-xl border border-[var(--color-brand)] overflow-hidden', className)}
      style={{ backgroundColor: 'var(--color-brand-soft)' }}
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-[var(--color-brand)] border-opacity-20">
        <h3
          className="text-base font-semibold text-[var(--color-brand-deep)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {heading}
        </h3>
        <p className="text-sm text-[var(--color-ink-soft)] mt-1 leading-relaxed">{body}</p>
      </div>

      {/* Appointment details */}
      {(provider || location || time) && (
        <div className="px-4 py-3 space-y-1.5 border-b border-[var(--color-brand)] border-opacity-20">
          {time && (
            <div className="flex items-center gap-2 text-sm text-[var(--color-ink-soft)]">
              <IconClock size={14} className="text-[var(--color-brand)] flex-shrink-0" />
              <span className="font-medium text-[var(--color-ink)]">{time}</span>
            </div>
          )}
          {provider && (
            <div className="flex items-center gap-2 text-sm text-[var(--color-ink-soft)]">
              <IconCalendar size={14} className="text-[var(--color-brand)] flex-shrink-0" />
              <span>{provider}</span>
            </div>
          )}
          {location && (
            <div className="flex items-center gap-2 text-sm text-[var(--color-ink-soft)]">
              <IconMapPin size={14} className="text-[var(--color-brand)] flex-shrink-0" />
              <span>{location}</span>
            </div>
          )}
        </div>
      )}

      {/* Steps */}
      {steps && steps.length > 0 && (
        <div className="px-4 py-3 space-y-1.5">
          <p className="text-xs font-semibold text-[var(--color-ink-muted)] uppercase tracking-wide">What to bring</p>
          <ul className="space-y-1.5">
            {steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-[var(--color-ink-soft)]">
                <span className="mt-0.5 w-4 h-4 rounded-full bg-[var(--color-brand)] text-white text-[9px] font-bold flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* CTA */}
      {ctaLabel && (
        <div className="px-4 pb-4">
          <button
            onClick={onCta}
            className="flex items-center gap-2 w-full justify-center py-2.5 px-4 rounded-lg bg-[var(--color-brand)] text-white text-sm font-semibold hover:bg-[var(--color-brand-deep)] transition-colors"
          >
            {ctaLabel}
            <IconArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
