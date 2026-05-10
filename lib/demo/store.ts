'use client';

import { create } from 'zustand';
import { Tier } from '@/lib/a2ui/tiers';
import type { CanvasState, ProtocolState, A2UIMessage, CanvasOrganism } from '@/lib/a2ui/types';

export interface ChatMessage {
  role: 'agent' | 'user';
  text: string;
}

export interface BodyMark {
  x: number;
  y: number;
  severity?: number;
  note?: string;
}

interface IntakeStore {
  canvas: CanvasState;
  protocol: ProtocolState;
  history: ChatMessage[];
  transcript: string;
  conversationUrl: string | null;
  bodyMarks: BodyMark[];
  uploadedPhotos: string[];
  pushUserSay: (text: string) => void;
  pushAgentSay: (text: string) => void;
  setTranscript: (text: string) => void;
  applyToolResult: (name: string, args: any) => void;
  setConversationUrl: (url: string | null) => void;
  addBodyMark: (mark: BodyMark) => void;
  addPhoto: (dataUrl: string) => void;
  removePhoto: (index: number) => void;
  reset: () => void;
}

const stamp = () => new Date().toISOString().slice(11, 19);

const WELCOME_MESSAGE: ChatMessage = {
  role: 'agent',
  text: "Hi, I'm your intake receptionist. I'll ask a few questions, then prepare a summary for the doctor. What brings you in today?",
};

const emptyCanvas = (): CanvasState => ({
  progress: ['active', 'pending', 'pending', 'pending'],
  stepLabel: 'Tell me what brings you in',
  question: '',
  organisms: [],
});

const emptyProtocol = (): ProtocolState => ({ messages: [] });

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

function upsertOrganism(canvas: CanvasState, organism: CanvasOrganism): CanvasState {
  const idx = canvas.organisms.findIndex((o) => o.component === organism.component);
  const organisms = idx >= 0
    ? canvas.organisms.map((o, i) => (i === idx ? organism : o))
    : [...canvas.organisms, organism];
  return { ...canvas, organisms };
}

