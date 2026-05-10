/**
 * AG-UI Protocol — Agent-User Interaction event types.
 * Spec: https://github.com/ag-ui-protocol/ag-ui
 *
 * The AG-UI layer is the WIRE FORMAT for everything an agent emits to the UI:
 *   - text deltas (assistant speech)
 *   - tool-call deltas (which become A2UI canvas mutations on the client)
 *   - run lifecycle (start / finish / error)
 *
 * A2UI is the higher-level canvas-mutation tier (organisms + props + tier
 * classification). A2UI travels INSIDE AG-UI tool-call payloads.
 */

export const AGUIEventType = {
  RunStarted: 'RUN_STARTED',
  RunFinished: 'RUN_FINISHED',
  RunError: 'RUN_ERROR',

  TextMessageStart: 'TEXT_MESSAGE_START',
  TextMessageContent: 'TEXT_MESSAGE_CONTENT',
  TextMessageEnd: 'TEXT_MESSAGE_END',

  ToolCallStart: 'TOOL_CALL_START',
  ToolCallArgs: 'TOOL_CALL_ARGS',
  ToolCallEnd: 'TOOL_CALL_END',
  ToolCallResult: 'TOOL_CALL_RESULT',

  StateSnapshot: 'STATE_SNAPSHOT',
  StateDelta: 'STATE_DELTA',

  StepStarted: 'STEP_STARTED',
  StepFinished: 'STEP_FINISHED',

  Custom: 'CUSTOM',
} as const;
export type AGUIEventType = (typeof AGUIEventType)[keyof typeof AGUIEventType];

export type AGUIRole = 'user' | 'assistant' | 'system' | 'tool';

export interface AGUIBaseEvent {
  type: AGUIEventType;
  timestamp: number;
  rawSource?: string;
}

export interface RunStartedEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.RunStarted;
  threadId: string;
  runId: string;
}

export interface RunFinishedEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.RunFinished;
  threadId: string;
  runId: string;
  result?: unknown;
}

export interface RunErrorEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.RunError;
  message: string;
  code?: string;
}

export interface TextMessageStartEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.TextMessageStart;
  messageId: string;
  role: AGUIRole;
}

export interface TextMessageContentEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.TextMessageContent;
  messageId: string;
  delta: string;
}

export interface TextMessageEndEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.TextMessageEnd;
  messageId: string;
}

export interface ToolCallStartEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.ToolCallStart;
  toolCallId: string;
  toolCallName: string;
  parentMessageId?: string;
}

export interface ToolCallArgsEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.ToolCallArgs;
  toolCallId: string;
  delta: string;
}

export interface ToolCallEndEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.ToolCallEnd;
  toolCallId: string;
}

export interface ToolCallResultEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.ToolCallResult;
  toolCallId: string;
  content: unknown;
}

export interface StateSnapshotEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.StateSnapshot;
  snapshot: unknown;
}

export interface StateDeltaEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.StateDelta;
  delta: unknown;
}

export interface StepStartedEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.StepStarted;
  stepName: string;
}

export interface StepFinishedEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.StepFinished;
  stepName: string;
}

export interface CustomEvent extends AGUIBaseEvent {
  type: typeof AGUIEventType.Custom;
  name: string;
  value: unknown;
}

export type AGUIEvent =
  | RunStartedEvent
  | RunFinishedEvent
  | RunErrorEvent
  | TextMessageStartEvent
  | TextMessageContentEvent
  | TextMessageEndEvent
  | ToolCallStartEvent
  | ToolCallArgsEvent
  | ToolCallEndEvent
  | ToolCallResultEvent
  | StateSnapshotEvent
  | StateDeltaEvent
  | StepStartedEvent
  | StepFinishedEvent
  | CustomEvent;
