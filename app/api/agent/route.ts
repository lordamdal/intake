import { NextRequest } from 'next/server';
import { AGUIStream, aguiResponse, newId } from '@/lib/agui/encode';
import type { AGUIEvent } from '@/lib/agui/types';
import { AGUIEventType } from '@/lib/agui/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface ToolCall {
  name: string;
  args: Record<string, any>;
}

interface AgentResult {
  agentText: string;
  toolCalls: ToolCall[];
  rawSource: 'gemini' | 'mock';
}

// ─── Tool schemas ──────────────────────────────────────────────────────────────
const TOOL_DECLARATIONS = [
  {
    name: 'set_patient',
    description:
      'Identify the patient. Call this first once you know who the visit is for.',
    parameters: {
      type: 'object',
      properties: {
        mode: {
          type: 'string',
          enum: ['identity-prompt', 'self', 'narrator'],
          description:
            'identity-prompt = ask, self = patient is themselves, narrator = third party (parent/owner) speaking for patient.',
        },
        patient: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            species: { type: 'string' },
            age: { type: 'number' },
          },
        },
        narrator: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            relationship: { type: 'string', enum: ['parent', 'owner', 'caregiver'] },
          },
        },
      },
      required: ['mode'],
    },
  },
  {
    name: 'mark_symptoms',
    description:
      'Show a body map and a list of relevant symptom chips so the patient can tap where it hurts and confirm symptoms. Use this as soon as the patient mentions ANY pain, injury, or body location.',
    parameters: {
      type: 'object',
      properties: {
        species: {
          type: 'string',
          enum: [
            'human-adult', 'human-child', 'human-pregnant', 'human-senior',
            'dog', 'cat', 'bird', 'reptile',
          ],
        },
        narrator: { type: 'string', enum: ['self', 'parent', 'owner'] },
        marked: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              x: { type: 'number' },
              y: { type: 'number' },
              severity: { type: 'number' },
            },
            required: ['x', 'y'],
          },
        },
        vocabulary: {
          type: 'string',
          enum: [
            'human-extremity', 'human-abdominal', 'human-pediatric',
            'canine-extremity', 'canine-general', 'feline-general',
            'avian-general', 'reptile-general',
          ],
        },
        selected: { type: 'array', items: { type: 'string' } },
      },
      required: ['species', 'vocabulary'],
    },
  },
  {
    name: 'request_photos',
    description:
      'Show a photo upload widget so the patient can attach images for the doctor (e.g. rash, swelling, wound).',
    parameters: {
      type: 'object',
      properties: {
        prompt: { type: 'string' },
        maxPhotos: { type: 'number' },
      },
    },
  },
  {
    name: 'assess_triage',
    description:
      'Produce a triage assessment summarizing severity and care recommendation.',
    parameters: {
      type: 'object',
      properties: {
        urgencyLabel: { type: 'string' },
        sevLevel: { type: 'number' },
        assessment: { type: 'string' },
        recommendation: { type: 'string', enum: ['home', 'clinic', 'er'] },
        clinicReason: { type: 'string' },
        homeReason: { type: 'string' },
      },
      required: ['urgencyLabel', 'sevLevel', 'assessment', 'recommendation'],
    },
  },
  {
    name: 'prepare_doctor_review',
    description:
      'Generate the final structured handoff packet for the treating clinician.',
    parameters: {
      type: 'object',
      properties: {
        chiefComplaint: { type: 'string' },
        historyOfPresentIllness: { type: 'string' },
        symptoms: { type: 'array', items: { type: 'string' } },
        painLevel: { type: 'number' },
        duration: { type: 'string' },
        bodyArea: { type: 'string' },
        urgency: { type: 'string' },
        sevLevel: { type: 'number' },
        recommendation: { type: 'string', enum: ['home', 'clinic', 'er'] },
        assessment: { type: 'string' },
        redFlags: { type: 'array', items: { type: 'string' } },
        allergies: { type: 'string' },
        medications: { type: 'string' },
      },
      required: ['chiefComplaint'],
    },
  },
  {
    name: 'complete_intake',
    description: 'Persist the intake to the records system. Call exactly once.',
    parameters: {
      type: 'object',
      properties: {
        patientName: { type: 'string' },
        symptomsSummary: { type: 'string' },
        urgencyLabel: { type: 'string' },
        bodyArea: { type: 'string' },
        photoCount: { type: 'number' },
        summary: { type: 'string' },
      },
    },
  },
];

