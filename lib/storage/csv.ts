import { promises as fs } from 'node:fs';
import path from 'node:path';

export interface IntakeRow {
  patient_name?: string;
  age?: number | string;
  species?: string;
  body_part?: string;
  symptoms?: string | string[];
  urgency?: string;
  recommendation?: string;
  clinic?: string;
  appointment_time?: string;
  summary?: string;
}

const COLUMNS = [
  'timestamp',
  'patient_name',
  'age',
  'species',
  'body_part',
  'symptoms',
  'urgency',
  'recommendation',
  'clinic',
  'appointment_time',
  'summary',
] as const;

function escape(value: unknown): string {
  if (value === undefined || value === null) return '';
  const str = Array.isArray(value) ? value.join('; ') : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function appendIntake(row: IntakeRow): Promise<void> {
  const filePath =
    process.env.INTAKE_CSV_PATH ?? path.join(process.cwd(), 'data', 'intakes.csv');
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  let exists = true;
  try {
    await fs.access(filePath);
  } catch {
    exists = false;
  }

  const record: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    ...row,
  };
  const line = COLUMNS.map((c) => escape(record[c])).join(',') + '\n';

  if (!exists) {
    await fs.writeFile(filePath, COLUMNS.join(',') + '\n' + line, 'utf8');
  } else {
    await fs.appendFile(filePath, line, 'utf8');
  }
}
