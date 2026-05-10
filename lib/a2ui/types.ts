import { Tier } from './tiers';

export interface A2UIMessage {
  tier: Tier;
  component: string;
  timestamp: string;
  payload: Record<string, unknown>;
  current: boolean;
  annotation?: string;
}

export interface CanvasOrganism {
  component: string;
  props: Record<string, unknown>;
  tier: Tier;
}

export interface ProtocolState {
  banner?: string;
  messages: A2UIMessage[];
}

export interface CanvasState {
  progress: Array<'done' | 'active' | 'pending'>;
  stepLabel: string;
  question: string;
  organisms: CanvasOrganism[];
}
