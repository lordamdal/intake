'use client';

import { BodyMap, type BodyMapProps } from './BodyMap';
import { UrgencyScale, type UrgencyScaleProps } from './UrgencyScale';
import { SymptomChips, type SymptomChipsProps } from './SymptomChips';
import { TimelinePicker, type TimelinePickerProps } from './TimelinePicker';
import { PhotoCapture, type PhotoCaptureProps } from './PhotoCapture';
import { PatientCard, type PatientCardProps } from './PatientCard';
import { TimeSlotPicker, type TimeSlotPickerProps } from './TimeSlotPicker';
import { IntakeSummary, type IntakeSummaryProps } from './IntakeSummary';
import { ConsentStack, type ConsentStackProps } from './ConsentStack';
import { NextStepsCard, type NextStepsCardProps } from './NextStepsCard';
import { TriageResult, type TriageResultProps } from './TriageResult';
import { AppointmentFinder, type AppointmentFinderProps } from './AppointmentFinder';
import { QuickQuestions, type QuickQuestionsProps } from './QuickQuestions';
import { DoctorReviewPacket, type DoctorReviewPacketProps } from './DoctorReviewPacket';

interface OrganismRendererProps {
  component: string;
  props: Record<string, unknown>;
}

export function OrganismRenderer({ component, props }: OrganismRendererProps) {
  switch (component) {
    case 'BodyMap':
      return <BodyMap {...(props as unknown as BodyMapProps)} />;
    case 'UrgencyScale':
      return <UrgencyScale {...(props as unknown as UrgencyScaleProps)} />;
    case 'SymptomChips':
      return <SymptomChips {...(props as unknown as SymptomChipsProps)} />;
    case 'TimelinePicker':
      return <TimelinePicker {...(props as unknown as TimelinePickerProps)} />;
    case 'PhotoCapture':
      return <PhotoCapture {...(props as unknown as PhotoCaptureProps)} />;
    case 'PatientCard':
      return <PatientCard {...(props as unknown as PatientCardProps)} />;
    case 'TimeSlotPicker':
      return <TimeSlotPicker {...(props as unknown as TimeSlotPickerProps)} />;
    case 'IntakeSummary':
      return <IntakeSummary {...(props as unknown as IntakeSummaryProps)} />;
    case 'ConsentStack':
      return <ConsentStack {...(props as unknown as ConsentStackProps)} />;
    case 'NextStepsCard':
      return <NextStepsCard {...(props as unknown as NextStepsCardProps)} />;
    case 'TriageResult':
      return <TriageResult {...(props as unknown as TriageResultProps)} />;
    case 'AppointmentFinder':
      return <AppointmentFinder {...(props as unknown as AppointmentFinderProps)} />;
    case 'QuickQuestions':
      return <QuickQuestions {...(props as unknown as QuickQuestionsProps)} />;
    case 'DoctorReviewPacket':
      return <DoctorReviewPacket {...(props as unknown as DoctorReviewPacketProps)} />;
    default:
      return (
        <div className="p-4 rounded-xl border border-dashed border-[var(--color-line)] text-sm text-[var(--color-ink-muted)]">
          Unknown component: {component}
        </div>
      );
  }
}
