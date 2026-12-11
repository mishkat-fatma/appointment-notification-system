// REST calls to the Node.js backend (/api/v1/appointments/...).

const BASE = "/api/v1/appointments";

const request = async (method, path, body) => {
    const response = await fetch(BASE + path, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);

    return data;
};

export const api = {
    showAll: () => request("GET", "/showAll"),
    current: () => request("GET", "/current"),
    displayState: () => request("GET", "/displayState"),
    insert: (patient) => request("POST", "/insert", patient),
    modify: (pk, patient) => request("PUT", `/modify/${pk}`, patient),
    setStatus: (pk, Status) => request("PUT", `/status/${pk}`, { Status }),
    call: (pk) => request("POST", `/call/${pk}`),
    callNext: () => request("POST", "/callNext"),
    remove: (pk) => request("DELETE", `/del/${pk}`)
};
