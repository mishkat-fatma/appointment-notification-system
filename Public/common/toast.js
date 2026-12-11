// Small notifications. Uses json-to-dom's append behaviour: passing an ARRAY of
// specs appends to the container instead of replacing it.

import jsonToDom from "@keshavsoft/json-to-dom";

const TOAST_MS = 3500;

export const toast = (message, { error = false } = {}) => {
    const container = jsonToDom({
        jsonSpec: [{
            tagName: "div",
            classList: error ? "toast is-error" : "toast",
            attributes: { role: error ? "alert" : "status" },
            textContent: message
        }],
        targetHtmlId: "toasts"
    });

    const element = container?.lastElementChild;
    if (element) setTimeout(() => element.remove(), TOAST_MS);
};
