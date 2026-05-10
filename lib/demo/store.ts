'use client';

import { create } from 'zustand';
import { SCENES } from './scenes';
import { Tier } from '@/lib/a2ui/tiers';
import type { CanvasState, ProtocolState, A2UIMessage, CanvasOrganism } from '@/lib/a2ui/types';

export interface ChatMessage {
  role: 'agent' | 'user';
  text: string;
}

interface IntakeStore {
  canvas: CanvasState;
  protocol: ProtocolState;
  history: ChatMessage[];
  transcript: string;
  conversationUrl: string | null;
  pushUserSay: (text: string) => void;
  pushAgentSay: (text: string) => void;
  setTranscript: (text: string) => void;
  applyToolResult: (name: string, args: any) => void;
  setConversationUrl: (url: string | null) => void;
  reset: () => void;
}

const stamp = () => new Date().toISOString().slice(11, 19);

const seed = SCENES[0];

const initial = {
  canvas: JSON.parse(JSON.stringify(seed.canvas)) as CanvasState,
  protocol: JSON.parse(JSON.stringify(seed.protocol)) as ProtocolState,
  history: JSON.parse(JSON.stringify(seed.history)) as ChatMessage[],
  transcript: seed.transcript,
};

function flipCurrent(messages: A2UIMessage[]): A2UIMessage[] {
  return messages.map((m) => ({ ...m, current: false }));
}

function pushProtocol(
  protocol: ProtocolState,
  msg: Omit<A2UIMessage, 'timestamp' | 'current'> & { current?: boolean; timestamp?: string },
): ProtocolState {
  const next: A2UIMessage = {
    tier: msg.tier,
    component: msg.component,
    payload: msg.payload,
    annotation: msg.annotation,
    timestamp: msg.timestamp ?? stamp(),
    current: true,
  };
  return {
    ...protocol,
    messages: [...flipCurrent(protocol.messages), next],
  };
}

