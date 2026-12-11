// Entry point. Skeleton generated with `npx @keshavsoft-org/express-todo simpleWithCrud`
// (app.js -> configLoader.js -> routes.js -> server.js), extended with the
// appointments API and a WebSocket hub.

import express from "express";

import loadConfig from "./configLoader.js";
import setupRoutes from "./routes.js";
import startServer from "./server.js";

import { router as routerFromapi } from "./api/routes.js";
import { attachRealtime } from "./realtime/hub.js";
import { initialMessage } from "./api/v1/appointments/common/notify.js";

loadConfig();                         // 1. point kschema at Data/ and Config/Schemas/

const app = express();

app.use("/api", routerFromapi);       // 2. REST API  -> /api/v1/appointments/...
setupRoutes(app);                     // 3. static UI -> /doctor, /display, /vendor/...

const { server } = startServer(app);  // 4. HTTP server

attachRealtime(server, { initialMessage }); // 5. WebSocket hub on the same port (/ws)
