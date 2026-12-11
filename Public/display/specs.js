// JSON specs for the display screen, rendered with KeshavSoft json-to-dom.

import { badgeSpec, formatTime } from "/common/format.js";

const instructions = {
    Called: "Please proceed to the consultation room",
    Completed: "Consultation completed. The next number will be called shortly."
};

export const currentSpec = (current) => {
    if (!current) {
        return [
            { tagName: "p", classList: "d-eyebrow", textContent: "Welcome" },
            { tagName: "div", classList: "d-number", textContent: "--" },
            { tagName: "div", classList: "d-name", textContent: "Please wait for your number" },
            {
                tagName: "div",
                classList: "d-status-row",
                children: [{ tagName: "p", classList: "d-instruction", textContent: "The doctor will call the first appointment soon." }]
            }
        ];
    }

    return [
        { tagName: "p", classList: "d-eyebrow", textContent: current.Status === "Called" ? "Now calling" : "Last called" },
        { tagName: "div", classList: "d-number", textContent: current.AppointmentNo },
        { tagName: "div", classList: "d-name", textContent: current.PatientName },
        {
            tagName: "div",
            classList: "d-status-row",
            children: [
                badgeSpec(current.Status),
                { tagName: "p", classList: "d-instruction", textContent: instructions[current.Status] ?? "" }
            ]
        }
    ];
};

export const listSpec = (items, emptyText) => {
    if (!items?.length) {
        return [{ tagName: "li", classList: "d-empty", textContent: emptyText }];
    }

    return items.map((item) => ({
        tagName: "li",
        classList: "d-item",
        children: [
            { tagName: "span", classList: "d-item-no", textContent: item.AppointmentNo },
            { tagName: "span", classList: "d-item-name", textContent: item.PatientName },
            item.Status !== "Waiting" && badgeSpec(item.Status)
        ]
    }));
};

export const footerSpec = (counts, { isLive, updatedAt }) => [
    { tagName: "span", children: [{ tagName: "strong", textContent: String(counts?.Waiting ?? 0) }, { tagName: "span", textContent: " waiting" }] },
    { tagName: "span", children: [{ tagName: "strong", textContent: String(counts?.Completed ?? 0) }, { tagName: "span", textContent: " completed" }] },
    updatedAt && { tagName: "span", textContent: `Updated ${formatTime(updatedAt)}` },
    !isLive && { tagName: "span", classList: "d-stale", textContent: "Reconnecting. Showing the last known state." }
];
