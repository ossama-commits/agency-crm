const http = require("http");
const { parse } = require("url");
const next = require("next");
const { WebSocketServer } = require("ws");

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Core Realtime Hub implementation on globalThis
class RealtimeWsHub {
  constructor() {
    this.rooms = new Map();
    this.socketRooms = new Map();
    this.clients = new Map();
    this.visitorPresence = new Map();
  }

  registerClient(ws, meta = {}) {
    const fullMeta = {
      id: meta.id || `ws_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      role: meta.role || "rep",
      userId: meta.userId,
      visitorId: meta.visitorId,
      isAlive: true,
      connectedAt: Date.now(),
    };
    this.clients.set(ws, fullMeta);
    this.socketRooms.set(ws, new Set());

    if (fullMeta.role === "visitor" && fullMeta.visitorId) {
      this.setVisitorPresence(fullMeta.visitorId, {
        isOnline: true,
        isTabFocused: meta.isTabFocused !== undefined ? Boolean(meta.isTabFocused) : true,
      });
    }

    return fullMeta;
  }

  joinRoom(ws, room) {
    if (!room) return;
    if (!this.rooms.has(room)) {
      this.rooms.set(room, new Set());
    }
    this.rooms.get(room).add(ws);

    if (!this.socketRooms.has(ws)) {
      this.socketRooms.set(ws, new Set());
    }
    this.socketRooms.get(ws).add(room);
  }

  leaveRoom(ws, room) {
    if (!room) return;
    const roomSet = this.rooms.get(room);
    if (roomSet) {
      roomSet.delete(ws);
      if (roomSet.size === 0) {
        this.rooms.delete(room);
      }
    }
    const clientRooms = this.socketRooms.get(ws);
    if (clientRooms) {
      clientRooms.delete(room);
    }
  }

  removeSocket(ws) {
    const meta = this.clients.get(ws);
    if (meta && meta.visitorId) {
      let hasOther = false;
      for (const [otherWs, otherMeta] of this.clients) {
        if (otherWs !== ws && otherMeta.visitorId === meta.visitorId) {
          hasOther = true;
          break;
        }
      }
      if (!hasOther) {
        this.setVisitorPresence(meta.visitorId, { isOnline: false, isTabFocused: false });
      }
    }

    const clientRooms = this.socketRooms.get(ws);
    if (clientRooms) {
      clientRooms.forEach((room) => {
        const roomSet = this.rooms.get(room);
        if (roomSet) {
          roomSet.delete(ws);
          if (roomSet.size === 0) {
            this.rooms.delete(room);
          }
        }
      });
      this.socketRooms.delete(ws);
    }
    this.clients.delete(ws);
  }

  setVisitorPresence(visitorId, presence = {}) {
    if (!visitorId) return;
    const current = this.visitorPresence.get(visitorId) || { isOnline: true, isTabFocused: true, lastSeen: Date.now() };
    const updated = {
      isOnline: presence.isOnline !== undefined ? presence.isOnline : current.isOnline,
      isTabFocused: presence.isTabFocused !== undefined ? presence.isTabFocused : current.isTabFocused,
      lastSeen: Date.now(),
    };
    this.visitorPresence.set(visitorId, updated);

    const tabStatus = !updated.isOnline ? "offline" : (updated.isTabFocused ? "active" : "away");

    this.broadcastToRoom("reps_floor", "visitor:presence", {
      visitorId,
      isOnline: updated.isOnline,
      isTabFocused: updated.isTabFocused,
      tabStatus,
    });
    this.broadcastToRoom(`visitor_${visitorId}`, "visitor:presence", {
      visitorId,
      isOnline: updated.isOnline,
      isTabFocused: updated.isTabFocused,
      tabStatus,
    });
  }

  getVisitorPresence(visitorId) {
    const presence = this.visitorPresence.get(visitorId);
    if (!presence) return undefined;
    const tabStatus = !presence.isOnline ? "offline" : (presence.isTabFocused ? "active" : "away");
    return {
      isOnline: presence.isOnline,
      isTabFocused: presence.isTabFocused,
      tabStatus,
    };
  }

  setAlive(ws, isAlive) {
    const meta = this.clients.get(ws);
    if (meta) {
      meta.isAlive = isAlive;
    }
  }

  broadcastToRoom(room, type, payload) {
    const roomSet = this.rooms.get(room);
    if (!roomSet || roomSet.size === 0) return;

    const message = {
      type,
      room,
      payload,
      timestamp: Date.now(),
    };
    const serialized = JSON.stringify(message);

    for (const ws of roomSet) {
      if (ws.readyState === 1 /* OPEN */) {
        try {
          ws.send(serialized);
        } catch (err) {
          console.error(`[WsHub] Error sending to room ${room}:`, err);
        }
      }
    }
  }

  broadcastToAll(type, payload) {
    const message = {
      type,
      payload,
      timestamp: Date.now(),
    };
    const serialized = JSON.stringify(message);

    for (const [ws] of this.clients) {
      if (ws.readyState === 1 /* OPEN */) {
        try {
          ws.send(serialized);
        } catch (err) {
          console.error("[WsHub] Error broadcasting to all:", err);
        }
      }
    }
  }

  handleIncomingMessage(ws, rawData) {
    try {
      const dataStr = typeof rawData === "string" ? rawData : rawData.toString("utf-8");
      const message = JSON.parse(dataStr);

      if (!message || !message.type) return;

      switch (message.type) {
        case "ping":
          if (ws.readyState === 1) {
            ws.send(JSON.stringify({ type: "pong", timestamp: Date.now() }));
          }
          break;

        case "join_room":
          if (message.room) {
            this.joinRoom(ws, message.room);
            if (ws.readyState === 1) {
              ws.send(JSON.stringify({ type: "room_joined", room: message.room, timestamp: Date.now() }));
            }
          }
          break;

        case "leave_room":
          if (message.room) {
            this.leaveRoom(ws, message.room);
            if (ws.readyState === 1) {
              ws.send(JSON.stringify({ type: "room_left", room: message.room, timestamp: Date.now() }));
            }
          }
          break;

        case "chat:typing":
          if (message.room) {
            this.broadcastToRoom(message.room, "chat:typing", message.payload);
          }
          break;

        case "visitor:tab_state":
          if (message.payload && typeof message.payload.visitorId === "string") {
            const vId = message.payload.visitorId;
            const isTabFocused = Boolean(message.payload.isTabFocused);
            this.setVisitorPresence(vId, { isOnline: true, isTabFocused });
          }
          break;

        default:
          if (message.room) {
            this.broadcastToRoom(message.room, message.type, message.payload);
          }
          break;
      }
    } catch (err) {
      console.error("[WsHub] Error handling message:", err);
    }
  }
}

// Attach singleton to globalThis
if (!globalThis.__apexWsHub) {
  globalThis.__apexWsHub = new RealtimeWsHub();
}
const hub = globalThis.__apexWsHub;

app.prepare().then(() => {
  const server = http.createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const wss = new WebSocketServer({ noServer: true });
  globalThis.__apexWss = wss;

  server.on("upgrade", (req, socket, head) => {
    const { pathname } = parse(req.url || "", true);

    // Only intercept requests directed to WebSocket endpoints
    if (pathname === "/api/ws" || pathname === "/ws") {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit("connection", ws, req);
      });
    }
    // Note: Do NOT destroy socket for other paths, as Next.js HMR uses /_next/webpack-hmr
  });

  wss.on("connection", (ws, req) => {
    const { query } = parse(req.url || "", true);
    const role = query.role || "rep";
    const userId = query.userId;
    const visitorId = query.visitorId;
    const isTabFocusedOnConnect = query.tabFocused !== "0";

    hub.registerClient(ws, { role, userId, visitorId, isTabFocused: isTabFocusedOnConnect });

    if (role === "visitor" && visitorId) {
      hub.setVisitorPresence(visitorId, { isOnline: true, isTabFocused: isTabFocusedOnConnect });
      if (isTabFocusedOnConnect) {
        hub.broadcastToRoom("reps_floor", "visitor:arrived", { visitorId });
      }
    }

    if (query.room) {
      const rooms = Array.isArray(query.room) ? query.room : [query.room];
      rooms.forEach((r) => hub.joinRoom(ws, r));
    }

    // Acknowledge connection
    if (ws.readyState === 1) {
      ws.send(
        JSON.stringify({
          type: "connected",
          timestamp: Date.now(),
        })
      );
    }

    ws.on("message", (data) => {
      hub.handleIncomingMessage(ws, data);
    });

    ws.on("pong", () => {
      hub.setAlive(ws, true);
    });

    ws.on("close", () => {
      hub.removeSocket(ws);
    });

    ws.on("error", (err) => {
      console.error("[WebSocket Client Error]", err);
      hub.removeSocket(ws);
    });
  });

  // Keep-alive heartbeat interval (every 30 seconds)
  const heartbeatInterval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.readyState === 1 /* OPEN */) {
        try {
          ws.ping();
        } catch {
          // ignore
        }
      }
    });
  }, 30000);

  // Scheduled 1-to-1 Email queue tick (every 30 seconds)
  let isScheduledTickRunning = false;
  const scheduledEmailInterval = setInterval(() => {
    if (isScheduledTickRunning) return;
    isScheduledTickRunning = true;
    const req = http.get(`http://127.0.0.1:${port}/api/emails/scheduled/run`, (resp) => {
      resp.resume();
      isScheduledTickRunning = false;
    });
    req.on("error", () => {
      isScheduledTickRunning = false;
    });
    req.setTimeout(15000, () => {
      req.destroy();
      isScheduledTickRunning = false;
    });
  }, 30000);

  server.on("close", () => {
    clearInterval(heartbeatInterval);
    clearInterval(scheduledEmailInterval);
  });

  server.listen(port, hostname, () => {
    console.log(`> Apex Agency CRM ready on http://${hostname}:${port}`);
    console.log(`> Real-time WebSockets active on ws://${hostname}:${port}/api/ws`);
  });
});
