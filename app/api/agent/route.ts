import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface ToolCall {
  name: string;
  args: Record<string, any>;
}

interface AgentResponse {
  agentText: string;
  toolCalls: ToolCall[];
}

// ─── Tool schemas mirroring lib/a2ui/schema.ts ─────────────────────────────────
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
          description: 'identity-prompt = ask, self = patient is themselves, narrator = third party (parent/owner) speaking for patient.',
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
            relationship: {
              type: 'string',
              enum: ['parent', 'owner', 'caregiver'],
            },
          },
        },
      },
      required: ['mode'],
    },
  },
  {
    name: 'mark_symptoms',
    description:
      'Render a body map and symptom chips. Use after the patient describes location and symptoms.',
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
    name: 'book_appointment',
    description: 'Surface clinics with available slots and confirm a booking.',
    parameters: {
      type: 'object',
      properties: {
        selectedClinicId: { type: 'string' },
        selectedTime: { type: 'string' },
        clinics: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              distance: { type: 'string' },
              waitMinutes: { type: 'number' },
              specialty: { type: 'string' },
              slots: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    time: { type: 'string' },
                    label: { type: 'string' },
                  },
                  required: ['time'],
                },
              },
            },
            required: ['id', 'name', 'slots'],
          },
        },
        heading: { type: 'string' },
        body: { type: 'string' },
        provider: { type: 'string' },
        location: { type: 'string' },
        time: { type: 'string' },
        ctaLabel: { type: 'string' },
        steps: { type: 'array', items: { type: 'string' } },
      },
      required: ['clinics'],
    },
  },
  {
    name: 'complete_intake',
    description:
      'Finalize the intake. Call exactly once at the very end after booking is confirmed.',
    parameters: {
      type: 'object',
      properties: {
        patientName: { type: 'string' },
        symptomsSummary: { type: 'string' },
        urgencyLabel: { type: 'string' },
        appointmentTime: { type: 'string' },
        provider: { type: 'string' },
      },
    },
  },
];

const SYSTEM_INSTRUCTION =
  "You are an adaptive medical intake receptionist. Use tools to update the patient's canvas as you gather information. Always speak first to acknowledge what the user said, then call exactly one tool that advances the intake. Order: set_patient → mark_symptoms → assess_triage → book_appointment → complete_intake. Be warm and brief.";

