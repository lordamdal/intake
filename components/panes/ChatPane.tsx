'use client';

import { useRef, useEffect, useState, type KeyboardEvent } from 'react';
import { IconMicrophone, IconSend } from '@tabler/icons-react';
import { MessageBubble } from '@/components/molecules/MessageBubble';
import { cn } from '@/lib/utils';

export interface ChatMessage {
  role: 'agent' | 'user';
  text: string;
}

interface ChatPaneProps {
  history: ChatMessage[];
  className?: string;
  onSendMessage?: (text: string) => void;
  busy?: boolean;
}

export function ChatPane({ history, className, onSendMessage, busy }: ChatPaneProps) {
  const [micActive, setMicActive] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const historyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (historyRef.current) {
      historyRef.current.scrollTop = historyRef.current.scrollHeight;
    }
  }, [history]);

  const handleMicClick = () => {
    setMicActive((prev) => !prev);
  };

  const handleSend = () => {
    const text = inputValue.trim();
    if (!text) return;
    onSendMessage?.(text);
    setInputValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={cn('flex flex-col h-full bg-[var(--color-surface)] min-h-0', className)}>
      <div
        ref={historyRef}
        className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-0"
        aria-live="polite"
        aria-label="Conversation history"
      >
        {history.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center px-2">
            <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
              Talk to the receptionist above, or type below if you prefer.
            </p>
          </div>
        ) : (
          history.map((msg, i) => <MessageBubble key={i} role={msg.role} text={msg.text} />)
        )}
        {busy && (
          <div className="flex items-center gap-1 px-3 py-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-ink-faint)] animate-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-ink-faint)] animate-pulse [animation-delay:120ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-ink-faint)] animate-pulse [animation-delay:240ms]" />
          </div>
        )}
      </div>

      <div className="flex-shrink-0 border-t border-[var(--color-line)] px-3 py-3">
        <div className="flex items-center gap-2 bg-[var(--color-paper-tint)] rounded-xl px-3 py-2">
          <button
            onClick={handleMicClick}
            aria-label={micActive ? 'Stop listening' : 'Start listening'}
            className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200',
              micActive
                ? 'bg-[var(--color-brand)] text-white scale-105'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-brand)]',
            )}
          >
            <IconMicrophone size={18} />
          </button>
          <input
            type="text"
            placeholder="Type a message…"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-sm text-[var(--color-ink-soft)] placeholder:text-[var(--color-ink-faint)] outline-none"
          />
          <button
            aria-label="Send"
            onClick={handleSend}
            className="w-8 h-8 rounded-full bg-[var(--color-brand)] flex items-center justify-center flex-shrink-0 text-white hover:bg-[var(--color-brand-deep)] transition-colors"
          >
            <IconSend size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
