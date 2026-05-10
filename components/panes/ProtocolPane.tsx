'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TIER_META, type Tier } from '@/lib/a2ui/tiers';
import type { ProtocolState } from '@/lib/a2ui/types';
import type { AGUITrace } from '@/lib/demo/store';
import { cn } from '@/lib/utils';

interface ProtocolPaneProps {
  protocol: ProtocolState;
  agui?: AGUITrace[];
  className?: string;
}

type Tab = 'a2ui' | 'agui';

export function ProtocolPane({ protocol, agui = [], className }: ProtocolPaneProps) {
  const [tab, setTab] = useState<Tab>('a2ui');
  return (
    <div
      className={cn('flex flex-col h-full overflow-hidden', className)}
      style={{ backgroundColor: 'var(--color-ink)', color: 'var(--color-paper-tint)' }}
    >
      <div
        className="flex-shrink-0 px-3 py-2 border-b flex items-center gap-2"
        style={{ borderColor: 'rgb(255 255 255 / 0.08)' }}
      >
        <button
          type="button"
          onClick={() => setTab('a2ui')}
          className={cn(
            'text-[10px] font-semibold uppercase tracking-widest px-2 py-1 rounded transition-colors',
            tab === 'a2ui' ? 'bg-white/10 text-white' : 'text-[var(--color-ink-faint)] hover:text-white',
          )}
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          A2UI
        </button>
        <button
          type="button"
          onClick={() => setTab('agui')}
          className={cn(
            'text-[10px] font-semibold uppercase tracking-widest px-2 py-1 rounded transition-colors',
            tab === 'agui' ? 'bg-white/10 text-white' : 'text-[var(--color-ink-faint)] hover:text-white',
          )}
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          AG-UI ({agui.length})
        </button>
        <span className="ml-auto text-[10px]" style={{ color: 'var(--color-ink-muted)', fontFamily: 'var(--font-mono)' }}>
          live feed
        </span>
      </div>

      {tab === 'agui' && <AGUIFeed events={agui} />}
      {tab === 'a2ui' && <A2UIFeed protocol={protocol} />}
    </div>
  );
}

function AGUIFeed({ events }: { events: AGUITrace[] }) {
  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-1">
      {events.length === 0 && (
        <p className="text-[10px] italic" style={{ color: 'var(--color-ink-muted)' }}>
          No AG-UI events yet. Send a message to start a run.
        </p>
      )}
      {events.map((evt, i) => (
        <div
          key={`${evt.timestamp}-${i}`}
          className="flex items-center gap-2 text-[10px] leading-tight px-2 py-1 rounded"
          style={{ backgroundColor: 'rgb(255 255 255 / 0.03)', fontFamily: 'var(--font-mono)' }}
        >
          <span style={{ color: 'var(--color-ink-muted)' }}>
            {new Date(evt.timestamp).toISOString().slice(14, 19)}
          </span>
          <span className="font-semibold" style={{ color: aguiColor(evt.type) }}>
            {evt.type}
          </span>
          {evt.summary && <span style={{ color: 'var(--color-ink-faint)' }}>{evt.summary}</span>}
        </div>
      ))}
    </div>
  );
}

function aguiColor(type: string): string {
  if (type.startsWith('RUN_')) return 'var(--color-brand-soft)';
  if (type.startsWith('TEXT_MESSAGE')) return 'var(--color-sev-2)';
  if (type.startsWith('TOOL_CALL')) return 'var(--color-sev-3)';
  if (type.startsWith('STEP')) return 'var(--color-sev-1)';
  if (type === 'RUN_ERROR') return 'var(--color-sev-5)';
  return 'var(--color-paper-tint)';
}

function A2UIFeed({ protocol }: { protocol: ProtocolState }) {
  return (
    <>
      <AnimatePresence>
        {protocol.banner && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex-shrink-0 overflow-hidden"
          >
            <div
              className="px-4 py-3 text-xs font-medium"
              style={{
                backgroundColor: 'var(--color-brand-deep)',
                color: 'var(--color-brand-soft)',
                fontFamily: 'var(--font-mono)',
                borderBottom: '1px solid rgb(255 255 255 / 0.08)',
              }}
            >
              <span className="text-[var(--color-sev-3)]">▶ TRIGGER</span>{' '}
              {protocol.banner}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Message feed */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <AnimatePresence initial={false}>
          {protocol.messages.map((msg, i) => (
            <motion.div
              key={`${msg.component}-${i}`}
              initial={{ x: 8, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -8, opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className={cn(
                'rounded-lg p-3 border-l-2 text-xs',
                msg.current
                  ? 'border-l-[var(--color-sev-3)]'
                  : 'border-l-transparent',
              )}
              style={{
                backgroundColor: msg.current ? 'rgb(255 255 255 / 0.05)' : 'rgb(255 255 255 / 0.02)',
                borderColor: msg.current ? 'var(--color-sev-3)' : 'transparent',
              }}
            >
              {/* Message header */}
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                  style={{
                    backgroundColor: TIER_META[msg.tier as Tier].color,
                    color: 'var(--color-ink)',
                  }}
                >
                  {TIER_META[msg.tier as Tier].label}
                </span>
                <span
                  className="font-semibold"
                  style={{ color: 'var(--color-paper-tint)', fontFamily: 'var(--font-mono)' }}
                >
                  {msg.component}
                </span>
                <span className="ml-auto" style={{ color: 'var(--color-ink-muted)', fontFamily: 'var(--font-mono)' }}>
                  {msg.timestamp}
                </span>
              </div>

              {/* Payload */}
              <pre
                className="text-[10px] leading-relaxed overflow-x-auto whitespace-pre-wrap break-words"
                style={{ color: 'var(--color-ink-faint)', fontFamily: 'var(--font-mono)' }}
              >
                {JSON.stringify(msg.payload, null, 2)}
              </pre>

              {msg.annotation && (
                <p className="mt-1 text-[10px] italic" style={{ color: 'var(--color-ink-muted)' }}>
                  {msg.annotation}
                </p>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