// ─── Mocked deterministic fallback (no GEMINI_API_KEY) ─────────────────────────
function mockAgent(userText: string, history: any[]): AgentResponse {
  const lower = userText.toLowerCase();
  const turns = (history ?? []).filter((h) => h.role === 'user').length;

  // Step 1: identify
  if (turns <= 1 && /(my|me|myself|hurt|i\s|ankle|head|stomach|back|knee)/.test(lower)) {
    return {
      agentText: "Got it — sorry to hear that. Let me get you set up so I can help.",
      toolCalls: [
        {
          name: 'set_patient',
          args: {
            mode: 'self',
            patient: { name: extractName(userText) ?? 'Patient', age: 28 },
          },
        },
      ],
    };
  }

  // Step 2: symptoms
  if (turns <= 2) {
    const ankle = lower.includes('ankle');
    const stomach = lower.includes('stomach') || lower.includes('belly');
    const head = lower.includes('head');

    let species: string = 'human-adult';
    let vocabulary: string = 'human-extremity';
    let marked: Array<{ x: number; y: number; severity: number }> = [{ x: 50, y: 50, severity: 3 }];
    let selected: string[] = ['Tenderness'];

    if (ankle) {
      marked = [{ x: 62, y: 92, severity: 4 }];
      selected = ['Swelling', 'Bruising'];
    } else if (stomach) {
      vocabulary = 'human-abdominal';
      marked = [{ x: 50, y: 55, severity: 3 }];
      selected = ['Cramping', 'Nausea'];
    } else if (head) {
      vocabulary = 'human-pediatric';
      marked = [{ x: 50, y: 12, severity: 3 }];
      selected = ['Sharp pain'];
    }

    return {
      agentText: "Thanks. Tap where it hurts and I'll capture the symptoms you mentioned.",
      toolCalls: [
        {
          name: 'mark_symptoms',
          args: { species, narrator: 'self', marked, vocabulary, selected },
        },
      ],
    };
  }

  // Step 3: triage
  if (turns === 3) {
    return {
      agentText: "Based on what you've shared, I'd recommend being seen today.",
      toolCalls: [
        {
          name: 'assess_triage',
          args: {
            urgencyLabel: 'Moderate — be seen today',
            sevLevel: 3,
            assessment:
              'Symptoms suggest in-person evaluation is the safest path. A clinic visit within 24 hours is recommended.',
            recommendation: 'clinic',
            clinicReason: 'In-person exam recommended',
            homeReason: 'Not advised at this severity',
          },
        },
      ],
    };
  }

  // Step 4: booking
  if (turns === 4) {
    return {
      agentText:
        "I found same-day openings near you. Dr. Patel at 1:00 PM looks like the best fit.",
      toolCalls: [
        {
          name: 'book_appointment',
          args: {
            selectedClinicId: 'urgent-care-pdx',
            selectedTime: '1:00 PM',
            clinics: [
              {
                id: 'urgent-care-pdx',
                name: 'Eastside Urgent Care',
                distance: '0.8 mi',
                waitMinutes: 15,
                specialty: 'Orthopedic & Sports Injuries',
                slots: [
                  { time: '12:30 PM' },
                  { time: '1:00 PM', label: 'Dr. Patel' },
                  { time: '2:15 PM' },
                ],
              },
              {
                id: 'riverside-clinic',
                name: 'Riverside Family Clinic',
                distance: '1.4 mi',
                waitMinutes: 35,
                specialty: 'General Practice',
                slots: [{ time: '1:30 PM' }, { time: '3:00 PM' }],
              },
            ],
            heading: "You're booked. Here's what to bring.",
            body: 'Dr. Patel at Eastside Urgent Care, today at 1:00 PM.',
            provider: 'Dr. Patel — Eastside Urgent Care',
            location: '0.8 mi from your location',
            time: 'Today at 1:00 PM',
            ctaLabel: 'Add to calendar',
            steps: [
              'Photo ID and insurance card',
              'Wear loose-fitting pants or shorts',
              'Arrive 10 min early to complete check-in',
            ],
          },
        },
      ],
    };
  }

  // Step 5: complete
  return {
    agentText:
      "All set. I've saved your intake — see you at the clinic. Let me know if anything changes.",
    toolCalls: [
      {
        name: 'complete_intake',
        args: {
          patientName: 'Patient',
          symptomsSummary: 'Reported symptoms captured during intake.',
          urgencyLabel: 'Moderate',
          appointmentTime: 'Today at 1:00 PM',
          provider: 'Dr. Patel — Eastside Urgent Care',
        },
      },
    ],
  };
}

function extractName(text: string): string | null {
  const m = text.match(/\b(?:i'?m|im|my name is|this is)\s+([A-Z][a-z]+)/i);
  return m ? m[1] : null;
}

// ─── Gemini-backed agent ───────────────────────────────────────────────────────
async function runGemini(userText: string, history: any[]): Promise<AgentResponse> {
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

  const modelNames = ['gemini-2.0-flash-exp', 'gemini-1.5-flash'];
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

      const candidates = response?.candidates ?? [];
      for (const cand of candidates) {
        const parts = cand?.content?.parts ?? [];
        for (const p of parts) {
          if (typeof p.text === 'string' && p.text.trim()) {
            agentText += (agentText ? ' ' : '') + p.text.trim();
          }
          if (p.functionCall) {
            toolCalls.push({
              name: p.functionCall.name,
              args: p.functionCall.args ?? {},
            });
          }
        }
      }

      if (!agentText && typeof response?.text === 'function') {
        try {
          agentText = response.text();
        } catch {
          /* ignore */
        }
      }

      return { agentText, toolCalls };
    } catch (e) {
      lastErr = e;
      continue;
    }
  }
  throw lastErr ?? new Error('gemini-failed');
}

export async function POST(req: NextRequest) {
  let userText = '';
  let history: any[] = [];
  try {
    const body = await req.json();
    userText = String(body?.userText ?? '');
    history = Array.isArray(body?.history) ? body.history : [];
  } catch {
    return NextResponse.json({ agentText: '', toolCalls: [] }, { status: 400 });
  }

  let result: AgentResponse;
  try {
    result = await runGemini(userText, history);
  } catch {
    result = mockAgent(userText, history);
  }

  // After complete_intake, persist via Track C's CSV module if available.
  const completed = result.toolCalls.find((c) => c.name === 'complete_intake');
  if (completed) {
    try {
      const mod: any = await import('@/lib/storage/csv').catch(() => null);
      if (mod && typeof mod.appendIntake === 'function') {
        await mod.appendIntake(completed.args);
      }
    } catch {
      /* persistence is optional */
    }
  }

  return NextResponse.json(result);
}
