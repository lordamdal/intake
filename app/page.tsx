'use client';

import { useCallback, useState } from 'react';
import { Toolbar } from '@/components/shell/Toolbar';
import { SplitFrame } from '@/components/shell/SplitFrame';
import { ChatPane } from '@/components/panes/ChatPane';
import { CanvasPane } from '@/components/panes/CanvasPane';
import { ProtocolPane } from '@/components/panes/ProtocolPane';
import { useDemoStore } from '@/lib/demo/store';

export default function IntakeDemoPage() {
  const [showProtocol, setShowProtocol] = useState(false);
  const canvas = useDemoStore((s) => s.canvas);
  const protocol = useDemoStore((s) => s.protocol);
  const history = useDemoStore((s) => s.history);
  const transcript = useDemoStore((s) => s.transcript);
  const conversationUrl = useDemoStore((s) => s.conversationUrl);
  const pushUserSay = useDemoStore((s) => s.pushUserSay);
  const pushAgentSay = useDemoStore((s) => s.pushAgentSay);
  const setTranscript = useDemoStore((s) => s.setTranscript);
  const applyToolResult = useDemoStore((s) => s.applyToolResult);

  const sendUserMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      pushUserSay(trimmed);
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
      }
    },
    [history, pushUserSay, pushAgentSay, setTranscript, applyToolResult],
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Toolbar
        showProtocol={showProtocol}
        onToggleProtocol={() => setShowProtocol((v) => !v)}
      />

      <SplitFrame
        showRight={showProtocol}
        left={
          <ChatPane
            avatarMode="speaking"
            avatarTone="human"
            transcript={transcript}
            history={history}
            conversationUrl={conversationUrl}
            onSendMessage={sendUserMessage}
          />
        }
        center={
          <CanvasPane
            canvas={canvas}
            sceneKey={canvas.organisms.map((o) => o.component).join('|')}
          />
        }
        right={<ProtocolPane protocol={protocol} />}
      />
    </div>
  );
}
