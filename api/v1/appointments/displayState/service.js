import { buildSnapshot, toDisplayView } from "../common/snapshot.js";

// What a public display screen shows: current, up next, recently called, counts.
// No mobile numbers. Used on page load before the WebSocket connects.
const startFunc = () => toDisplayView(buildSnapshot());

export { startFunc };
