'use client';

import { useState, type FormEvent } from 'react';
import { IconUser, IconDog, IconHeart, IconArrowRight } from '@tabler/icons-react';
import { Tier } from '@/lib/a2ui/tiers';
import { useDemoStore } from '@/lib/demo/store';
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

type Stance = 'pick' | 'self' | 'someone';

export function PatientCard({ mode, patient, narrator, className }: PatientCardProps) {
  const sendUserMessage = useDemoStore((s) => s.sendUserMessage);
  const busy = useDemoStore((s) => s.busy);

  const [stance, setStance] = useState<Stance>('pick');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [forKind, setForKind] = useState<'child' | 'pet' | 'adult'>('adult');
  const [forName, setForName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (mode === 'identity-prompt' && !submitted) {
    if (stance === 'pick') {
      return (
        <div className={cn('space-y-4', className)}>
          <p className="text-sm font-medium text-[var(--color-ink-soft)]">Who are you here for today?</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setStance('self')}
              className="flex flex-col items-center gap-3 p-5 rounded-xl border-2 border-[var(--color-line)] bg-[var(--color-surface)] hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-soft)] transition-all duration-150 group"
            >
              <div className="w-10 h-10 rounded-full bg-[var(--color-brand-soft)] group-hover:bg-[var(--color-brand)] flex items-center justify-center transition-colors">
                <IconUser size={20} className="text-[var(--color-brand)] group-hover:text-white" />
              </div>
              <span className="text-sm font-medium text-[var(--color-ink-soft)]">I&apos;m the patient</span>
            </button>
            <button
              type="button"
              onClick={() => setStance('someone')}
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

    if (stance === 'self') {
      const submit = (e: FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        setSubmitted(true);
        const ageStr = age ? `, ${age} years old` : '';
        sendUserMessage(`I'm the patient. My name is ${name.trim()}${ageStr}.`);
      };
      return (
        <form onSubmit={submit} className={cn('space-y-3', className)}>
          <p className="text-sm font-medium text-[var(--color-ink-soft)]">Tell me about yourself</p>
          <div className="space-y-2">
            <input
              autoFocus
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink)] placeholder-[var(--color-ink-faint)] focus:outline-none focus:border-[var(--color-brand)] focus:ring-2 focus:ring-[var(--color-brand-soft)]"
            />
            <input
              type="number"
              inputMode="numeric"
              placeholder="Age (optional)"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              min={0}
              max={130}
              className="w-full px-4 py-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink)] placeholder-[var(--color-ink-faint)] focus:outline-none focus:border-[var(--color-brand)] focus:ring-2 focus:ring-[var(--color-brand-soft)]"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStance('pick')}
              className="text-xs text-[var(--color-ink-muted)] hover:text-[var(--color-ink-soft)]"
            >
              ← Back
            </button>
            <button
              type="submit"
              disabled={!name.trim() || busy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--color-brand)] text-white text-sm font-medium hover:bg-[var(--color-brand-deep)] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Continue <IconArrowRight size={14} />
            </button>
          </div>
        </form>
      );
    }

    // stance === 'someone'
    const submit = (e: FormEvent) => {
      e.preventDefault();
      if (!forName.trim()) return;
      setSubmitted(true);
      const ageStr = age ? `, age ${age}` : '';
      const kindLabel = forKind === 'child' ? 'my child' : forKind === 'pet' ? 'my pet' : 'someone';
      sendUserMessage(
        `I'm here for ${kindLabel}. Their name is ${forName.trim()}${ageStr}. My name is ${name.trim() || 'their caregiver'}.`,
      );
    };
    return (
      <form onSubmit={submit} className={cn('space-y-3', className)}>
        <p className="text-sm font-medium text-[var(--color-ink-soft)]">Who are they to you?</p>
        <div className="grid grid-cols-3 gap-2">
          {(['adult', 'child', 'pet'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setForKind(k)}
              className={cn(
                'px-3 py-2 rounded-xl border text-xs font-medium capitalize transition-colors',
                forKind === k
                  ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)] text-[var(--color-brand-deep)]'
                  : 'border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:border-[var(--color-line-strong)]',
              )}
            >
              {k === 'pet' ? 'Pet' : k === 'child' ? 'Child' : 'Adult'}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          <input
            autoFocus
            type="text"
            placeholder={forKind === 'pet' ? "Pet's name" : "Patient's name"}
            value={forName}
            onChange={(e) => setForName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink)] placeholder-[var(--color-ink-faint)] focus:outline-none focus:border-[var(--color-brand)] focus:ring-2 focus:ring-[var(--color-brand-soft)]"
          />
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink)] placeholder-[var(--color-ink-faint)] focus:outline-none focus:border-[var(--color-brand)] focus:ring-2 focus:ring-[var(--color-brand-soft)]"
          />
          <input
            type="number"
            inputMode="numeric"
            placeholder={forKind === 'pet' ? 'Pet age (optional)' : 'Age (optional)'}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            min={0}
            max={130}
            className="w-full px-4 py-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink)] placeholder-[var(--color-ink-faint)] focus:outline-none focus:border-[var(--color-brand)] focus:ring-2 focus:ring-[var(--color-brand-soft)]"
          />
        </div>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStance('pick')}
            className="text-xs text-[var(--color-ink-muted)] hover:text-[var(--color-ink-soft)]"
          >
            ← Back
          </button>
          <button
            type="submit"
            disabled={!forName.trim() || busy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--color-brand)] text-white text-sm font-medium hover:bg-[var(--color-brand-deep)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Continue <IconArrowRight size={14} />
          </button>
        </div>
      </form>
    );
  }

  if ((mode === 'self' || (mode === 'identity-prompt' && submitted)) && patient) {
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
