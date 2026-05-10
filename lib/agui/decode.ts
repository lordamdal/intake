/**
 * Client-side AG-UI SSE consumer.
 *
 * Reads a `text/event-stream` response and yields parsed AG-UI events
 * via an async iterator. Tolerant to event splits across chunks.
 */

import type { AGUIEvent } from './types';

export async function* readAGUIStream(
  response: Response,
): AsyncGenerator<AGUIEvent, void, unknown> {
  if (!response.body) return;
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let sepIdx: number;
      while ((sepIdx = buffer.indexOf('\n\n')) !== -1) {
        const raw = buffer.slice(0, sepIdx);
        buffer = buffer.slice(sepIdx + 2);
        const parsed = parseEvent(raw);
        if (parsed) yield parsed;
      }
    }
    // flush any remaining
    if (buffer.trim().length > 0) {
      const parsed = parseEvent(buffer);
      if (parsed) yield parsed;
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      /* noop */
    }
  }
}

function parseEvent(raw: string): AGUIEvent | null {
  const lines = raw.split('\n');
  let dataLine = '';
  for (const line of lines) {
    if (line.startsWith('data:')) {
      dataLine += line.slice(5).trimStart();
    }
  }
  if (!dataLine) return null;
  try {
    return JSON.parse(dataLine) as AGUIEvent;
  } catch {
    return null;
  }
}
