'use client';

import { useEffect, useState } from 'react';
import { Avatar } from '@/components/molecules/Avatar';
import { Waveform } from '@/components/molecules/Waveform';
import { LiveTranscript } from '@/components/molecules/LiveTranscript';

interface TavusFrameProps {
  transcript?: string;
}

type Status = 'loading' | 'live' | 'mock' | 'error';

export function TavusFrame({ transcript }: TavusFrameProps) {
  const [conversationUrl, setConversationUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch('/api/tavus/conversation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        });
        const data = await res.json();
        if (cancelled) return;

        if (data?.mock || !data?.conversationUrl) {
          setStatus('mock');
          setConversationUrl(null);
        } else {
          setConversationUrl(data.conversationUrl);
          setStatus('live');
        }
      } catch {
        if (!cancelled) setStatus('mock');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (status === 'mock') {
    return (
      <div className="flex flex-col items-center pt-6 pb-4 px-4 flex-shrink-0">
        <Avatar mode="speaking" size={80} />
        <div className="mt-2 flex items-center gap-2">
          <Waveform active barCount={5} />
        </div>
        <div className="mt-3 w-full">
          <LiveTranscript text={transcript ?? ''} />
        </div>
      </div>
    );
  }

  if (status === 'live' && conversationUrl) {
    return (
      <div className="px-4 pt-4 pb-3 flex-shrink-0">
        <iframe
          src={conversationUrl}
          allow="camera; microphone; autoplay; display-capture; fullscreen"
          className="w-full aspect-video rounded-2xl border border-[var(--color-line)]"
        />
      </div>
    );
  }

  // loading / error placeholder
  return (
    <div className="px-4 pt-4 pb-3 flex-shrink-0">
      <div
        className="w-full aspect-video rounded-2xl border border-[var(--color-line)] flex flex-col items-center justify-center gap-3"
        style={{ background: 'var(--color-paper-tint)' }}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="animate-spin"
          style={{ color: 'var(--color-ink-muted)' }}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
          <path
            d="M21 12a9 9 0 0 0-9-9"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>
          Connecting to receptionist…
        </span>
      </div>
    </div>
  );
}
