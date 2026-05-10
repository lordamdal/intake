'use client';

import { create } from 'zustand';
import { Tier } from '@/lib/a2ui/tiers';
import type { CanvasState, ProtocolState, A2UIMessage, CanvasOrganism } from '@/lib/a2ui/types';
import { readAGUIStream } from '@/lib/agui/decode';
import { AGUIEventType, type AGUIEvent } from '@/lib/agui/types';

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

export interface AGUITrace {
  type: string;
  timestamp: number;
  summary: string;
}

interface IntakeStore {
  canvas: CanvasState;
  protocol: ProtocolState;
  history: ChatMessage[];
  transcript: string;
  conversationUrl: string | null;
  bodyMarks: BodyMark[];
  uploadedPhotos: string[];
  busy: boolean;
  agui: AGUITrace[];
  pushUserSay: (text: string) => void;
  pushAgentSay: (text: string) => void;
  setTranscript: (text: string) => void;
  applyToolResult: (name: string, args: any) => void;
  setConversationUrl: (url: string | null) => void;
  addBodyMark: (mark: BodyMark) => void;
  addPhoto: (dataUrl: string) => void;
  removePhoto: (index: number) => void;
  sendUserMessage: (text: string) => Promise<void>;
  pushAGUI: (trace: AGUITrace) => void;
  reset: () => void;
}

const stamp = () => new Date().toISOString().slice(11, 19);

function summarizeAGUI(evt: AGUIEvent): AGUITrace {
  switch (evt.type) {
    case AGUIEventType.RunStarted:
      return { type: evt.type, timestamp: evt.timestamp, summary: `run ${evt.runId.slice(-6)}` };
    case AGUIEventType.RunFinished:
      return { type: evt.type, timestamp: evt.timestamp, summary: `run done` };
    case AGUIEventType.RunError:
      return { type: evt.type, timestamp: evt.timestamp, summary: evt.message };
    case AGUIEventType.TextMessageStart:
      return { type: evt.type, timestamp: evt.timestamp, summary: `${evt.role} message` };
    case AGUIEventType.TextMessageContent:
      return { type: evt.type, timestamp: evt.timestamp, summary: `${evt.delta.length} chars` };
    case AGUIEventType.TextMessageEnd:
      return { type: evt.type, timestamp: evt.timestamp, summary: 'end' };
    case AGUIEventType.ToolCallStart:
      return { type: evt.type, timestamp: evt.timestamp, summary: evt.toolCallName };
    case AGUIEventType.ToolCallArgs:
      return { type: evt.type, timestamp: evt.timestamp, summary: `${evt.delta.length} bytes` };
    case AGUIEventType.ToolCallEnd:
      return { type: evt.type, timestamp: evt.timestamp, summary: 'end' };
    case AGUIEventType.ToolCallResult:
      return { type: evt.type, timestamp: evt.timestamp, summary: 'side-effect ok' };
    case AGUIEventType.StepStarted:
      return { type: evt.type, timestamp: evt.timestamp, summary: evt.stepName };
    case AGUIEventType.StepFinished:
      return { type: evt.type, timestamp: evt.timestamp, summary: evt.stepName };
    default:
      return { type: evt.type, timestamp: evt.timestamp, summary: '' };
  }
}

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
  busy: false,
  agui: [],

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

  pushAGUI: (trace) => {
    set((s) => ({ agui: [...s.agui, trace].slice(-100) }));
  },

  sendUserMessage: async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const state = get();
    if (state.busy) return;
    set({
      history: [...state.history, { role: 'user', text: trimmed }],
      busy: true,
    });

    const messageBuffers: Record<string, { role: string; text: string }> = {};
    const toolBuffers: Record<string, { name: string; argsJson: string }> = {};

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify({ userText: trimmed, history: get().history }),
      });

      if (!res.ok || !res.body) {
        set((s) => ({
          history: [
            ...s.history,
            { role: 'agent', text: 'Sorry, I had trouble with that. Could you try again?' },
          ],
        }));
        return;
      }

      for await (const evt of readAGUIStream(res)) {
        get().pushAGUI(summarizeAGUI(evt));

        switch (evt.type) {
          case AGUIEventType.TextMessageStart: {
            messageBuffers[evt.messageId] = { role: evt.role, text: '' };
            break;
          }
          case AGUIEventType.TextMessageContent: {
            const buf = messageBuffers[evt.messageId];
            if (buf) buf.text += evt.delta;
            // Live transcript reflects the streaming agent text.
            set({ transcript: buf?.text ?? evt.delta });
            break;
          }
          case AGUIEventType.TextMessageEnd: {
            const buf = messageBuffers[evt.messageId];
            if (buf && buf.text.trim()) {
              const role = buf.role === 'user' ? 'user' : 'agent';
              set((s) => ({
                history: [...s.history, { role: role as ChatMessage['role'], text: buf.text }],
              }));
            }
            delete messageBuffers[evt.messageId];
            break;
          }
          case AGUIEventType.ToolCallStart: {
            toolBuffers[evt.toolCallId] = { name: evt.toolCallName, argsJson: '' };
            break;
          }
          case AGUIEventType.ToolCallArgs: {
            const buf = toolBuffers[evt.toolCallId];
            if (buf) buf.argsJson += evt.delta;
            break;
          }
          case AGUIEventType.ToolCallEnd: {
            const buf = toolBuffers[evt.toolCallId];
            if (buf) {
              let args: any = {};
              try { args = buf.argsJson ? JSON.parse(buf.argsJson) : {}; } catch { args = {}; }
              get().applyToolResult(buf.name, args);
              delete toolBuffers[evt.toolCallId];
            }
            break;
          }
          case AGUIEventType.RunError: {
            set((s) => ({
              history: [...s.history, { role: 'agent', text: `Error: ${evt.message}` }],
            }));
            break;
          }
          default:
            break;
        }
      }
    } catch {
      set((s) => ({
        history: [...s.history, { role: 'agent', text: 'Network error. Please try again.' }],
      }));
    } finally {
      set({ busy: false });
    }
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
      busy: false,
      agui: [],
    });
  },
}));
