"use client";

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";

type EventHandler<T = any> = (payload: T) => void;

interface RealtimeContextValue {
  isConnected: boolean;
  joinRoom: (room: string) => void;
  leaveRoom: (room: string) => void;
  emit: <T = unknown>(type: string, payload: T, room?: string) => void;
  on: <T = unknown>(type: string, handler: EventHandler<T>) => () => void;
}

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const listenersRef = useRef<Map<string, Set<EventHandler>>>(new Map());
  const activeRoomsRef = useRef<Set<string>>(new Set());
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const isUnmountedRef = useRef(false);

  // Subscribe to an event
  const on = useCallback(<T = unknown,>(type: string, handler: EventHandler<T>): (() => void) => {
    if (!listenersRef.current.has(type)) {
      listenersRef.current.set(type, new Set());
    }
    listenersRef.current.get(type)!.add(handler as EventHandler);

    return () => {
      const set = listenersRef.current.get(type);
      if (set) {
        set.delete(handler as EventHandler);
        if (set.size === 0) {
          listenersRef.current.delete(type);
        }
      }
    };
  }, []);

  // Send an event message to the server
  const emit = useCallback(<T = unknown,>(type: string, payload: T, room?: string) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      try {
        socketRef.current.send(
          JSON.stringify({
            type,
            room,
            payload,
            timestamp: Date.now(),
          })
        );
      } catch (err) {
        console.error("[Realtime] Failed to emit event:", type, err);
      }
    }
  }, []);

  // Join a room (and record in activeRoomsRef for auto-rejoin on reconnect)
  const joinRoom = useCallback(
    (room: string) => {
      if (!room) return;
      activeRoomsRef.current.add(room);
      emit("join_room", {}, room);
    },
    [emit]
  );

  // Leave a room
  const leaveRoom = useCallback(
    (room: string) => {
      if (!room) return;
      activeRoomsRef.current.delete(room);
      emit("leave_room", {}, room);
    },
    [emit]
  );

  // Connection management
  const connect = useCallback(() => {
    if (typeof window === "undefined" || isUnmountedRef.current) return;
    if (socketRef.current && (socketRef.current.readyState === WebSocket.OPEN || socketRef.current.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const host = window.location.host;
      const userIdParam = currentUser?.id ? `&userId=${encodeURIComponent(currentUser.id)}` : "";
      const wsUrl = `${protocol}//${host}/api/ws?role=rep${userIdParam}`;

      const ws = new WebSocket(wsUrl);
      socketRef.current = ws;

      ws.onopen = () => {
        if (isUnmountedRef.current) {
          ws.close();
          return;
        }
        setIsConnected(true);
        reconnectAttemptsRef.current = 0;

        // Auto-join default floor room
        ws.send(JSON.stringify({ type: "join_room", room: "reps_floor" }));

        // Rejoin any other rooms that were active before reconnect
        activeRoomsRef.current.forEach((room) => {
          if (room !== "reps_floor") {
            ws.send(JSON.stringify({ type: "join_room", room }));
          }
        });
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (!data || !data.type) return;

          // Dispatch to registered event listeners
          const handlers = listenersRef.current.get(data.type);
          if (handlers && handlers.size > 0) {
            handlers.forEach((fn) => {
              try {
                fn(data.payload ?? data);
              } catch (err) {
                console.error(`[Realtime] Error executing handler for ${data.type}:`, err);
              }
            });
          }

          // Also dispatch wildcard listeners
          const wildcardHandlers = listenersRef.current.get("*");
          if (wildcardHandlers) {
            wildcardHandlers.forEach((fn) => fn(data));
          }
        } catch {
          // ignore non-json messages
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        socketRef.current = null;

        if (!isUnmountedRef.current) {
          const delay = Math.min(1000 * Math.pow(1.5, reconnectAttemptsRef.current), 10000);
          reconnectAttemptsRef.current += 1;
          reconnectTimeoutRef.current = setTimeout(connect, delay);
        }
      };

      ws.onerror = () => {
        // Socket will trigger onclose after error
      };
    } catch (err) {
      console.error("[Realtime] WebSocket connection initialization failed:", err);
    }
  }, [currentUser]);

  // Connect on mount and clean up on unmount
  useEffect(() => {
    isUnmountedRef.current = false;
    connect();

    // Heartbeat ping every 25 seconds to keep connection alive
    const pingInterval = setInterval(() => {
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: "ping" }));
      }
    }, 25000);

    // Reconnect immediately if browser tab gains focus or goes online
    const handleReconnect = () => {
      if (typeof navigator !== "undefined" && navigator.onLine) {
        if (!socketRef.current || socketRef.current.readyState === WebSocket.CLOSED) {
          connect();
        }
      }
    };

    window.addEventListener("online", handleReconnect);
    document.addEventListener("visibilitychange", handleReconnect);

    return () => {
      isUnmountedRef.current = true;
      clearInterval(pingInterval);
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      window.removeEventListener("online", handleReconnect);
      document.removeEventListener("visibilitychange", handleReconnect);
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [connect]);

  return (
    <RealtimeContext.Provider value={{ isConnected, joinRoom, leaveRoom, emit, on }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error("useRealtime must be used within a RealtimeProvider");
  }
  return context;
}
