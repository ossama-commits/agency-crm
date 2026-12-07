"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRealtime } from "@/context/RealtimeContext";
import { useToast } from "@/context/ToastContext";
import {
  addBufferedIceCandidate,
  createAudioLevelMonitor,
  fetchIceServers,
  flushIceCandidateQueue,
  formatCallDuration,
  requestMicrophoneStream,
} from "@/lib/webrtcCall";
import {
  startOutgoingRingbackTone,
  stopCallTones,
} from "@/utils/audioAlerts";
import { Mic, MicOff, PhoneOff, PhoneCall, Volume2 } from "lucide-react";

export type VoiceCallState =
  | "idle"
  | "requesting_mic"
  | "ringing"
  | "connecting"
  | "connected";

export interface ActiveVoiceCall {
  callId: string;
  visitorId: string;
  visitorName: string;
  brandName: string;
  callerPersona: string;
  state: VoiceCallState;
  isMuted: boolean;
  isRemoteMuted: boolean;
  durationSeconds: number;
  localAudioLevel: number;
  remoteAudioLevel: number;
}

interface StartCallInput {
  visitorId: string;
  visitorName: string;
  brandName: string;
  callerPersona: string;
  isVisitorOnline?: boolean;
}

interface VoiceCallContextValue {
  activeCall: ActiveVoiceCall | null;
  startVoiceCall: (input: StartCallInput) => Promise<void>;
  endVoiceCall: (reason?: string) => void;
  toggleMute: () => void;
}

const VoiceCallContext = createContext<VoiceCallContextValue | null>(null);

