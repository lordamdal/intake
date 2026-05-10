'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Chip } from '@/components/molecules/Chip';
import { TIER_META, type Tier } from '@/lib/a2ui/tiers';
import type { ProtocolState } from '@/lib/a2ui/types';
import { cn } from '@/lib/utils';

interface ProtocolPaneProps {
  protocol: ProtocolState;
  className?: string;
}

export function ProtocolPane({ protocol, className }: ProtocolPaneProps) {
  return (
    <div
      className={cn('flex flex-col h-full overflow-hidden', className)}
      style={{ backgroundColor: 'var(--color-ink)', color: 'var(--color-paper-tint)' }}
    >
      {/* Header */}
      <div
        className="flex-shrink-0 px-4 py-3 border-b"
        style={{ borderColor: 'rgb(255 255 255 / 0.08)' }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: 'var(--color-ink-faint)', fontFamily: 'var(--font-mono)' }}
        >
          A2UI Protocol Feed
        </p>
      </div>

      {/* Trigger banner */}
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
    </div>
  );
}
