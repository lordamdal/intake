'use client';

import { IconUser, IconDog, IconHeart } from '@tabler/icons-react';
import { Tier } from '@/lib/a2ui/tiers';
import { cn } from '@/lib/utils';

export const PATIENTCARD_TIER = Tier.Controlled;

export interface PatientCardProps {
  mode: 'identity-prompt' | 'self' | 'narrator';
  patient?: { name: string; species?: string; age?: number };
  narrator?: { name: string; relationship: 'parent' | 'owner' | 'caregiver' };
  onSelectSelf?: () => void;
  onSelectNarrator?: () => void;
  className?: string;
}

const RELATIONSHIP_LABELS: Record<string, string> = {
  parent: 'Parent / Guardian',
  owner: 'Pet Owner',
  caregiver: 'Caregiver',
};

export function PatientCard({ mode, patient, narrator, onSelectSelf, onSelectNarrator, className }: PatientCardProps) {
  if (mode === 'identity-prompt') {
    return (
      <div className={cn('space-y-3', className)}>
        <p className="text-sm font-medium text-[var(--color-ink-soft)]">Who are you here for today?</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onSelectSelf}
            className="flex flex-col items-center gap-3 p-5 rounded-xl border-2 border-[var(--color-line)] bg-[var(--color-surface)] hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-soft)] transition-all duration-150 group"
          >
            <div className="w-10 h-10 rounded-full bg-[var(--color-brand-soft)] group-hover:bg-[var(--color-brand)] flex items-center justify-center transition-colors">
              <IconUser size={20} className="text-[var(--color-brand)] group-hover:text-white" />
            </div>
            <span className="text-sm font-medium text-[var(--color-ink-soft)]">I&apos;m the patient</span>
          </button>
          <button
            onClick={onSelectNarrator}
            className="flex flex-col items-center gap-3 p-5 rounded-xl border-2 border-[var(--color-line)] bg-[var(--color-surface)] hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-soft)] transition-all duration-150 group"
          >
            <div className="w-10 h-10 rounded-full bg-[var(--color-brand-soft)] group-hover:bg-[var(--color-brand)] flex items-center justify-center transition-colors">
              <IconHeart size={20} className="text-[var(--color-brand)] group-hover:text-white" />
            </div>
            <span className="text-sm font-medium text-[var(--color-ink-soft)]">I&apos;m here for someone</span>
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'self' && patient) {
    return (
      <div className={cn('flex items-center gap-3 px-4 py-3 rounded-xl bg-[var(--color-brand-soft)] border border-[var(--color-brand)]', className)}>
        <div className="w-8 h-8 rounded-full bg-[var(--color-brand)] flex items-center justify-center flex-shrink-0">
          <IconUser size={16} className="text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-[var(--color-brand-deep)]">{patient.name}</p>
          {patient.age && (
            <p className="text-xs text-[var(--color-brand)]">{patient.age} years old</p>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'narrator' && patient && narrator) {
    return (
      <div className={cn('space-y-2', className)}>
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[var(--color-paper-tint)] border border-[var(--color-line)]">
          <div className="w-8 h-8 rounded-full bg-[var(--color-ink-faint)] flex items-center justify-center flex-shrink-0">
            <IconUser size={16} className="text-white" />
          </div>
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">{RELATIONSHIP_LABELS[narrator.relationship]}</p>
            <p className="text-sm font-medium text-[var(--color-ink-soft)]">{narrator.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[var(--color-brand-soft)] border border-[var(--color-brand)]">
          <div className="w-8 h-8 rounded-full bg-[var(--color-brand)] flex items-center justify-center flex-shrink-0">
            {patient.species ? <IconDog size={16} className="text-white" /> : <IconUser size={16} className="text-white" />}
          </div>
          <div>
            <p className="text-xs text-[var(--color-brand)]">Patient{patient.species ? ` · ${patient.species}` : ''}</p>
            <p className="text-sm font-semibold text-[var(--color-brand-deep)]">{patient.name}</p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
