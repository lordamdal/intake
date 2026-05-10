'use client';

import { useCallback, useState } from 'react';
import { Toolbar } from '@/components/shell/Toolbar';
import { ChatPane } from '@/components/panes/ChatPane';
import { CanvasPane } from '@/components/panes/CanvasPane';
import { ProtocolPane } from '@/components/panes/ProtocolPane';
import { TavusFrame } from '@/components/molecules/TavusFrame';
import { useDemoStore } from '@/lib/demo/store';

export default function IntakeDemoPage() {
  const [showProtocol, setShowProtocol] = useState(false);
  const [busy, setBusy] = useState(false);
  const canvas = useDemoStore((s) => s.canvas);
  const protocol = useDemoStore((s) => s.protocol);
  const history = useDemoStore((s) => s.history);
  const transcript = useDemoStore((s) => s.transcript);
  const pushUserSay = useDemoStore((s) => s.pushUserSay);
  const pushAgentSay = useDemoStore((s) => s.pushAgentSay);
  const setTranscript = useDemoStore((s) => s.setTranscript);
  const applyToolResult = useDemoStore((s) => s.applyToolResult);

  const sendUserMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      pushUserSay(trimmed);
      setBusy(true);
      try {
        const res = await fetch('/api/agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userText: trimmed, history }),
        });
        if (!res.ok) {
          pushAgentSay('Sorry, I had trouble processing that. Could you try again?');
          return;
        }
        const data = await res.json();
        const agentText: string = data.agentText ?? '';
        const toolCalls: Array<{ name: string; args: any }> = data.toolCalls ?? [];

        if (agentText) {
          pushAgentSay(agentText);
          setTranscript(agentText);
        }
        for (const call of toolCalls) {
          applyToolResult(call.name, call.args);
        }
      } catch {
        pushAgentSay('Network error. Please try again.');
      } finally {
        setBusy(false);
      }
    },
    [history, pushUserSay, pushAgentSay, setTranscript, applyToolResult],
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[var(--color-paper)]">
      <Toolbar showProtocol={showProtocol} onToggleProtocol={() => setShowProtocol((v) => !v)} />

      <div className="flex flex-1 overflow-hidden">
        {/* LEFT: Tavus avatar (large) + chat */}
        <aside className="w-[420px] flex-shrink-0 flex flex-col border-r border-[var(--color-line)] bg-[var(--color-surface)] max-[1100px]:w-[360px] max-[900px]:w-full max-[900px]:border-r-0 max-[900px]:border-b max-[900px]:flex-1">
          <div className="flex-shrink-0 h-[42%] min-h-[260px] max-h-[480px]">
            <TavusFrame transcript={transcript} />
          </div>
          <div className="flex-1 min-h-0">
            <ChatPane
              history={history}
              onSendMessage={sendUserMessage}
              busy={busy}
            />
          </div>
        </aside>

        {/* CENTER: A2UI canvas, takes the rest */}
        <main className="flex-1 min-w-0 overflow-hidden">
          <CanvasPane
            canvas={canvas}
            sceneKey={canvas.organisms.map((o) => o.component).join('|') || 'empty'}
          />
        </main>

        {/* RIGHT: optional protocol pane */}
        {showProtocol && (
          <aside className="w-[340px] flex-shrink-0 border-l border-[var(--color-line)]">
            <ProtocolPane protocol={protocol} />
          </aside>
        )}
      </div>
    </div>
  );
}