export const useDemoStore = create<IntakeStore>((set, get) => ({
  canvas: initial.canvas,
  protocol: initial.protocol,
  history: initial.history,
  transcript: initial.transcript,
  conversationUrl: null,

  pushUserSay: (text: string) => {
    set((s) => ({ history: [...s.history, { role: 'user', text }] }));
  },

  pushAgentSay: (text: string) => {
    set((s) => ({ history: [...s.history, { role: 'agent', text }] }));
  },

  setTranscript: (text: string) => {
    set({ transcript: text });
  },

  setConversationUrl: (url: string | null) => {
    set({ conversationUrl: url });
  },

  applyToolResult: (name: string, args: any) => {
    const state = get();
    let canvas = state.canvas;
    let protocol = state.protocol;

    switch (name) {
      case 'set_patient': {
        const props: Record<string, unknown> = {
          mode: args?.mode ?? 'self',
        };
        if (args?.patient) props.patient = args.patient;
        if (args?.narrator) props.narrator = args.narrator;

        const orgs: CanvasOrganism[] = canvas.organisms.map((o) =>
          o.component === 'PatientCard'
            ? { ...o, props, tier: Tier.Controlled }
            : o,
        );
        // If no PatientCard exists yet, prepend one.
        if (!orgs.some((o) => o.component === 'PatientCard')) {
          orgs.unshift({ component: 'PatientCard', tier: Tier.Controlled, props });
        }
        canvas = {
          ...canvas,
          organisms: orgs,
          progress: ['active', 'pending', 'pending', 'pending', 'pending'],
          stepLabel: 'Step 1 of 5',
          question: canvas.question || 'Who are we seeing today?',
        };
        protocol = pushProtocol(protocol, {
          tier: Tier.Controlled,
          component: 'PatientCard',
          payload: props,
          annotation: '// patient identified',
        });
        break;
      }

      case 'mark_symptoms': {
        const species = args?.species ?? 'human-adult';
        const narrator = args?.narrator ?? 'self';
        const marked = args?.marked ?? [];
        const vocabulary = args?.vocabulary ?? 'human-extremity';
        const selected = args?.selected ?? [];

        const bodyMap: CanvasOrganism = {
          component: 'BodyMap',
          tier: Tier.OpenEnded,
          props: { species, narrator, marked },
        };
        const chips: CanvasOrganism = {
          component: 'SymptomChips',
          tier: Tier.Declarative,
          props: { vocabulary, selected },
        };

        // Keep PatientCard if present; replace any existing BodyMap/SymptomChips.
        const keep = canvas.organisms.filter(
          (o) => o.component !== 'BodyMap' && o.component !== 'SymptomChips',
        );
        canvas = {
          ...canvas,
          organisms: [...keep, bodyMap, chips],
          progress: ['done', 'active', 'pending', 'pending', 'pending'],
          stepLabel: 'Step 2 of 5',
          question: 'Where does it hurt, and what happened?',
        };
        protocol = pushProtocol(protocol, {
          tier: Tier.OpenEnded,
          component: 'BodyMap',
          payload: { species, marked },
          annotation: '// body map updated',
        });
        protocol = pushProtocol(protocol, {
          tier: Tier.Declarative,
          component: 'SymptomChips',
          payload: { vocabulary, selected },
          annotation: '// symptoms captured',
        });
        break;
      }

      case 'assess_triage': {
        const props: Record<string, unknown> = {
          urgencyLabel: args?.urgencyLabel ?? 'Moderate — be seen today',
          sevLevel: args?.sevLevel ?? 3,
          assessment:
            args?.assessment ??
            'Based on the reported symptoms, in-person evaluation is recommended.',
          recommendation: args?.recommendation ?? 'clinic',
          clinicReason: args?.clinicReason ?? 'In-person exam recommended',
          homeReason: args?.homeReason ?? 'Not advised at this severity',
        };
        const triage: CanvasOrganism = {
          component: 'TriageResult',
          tier: Tier.Declarative,
          props,
        };
        canvas = {
          ...canvas,
          organisms: [triage],
          progress: ['done', 'done', 'done', 'active', 'pending'],
          stepLabel: 'Step 4 of 5',
          question: 'Your triage assessment',
        };
        protocol = pushProtocol(protocol, {
          tier: Tier.Declarative,
          component: 'TriageResult',
          payload: {
            urgencyLabel: props.urgencyLabel,
            sevLevel: props.sevLevel,
            recommendation: props.recommendation,
          },
          annotation: '// triage output',
        });
        break;
      }

      case 'book_appointment': {
        const finder: CanvasOrganism = {
          component: 'AppointmentFinder',
          tier: Tier.OpenEnded,
          props: {
            selectedClinicId: args?.selectedClinicId ?? args?.clinics?.[0]?.id,
            selectedTime: args?.selectedTime,
            clinics: args?.clinics ?? [],
          },
        };
        const next: CanvasOrganism = {
          component: 'NextStepsCard',
          tier: Tier.Declarative,
          props: {
            heading: args?.heading ?? "You're booked. Here's what to bring.",
            body: args?.body ?? '',
            time: args?.time ?? args?.selectedTime ?? '',
            provider: args?.provider ?? '',
            location: args?.location ?? '',
            ctaLabel: args?.ctaLabel ?? 'Add to calendar',
            steps:
              args?.steps ?? [
                'Photo ID and insurance card',
                'Arrive 10 min early to complete check-in',
              ],
          },
        };
        canvas = {
          ...canvas,
          organisms: [finder, next],
          progress: ['done', 'done', 'done', 'done', 'active'],
          stepLabel: 'Step 5 of 5',
          question: 'Available same-day appointments',
        };
        protocol = pushProtocol(protocol, {
          tier: Tier.OpenEnded,
          component: 'AppointmentFinder',
          payload: {
            clinics: (finder.props as any).clinics?.length ?? 0,
            selectedClinic: (finder.props as any).selectedClinicId,
            selectedTime: (finder.props as any).selectedTime,
          },
          annotation: '// Open Ended — dynamic clinic data',
        });
        protocol = pushProtocol(protocol, {
          tier: Tier.Declarative,
          component: 'NextStepsCard',
          payload: {
            heading: (next.props as any).heading,
            provider: (next.props as any).provider,
            time: (next.props as any).time,
          },
          annotation: '// confirmed booking',
        });
        break;
      }

      case 'complete_intake': {
        protocol = pushProtocol(protocol, {
          tier: Tier.Declarative,
          component: 'IntakeComplete',
          payload: args ?? {},
          annotation: '// intake complete — saved',
        });
        break;
      }

      default:
        break;
    }

    set({ canvas, protocol });
  },

  reset: () => {
    set({
      canvas: JSON.parse(JSON.stringify(seed.canvas)),
      protocol: JSON.parse(JSON.stringify(seed.protocol)),
      history: JSON.parse(JSON.stringify(seed.history)),
      transcript: seed.transcript,
      conversationUrl: null,
    });
  },
}));
