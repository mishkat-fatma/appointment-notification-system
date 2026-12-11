// Public display screen.
//
// Order of events on load:
//   1. Draw the last saved state from localStorage (instant recovery after a refresh).
//   2. Fetch /displayState over REST.
//   3. Connect the WebSocket; the server sends the state immediately and again
//      after every change. A "called" message triggers the flash and the sound.

import { api } from "/common/api.js";
import { render } from "/common/render.js";
import { connectRealtime } from "/common/realtime.js";
import { showConnection } from "/common/format.js";
import { currentSpec, listSpec, footerSpec } from "./specs.js";
import { announcer } from "./announcer.js";

const SCREEN = new URLSearchParams(location.search).get("screen") || "Display";
const CACHE_KEY = "careq.display.lastView";         // localStorage: shared by tabs, survives restarts
const ANNOUNCED_KEY = "careq.display.lastAnnounced"; // sessionStorage: per tab, survives a refresh
const FLASH_MS = 4000;

const $ = (id) => document.getElementById(id);

const store = {
    read: (storage, key) => {
        try { return JSON.parse(storage.getItem(key)); } catch { return null; }
    },
    write: (storage, key, value) => {
        try { storage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ }
    }
};

let view = null;
let isLive = false;

// ---------- Rendering ----------
const renderView = () => {
    if (!view) return;

    render("current", currentSpec(view.current));
    render("up-next", listSpec(view.upNext, "No one is waiting"));
    render("recent", listSpec(view.recent, "No one has been called yet"));
    renderFooter();

    $("current").classList.toggle("is-idle", !view.current);
};

const renderFooter = () => {
    render("footer", footerSpec(view?.counts, { isLive, updatedAt: view?.updatedAt }));
};

const applyView = ({ current, upNext, recent, counts }) => {
    view = { current, upNext, recent, counts, updatedAt: new Date().toISOString() };
    store.write(localStorage, CACHE_KEY, view);
    renderView();
};

const refreshOverRest = () => api.displayState().then(applyView).catch(() => { /* keep last state */ });

// ---------- Announcements ----------
const flash = () => {
    const panel = $("current");
    panel.classList.remove("is-flashing");
    void panel.offsetWidth; // restart the CSS animation
    panel.classList.add("is-flashing");
    setTimeout(() => panel.classList.remove("is-flashing"), FLASH_MS);
};

// pk + CallCount identifies one call; a recall has a higher CallCount.
// Remembering it per tab stops a refresh or reconnect from announcing twice.
const onCalled = (appointment) => {
    const key = `${appointment.pk}:${appointment.CallCount}`;
    if (store.read(sessionStorage, ANNOUNCED_KEY) === key) return;

    store.write(sessionStorage, ANNOUNCED_KEY, key);
    flash();
    announcer.announce(appointment);
};

// ---------- Sound controls ----------
const updateSoundControls = () => {
    const enabled = announcer.isEnabled();
    const toggle = $("sound-toggle");

    toggle.textContent = enabled ? "Sound: on" : "Sound: off";
    toggle.dataset.on = String(enabled);
    $("sound-banner").hidden = !enabled || announcer.isUnlocked();
};

const unlockSound = async () => {
    if (announcer.isEnabled()) await announcer.unlock();
    updateSoundControls();
};

$("sound-toggle").addEventListener("click", async (event) => {
    event.stopPropagation();
    announcer.setEnabled(!announcer.isEnabled());
    await unlockSound();
});

// Any first click or key press unlocks audio (browser autoplay rule).
window.addEventListener("pointerdown", unlockSound);
window.addEventListener("keydown", unlockSound);

// ---------- Clock ----------
const tick = () => {
    $("clock").textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
};

// ---------- Start ----------
document.title = `${SCREEN} | CareQueue Display`;
$("screen-name").textContent = SCREEN;

tick();
setInterval(tick, 1000);
updateSoundControls();

view = store.read(localStorage, CACHE_KEY); // 1. last known state
if (view) renderView();
else render("current", currentSpec(null));

refreshOverRest();                           // 2. fresh state over REST

connectRealtime({                            // 3. live updates
    role: "display",
    screen: SCREEN,
    onStatus: (status) => {
        isLive = status === "live";
        showConnection("connection", status);
        renderFooter();
    },
    onOffline: refreshOverRest,
    onMessage: (message) => {
        if (message.type !== "state") return;

        applyView(message);
        if (message.reason === "called" && message.appointment) onCalled(message.appointment);
    }
});
