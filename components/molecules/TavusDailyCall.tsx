'use client';

import { useEffect, useRef, useState } from 'react';
import DailyIframe, {
  type DailyCall,
  type DailyEventObjectAppMessage,
  type DailyEventObjectParticipantLeft,
  type DailyEventObjectTrack,
} from '@daily-co/daily-js';
import { IconMicrophone, IconMicrophoneOff, IconRefresh } from '@tabler/icons-react';
import { cn } from '@/lib/utils';

/**
 * Module-level singleton with deferred release.
 *
 * Daily forbids more than one call object per page; destroy() is async, so a
 * naive "destroy on unmount + create on mount" loses the race in React Strict
 * Mode (which double-invokes effects in dev). We instead:
 *   - Reuse the existing instance if one is alive (or if Daily reports one).
 *   - Defer destroy on release so a remount within 250ms reuses the same call.
 */
let sharedCall: DailyCall | null = null;
let releaseTimer: ReturnType<typeof setTimeout> | null = null;

function acquireCall(): DailyCall {
  if (releaseTimer) {
    clearTimeout(releaseTimer);
    releaseTimer = null;
  }
  if (sharedCall) return sharedCall;
  // Adopt any pre-existing instance daily-js may be tracking (stale singleton).
  const existing = (DailyIframe as any).getCallInstance?.() as DailyCall | undefined;
  if (existing) {
    sharedCall = existing;
    return sharedCall;
  }
  sharedCall = DailyIframe.createCallObject({
    audioSource: true,
    videoSource: true,
    subscribeToTracksAutomatically: true,
  });
  return sharedCall;
}

function releaseCall(call: DailyCall) {
  if (sharedCall !== call) return;
  if (releaseTimer) clearTimeout(releaseTimer);
  releaseTimer = setTimeout(() => {
    try { call.leave(); } catch { /* noop */ }
    try { call.destroy(); } catch { /* noop */ }
    if (sharedCall === call) sharedCall = null;
    releaseTimer = null;
  }, 250);
}

interface TavusDailyCallProps {
  conversationUrl: string;
  onPatientSpeech?: (text: string) => void | Promise<void>;
  onAvatarSpeech?: (text: string) => void;
  onReconnect?: () => void;
  className?: string;
}

interface RemoteVideo {
  participantId: string;
  videoTrack: MediaStreamTrack;
}

interface TranscriptEvent {
  text: string;
  is_final?: boolean;
  participant_id?: string;
  user_id?: string;
  user_name?: string;
}

const PATIENT_DEBOUNCE_MS = 1100;

