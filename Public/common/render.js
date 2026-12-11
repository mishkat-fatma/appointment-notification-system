// Thin wrapper around KeshavSoft @keshavsoft/json-to-dom.
//
// json-to-dom builds real DOM nodes from a JSON spec ({ tagName, classList,
// attributes, textContent, children }) and mounts them into an element by id.
// Note: for a single spec it replaces the container's content, but for an ARRAY
// of specs it appends. Screens re-render often, so we always clear first.

import jsonToDom from "@keshavsoft/json-to-dom";

export const render = (targetHtmlId, jsonSpec) => {
    const container = document.getElementById(targetHtmlId);
    if (!container) return null;

    container.replaceChildren();

    const isEmpty = jsonSpec == null || (Array.isArray(jsonSpec) && jsonSpec.length === 0);
    if (isEmpty) return container;

    return jsonToDom({ jsonSpec, targetHtmlId });
};
