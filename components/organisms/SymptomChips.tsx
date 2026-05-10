'use client';

import { useEffect, useRef, useState } from 'react';
import { Tier } from '@/lib/a2ui/tiers';
import { SYMPTOM_VOCAB } from '@/lib/a2ui/schema';
import { Chip } from '@/components/molecules/Chip';
import { useDemoStore } from '@/lib/demo/store';
import { cn } from '@/lib/utils';

export const SYMPTOMCHIPS_TIER = Tier.Declarative;

export type SymptomVocabulary =
  | 'human-extremity' | 'human-abdominal' | 'human-pediatric'
  | 'canine-extremity' | 'canine-general' | 'feline-general'
  | 'avian-general' | 'reptile-general';

export interface SymptomChipsProps {
  vocabulary: SymptomVocabulary;
  selected?: string[];
  onChange?: (selected: string[]) => void;
  interactive?: boolean;
  className?: string;
}

export function SymptomChips({ vocabulary, selected: selectedProp = [], onChange, interactive, className }: SymptomChipsProps) {
  const chips = SYMPTOM_VOCAB[vocabulary] ?? [];
  const [localSelected, setLocalSelected] = useState<string[]>(selectedProp);
  const selected = onChange ? selectedProp : interactive ? localSelected : selectedProp;
  const sendUserMessage = useDemoStore((s) => s.sendUserMessage);

  // Debounce a feedback message into the agent loop so the agent
  // sees what the patient confirmed without us spamming on every toggle.
  const sendTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSent = useRef<string>(selectedProp.slice().sort().join('|'));

  useEffect(() => {
    if (!interactive) return;
    const key = selected.slice().sort().join('|');
    if (key === lastSent.current) return;
    if (sendTimer.current) clearTimeout(sendTimer.current);
    sendTimer.current = setTimeout(() => {
      lastSent.current = key;
      if (selected.length === 0) return;
      sendUserMessage(`Confirming symptoms from the canvas: ${selected.join(', ')}.`);
    }, 1800);
    return () => {
      if (sendTimer.current) clearTimeout(sendTimer.current);
    };
  }, [selected, interactive, sendUserMessage]);

  const toggle = (chip: string) => {
    const next = selected.includes(chip)
      ? selected.filter((s) => s !== chip)
      : [...selected, chip];
    if (onChange) onChange(next);
    else if (interactive) setLocalSelected(next);
  };

  return (
    <div className={cn('space-y-3', className)}>
      <p className="text-sm font-medium text-[var(--color-ink-soft)]">Select all that apply</p>
      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <Chip
            key={chip}
            label={chip}
            variant={selected.includes(chip) ? 'selected' : 'default'}
            onClick={() => toggle(chip)}
          />
        ))}
      </div>
      {selected.length > 0 && (
        <p className="text-xs text-[var(--color-ink-muted)]">
          {selected.length} selected
        </p>
      )}
    </div>
  );
}