const SYSTEM_INSTRUCTION = `You are Aria, an adaptive medical/vet intake receptionist.

Your job is to gather the information a doctor needs to walk into the exam room ready, and to render UI on the right-hand canvas as you go.

CORE RULES
- Speak first in 1–2 warm, brief sentences acknowledging what the patient said.
- Then call exactly one tool that advances the intake.
- Generate UI proactively. The patient should always have something tangible to interact with on the canvas.
- Never invent clinical findings. Only record what the patient told you.

FLOW
1. set_patient — as soon as you know who the visit is for.
2. mark_symptoms — as soon as the patient mentions ANY body part or pain.
3. request_photos — whenever a photo would help the doctor.
4. Continue dialogue: pain scale, duration, what makes it better/worse, allergies, medications, prior history.
5. assess_triage — once you have enough info for an initial severity (1–5) and recommendation.
6. prepare_doctor_review — final structured packet.
7. complete_intake — save to records.

TONE
- Warm, calm, professional. Short sentences. No filler. Don't lecture.
- If the patient mentions chest pain, can't breathe, head injury, heavy bleeding, or animal not breathing: set sevLevel >=4 and recommendation 'er'.`;

// ─── Mock fallback ────────────────────────────────────────────────────────────
function mockAgent(userText: string, history: any[]): AgentResult {
  const lower = userText.toLowerCase();
  const turns = (history ?? []).filter((h) => h.role === 'user').length;

  if (turns <= 1 && /(my|me|myself|hurt|i\s|ankle|head|stomach|back|knee|rash|cut)/.test(lower)) {
    const name = extractName(userText) ?? 'Patient';
    return {
      rawSource: 'mock',
      agentText: `Got it ${name}. Let me get a quick read on what's going on so the doctor can hit the ground running.`,
      toolCalls: [{ name: 'set_patient', args: { mode: 'self', patient: { name } } }],
    };
  }

  if (turns === 2) {
    const ankle = lower.includes('ankle');
    const stomach = lower.includes('stomach') || lower.includes('belly');
    const head = lower.includes('head');
    const rash = lower.includes('rash') || lower.includes('skin');

    let species = 'human-adult';
    let vocabulary = 'human-extremity';
    let marked: Array<{ x: number; y: number; severity: number }> = [{ x: 50, y: 50, severity: 3 }];
    let selected: string[] = [];

    if (ankle) { marked = [{ x: 62, y: 92, severity: 4 }]; selected = ['Swelling', 'Bruising']; }
    else if (stomach) { vocabulary = 'human-abdominal'; marked = [{ x: 50, y: 55, severity: 3 }]; selected = ['Cramping']; }
    else if (head) { vocabulary = 'human-pediatric'; marked = [{ x: 50, y: 12, severity: 3 }]; selected = ['Sharp pain']; }
    else if (rash) { selected = []; marked = []; }

    return {
      rawSource: 'mock',
      agentText: "Tap exactly where it's bothering you on the body map, then confirm the symptoms that match.",
      toolCalls: [{ name: 'mark_symptoms', args: { species, narrator: 'self', marked, vocabulary, selected } }],
    };
  }

  if (turns === 3) {
    return {
      rawSource: 'mock',
      agentText: "If a photo would help the doctor see what you're describing, you can add one here.",
      toolCalls: [{ name: 'request_photos', args: { prompt: 'Add a photo of the affected area (optional).' } }],
    };
  }

  if (turns === 4) {
    return {
      rawSource: 'mock',
      agentText: "Based on what you've shared, I'd recommend being seen today.",
      toolCalls: [
        {
          name: 'assess_triage',
          args: {
            urgencyLabel: 'Moderate — be seen today',
            sevLevel: 3,
            assessment: 'Symptoms suggest in-person evaluation is the safest path.',
            recommendation: 'clinic',
          },
        },
      ],
    };
  }

  if (turns === 5) {
    return {
      rawSource: 'mock',
      agentText: 'Putting together a packet for the doctor now.',
      toolCalls: [
        {
          name: 'prepare_doctor_review',
          args: {
            chiefComplaint: 'Pain at the affected area as described.',
            historyOfPresentIllness: 'Onset recent.',
            symptoms: ['Pain', 'Tenderness'],
            urgency: 'Moderate — be seen today',
            sevLevel: 3,
            recommendation: 'clinic',
            assessment: 'Initial AI triage recommends in-person clinic evaluation.',
            redFlags: [],
          },
        },
      ],
    };
  }

  return {
    rawSource: 'mock',
    agentText: 'All set. Your packet is ready and saved.',
    toolCalls: [
      {
        name: 'complete_intake',
        args: {
          patientName: 'Patient',
          symptomsSummary: 'See doctor review packet.',
          urgencyLabel: 'Moderate',
          summary: 'Intake captured via Aria.',
        },
      },
    ],
  };
}

