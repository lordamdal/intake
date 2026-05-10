import { Tier } from '@/lib/a2ui/tiers';
import type { CanvasOrganism, CanvasState, ProtocolState } from '@/lib/a2ui/types';
import type { AvatarMode, AvatarTone } from '@/components/molecules/Avatar';

export interface Scene {
  id: string;
  name: string;
  avatarMode: AvatarMode;
  avatarTone: AvatarTone;
  transcript: string;
  history: Array<{ role: 'agent' | 'user'; text: string }>;
  canvas: CanvasState;
  protocol: ProtocolState;
  caption: string;
  duration: number;
}

const t = (h: number, m: number, s: number) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
};

export const SCENES: Scene[] = [
  // ─── Scene 1: Patient or pet? ─────────────────────────────────────────────
  {
    id: 'scene-1',
    name: 'Who are we seeing?',
    avatarMode: 'speaking',
    avatarTone: 'human',
    transcript: 'Hi! I\'m here to help you check in. Is this visit for yourself, or a pet?',
    history: [
      { role: 'agent', text: 'Welcome to Intake. I\'ll get you checked in quickly.' },
      { role: 'agent', text: 'First — is this visit for yourself or for a pet?' },
    ],
    canvas: {
      progress: ['active', 'pending', 'pending', 'pending', 'pending'],
      stepLabel: 'Step 1 of 5',
      question: 'Who are we seeing today?',
      organisms: [
        {
          component: 'PatientCard',
          tier: Tier.Controlled,
          props: {
            mode: 'identity-prompt',
          },
        },
      ] satisfies CanvasOrganism[],
    },
    protocol: {
      messages: [
        {
          tier: Tier.Controlled,
          component: 'PatientCard',
          timestamp: t(0, 0, 1),
          payload: { mode: 'identity-prompt' },
          current: true,
          annotation: '// awaiting patient type selection',
        },
      ],
    },
    caption: 'Controlled tier: agent presents structured patient-type selector.',
    duration: 5000,
  },

  // ─── Scene 2: Symptom capture — ankle injury ───────────────────────────────
  {
    id: 'scene-2',
    name: 'Describe the injury',
    avatarMode: 'speaking',
    avatarTone: 'human',
    transcript: 'Got it, Maya. Can you tap where it hurts and tell me how it started?',
    history: [
      { role: 'agent', text: 'Welcome to Intake. First — is this visit for yourself or a pet?' },
      { role: 'user', text: 'For me. I hurt my ankle playing soccer yesterday.' },
      { role: 'agent', text: 'Got it, Maya. Tap the body map where it hurts and tell me more.' },
    ],
    canvas: {
      progress: ['done', 'active', 'pending', 'pending', 'pending'],
      stepLabel: 'Step 2 of 5',
      question: 'Where does it hurt, and what happened?',
      organisms: [
        {
          component: 'BodyMap',
          tier: Tier.OpenEnded,
          props: {
            species: 'human-adult',
            narrator: 'self',
            marked: [{ x: 62, y: 92, severity: 4 }],
          },
        },
        {
          component: 'SymptomChips',
          tier: Tier.Declarative,
          props: {
            vocabulary: 'human-extremity',
            selected: ['Swelling', 'Bruising'],
          },
        },
        {
          component: 'TimelinePicker',
          tier: Tier.Controlled,
          props: {
            selectedDate: 'Yesterday',
            selectedTime: 'Afternoon',
          },
        },
      ] satisfies CanvasOrganism[],
    },
    protocol: {
      messages: [
        {
          tier: Tier.Controlled,
          component: 'PatientCard',
          timestamp: t(0, 0, 1),
          payload: { mode: 'self', patient: { name: 'Maya Rodriguez', age: 28 } },
          current: false,
          annotation: '// resolved',
        },
        {
          tier: Tier.OpenEnded,
          component: 'BodyMap',
          timestamp: t(0, 0, 6),
          payload: { species: 'human-adult', marked: [{ x: 62, y: 92, severity: 4 }] },
          current: false,
        },
        {
          tier: Tier.Declarative,
          component: 'SymptomChips',
          timestamp: t(0, 0, 7),
          payload: { vocabulary: 'human-extremity', selected: ['Swelling', 'Bruising'] },
          current: true,
          annotation: '// active input',
        },
      ],
    },
    caption: 'Open Ended body map + Declarative symptom chips + Controlled timeline — three tiers at once.',
    duration: 7000,
  },

  // ─── Scene 3: Quick follow-up questions ───────────────────────────────────
  {
    id: 'scene-3',
    name: 'Quick follow-up',
    avatarMode: 'listening',
    avatarTone: 'human',
    transcript: 'A few quick questions to help us understand the severity.',
    history: [
      { role: 'user', text: 'My ankle — lots of swelling and bruising, happened yesterday.' },
      { role: 'agent', text: 'Thanks Maya. A few quick follow-up questions before I assess.' },
    ],
    canvas: {
      progress: ['done', 'done', 'active', 'pending', 'pending'],
      stepLabel: 'Step 3 of 5',
      question: 'A few quick questions',
      organisms: [
        {
          component: 'UrgencyScale',
          tier: Tier.Declarative,
          props: {
            context: 'human',
            value: 3,
          },
        },
        {
          component: 'QuickQuestions',
          tier: Tier.Declarative,
          props: {
            questions: [
              { id: 'worse', text: 'Is the pain getting worse since it happened?', type: 'yesno' },
              { id: 'weight', text: 'Can you bear weight on it?', type: 'yesno' },
              { id: 'before', text: 'Have you injured this ankle before?', type: 'yesno' },
            ],
            answers: {
              worse: 'Yes',
              weight: 'No',
              before: 'No',
            },
          },
        },
      ] satisfies CanvasOrganism[],
    },
    protocol: {
      messages: [
        {
          tier: Tier.Declarative,
          component: 'UrgencyScale',
          timestamp: t(0, 0, 14),
          payload: { context: 'human', value: 3 },
          current: false,
        },
        {
          tier: Tier.Declarative,
          component: 'QuickQuestions',
          timestamp: t(0, 0, 15),
          payload: { questions: 3, answers: { worse: 'Yes', weight: 'No', before: 'No' } },
          current: true,
          annotation: '// intake complete — triaging',
        },
      ],
    },
    caption: 'Declarative quick questions let the agent collect structured follow-up without a long form.',
    duration: 6000,
  },

  // ─── Scene 4: Triage assessment ───────────────────────────────────────────
  {
    id: 'scene-4',
    name: 'Triage assessment',
    avatarMode: 'adapting',
    avatarTone: 'human',
    transcript: 'Based on your symptoms, I\'d recommend being seen today. Here\'s why.',
    history: [
      { role: 'user', text: 'Pain is 5–6, swelling, can\'t put weight on it, getting worse.' },
      { role: 'agent', text: 'Got it. Let me assess your symptoms and find you care options.' },
      { role: 'agent', text: 'Based on what you\'ve described, you should be seen today.' },
    ],
    canvas: {
      progress: ['done', 'done', 'done', 'active', 'pending'],
      stepLabel: 'Step 4 of 5',
      question: 'Your triage assessment',
      organisms: [
        {
          component: 'TriageResult',
          tier: Tier.Declarative,
          props: {
            urgencyLabel: 'Moderate — be seen today',
            sevLevel: 3,
            assessment: 'Ankle injury with swelling, bruising, and inability to bear weight suggests a possible sprain or fracture. X-ray recommended within 24 hours.',
            recommendation: 'clinic',
            clinicReason: 'X-ray + exam needed',
            homeReason: 'Not advised for this severity',
          },
        },
      ] satisfies CanvasOrganism[],
    },
    protocol: {
      messages: [
        {
          tier: Tier.Declarative,
          component: 'TriageResult',
          timestamp: t(0, 0, 21),
          payload: { urgencyLabel: 'Moderate', sevLevel: 3, recommendation: 'clinic' },
          current: true,
          annotation: '// triage output — routing to clinic path',
        },
      ],
    },
    caption: 'Declarative TriageResult: agent explains the assessment and surfaces the two care paths.',
    duration: 7000,
  },

  // ─── Scene 5: Book appointment ────────────────────────────────────────────
  {
    id: 'scene-5',
    name: 'Book appointment',
    avatarMode: 'speaking',
    avatarTone: 'human',
    transcript: 'I found clinics near you with same-day availability. Dr. Patel at 1pm looks great!',
    history: [
      { role: 'agent', text: 'You should be seen today. Let me find available clinics near you.' },
      { role: 'user', text: 'Let\'s go with the clinic option.' },
      { role: 'agent', text: 'Here are clinics with same-day openings — Dr. Patel at 1pm is a great fit.' },
    ],
    canvas: {
      progress: ['done', 'done', 'done', 'done', 'active'],
      stepLabel: 'Step 5 of 5',
      question: 'Available same-day appointments',
      organisms: [
        {
          component: 'AppointmentFinder',
          tier: Tier.OpenEnded,
          props: {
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
                slots: [
                  { time: '1:30 PM' },
                  { time: '3:00 PM' },
                ],
              },
            ],
          },
        },
        {
          component: 'NextStepsCard',
          tier: Tier.Declarative,
          props: {
            heading: 'You\'re booked. Here\'s what to bring.',
            body: 'Dr. Patel at Eastside Urgent Care, today at 1:00 PM.',
            time: 'Today at 1:00 PM',
            provider: 'Dr. Patel — Eastside Urgent Care',
            location: '0.8 mi from your location',
            ctaLabel: 'Add to calendar',
            steps: [
              'Photo ID and insurance card',
              'Wear loose-fitting pants or shorts',
              'Arrive 10 min early to complete check-in',
            ],
          },
        },
      ] satisfies CanvasOrganism[],
    },
    protocol: {
      messages: [
        {
          tier: Tier.OpenEnded,
          component: 'AppointmentFinder',
          timestamp: t(0, 0, 28),
          payload: { clinics: 2, selectedClinic: 'urgent-care-pdx', selectedTime: '1:00 PM' },
          current: false,
          annotation: '// Open Ended — dynamic clinic data',
        },
        {
          tier: Tier.Declarative,
          component: 'NextStepsCard',
          timestamp: t(0, 0, 30),
          payload: { heading: 'You\'re booked', provider: 'Dr. Patel', time: '1:00 PM' },
          current: true,
          annotation: '// confirmed booking',
        },
      ],
    },
    caption: 'Open Ended AppointmentFinder + Declarative confirmation — intake complete, appointment booked.',
    duration: 8000,
  },
];
