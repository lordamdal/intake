/**
 * Server-side AG-UI SSE encoder.
 *
 * Each event is serialized as:
 *   event: <TYPE>
 *   data: <json>
 *   \n
 *
 * Both an `event:` and `type` field are emitted so vanilla EventSource
 * consumers and JSON-only consumers both work.
 */

import type { AGUIEvent } from './types';

export function encodeAGUIEvent(event: AGUIEvent): string {
  const json = JSON.stringify(event);
  return `event: ${event.type}\ndata: ${json}\n\n`;
}

export class AGUIStream {
  private encoder = new TextEncoder();
  private controller: ReadableStreamDefaultController<Uint8Array> | null = null;
  readonly stream: ReadableStream<Uint8Array>;

  constructor() {
    this.stream = new ReadableStream({
      start: (controller) => {
        this.controller = controller;
      },
      cancel: () => {
        this.controller = null;
      },
    });
  }

  emit(event: AGUIEvent) {
    if (!this.controller) return;
    try {
      this.controller.enqueue(this.encoder.encode(encodeAGUIEvent(event)));
    } catch {
      this.controller = null;
    }
  }

  close() {
    if (!this.controller) return;
    try {
      this.controller.close();
    } catch {
      /* already closed */
    }
    this.controller = null;
  }
}

export function aguiResponse(stream: ReadableStream<Uint8Array>): Response {
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}

export function newId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}
