import { z } from 'zod';

export const BodyMapPropsSchema = z.object({
  species: z.enum([
    'human-adult', 'human-child', 'human-pregnant', 'human-senior',
    'dog', 'cat', 'bird', 'reptile',
  ]),
  marked: z.array(z.object({
    x: z.number(),
    y: z.number(),
    severity: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]).optional(),
  })).optional(),
  morphing: z.boolean().optional(),
  narrator: z.enum(['self', 'parent', 'owner']).optional(),
  patientName: z.string().optional(),
});

export const UrgencyScalePropsSchema = z.object({
  value: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]).optional(),
  context: z.enum(['human', 'pet']).optional(),
});

export const SymptomChipsPropsSchema = z.object({
  vocabulary: z.enum([
    'human-extremity', 'human-abdominal', 'human-pediatric',
    'canine-extremity', 'canine-general', 'feline-general',
    'avian-general', 'reptile-general',
  ]),
  selected: z.array(z.string()).optional(),
});

export const TimeSlotPickerPropsSchema = z.object({
  urgency: z.enum(['same-day', 'this-week', 'flexible']),
  department: z.enum(['urgent-care', 'vet-urgent', 'pediatric']),
  slots: z.array(z.object({
    id: z.string(),
    time: z.string(),
    provider: z.string(),
    available: z.boolean(),
  })),
  selectedId: z.string().optional(),
});

export const PatientCardPropsSchema = z.object({
  mode: z.enum(['identity-prompt', 'self', 'narrator']),
  patient: z.object({
    name: z.string(),
    species: z.string().optional(),
    age: z.number().optional(),
  }).optional(),
  narrator: z.object({
    name: z.string(),
    relationship: z.enum(['parent', 'owner', 'caregiver']),
  }).optional(),
});

// Symptom vocabulary banks
export const SYMPTOM_VOCAB: Record<string, string[]> = {
  'human-extremity': [
    'Swelling', 'Bruising', 'Numbness', 'Tingling', 'Weakness',
    'Limited range', 'Tenderness', 'Sharp pain', 'Dull ache', 'Burning',
  ],
  'human-abdominal': [
    'Nausea', 'Vomiting', 'Cramping', 'Bloating', 'Diarrhea',
    'Constipation', 'Sharp pain', 'Tenderness', 'Loss of appetite',
  ],
  'human-pediatric': [
    'Crying', 'Not eating', 'Fever', 'Rash', 'Ear pulling',
    'Runny nose', 'Cough', 'Difficulty breathing', 'Lethargy',
  ],
  'canine-extremity': [
    'Limping', 'Not bearing weight', 'Swelling', 'Licking the area',
    'Yelping when touched', 'Holding limb up', 'Bruising', 'Heat',
  ],
  'canine-general': [
    'Lethargy', 'Not eating', 'Vomiting', 'Diarrhea', 'Excessive thirst',
    'Labored breathing', 'Crying/whimpering', 'Hiding', 'Aggression',
  ],
  'feline-general': [
    'Hiding', 'Not eating', 'Vomiting', 'Diarrhea', 'Lethargy',
    'Difficulty urinating', 'Labored breathing', 'Squinting', 'Head shaking',
  ],
  'avian-general': [
    'Fluffed feathers', 'Sitting on bottom of cage', 'Not eating',
    'Discharge', 'Labored breathing', 'Tail bobbing', 'Loss of balance',
  ],
  'reptile-general': [
    'Not eating', 'Lethargy', 'Labored breathing', 'Discharge',
    'Abnormal shedding', 'Swelling', 'Color change', 'Not defecating',
  ],
};