export function TavusDailyCall({
  conversationUrl,
  onPatientSpeech,
  onAvatarSpeech,
  onReconnect,
  className,
}: TavusDailyCallProps) {
  const callRef = useRef<DailyCall | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const localSessionId = useRef<string | null>(null);

  const [muted, setMuted] = useState(false);
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remoteVideo, setRemoteVideo] = useState<RemoteVideo | null>(null);
  const [hasLocalCam, setHasLocalCam] = useState(false);

  // Patient speech buffer + debounce — Tavus emits transcript fragments;
  // we wait for a brief silence and send the full utterance to the agent.
  const patientBuffer = useRef('');
  const patientFlushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    const call = acquireCall();
    callRef.current = call;

    const flushPatient = () => {
      const text = patientBuffer.current.trim();
      patientBuffer.current = '';
      if (text && onPatientSpeech) onPatientSpeech(text);
    };

    const queuePatient = (delta: string, isFinal: boolean) => {
      if (delta) {
        patientBuffer.current += (patientBuffer.current ? ' ' : '') + delta.trim();
      }
      if (patientFlushTimer.current) clearTimeout(patientFlushTimer.current);
      if (isFinal) {
        flushPatient();
      } else {
        patientFlushTimer.current = setTimeout(flushPatient, PATIENT_DEBOUNCE_MS);
      }
    };

    const handleTranscriptionMessage = (
      ev: DailyEventObjectAppMessage<TranscriptEvent> | { data: TranscriptEvent } | any,
    ) => {
      const data: TranscriptEvent = ev?.data ?? ev;
      if (!data || typeof data.text !== 'string' || !data.text.trim()) return;
      const myId = localSessionId.current;
      const isLocal = data.participant_id === myId || data.user_id === myId;
      if (isLocal) {
        queuePatient(data.text, !!data.is_final);
      } else if (onAvatarSpeech && data.is_final !== false) {
        onAvatarSpeech(data.text);
      }
    };

    const handleAppMessage = (ev: DailyEventObjectAppMessage<any>) => {
      // Tavus also uses app-message for some events; mirror transcript format.
      const data = ev?.data;
      if (data?.event_type === 'conversation.utterance' && typeof data.properties?.speech === 'string') {
        const text: string = data.properties.speech;
        if (data.properties.role === 'user') {
          queuePatient(text, true);
        } else if (onAvatarSpeech) {
          onAvatarSpeech(text);
        }
      } else if (data?.text) {
        handleTranscriptionMessage({ data });
      }
    };

    const handleTrackStarted = (ev: DailyEventObjectTrack) => {
      const p = ev.participant;
      if (!p) return;
      if (p.local) {
        if (ev.track.kind === 'video' && localVideoRef.current) {
          const stream = new MediaStream([ev.track]);
          localVideoRef.current.srcObject = stream;
          setHasLocalCam(true);
        }
        return;
      }
      if (ev.track.kind === 'video') {
        setRemoteVideo({ participantId: p.session_id, videoTrack: ev.track });
      } else if (ev.track.kind === 'audio') {
        // Pipe remote audio into a hidden audio element for autoplay.
        const audio = document.createElement('audio');
        audio.autoplay = true;
        audio.srcObject = new MediaStream([ev.track]);
        audio.style.display = 'none';
        document.body.appendChild(audio);
        // Best-effort cleanup: detach when track ends.
        ev.track.addEventListener('ended', () => audio.remove());
      }
    };

    const handleTrackStopped = (ev: DailyEventObjectTrack) => {
      if (ev.participant?.local) return;
      setRemoteVideo((cur) => (cur && cur.videoTrack === ev.track ? null : cur));
    };

    const handleParticipantLeft = (ev: DailyEventObjectParticipantLeft) => {
      setRemoteVideo((cur) => (cur && cur.participantId === ev.participant.session_id ? null : cur));
    };

    const handleJoined = (ev: any) => {
      localSessionId.current = ev?.participants?.local?.session_id ?? null;
      setJoined(true);

      // Try to start transcription if not already running (Tavus may handle this server-side).
      try {
        (call as any).startTranscription?.({ language: 'en' });
      } catch {
        /* ignore — tavus persona may already control this */
      }
    };

    const handleError = (e: any) => {
      const msg = e?.errorMsg ?? e?.error?.message ?? 'Call error';
      setError(String(msg));
    };

    call.on('joined-meeting', handleJoined);
    call.on('left-meeting', () => setJoined(false));
    call.on('error', handleError);
    call.on('track-started', handleTrackStarted);
    call.on('track-stopped', handleTrackStopped);
    call.on('participant-left', handleParticipantLeft);
    call.on('app-message', handleAppMessage);
    // Newer daily-js exposes a typed transcription event; fall back to app-message above.
    // Older daily-js typings may not include this event name; tolerate at runtime.
    (call as any).on('transcription-message', handleTranscriptionMessage);

    (async () => {
      try {
        const meetingState = (call as any).meetingState?.();
        if (meetingState === 'joined-meeting' || meetingState === 'joining-meeting') {
          // Reused singleton already joined — just rebind handlers.
          setJoined(true);
          const local = (call as any).participants?.()?.local;
          if (local?.session_id) localSessionId.current = local.session_id;
        } else {
          await call.join({ url: conversationUrl, userName: 'Patient' });
        }
      } catch (e) {
        handleError(e);
      }
    })();

    return () => {
      cancelled = true;
      if (patientFlushTimer.current) clearTimeout(patientFlushTimer.current);
      try {
        call.off('joined-meeting', handleJoined);
        call.off('error', handleError);
        call.off('track-started', handleTrackStarted);
        call.off('track-stopped', handleTrackStopped);
        call.off('participant-left', handleParticipantLeft);
        call.off('app-message', handleAppMessage);
        (call as any).off('transcription-message', handleTranscriptionMessage);
      } catch {
        /* noop */
      }
      releaseCall(call);
      callRef.current = null;
    };
  }, [conversationUrl, onPatientSpeech, onAvatarSpeech]);

  // Attach remote video stream when ref+track are both ready
  useEffect(() => {
    if (remoteVideoRef.current && remoteVideo?.videoTrack) {
      remoteVideoRef.current.srcObject = new MediaStream([remoteVideo.videoTrack]);
    }
  }, [remoteVideo]);

  const toggleMute = () => {
    const call = callRef.current;
    if (!call) return;
    const next = !muted;
    call.setLocalAudio(!next);
    setMuted(next);
  };

  return (
    <div className={cn('relative w-full h-full bg-black overflow-hidden', className)}>
      {/* Avatar (remote) video — fills the frame */}
      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        className={cn('w-full h-full object-cover', !remoteVideo && 'opacity-0')}
      />

      {!remoteVideo && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white/70 gap-2">
          <div className="w-10 h-10 rounded-full border-2 border-white/30 border-t-white/80 animate-spin" />
          <span className="text-xs">{joined ? 'Waiting for Aria…' : 'Connecting…'}</span>
        </div>
      )}

      {/* Patient self-view (small, top-right) */}
      <video
        ref={localVideoRef}
        autoPlay
        playsInline
        muted
        className={cn(
          'absolute top-2 right-2 w-24 h-32 rounded-lg object-cover border-2 border-white/30 shadow-lg',
          !hasLocalCam && 'opacity-0',
        )}
      />

      {/* Controls */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMute}
          title={muted ? 'Unmute' : 'Mute'}
          className={cn(
            'w-9 h-9 rounded-full flex items-center justify-center backdrop-blur transition',
            muted
              ? 'bg-red-500/80 text-white hover:bg-red-500'
              : 'bg-white/20 text-white hover:bg-white/30',
          )}
        >
          {muted ? <IconMicrophoneOff size={16} /> : <IconMicrophone size={16} />}
        </button>
        {onReconnect && (
          <button
            type="button"
            onClick={onReconnect}
            title="Restart conversation"
            className="w-9 h-9 rounded-full bg-white/20 text-white hover:bg-white/30 backdrop-blur flex items-center justify-center transition"
          >
            <IconRefresh size={14} />
          </button>
        )}
      </div>

      {/* Live caption ribbon — shows the rolling patient buffer */}
      {error && (
        <div className="absolute top-2 left-2 right-28 px-2 py-1 rounded bg-red-500/80 text-white text-[10px]">
          {error}
        </div>
      )}
    </div>
  );
}
