'use client';

import {
  IconUser,
  IconAlertTriangle,
  IconStethoscope,
  IconClipboardList,
  IconPhoto,
  IconMapPin,
  IconCircleDot,
  IconHeartbeat,
} from '@tabler/icons-react';
import { Tier } from '@/lib/a2ui/tiers';
import { cn } from '@/lib/utils';

export const DOCTORREVIEWPACKET_TIER = Tier.Declarative;

export interface DoctorReviewPacketProps {
  patient?: { name?: string; age?: number; species?: string };
  narrator?: { name?: string; relationship?: string };
  chiefComplaint?: string;
  historyOfPresentIllness?: string;
  symptoms?: string[];
  painLevel?: number;
  duration?: string;
  bodyArea?: string;
  species?: string;
  bodyMarks?: Array<{ x: number; y: number; severity?: number; note?: string }>;
  photos?: string[];
  urgency?: string;
  sevLevel?: number;
  recommendation?: 'home' | 'clinic' | 'er' | string;
  assessment?: string;
  redFlags?: string[];
  allergies?: string;
  medications?: string;
  className?: string;
}

const SEV_COLORS: Record<number, string> = {
  1: 'var(--color-sev-1)',
  2: 'var(--color-sev-2)',
  3: 'var(--color-sev-3)',
  4: 'var(--color-sev-4)',
  5: 'var(--color-sev-5)',
};

const RECOMMENDATION_LABEL: Record<string, string> = {
  home: 'Home care',
  clinic: 'Clinic visit',
  er: 'Emergency room',
};

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-[var(--color-ink-muted)]">{icon}</span>
        <h4 className="text-[11px] font-semibold tracking-widest uppercase text-[var(--color-ink-muted)]">
          {title}
        </h4>
      </div>
      <div className="text-sm text-[var(--color-ink)] leading-relaxed">{children}</div>
    </div>
  );
}

