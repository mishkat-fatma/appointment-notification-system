// Notification sound (Web Audio API) and spoken announcement (Speech Synthesis API).
// Browsers block audio until the user interacts with the page, so the display
// shows a "click to turn on sound" banner until unlock() has run once.

const SOUND_KEY = "careq.display.sound";

let audioContext = null;

const readSetting = () => {
    try { return localStorage.getItem(SOUND_KEY) !== "off"; } catch { return true; }
};

const isEnabled = () => readSetting();

const setEnabled = (on) => {
    try { localStorage.setItem(SOUND_KEY, on ? "on" : "off"); } catch { /* private mode */ }
};

const isUnlocked = () => audioContext?.state === "running";

const unlock = async () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    audioContext ??= new AudioCtx();
    if (audioContext.state === "suspended") await audioContext.resume();

    return isUnlocked();
};

// One soft "ding" note.
const tone = (frequency, startAt, duration) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(0.35, startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.05);
};

// "Ding-dong". Returns how long to wait before speaking.
const playChime = () => {
    if (!isUnlocked()) return 0;

    const now = audioContext.currentTime;
    tone(880, now, 0.6);
    tone(659.25, now + 0.45, 0.9);

    return 1400;
};

// "A-007" is read as "A 7" rather than "A minus zero zero seven".
const spokenNumber = (appointmentNo) => {
    const [prefix, digits] = String(appointmentNo).split("-");
    return digits ? `${prefix} ${Number(digits)}` : appointmentNo;
};

const speak = (text) => {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
};

const announce = (appointment) => {
    if (!isEnabled()) return;

    const waitMs = playChime();
    const text = `Appointment number ${spokenNumber(appointment.AppointmentNo)}. ` +
        `${appointment.PatientName}, please proceed to the doctor.`;

    setTimeout(() => speak(text), waitMs);
};

export const announcer = { isEnabled, setEnabled, isUnlocked, unlock, announce };
