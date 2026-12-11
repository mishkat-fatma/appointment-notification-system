import http from "http";
import normalizePort from "./port.js";

// From the KeshavSoft express-todo template. Change: we also return the
// http.Server so the WebSocket server can share the same port.
export default function startServer(app) {
    const port = normalizePort(process.env.PORT || 3000);
    const server = http.createServer(app);

    server.listen(port, () => {
        console.log(`Doctor desk : http://localhost:${port}/doctor/`);
        console.log(`Display     : http://localhost:${port}/display/`);
    });

    return { server, port };
};
