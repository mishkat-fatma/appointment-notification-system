// Pushes the new state to every connected screen after a change.
// Doctor desks get the full list; display screens get the public view.

import { broadcast } from "../../../../realtime/hub.js";
import { buildSnapshot, toDisplayView, publicFields } from "./snapshot.js";

export const ROLE = Object.freeze({ DOCTOR: "doctor", DISPLAY: "display" });

const messageFor = (role, snapshot, { reason, appointment }) => {
    if (role === ROLE.DISPLAY) {
        return {
            type: "state",
            reason,
            appointment: publicFields(appointment ?? null),
            ...toDisplayView(snapshot)
        };
    }

    return { type: "state", reason, appointment: appointment ?? null, ...snapshot };
};

// reason: "connect" | "registered" | "updated" | "called" | "status" | "deleted"
export const notifyChange = (reason, appointment) => {
    const snapshot = buildSnapshot();
    broadcast((role) => messageFor(role, snapshot, { reason, appointment }));
};

// First message a newly connected socket receives (also used after a refresh).
export const initialMessage = (role) =>
    messageFor(role, buildSnapshot(), { reason: "connect", appointment: null });
