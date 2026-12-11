// Doctor / registration desk.
// Data comes from the REST API on load and from the WebSocket afterwards;
// every change re-renders from one `state` object.

import { api } from "/common/api.js";
import { render } from "/common/render.js";
import { connectRealtime } from "/common/realtime.js";
import { showConnection, countByStatus } from "/common/format.js";
import { toast } from "/common/toast.js";
import { rowSpec, nowServingSpec, statsSpec, filtersSpec, issuedSpec } from "./specs.js";

const DELETE_CONFIRM_MS = 4000;

const state = {
    appointments: [],
    current: null,
    counts: { Total: 0, Waiting: 0, Called: 0, Completed: 0 },
    filter: "All",
    search: "",
    editingPk: null,
    confirmDeletePk: null
};

const $ = (id) => document.getElementById(id);

// ---------- Rendering ----------
const visibleAppointments = () => {
    const term = state.search.trim().toLowerCase();

    return state.appointments.filter((a) => {
        if (state.filter !== "All" && a.Status !== state.filter) return false;
        if (!term) return true;
        return [a.AppointmentNo, a.PatientName, a.MobileNumber].some((v) => String(v).toLowerCase().includes(term));
    });
};

const renderAll = () => {
    const rows = visibleAppointments();

    render("appt-rows", rows.map((a) => rowSpec(a, {
        isCurrent: a.pk === state.current?.pk,
        isConfirmingDelete: a.pk === state.confirmDeletePk
    })));

    const empty = $("empty-state");
    empty.hidden = rows.length > 0;
    empty.textContent = state.appointments.length
        ? "No appointments match this filter."
        : "No appointments yet. Register the first patient on the left.";

    render("now-serving", nowServingSpec(state.current, state.counts));
    render("stats", statsSpec(state.counts));
    render("filters", filtersSpec(state.filter, state.counts));
};

const applySnapshot = ({ appointments, current, counts }) => {
    state.appointments = appointments;
    state.current = current;
    state.counts = counts;
    renderAll();
};

// REST reload: used on first load and as a fallback when the socket is down.
const reload = async () => {
    try {
        const [appointments, { current }] = await Promise.all([api.showAll(), api.current()]);
        applySnapshot({ appointments, current, counts: countByStatus(appointments) });
    } catch (err) {
        toast(`Could not load appointments: ${err.message}`, { error: true });
    }
};

// Runs an API call, shows a toast, then refreshes (the WebSocket also pushes the change).
const run = async (work, successMessage) => {
    try {
        const result = await work();
        if (successMessage) toast(successMessage(result));
        await reload();
        return result;
    } catch (err) {
        toast(err.message, { error: true });
        await reload(); // e.g. put a status dropdown back to its saved value
        return null;
    }
};

// ---------- Registration / edit form ----------
const form = $("patient-form");

const setEditing = (appointment) => {
    state.editingPk = appointment?.pk ?? null;

    form.PatientName.value = appointment?.PatientName ?? "";
    form.MobileNumber.value = appointment?.MobileNumber ?? "";
    form.classList.toggle("is-editing", Boolean(appointment));

    $("form-title").textContent = appointment ? `Edit ${appointment.AppointmentNo}` : "Register patient";
    $("submit-btn").textContent = appointment ? "Save changes" : "Register and generate number";
    $("cancel-edit").hidden = !appointment;
    $("form-error").textContent = "";

    form.PatientName.focus();
};

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const patient = {
        PatientName: form.PatientName.value,
        MobileNumber: form.MobileNumber.value
    };

    $("form-error").textContent = "";
    $("submit-btn").disabled = true;

    try {
        if (state.editingPk) {
            const updated = await api.modify(state.editingPk, patient);
            toast(`${updated.AppointmentNo} updated`);
            setEditing(null);
        } else {
            const created = await api.insert(patient);
            render("last-registered", issuedSpec(created));
            toast(`${created.AppointmentNo} issued to ${created.PatientName}`);
            form.reset();
            form.PatientName.focus();
        }
        await reload();
    } catch (err) {
        $("form-error").textContent = err.message; // validation message from kschema via the API
    } finally {
        $("submit-btn").disabled = false;
    }
});

$("cancel-edit").addEventListener("click", () => setEditing(null));

// ---------- Actions (one delegated listener for table + now-serving card) ----------
const findAppointment = (pk) => state.appointments.find((a) => a.pk === pk);

const actions = {
    call: (pk) => run(() => api.call(pk), (a) => `Calling ${a.AppointmentNo} (${a.PatientName})`),
    "call-next": () => run(() => api.callNext(), (a) => `Calling ${a.AppointmentNo} (${a.PatientName})`),
    complete: (pk) => run(() => api.setStatus(pk, "Completed"), (a) => `${a.AppointmentNo} marked completed`),
    edit: (pk) => setEditing(findAppointment(pk)),
    delete: (pk) => {
        // Two-step delete: first click asks for confirmation, second click deletes.
        if (state.confirmDeletePk !== pk) {
            state.confirmDeletePk = pk;
            renderAll();
            setTimeout(() => {
                if (state.confirmDeletePk === pk) {
                    state.confirmDeletePk = null;
                    renderAll();
                }
            }, DELETE_CONFIRM_MS);
            return;
        }
        state.confirmDeletePk = null;
        if (state.editingPk === pk) setEditing(null);
        run(() => api.remove(pk), (a) => `${a.AppointmentNo} deleted`);
    }
};

const onActionClick = (event) => {
    const target = event.target.closest("button[data-action]");
    if (!target || target.disabled) return;

    const action = actions[target.dataset.action];
    if (action) action(Number(target.dataset.pk));
};

$("appt-rows").addEventListener("click", onActionClick);
$("now-serving").addEventListener("click", onActionClick);

$("appt-rows").addEventListener("change", (event) => {
    const select = event.target.closest("select[data-action='status']");
    if (!select) return;

    const pk = Number(select.dataset.pk);
    run(() => api.setStatus(pk, select.value), (a) => `${a.AppointmentNo} is now ${a.Status}`);
});

$("filters").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-filter]");
    if (!button) return;
    state.filter = button.dataset.filter;
    renderAll();
});

$("search").addEventListener("input", (event) => {
    state.search = event.target.value;
    renderAll();
});

// ---------- Real-time ----------
const showPresence = ({ displays }) => {
    const names = [...new Set(displays)];
    $("presence").textContent = displays.length
        ? `${displays.length} display${displays.length > 1 ? "s" : ""} online (${names.join(", ")})`
        : "No display screen connected";
};

connectRealtime({
    role: "doctor",
    onStatus: (status) => showConnection("connection", status),
    onOffline: reload,
    onMessage: (message) => {
        if (message.type === "state") applySnapshot(message);
        if (message.type === "presence") showPresence(message);
    }
});

reload();
