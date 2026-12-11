// WebSocket client with automatic reconnect.
// While the socket is down it calls onOffline() every few seconds so the page
// can fall back to plain REST polling.

const MAX_RETRY_MS = 15000;
const POLL_MS = 5000;

export const connectRealtime = ({ role, screen, onMessage, onStatus, onOffline }) => {
    let attempt = 0;
    let pollTimer = null;

    const socketUrl = () => {
        const params = new URLSearchParams({ role });
        if (screen) params.set("screen", screen);
        const protocol = location.protocol === "https:" ? "wss" : "ws";
        return `${protocol}://${location.host}/ws?${params}`;
    };

    const startPolling = () => {
        if (!onOffline || pollTimer) return;
        pollTimer = setInterval(onOffline, POLL_MS);
    };

    const stopPolling = () => {
        clearInterval(pollTimer);
        pollTimer = null;
    };

    const open = () => {
        onStatus?.(attempt === 0 ? "connecting" : "reconnecting");
        const socket = new WebSocket(socketUrl());

        socket.addEventListener("open", () => {
            attempt = 0;
            stopPolling();
            onStatus?.("live");
        });

        socket.addEventListener("message", (event) => {
            try {
                onMessage(JSON.parse(event.data));
            } catch (err) {
                console.error("Could not handle message", err);
            }
        });

        socket.addEventListener("close", () => {
            onStatus?.("offline");
            startPolling();
            const delay = Math.min(1000 * 2 ** attempt, MAX_RETRY_MS);
            attempt += 1;
            setTimeout(open, delay);
        });
    };

    open();
};
