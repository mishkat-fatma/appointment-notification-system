export const STATUS_LIST = ["Waiting", "Called", "Completed"];

export const countByStatus = (rows) => ({
    Total: rows.length,
    Waiting: rows.filter((r) => r.Status === "Waiting").length,
    Called: rows.filter((r) => r.Status === "Called").length,
    Completed: rows.filter((r) => r.Status === "Completed").length
});

export const formatTime = (iso) =>
    iso ? new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

export const formatMobile = (mobile = "") =>
    mobile.length === 10 ? `${mobile.slice(0, 5)} ${mobile.slice(5)}` : mobile;

export const badgeSpec = (status) => ({
    tagName: "span",
    classList: `badge badge-${String(status).toLowerCase()}`,
    textContent: status
});

// Shows the connection state in any element with class "conn".
export const showConnection = (elementId, status) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const labels = { live: "Live", connecting: "Connecting", reconnecting: "Reconnecting", offline: "Offline" };
    element.textContent = labels[status] ?? status;
    element.dataset.status = status;
};
