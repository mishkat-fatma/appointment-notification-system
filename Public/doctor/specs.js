// JSON specs for the doctor desk. Each function only describes the UI as data;
// render() in common/render.js turns it into DOM with KeshavSoft json-to-dom.
// Buttons carry data-action / data-pk attributes and are handled by one
// delegated listener in doctor.js, so the specs stay plain JSON.

import { STATUS_LIST, formatTime, formatMobile, badgeSpec } from "/common/format.js";

const button = ({ text, action, pk, className = "btn btn-sm", disabled = false, title }) => ({
    tagName: "button",
    classList: className,
    textContent: text,
    attributes: {
        type: "button",
        "data-action": action,
        "data-pk": pk,
        disabled,
        title
    }
});

// ---------- Table ----------
const statusSelect = (appointment) => ({
    tagName: "select",
    classList: `status-select status-${appointment.Status.toLowerCase()}`,
    attributes: {
        "data-action": "status",
        "data-pk": appointment.pk,
        "aria-label": `Status of ${appointment.AppointmentNo}`
    },
    children: STATUS_LIST.map((status) => ({
        tagName: "option",
        textContent: status,
        attributes: { value: status, selected: status === appointment.Status }
    }))
});

const callButton = (appointment) => {
    const isCalled = appointment.Status === "Called";
    const isCompleted = appointment.Status === "Completed";

    return button({
        text: isCalled ? "Recall" : "Call",
        action: "call",
        pk: appointment.pk,
        className: "btn btn-sm btn-call",
        disabled: isCompleted,
        title: isCompleted ? "Already completed" : `Call ${appointment.AppointmentNo} to the display`
    });
};

export const rowSpec = (appointment, { isCurrent, isConfirmingDelete }) => ({
    tagName: "tr",
    classList: [
        isCurrent ? "is-current" : "",
        appointment.Status === "Completed" ? "is-completed" : ""
    ],
    attributes: { "data-pk": appointment.pk },
    children: [
        { tagName: "td", children: [{ tagName: "span", classList: "appt-no", textContent: appointment.AppointmentNo }] },
        { tagName: "td", classList: "patient", textContent: appointment.PatientName },
        { tagName: "td", classList: "mono", textContent: formatMobile(appointment.MobileNumber) },
        { tagName: "td", classList: "muted", textContent: formatTime(appointment.CreatedAt) },
        { tagName: "td", children: [statusSelect(appointment)] },
        {
            tagName: "td",
            classList: "td-actions",
            children: [
                callButton(appointment),
                button({ text: "Edit", action: "edit", pk: appointment.pk }),
                button({
                    text: isConfirmingDelete ? "Confirm delete" : "Delete",
                    action: "delete",
                    pk: appointment.pk,
                    className: `btn btn-sm btn-danger${isConfirmingDelete ? " is-confirm" : ""}`
                })
            ]
        }
    ]
});

// ---------- Now serving ----------
export const nowServingSpec = (current, counts) => {
    const callNext = button({
        text: counts.Waiting ? `Call next patient (${counts.Waiting} waiting)` : "No patients waiting",
        action: "call-next",
        className: "btn btn-primary btn-lg btn-block",
        disabled: counts.Waiting === 0
    });

    if (!current) {
        return [
            { tagName: "p", classList: "eyebrow", textContent: "Now serving" },
            { tagName: "p", classList: "now-empty", textContent: "No appointment has been called yet." },
            callNext
        ];
    }

    const isCalled = current.Status === "Called";
    const callInfo = `Called at ${formatTime(current.CalledAt)}` +
        (current.CallCount > 1 ? `, ${current.CallCount} times` : "");

    return [
        { tagName: "p", classList: "eyebrow", textContent: "Now serving" },
        {
            tagName: "div",
            children: [
                { tagName: "div", classList: "now-number", textContent: current.AppointmentNo },
                { tagName: "div", classList: "now-name", textContent: current.PatientName },
                {
                    tagName: "div",
                    classList: "now-meta",
                    children: [badgeSpec(current.Status), { tagName: "span", textContent: callInfo }]
                }
            ]
        },
        isCalled && {
            tagName: "div",
            classList: "now-actions",
            children: [
                button({ text: "Recall", action: "call", pk: current.pk, className: "btn btn-call" }),
                button({ text: "Mark completed", action: "complete", pk: current.pk, className: "btn btn-done" })
            ]
        },
        callNext
    ];
};

// ---------- Stats and filters ----------
export const statsSpec = (counts) => [
    ["Total", counts.Total, ""],
    ["Waiting", counts.Waiting, "stat-waiting"],
    ["Called", counts.Called, "stat-called"],
    ["Completed", counts.Completed, "stat-completed"]
].map(([label, value, modifier]) => ({
    tagName: "div",
    classList: `stat ${modifier}`,
    children: [
        { tagName: "div", classList: "stat-label", textContent: label },
        { tagName: "div", classList: "stat-value", textContent: String(value) }
    ]
}));

export const filtersSpec = (activeFilter, counts) => ["All", ...STATUS_LIST].map((filter) => ({
    tagName: "button",
    classList: filter === activeFilter ? "is-active" : "",
    attributes: { type: "button", role: "tab", "data-filter": filter, "aria-selected": filter === activeFilter },
    children: [
        { tagName: "span", textContent: filter },
        { tagName: "span", classList: "count", textContent: String(filter === "All" ? counts.Total : counts[filter]) }
    ]
}));

// ---------- Registration result ----------
export const issuedSpec = (appointment) => ({
    tagName: "div",
    classList: "issued",
    children: [
        {
            tagName: "div",
            children: [
                { tagName: "div", classList: "issued-label", textContent: "Appointment number" },
                { tagName: "div", classList: "issued-name", textContent: appointment.PatientName }
            ]
        },
        { tagName: "div", classList: "issued-number", textContent: appointment.AppointmentNo }
    ]
});
