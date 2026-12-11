import express from "express";
import { router as routerFromappointments } from "./appointments/end-points.js";

const router = express.Router();

router.use("/appointments", routerFromappointments);

export { router };
