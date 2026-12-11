// Demo data loader. Uses kschema directly (no HTTP), the same way the API does.
//
//   npm run seed             -> adds demo patients if the table is empty
//   npm run seed -- --reset  -> clears Data/Appointments.json first

import fs from "fs";
import path from "path";
import loadConfig from "../configLoader.js";
import { TABLE_NAME, getTable } from "../api/v1/appointments/common/table.js";
import { startFunc as register } from "../api/v1/appointments/insert/service.js";

const demoPatients = [
    ["Ravi Kumar", "9876543210"],
    ["Anita Sharma", "9123456780"],
    ["Mohammed Irfan", "9988776655"],
    ["Priya Nair", "9000012345"],
    ["Suresh Reddy", "9876501234"],
    ["Lakshmi Iyer", "9845012345"]
];

const { DataPath } = loadConfig();

if (process.argv.includes("--reset")) {
    fs.writeFileSync(path.join(DataPath, `${TABLE_NAME}.json`), "[]");
    console.log(`Cleared ${TABLE_NAME}.json`);
}

if (getTable().query.aggregate.count() > 0) {
    console.log("Appointments already exist, nothing added. Use --reset to start over.");
} else {
    for (const [PatientName, MobileNumber] of demoPatients) {
        const saved = register({ inRequestBody: { PatientName, MobileNumber } });
        console.log(`${saved.AppointmentNo}  ${saved.PatientName}`);
    }
}