export function VoiceCallProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const { emit, on, joinRoom, leaveRoom } = useRealtime();
  const toast = useToast();

  const [activeCall, setActiveCall] = useState<ActiveVoiceCall | null>(null);
  const activeCallRef = useRef<ActiveVoiceCall | null>(null);
  activeCallRef.current = activeCall;

  const callerTabIdRef = useRef<string>(
    `tab_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  );
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const ringTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const durationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const disconnectGraceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopLocalMeterRef = useRef<(() => void) | null>(null);
  const stopRemoteMeterRef = useRef<(() => void) | null>(null);
  const loggedCallIdsRef = useRef<Set<string>>(new Set());

  const persistCallLog = useCallback(
    async (
      call: ActiveVoiceCall,
      outcome: "completed" | "declined" | "no_answer" | "cancelled" | "failed" | "busy" | "offline",
      durationSec: number
    ) => {
      if (!call.callId || loggedCallIdsRef.current.has(call.callId)) return;
      loggedCallIdsRef.current.add(call.callId);
      try {
        await fetch(`/api/radar/visitors/${call.visitorId}/call`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            callId: call.callId,
            outcome,
            durationSeconds: durationSec,
            callerPersona: call.callerPersona,
          }),
        });
      } catch {
        // Non-blocking audit log
      }
    },
    []
  );

  const cleanupResources = useCallback(
    (visitorIdToLeave?: string) => {
      stopCallTones();
      if (ringTimeoutRef.current) {
        clearTimeout(ringTimeoutRef.current);
        ringTimeoutRef.current = null;
      }
      if (durationTimerRef.current) {
        clearInterval(durationTimerRef.current);
        durationTimerRef.current = null;
      }
      if (disconnectGraceRef.current) {
        clearTimeout(disconnectGraceRef.current);
        disconnectGraceRef.current = null;
      }
      if (stopLocalMeterRef.current) {
        stopLocalMeterRef.current();
        stopLocalMeterRef.current = null;
      }
      if (stopRemoteMeterRef.current) {
        stopRemoteMeterRef.current();
        stopRemoteMeterRef.current = null;
      }
      if (pcRef.current) {
        try {
          pcRef.current.onicecandidate = null;
          pcRef.current.ontrack = null;
          pcRef.current.oniceconnectionstatechange = null;
          pcRef.current.close();
        } catch {}
        pcRef.current = null;
      }
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => {
          try {
            t.stop();
          } catch {}
        });
        localStreamRef.current = null;
      }
      if (remoteAudioRef.current) {
        try {
          remoteAudioRef.current.srcObject = null;
        } catch {}
      }
      pendingIceRef.current = [];
      if (visitorIdToLeave) {
        leaveRoom(`visitor_${visitorIdToLeave}`);
      }
    },
    [leaveRoom]
  );

  const finalizeCall = useCallback(
    (
      outcome: "completed" | "declined" | "no_answer" | "cancelled" | "failed" | "busy" | "offline",
      notifyRemote: boolean,
      toastMessage?: string,
      isErrorToast = false
    ) => {
      const current = activeCallRef.current;
      if (!current) return;

      if (notifyRemote) {
        emit(
          "call:end",
          {
            callId: current.callId,
            visitorId: current.visitorId,
            reason: outcome,
            callerTabId: callerTabIdRef.current,
          },
          `visitor_${current.visitorId}`
        );
      }

      const finalDuration = current.durationSeconds || 0;
      setActiveCall(null);
      cleanupResources(current.visitorId);

      // Skip polluting chat history if connection failed before reaching visitor
      if (outcome !== "offline" && outcome !== "busy") {
        persistCallLog(current, outcome, finalDuration);
      }

      if (toastMessage) {
        if (isErrorToast) toast.error(toastMessage);
        else toast.info(toastMessage);
      }
    },
    [cleanupResources, emit, persistCallLog, toast]
  );

  const endVoiceCall = useCallback(
    (reason?: string) => {
      const current = activeCallRef.current;
      if (!current) return;
      const outcome =
        reason === "no_answer"
          ? "no_answer"
          : current.state === "ringing" || current.state === "requesting_mic"
          ? "cancelled"
          : "completed";
      finalizeCall(
        outcome,
        true,
        outcome === "completed"
          ? `Call ended (${formatCallDuration(current.durationSeconds)})`
          : "Outgoing call cancelled"
      );
    },
    [finalizeCall]
  );

  const toggleMute = useCallback(() => {
    const current = activeCallRef.current;
    if (!current || !localStreamRef.current) return;
    const nextMuted = !current.isMuted;
    localStreamRef.current.getAudioTracks().forEach((track) => {
      track.enabled = !nextMuted;
    });
    setActiveCall((prev) => (prev ? { ...prev, isMuted: nextMuted } : prev));
    emit(
      "call:mute_state",
      {
        callId: current.callId,
        visitorId: current.visitorId,
        muted: nextMuted,
      },
      `visitor_${current.visitorId}`
    );
  }, [emit]);

  const startVoiceCall = useCallback(
    async (input: StartCallInput) => {
      if (activeCallRef.current) {
        toast.info("Finish your current voice call before placing another.");
        return;
      }
      if (input.isVisitorOnline === false) {
        toast.error(`${input.visitorName} is currently offline.`);
        return;
      }

      const callId = `call_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const initialCall: ActiveVoiceCall = {
        callId,
        visitorId: input.visitorId,
        visitorName: input.visitorName,
        brandName: input.brandName,
        callerPersona: input.callerPersona,
        state: "requesting_mic",
        isMuted: false,
        isRemoteMuted: false,
        durationSeconds: 0,
        localAudioLevel: 0,
        remoteAudioLevel: 0,
      };
      activeCallRef.current = initialCall;
      setActiveCall(initialCall);

      const { stream, error } = await requestMicrophoneStream();
      if (!stream || error) {
        activeCallRef.current = null;
        setActiveCall(null);
        toast.error(error || "Could not access microphone.");
        return;
      }

      // If caller cancelled while mic prompt was open
      const currentAfterMic = activeCallRef.current as ActiveVoiceCall | null;
      if (!currentAfterMic || currentAfterMic.callId !== callId) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      localStreamRef.current = stream;
      stopLocalMeterRef.current = createAudioLevelMonitor(stream, (lvl) => {
        setActiveCall((prev) =>
          prev && prev.callId === callId ? { ...prev, localAudioLevel: prev.isMuted ? 0 : lvl } : prev
        );
      });

      joinRoom(`visitor_${input.visitorId}`);
      setActiveCall((prev) => (prev && prev.callId === callId ? { ...prev, state: "ringing" } : prev));
      startOutgoingRingbackTone();

      emit(
        "call:invite",
        {
          callId,
          visitorId: input.visitorId,
          callerUserId: currentUser?.id,
          callerPersona: input.callerPersona,
          brandName: input.brandName,
          callerTabId: callerTabIdRef.current,
        },
        `visitor_${input.visitorId}`
      );

      ringTimeoutRef.current = setTimeout(() => {
        const curr = activeCallRef.current;
        if (curr && curr.callId === callId && curr.state === "ringing") {
          finalizeCall("no_answer", true, `${curr.visitorName} did not answer.`);
        }
      }, 36000);
    },
    [currentUser?.id, emit, finalizeCall, joinRoom, toast]
  );

  // WebRTC Offer creation once visitor clicks Accept
  const beginPeerConnectionAsCaller = useCallback(
    async (call: ActiveVoiceCall) => {
      if (!localStreamRef.current) return;
      stopCallTones();
      if (ringTimeoutRef.current) {
        clearTimeout(ringTimeoutRef.current);
        ringTimeoutRef.current = null;
      }

      setActiveCall((prev) =>
        prev && prev.callId === call.callId ? { ...prev, state: "connecting" } : prev
      );

      const iceServers = await fetchIceServers();
      if (!activeCallRef.current || activeCallRef.current.callId !== call.callId) return;

      const pc = new RTCPeerConnection({ iceServers });
      pcRef.current = pc;

      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current!);
      });

      pc.onicecandidate = (e) => {
        if (e.candidate && activeCallRef.current?.callId === call.callId) {
          emit(
            "call:ice",
            {
              callId: call.callId,
              visitorId: call.visitorId,
              candidate: e.candidate.toJSON(),
            },
            `visitor_${call.visitorId}`
          );
        }
      };

      pc.ontrack = (e) => {
        const remoteStream = e.streams?.[0] || new MediaStream([e.track]);
        if (remoteAudioRef.current) {
          remoteAudioRef.current.srcObject = remoteStream;
          remoteAudioRef.current.play().catch(() => {});
        }
        if (stopRemoteMeterRef.current) stopRemoteMeterRef.current();
        stopRemoteMeterRef.current = createAudioLevelMonitor(remoteStream, (lvl) => {
          setActiveCall((prev) =>
            prev && prev.callId === call.callId ? { ...prev, remoteAudioLevel: lvl } : prev
          );
        });
      };

      pc.oniceconnectionstatechange = () => {
        const state = pc.iceConnectionState;
        if (state === "connected" || state === "completed") {
          if (disconnectGraceRef.current) {
            clearTimeout(disconnectGraceRef.current);
            disconnectGraceRef.current = null;
          }
          setActiveCall((prev) =>
            prev && prev.callId === call.callId ? { ...prev, state: "connected" } : prev
          );
          if (!durationTimerRef.current) {
            durationTimerRef.current = setInterval(() => {
              setActiveCall((prev) =>
                prev && prev.callId === call.callId
                  ? { ...prev, durationSeconds: prev.durationSeconds + 1 }
                  : prev
              );
            }, 1000);
          }
        } else if (state === "disconnected") {
          if (!disconnectGraceRef.current) {
            disconnectGraceRef.current = setTimeout(() => {
              if (activeCallRef.current?.callId === call.callId) {
                finalizeCall("completed", true, "Voice call connection dropped.");
              }
            }, 5000);
          }
        } else if (state === "failed") {
          finalizeCall("failed", true, "Voice connection failed (network/firewall blocked).", true);
        }
      };

      try {
        const offer = await pc.createOffer({ offerToReceiveAudio: true });
        await pc.setLocalDescription(offer);
        emit(
          "call:offer",
          {
            callId: call.callId,
            visitorId: call.visitorId,
            sdp: offer,
          },
          `visitor_${call.visitorId}`
        );
      } catch {
        finalizeCall("failed", true, "Failed to initiate audio connection.", true);
      }
    },
    [emit, finalizeCall]
  );

  // Subscribe to WebSocket signaling events scoped to our active call
  useEffect(() => {
    const unsubAccept = on("call:accept", (payload: any) => {
      const curr = activeCallRef.current;
      if (!curr || payload?.callId !== curr.callId) return;
      beginPeerConnectionAsCaller(curr);
    });

    const unsubAnswer = on("call:answer", async (payload: any) => {
      const curr = activeCallRef.current;
      if (!curr || payload?.callId !== curr.callId || !pcRef.current || !payload?.sdp) return;
      try {
        await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload.sdp));
        await flushIceCandidateQueue(pcRef.current, pendingIceRef.current);
      } catch {
        finalizeCall("failed", true, "Audio negotiation failed.", true);
      }
    });

    const unsubIce = on("call:ice", (payload: any) => {
      const curr = activeCallRef.current;
      if (!curr || payload?.callId !== curr.callId || !payload?.candidate) return;
      addBufferedIceCandidate(pcRef.current, pendingIceRef.current, payload.candidate);
    });

    const unsubDecline = on("call:decline", (payload: any) => {
      const curr = activeCallRef.current;
      if (!curr || payload?.callId !== curr.callId) return;
      const reason = payload?.reason === "mic_denied" ? "failed" : "declined";
      const msg =
        payload?.reason === "mic_denied"
          ? `${curr.visitorName} tried to answer, but microphone access was blocked.`
          : `${curr.visitorName} declined the voice call.`;
      finalizeCall(reason, false, msg, payload?.reason === "mic_denied");
    });

    const unsubBusy = on("call:busy", (payload: any) => {
      const curr = activeCallRef.current;
      if (!curr || payload?.callId !== curr.callId) return;
      finalizeCall("busy", false, "Another voice call is already in progress.", true);
    });

    const unsubUnavailable = on("call:unavailable", (payload: any) => {
      const curr = activeCallRef.current;
      if (!curr || payload?.callId !== curr.callId) return;
      finalizeCall("offline", false, `${curr.visitorName} is not connected to live chat right now.`, true);
    });

    const unsubEnd = on("call:end", (payload: any) => {
      const curr = activeCallRef.current;
      if (!curr || payload?.callId !== curr.callId) return;
      const reason = payload?.reason;
      const outcome =
        reason === "no_answer"
          ? "no_answer"
          : curr.state === "ringing"
          ? "cancelled"
          : "completed";
      const msg =
        reason === "visitor_disconnected"
          ? `${curr.visitorName} left the website. Call ended.`
          : outcome === "no_answer"
          ? `${curr.visitorName} did not answer.`
          : `${curr.visitorName} ended the voice call (${formatCallDuration(curr.durationSeconds)}).`;
      finalizeCall(outcome, false, msg);
    });

    const unsubMute = on("call:mute_state", (payload: any) => {
      const curr = activeCallRef.current;
      if (!curr || payload?.callId !== curr.callId) return;
      const mutedFlag = payload.muted ?? payload.isMuted;
      setActiveCall((prev) =>
        prev && prev.callId === curr.callId ? { ...prev, isRemoteMuted: Boolean(mutedFlag) } : prev
      );
    });

    return () => {
      unsubAccept();
      unsubAnswer();
      unsubIce();
      unsubDecline();
      unsubBusy();
      unsubUnavailable();
      unsubEnd();
      unsubMute();
    };
  }, [beginPeerConnectionAsCaller, finalizeCall, on]);

  // Cleanly end active call if browser tab closes
  useEffect(() => {
    const handleUnload = () => {
      const curr = activeCallRef.current;
      if (!curr) return;
      emit(
        "call:end",
        { callId: curr.callId, visitorId: curr.visitorId, reason: "rep_disconnected" },
        `visitor_${curr.visitorId}`
      );
      stopCallTones();
    };
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, [emit]);

  return (
    <VoiceCallContext.Provider value={{ activeCall, startVoiceCall, endVoiceCall, toggleMute }}>
      {children}

      {/* Hidden Remote Audio Element */}
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

      {/* Global Floating Call Pill (always accessible even if navigating away from /dashboard/radar) */}
      {activeCall && (
        <div className="fixed bottom-4 right-4 z-[9995] bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700/80 px-3.5 py-2.5 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-400 flex items-center justify-center shrink-0">
            <PhoneCall className={`w-4 h-4 ${activeCall.state === "ringing" ? "animate-bounce" : ""}`} />
          </div>
          <div className="min-w-0 max-w-[190px]">
            <div className="text-xs font-extrabold truncate">{activeCall.visitorName}</div>
            <div className="text-[10px] text-slate-300 flex items-center gap-1.5">
              <span>
                {activeCall.state === "requesting_mic"
                  ? "Allow mic..."
                  : activeCall.state === "ringing"
                  ? "Ringing visitor..."
                  : activeCall.state === "connecting"
                  ? "Connecting audio..."
                  : `Live • ${formatCallDuration(activeCall.durationSeconds)}`}
              </span>
              {activeCall.state === "connected" && (
                <span className="inline-flex items-center gap-0.5 text-emerald-400">
                  <Volume2 className="w-3 h-3" />
                  <span className="w-6 h-1.5 rounded-full bg-slate-700 overflow-hidden inline-block">
                    <span
                      className="block h-full bg-emerald-400 transition-all"
                      style={{ width: `${Math.max(10, activeCall.remoteAudioLevel)}%` }}
                    />
                  </span>
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleMute}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                activeCall.isMuted
                  ? "bg-amber-500/20 border-amber-400/40 text-amber-300"
                  : "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
              }`}
              title={activeCall.isMuted ? "Unmute microphone" : "Mute microphone"}
            >
              {activeCall.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => endVoiceCall()}
              className="px-2.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer transition"
              title="End voice call"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              <span>End</span>
            </button>
          </div>
        </div>
      )}
    </VoiceCallContext.Provider>
  );
}

export function useVoiceCall(): VoiceCallContextValue {
  const ctx = useContext(VoiceCallContext);
  if (!ctx) {
    throw new Error("useVoiceCall must be used inside VoiceCallProvider");
  }
  return ctx;
}
