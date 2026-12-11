// Builds the views that the two interfaces need from the stored rows.
// "Current appointment" is derived from the data, never kept in memory, so it
// survives server restarts and browser refreshes.

import { STATUS, findAllSorted } from "./table.js";

const UP_NEXT_LIMIT = 5;
const RECENT_LIMIT = 4;

const byCalledAtDesc = (a, b) => String(b.CalledAt).localeCompare(String(a.CalledAt));

const wasCalled = (row) => Boolean(row.CalledAt) && row.Status !== STATUS.WAITING;

// The current appointment is the most recently called one. It stays on screen
// after the doctor marks it Completed, so the display shows its latest status.
export const getCurrent = (rows) => rows.filter(wasCalled).sort(byCalledAtDesc)[0] ?? null;

export const countByStatus = (rows) => ({
    Total: rows.length,
    Waiting: rows.filter((r) => r.Status === STATUS.WAITING).length,
    Called: rows.filter((r) => r.Status === STATUS.CALLED).length,
    Completed: rows.filter((r) => r.Status === STATUS.COMPLETED).length
});

// Full data for the doctor / reception desk.
export const buildSnapshot = () => {
    const appointments = findAllSorted();

    return {
        current: getCurrent(appointments),
        appointments,
        counts: countByStatus(appointments)
    };
};

// Public screens never receive mobile numbers.
export const publicFields = (row) => row && {
    pk: row.pk,
    AppointmentNo: row.AppointmentNo,
    PatientName: row.PatientName,
    Status: row.Status,
    CallCount: row.CallCount,
    CalledAt: row.CalledAt,
    CompletedAt: row.CompletedAt
};

export const toDisplayView = ({ current, appointments, counts }) => ({
    current: publicFields(current),
    upNext: appointments
        .filter((r) => r.Status === STATUS.WAITING)
        .slice(0, UP_NEXT_LIMIT)
        .map(publicFields),
    recent: appointments
        .filter((r) => wasCalled(r) && r.pk !== current?.pk)
        .sort(byCalledAtDesc)
        .slice(0, RECENT_LIMIT)
        .map(publicFields),
    counts
});
