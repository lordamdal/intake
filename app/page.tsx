'use client';

import { useCallback, useState } from 'react';
import { Toolbar } from '@/components/shell/Toolbar';
import { TranscriptPane } from '@/components/panes/TranscriptPane';
import { CanvasPane } from '@/components/panes/CanvasPane';
import { ProtocolPane } from '@/components/panes/ProtocolPane';
import { TavusFrame } from '@/components/molecules/TavusFrame';
import { useDemoStore } from '@/lib/demo/store';

export default function IntakeDemoPage() {
  const [showProtocol, setShowProtocol] = useState(false);
  const canvas = useDemoStore((s) => s.canvas);
  const protocol = useDemoStore((s) => s.protocol);
  const history = useDemoStore((s) => s.history);
  const transcript = useDemoStore((s) => s.transcript);
  const busy = useDemoStore((s) => s.busy);
  const agui = useDemoStore((s) => s.agui);
  const sendUserMessage = useDemoStore((s) => s.sendUserMessage);
  const pushAgentSay = useDemoStore((s) => s.pushAgentSay);

  // Avatar utterances flow into the transcript only (the avatar speaks via
  // its own LLM; we don't loop them back into our agent — that would double up).
  const handleAvatarSpeech = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (trimmed) pushAgentSay(trimmed);
    },
    [pushAgentSay],
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[var(--color-paper)]">
      <Toolbar showProtocol={showProtocol} onToggleProtocol={() => setShowProtocol((v) => !v)} />

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-[420px] flex-shrink-0 flex flex-col border-r border-[var(--color-line)] bg-[var(--color-surface)] max-[1100px]:w-[360px] max-[900px]:w-full max-[900px]:border-r-0 max-[900px]:border-b max-[900px]:flex-1">
          <div className="flex-shrink-0 h-[44%] min-h-[280px] max-h-[480px]">
            <TavusFrame
              transcript={transcript}
              onTranscribed={sendUserMessage}
              onAvatarSpeech={handleAvatarSpeech}
            />
          </div>
          <div className="flex-1 min-h-0">
            <TranscriptPane history={history} busy={busy} />
          </div>
        </aside>

        <main className="flex-1 min-w-0 overflow-hidden">
          <CanvasPane
            canvas={canvas}
            sceneKey={canvas.organisms.map((o) => o.component).join('|') || 'empty'}
          />
        </main>

        {showProtocol && (
          <aside className="w-[340px] flex-shrink-0 border-l border-[var(--color-line)]">
            <ProtocolPane protocol={protocol} agui={agui} />
          </aside>
        )}
      </div>
    </div>
  );
}