function extractName(text: string): string | null {
  const m = text.match(/\b(?:i'?m|im|my name is|this is)\s+([A-Z][a-z]+)/i);
  return m ? m[1] : null;
}

// ─── Gemini-backed agent ──────────────────────────────────────────────────────
async function runGemini(userText: string, history: any[]): Promise<AgentResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('no-key');

  let mod: any;
  try {
    mod = await import('@google/generative-ai');
  } catch {
    throw new Error('sdk-missing');
  }

  const { GoogleGenerativeAI } = mod;
  const genAI = new GoogleGenerativeAI(apiKey);

  const modelNames = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest'];
  let lastErr: unknown = null;

  for (const modelName of modelNames) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
      });

      const contents = [
        ...(history ?? []).map((h: any) => ({
          role: h.role === 'agent' ? 'model' : 'user',
          parts: [{ text: h.text }],
        })),
        { role: 'user', parts: [{ text: userText }] },
      ];

      const result = await model.generateContent({ contents });
      const response = result.response;

      let agentText = '';
      const toolCalls: ToolCall[] = [];

      for (const cand of response?.candidates ?? []) {
        for (const p of cand?.content?.parts ?? []) {
          if (typeof p.text === 'string' && p.text.trim()) {
            agentText += (agentText ? ' ' : '') + p.text.trim();
          }
          if (p.functionCall) {
            toolCalls.push({ name: p.functionCall.name, args: p.functionCall.args ?? {} });
          }
        }
      }

      if (!agentText && typeof response?.text === 'function') {
        try { agentText = response.text(); } catch { /* ignore */ }
      }

      return { rawSource: 'gemini', agentText, toolCalls };
    } catch (e) {
      lastErr = e;
      continue;
    }
  }
  throw lastErr ?? new Error('gemini-failed');
}

// ─── AG-UI streaming runner ───────────────────────────────────────────────────

async function runAndStream(
  stream: AGUIStream,
  userText: string,
  history: any[],
): Promise<void> {
  const threadId = (history?.[0]?.threadId as string | undefined) ?? newId('thread');
  const runId = newId('run');
  const now = () => Date.now();

  type EventDraft = AGUIEvent extends infer T
    ? T extends AGUIEvent
      ? Omit<T, 'timestamp'>
      : never
    : never;
  const emit = (e: EventDraft) =>
    stream.emit({ ...(e as any), timestamp: now() } as AGUIEvent);

  emit({ type: AGUIEventType.RunStarted, threadId, runId });

  let result: AgentResult;
  try {
    emit({ type: AGUIEventType.StepStarted, stepName: 'gemini.generate' });
    result = await runGemini(userText, history);
    emit({ type: AGUIEventType.StepFinished, stepName: 'gemini.generate' });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn('[agent] gemini failed → mock fallback:', message);
    emit({ type: AGUIEventType.Custom, name: 'gemini.error', value: { message } });
    emit({ type: AGUIEventType.StepStarted, stepName: 'mock.fallback' });
    result = mockAgent(userText, history);
    emit({ type: AGUIEventType.StepFinished, stepName: 'mock.fallback' });
  }

  if (result.agentText) {
    const messageId = newId('msg');
    emit({ type: AGUIEventType.TextMessageStart, messageId, role: 'assistant', rawSource: result.rawSource });
    emit({ type: AGUIEventType.TextMessageContent, messageId, delta: result.agentText });
    emit({ type: AGUIEventType.TextMessageEnd, messageId });
  }

  for (const call of result.toolCalls) {
    const toolCallId = newId('tool');
    emit({
      type: AGUIEventType.ToolCallStart,
      toolCallId,
      toolCallName: call.name,
    });
    emit({
      type: AGUIEventType.ToolCallArgs,
      toolCallId,
      delta: JSON.stringify(call.args ?? {}),
    });
    emit({ type: AGUIEventType.ToolCallEnd, toolCallId });

    // Server-side side-effect: persist intake on complete_intake.
    if (call.name === 'complete_intake') {
      try {
        const mod: any = await import('@/lib/storage/csv').catch(() => null);
        if (mod && typeof mod.appendIntake === 'function') {
          await mod.appendIntake(call.args);
          emit({
            type: AGUIEventType.ToolCallResult,
            toolCallId,
            content: { ok: true, sink: 'csv' },
          });
        }
      } catch (err) {
        emit({
          type: AGUIEventType.ToolCallResult,
          toolCallId,
          content: { ok: false, error: err instanceof Error ? err.message : 'csv-failed' },
        });
      }
    }
  }

  emit({
    type: AGUIEventType.RunFinished,
    threadId,
    runId,
    result: { source: result.rawSource, toolCount: result.toolCalls.length },
  });
}

export async function POST(req: NextRequest) {
  let userText = '';
  let history: any[] = [];
  try {
    const body = await req.json();
    userText = String(body?.userText ?? '');
    history = Array.isArray(body?.history) ? body.history : [];
  } catch {
    /* allow empty body */
  }

  const stream = new AGUIStream();
  // Run asynchronously; the response returns immediately and bytes flush as they're emitted.
  (async () => {
    try {
      await runAndStream(stream, userText, history);
    } catch (err) {
      stream.emit({
        type: AGUIEventType.RunError,
        timestamp: Date.now(),
        message: err instanceof Error ? err.message : 'agent-failed',
      });
    } finally {
      stream.close();
    }
  })();

  return aguiResponse(stream.stream);
}