export function DoctorReviewPacket({
  patient,
  narrator,
  chiefComplaint,
  historyOfPresentIllness,
  symptoms = [],
  painLevel,
  duration,
  bodyArea,
  bodyMarks = [],
  photos = [],
  urgency,
  sevLevel,
  recommendation,
  assessment,
  redFlags = [],
  allergies,
  medications,
  className,
}: DoctorReviewPacketProps) {
  const sevColor = sevLevel ? SEV_COLORS[sevLevel] : SEV_COLORS[3];
  const recLabel = recommendation ? RECOMMENDATION_LABEL[recommendation] ?? recommendation : null;

  return (
    <div
      className={cn(
        'rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] overflow-hidden',
        className,
      )}
    >
      {/* Header */}
      <div
        className="px-5 py-4 border-b border-[var(--color-line)]"
        style={{ background: 'var(--color-paper-tint)' }}
      >
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-[10px] font-semibold tracking-widest uppercase text-[var(--color-ink-muted)]">
              Doctor handoff
            </p>
            <h3
              className="text-lg font-semibold text-[var(--color-ink)] mt-0.5"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {patient?.name ?? 'Unknown patient'}
              {patient?.age ? ` · ${patient.age}` : ''}
              {patient?.species ? ` · ${patient.species}` : ''}
            </h3>
            {narrator?.name && (
              <p className="text-xs text-[var(--color-ink-muted)] mt-0.5 italic">
                Narrated by {narrator.name}
                {narrator.relationship ? ` (${narrator.relationship})` : ''}
              </p>
            )}
          </div>
          {urgency && (
            <div
              className="rounded-lg px-3 py-2 flex items-center gap-2"
              style={{ background: sevColor }}
            >
              <IconAlertTriangle size={16} className="text-[var(--color-ink)]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink)]">
                  Triage
                </p>
                <p className="text-sm font-semibold text-[var(--color-ink)]">{urgency}</p>
              </div>
            </div>
          )}
        </div>
        {recLabel && (
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--color-brand-soft)] border border-[var(--color-brand)]">
            <IconStethoscope size={12} className="text-[var(--color-brand)]" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-brand-deep)]">
              Recommended: {recLabel}
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-5 space-y-5">
        {chiefComplaint && (
          <Section icon={<IconClipboardList size={14} />} title="Chief complaint">
            <p>{chiefComplaint}</p>
          </Section>
        )}

        {historyOfPresentIllness && (
          <Section icon={<IconClipboardList size={14} />} title="History of present illness">
            <p>{historyOfPresentIllness}</p>
          </Section>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {symptoms.length > 0 && (
            <Section icon={<IconHeartbeat size={14} />} title="Reported symptoms">
              <div className="flex flex-wrap gap-1.5">
                {symptoms.map((s) => (
                  <span
                    key={s}
                    className="text-xs px-2 py-1 rounded-full border border-[var(--color-line)] bg-[var(--color-paper-tint)]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </Section>
          )}

          {(painLevel != null || duration || bodyArea) && (
            <Section icon={<IconMapPin size={14} />} title="Vitals reported">
              <ul className="text-sm space-y-1">
                {bodyArea && (
                  <li>
                    <span className="text-[var(--color-ink-muted)]">Area: </span>
                    {bodyArea}
                  </li>
                )}
                {painLevel != null && (
                  <li>
                    <span className="text-[var(--color-ink-muted)]">Pain: </span>
                    {painLevel}/10
                  </li>
                )}
                {duration && (
                  <li>
                    <span className="text-[var(--color-ink-muted)]">Duration: </span>
                    {duration}
                  </li>
                )}
              </ul>
            </Section>
          )}
        </div>

        {redFlags.length > 0 && (
          <div className="rounded-lg border border-[var(--color-danger)] bg-[var(--color-danger-soft)] p-3 space-y-1">
            <div className="flex items-center gap-2">
              <IconAlertTriangle size={14} className="text-[var(--color-danger)]" />
              <h4 className="text-[11px] font-bold uppercase tracking-widest text-[var(--color-danger)]">
                Red flags
              </h4>
            </div>
            <ul className="text-sm text-[var(--color-ink)] list-disc list-inside space-y-0.5">
              {redFlags.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
        )}

        {(allergies || medications) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {allergies && (
              <Section icon={<IconAlertTriangle size={14} />} title="Allergies">
                <p>{allergies}</p>
              </Section>
            )}
            {medications && (
              <Section icon={<IconCircleDot size={14} />} title="Current medications">
                <p>{medications}</p>
              </Section>
            )}
          </div>
        )}

        {bodyMarks.length > 0 && (
          <Section icon={<IconMapPin size={14} />} title={`Pain points marked (${bodyMarks.length})`}>
            <p className="text-xs text-[var(--color-ink-muted)]">
              Patient marked {bodyMarks.length} location{bodyMarks.length === 1 ? '' : 's'} on the body map.
            </p>
          </Section>
        )}

        {photos.length > 0 && (
          <Section icon={<IconPhoto size={14} />} title={`Patient photos (${photos.length})`}>
            <div className="flex gap-2 flex-wrap">
              {photos.map((src, i) => (
                <a
                  key={i}
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-20 h-20 rounded-lg overflow-hidden border border-[var(--color-line)] hover:border-[var(--color-brand)] transition"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`Patient photo ${i + 1}`} className="w-full h-full object-cover" />
                </a>
              ))}
            </div>
          </Section>
        )}

        {assessment && (
          <Section icon={<IconUser size={14} />} title="AI assessment (for doctor review)">
            <p
              className="text-sm leading-relaxed text-[var(--color-ink)] italic"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {assessment}
            </p>
            <p className="text-[11px] text-[var(--color-ink-muted)] mt-2">
              This is an AI-generated summary. The treating clinician must verify before acting.
            </p>
          </Section>
        )}
      </div>
    </div>
  );
}
