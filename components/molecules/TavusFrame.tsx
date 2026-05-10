'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { IconRefresh, IconVideo } from '@tabler/icons-react';
import { Avatar } from '@/components/molecules/Avatar';
import { Waveform } from '@/components/molecules/Waveform';
import { LiveTranscript } from '@/components/molecules/LiveTranscript';
import { cn } from '@/lib/utils';

interface TavusFrameProps {
  transcript?: string;
  className?: string;
}

type Status = 'idle' | 'loading' | 'live' | 'mock' | 'error';

export function TavusFrame({ transcript, className }: TavusFrameProps) {
  const [conversationUrl, setConversationUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const requestSeq = useRef(0);

  const startConversation = useCallback(async () => {
    const seq = ++requestSeq.current;
    setStatus('loading');
    setErrorMsg(null);
    try {
      const res = await fetch('/api/tavus/conversation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (seq !== requestSeq.current) return;
      if (data?.mock || !data?.conversationUrl) {
        setStatus('mock');
        setConversationUrl(null);
        if (data?.error) setErrorMsg(String(data.error));
      } else {
        setConversationUrl(data.conversationUrl);
        setStatus('live');
      }
    } catch (err) {
      if (seq !== requestSeq.current) return;
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Network error');
    }
  }, []);

  // Probe whether Tavus is configured at all so we can choose the right initial state
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/tavus/conversation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ probe: true }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (data?.mock) {
          setStatus('mock');
          if (data?.error) setErrorMsg(String(data.error));
        } else {
          setStatus('idle');
        }
      } catch {
        if (!cancelled) setStatus('idle');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const reconnect = () => {
    setConversationUrl(null);
    startConversation();
  };

  return (
    <div
      className={cn(
        'relative w-full h-full overflow-hidden bg-[var(--color-ink)]',
        className,
      )}
    >
      {status === 'live' && conversationUrl && (
        <>
          <iframe
            src={conversationUrl}
            allow="camera; microphone; autoplay; display-capture; fullscreen"
            className="absolute inset-0 w-full h-full border-0"
            title="Live receptionist"
          />
          <button
            type="button"
            onClick={reconnect}
            title="Restart conversation"
            className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur flex items-center justify-center transition"
          >
            <IconRefresh size={14} />
          </button>
        </>
      )}

      {status === 'idle' && (
        <button
          type="button"
          onClick={startConversation}
          className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-[var(--color-brand-deep)] to-[var(--color-ink)] text-white hover:from-[var(--color-brand)] hover:to-[var(--color-brand-deep)] transition-colors group"
        >
          <div className="w-20 h-20 rounded-full bg-white/10 group-hover:bg-white/20 flex items-center justify-center backdrop-blur transition">
            <IconVideo size={36} />
          </div>
          <div className="text-center px-6">
            <p className="text-base font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
              Talk with Aria
            </p>
            <p className="text-xs opacity-75 mt-1">
              Click to start a face-to-face intake
            </p>
          </div>
        </button>
      )}

      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--color-ink)] text-white">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="animate-spin"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="text-sm opacity-80">Connecting Aria…</span>
        </div>
      )}

      {status === 'mock' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[var(--color-paper-tint)]">
          <Avatar mode="speaking" size={140} />
          <Waveform active barCount={9} />
          <span
            className="absolute top-2 right-2 text-[10px] font-medium px-2 py-0.5 rounded-full"
            style={{ background: 'var(--color-line)', color: 'var(--color-ink-muted)' }}
          >
            Demo mode
          </span>
          {errorMsg && (
            <span className="absolute bottom-2 left-2 right-2 text-[10px] text-[var(--color-ink-muted)] truncate">
              {errorMsg}
            </span>
          )}
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--color-paper-tint)] text-[var(--color-ink-soft)] px-6 text-center">
          <p className="text-sm font-medium">Couldn&apos;t reach the receptionist.</p>
          {errorMsg && <p className="text-xs text-[var(--color-ink-muted)]">{errorMsg}</p>}
          <button
            type="button"
            onClick={reconnect}
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-brand)] text-white text-xs font-medium hover:bg-[var(--color-brand-deep)]"
          >
            <IconRefresh size={12} /> Try again
          </button>
        </div>
      )}

      {transcript && status !== 'live' && (
        <div className="absolute bottom-0 left-0 right-0 px-3 pb-3 pointer-events-none">
          <LiveTranscript text={transcript} />
        </div>
      )}
    </div>
  );
}
