import path from "path";
import { fileURLToPath } from "url";
import express from "express";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

// KeshavSoft browser libraries are plain ES modules. We serve them straight from
// node_modules and map their bare names with an <script type="importmap"> in each
// HTML page, so no bundler or CDN is needed.
const browserPackages = {
    "json-to-dom": "@keshavsoft/json-to-dom",
    "json-to-tag": "@keshavsoft/json-to-tag",
    "spec-to-dom": "spec-to-dom",
    "json-traversal": "json-traversal"
};

export default function setupRoutes(app) {
    for (const [urlName, pkgName] of Object.entries(browserPackages)) {
        app.use(`/vendor/${urlName}`, express.static(path.join(projectRoot, "node_modules", pkgName)));
    }

    app.use(express.static(path.join(projectRoot, "Public")));
};