export const useDemoStore = create<IntakeStore>((set, get) => ({
  canvas: emptyCanvas(),
  protocol: emptyProtocol(),
  history: [WELCOME_MESSAGE],
  transcript: '',
  conversationUrl: null,
  bodyMarks: [],
  uploadedPhotos: [],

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

  addBodyMark: (mark) => {
    set((s) => {
      const bodyMarks = [...s.bodyMarks, mark];
      const bodyMapIdx = s.canvas.organisms.findIndex((o) => o.component === 'BodyMap');
      if (bodyMapIdx < 0) return { bodyMarks };
      const updated = {
        ...s.canvas.organisms[bodyMapIdx],
        props: {
          ...s.canvas.organisms[bodyMapIdx].props,
          marked: bodyMarks,
        },
      };
      const organisms = s.canvas.organisms.map((o, i) => (i === bodyMapIdx ? updated : o));
      return { bodyMarks, canvas: { ...s.canvas, organisms } };
    });
  },

  addPhoto: (dataUrl) => {
    set((s) => {
      const uploadedPhotos = [...s.uploadedPhotos, dataUrl];
      const idx = s.canvas.organisms.findIndex((o) => o.component === 'PhotoCapture');
      if (idx < 0) return { uploadedPhotos };
      const updated = {
        ...s.canvas.organisms[idx],
        props: { ...s.canvas.organisms[idx].props, captured: uploadedPhotos },
      };
      const organisms = s.canvas.organisms.map((o, i) => (i === idx ? updated : o));
      return { uploadedPhotos, canvas: { ...s.canvas, organisms } };
    });
  },

  removePhoto: (index) => {
    set((s) => {
      const uploadedPhotos = s.uploadedPhotos.filter((_, i) => i !== index);
      const idx = s.canvas.organisms.findIndex((o) => o.component === 'PhotoCapture');
      if (idx < 0) return { uploadedPhotos };
      const updated = {
        ...s.canvas.organisms[idx],
        props: { ...s.canvas.organisms[idx].props, captured: uploadedPhotos },
      };
      const organisms = s.canvas.organisms.map((o, i) => (i === idx ? updated : o));
      return { uploadedPhotos, canvas: { ...s.canvas, organisms } };
    });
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

        canvas = upsertOrganism(canvas, {
          component: 'PatientCard',
          tier: Tier.Controlled,
          props,
        });
        canvas = {
          ...canvas,
          progress: ['active', 'pending', 'pending', 'pending'],
          stepLabel: 'Patient',
          question: 'Who are we seeing today?',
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
        const marked = args?.marked ?? state.bodyMarks ?? [];
        const vocabulary = args?.vocabulary ?? 'human-extremity';
        const selected = args?.selected ?? [];

        const bodyMap: CanvasOrganism = {
          component: 'BodyMap',
          tier: Tier.OpenEnded,
          props: { species, narrator, marked, interactive: true },
        };
        const chips: CanvasOrganism = {
          component: 'SymptomChips',
          tier: Tier.Declarative,
          props: { vocabulary, selected, interactive: true },
        };

        canvas = upsertOrganism(canvas, bodyMap);
        canvas = upsertOrganism(canvas, chips);
        canvas = {
          ...canvas,
          progress: ['done', 'active', 'pending', 'pending'],
          stepLabel: 'Symptoms',
          question: 'Where does it hurt? Tap on the body, then pick the symptoms that match.',
        };
        protocol = pushProtocol(protocol, {
          tier: Tier.OpenEnded,
          component: 'BodyMap',
          payload: { species, marked },
          annotation: '// body map shown to patient',
        });
        protocol = pushProtocol(protocol, {
          tier: Tier.Declarative,
          component: 'SymptomChips',
          payload: { vocabulary, selected },
          annotation: '// symptoms list shown',
        });
        break;
      }

      case 'request_photos': {
        const photoOrg: CanvasOrganism = {
          component: 'PhotoCapture',
          tier: Tier.Controlled,
          props: {
            captured: state.uploadedPhotos,
            interactive: true,
            prompt: args?.prompt ?? 'Add a photo of the affected area (optional but helpful).',
            maxPhotos: args?.maxPhotos ?? 3,
          },
        };
        canvas = upsertOrganism(canvas, photoOrg);
        canvas = {
          ...canvas,
          progress: ['done', 'done', 'active', 'pending'],
          stepLabel: 'Photos',
          question: args?.prompt ?? 'Upload a photo so the doctor can see what you see.',
        };
        protocol = pushProtocol(protocol, {
          tier: Tier.Controlled,
          component: 'PhotoCapture',
          payload: { prompt: args?.prompt },
          annotation: '// photo upload requested',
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
        canvas = upsertOrganism(canvas, {
          component: 'TriageResult',
          tier: Tier.Declarative,
          props,
        });
        canvas = {
          ...canvas,
          progress: ['done', 'done', 'done', 'active'],
          stepLabel: 'Assessment',
          question: 'Initial triage assessment',
        };
        protocol = pushProtocol(protocol, {
          tier: Tier.Declarative,
          component: 'TriageResult',
          payload: {
            urgencyLabel: props.urgencyLabel,
            sevLevel: props.sevLevel,
            recommendation: props.recommendation,
          },
          annotation: '// triage assessment generated',
        });
        break;
      }

      case 'prepare_doctor_review': {
        const patientCard = canvas.organisms.find((o) => o.component === 'PatientCard');
        const triage = canvas.organisms.find((o) => o.component === 'TriageResult');
        const symptoms = canvas.organisms.find((o) => o.component === 'SymptomChips');
        const bodyMap = canvas.organisms.find((o) => o.component === 'BodyMap');

        const packet: CanvasOrganism = {
          component: 'DoctorReviewPacket',
          tier: Tier.Declarative,
          props: {
            patient: (patientCard?.props as any)?.patient ?? args?.patient,
            narrator: (patientCard?.props as any)?.narrator ?? args?.narrator,
            chiefComplaint: args?.chiefComplaint ?? '',
            historyOfPresentIllness: args?.historyOfPresentIllness ?? '',
            symptoms: (symptoms?.props as any)?.selected ?? args?.symptoms ?? [],
            painLevel: args?.painLevel,
            duration: args?.duration ?? '',
            bodyArea: args?.bodyArea ?? '',
            species: (bodyMap?.props as any)?.species ?? args?.species,
            bodyMarks: state.bodyMarks,
            photos: state.uploadedPhotos,
            urgency: (triage?.props as any)?.urgencyLabel ?? args?.urgency,
            sevLevel: (triage?.props as any)?.sevLevel ?? args?.sevLevel,
            recommendation: (triage?.props as any)?.recommendation ?? args?.recommendation,
            assessment: (triage?.props as any)?.assessment ?? args?.assessment,
            redFlags: args?.redFlags ?? [],
            allergies: args?.allergies ?? '',
            medications: args?.medications ?? '',
          },
        };

        canvas = {
          ...canvas,
          organisms: [packet],
          progress: ['done', 'done', 'done', 'done'],
          stepLabel: 'Ready for the doctor',
          question: 'This is what the doctor will see when they pick up your chart.',
        };
        protocol = pushProtocol(protocol, {
          tier: Tier.Declarative,
          component: 'DoctorReviewPacket',
          payload: {
            urgency: (packet.props as any).urgency,
            symptoms: (packet.props as any).symptoms?.length ?? 0,
            photos: (packet.props as any).photos?.length ?? 0,
            marks: (packet.props as any).bodyMarks?.length ?? 0,
          },
          annotation: '// handoff package ready for doctor',
        });
        break;
      }

      case 'complete_intake': {
        protocol = pushProtocol(protocol, {
          tier: Tier.Declarative,
          component: 'IntakeComplete',
          payload: args ?? {},
          annotation: '// intake saved',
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
      canvas: emptyCanvas(),
      protocol: emptyProtocol(),
      history: [WELCOME_MESSAGE],
      transcript: '',
      conversationUrl: null,
      bodyMarks: [],
      uploadedPhotos: [],
    });
  },
}));
