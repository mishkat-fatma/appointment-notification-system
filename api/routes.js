import express from "express";
import { router as routerFromv1 } from "./v1/routes.js";

const router = express.Router();

router.use(express.json());
router.use("/v1", routerFromv1);

// Unknown API path
router.use((req, res) => res.status(404).json({ error: `No API route for ${req.method} ${req.originalUrl}` }));

// Malformed JSON body and other unexpected errors
router.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Request body is not valid JSON" });
    }
    console.error(err);
    res.status(500).json({ error: "Unexpected server error" });
});

export { router };
