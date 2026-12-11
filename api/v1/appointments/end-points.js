import express from "express";

import funcFromshowAll from "./showAll/controller.js";
import funcFromshow from "./show/controller.js";
import funcFromcurrent from "./current/controller.js";
import funcFromdisplayState from "./displayState/controller.js";
import funcFrominsert from "./insert/controller.js";
import funcFrommodify from "./modify/controller.js";
import funcFromstatus from "./status/controller.js";
import funcFromcall from "./call/controller.js";
import funcFromcallNext from "./callNext/controller.js";
import funcFromdel from "./del/controller.js";

const router = express.Router();

// Read
router.get("/showAll", (req, res) => funcFromshowAll({ req, res }));
router.get("/show/:pk", (req, res) => funcFromshow({ req, res }));
router.get("/current", (req, res) => funcFromcurrent({ req, res }));
router.get("/displayState", (req, res) => funcFromdisplayState({ req, res }));

// Create / Update / Delete
router.post("/insert", (req, res) => funcFrominsert({ req, res }));
router.put("/modify/:pk", (req, res) => funcFrommodify({ req, res }));
router.delete("/del/:pk", (req, res) => funcFromdel({ req, res }));

// Calling and status
router.post("/call/:pk", (req, res) => funcFromcall({ req, res }));
router.post("/callNext", (req, res) => funcFromcallNext({ req, res }));
router.put("/status/:pk", (req, res) => funcFromstatus({ req, res }));

export { router };
