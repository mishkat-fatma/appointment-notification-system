// WebSocket hub (uses the `ws` package, the same library KeshavSoft's
// tally-cloud-server relay is built on).
//
// It shares the HTTP server's port at path /ws. Each client says who it is in
// the URL:  /ws?role=doctor   or   /ws?role=display&screen=Lobby
// The hub knows nothing about appointments: callers hand it a function that
// builds the message for each role.

import { WebSocketServer, WebSocket } from "ws";

const HEARTBEAT_MS = 30000;

let wss = null;

const send = (socket, message) => {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
};

const clients = () => (wss ? [...wss.clients] : []);

// buildMessage: (role) => object. Called once per role, not once per socket.
export const broadcast = (buildMessage) => {
    const cache = new Map();

    for (const socket of clients()) {
        const role = socket.meta?.role;
        if (!cache.has(role)) cache.set(role, buildMessage(role));
        send(socket, cache.get(role));
    }
};

const presence = () => {
    const sockets = clients().filter((s) => s.readyState === WebSocket.OPEN);
    return {
        type: "presence",
        displays: sockets.filter((s) => s.meta.role === "display").map((s) => s.meta.screen),
        doctors: sockets.filter((s) => s.meta.role === "doctor").length
    };
};

const broadcastPresence = () => {
    const message = presence();
    for (const socket of clients()) {
        if (socket.meta?.role === "doctor") send(socket, message);
    }
};

export const attachRealtime = (httpServer, { initialMessage }) => {
    wss = new WebSocketServer({ server: httpServer, path: "/ws" });

    wss.on("connection", (socket, request) => {
        const params = new URL(request.url, "http://localhost").searchParams;
        const role = params.get("role") === "doctor" ? "doctor" : "display";
        const screen = (params.get("screen") || "Display").slice(0, 40);

        socket.meta = { role, screen };
        socket.isAlive = true;

        socket.on("pong", () => { socket.isAlive = true; });
        socket.on("close", broadcastPresence);
        socket.on("error", (err) => console.error("WebSocket error:", err.message));

        // Refresh recovery: a new or reconnected screen immediately gets the current state.
        send(socket, initialMessage(role));
        broadcastPresence();
    });

    // Drop connections that stopped answering pings (closed laptop, lost Wi-Fi).
    const heartbeat = setInterval(() => {
        for (const socket of clients()) {
            if (!socket.isAlive) {
                socket.terminate();
                continue;
            }
            socket.isAlive = false;
            socket.ping();
        }
    }, HEARTBEAT_MS);

    wss.on("close", () => clearInterval(heartbeat));

    return wss;
};
