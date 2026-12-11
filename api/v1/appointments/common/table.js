// Single place that talks to the KeshavSoft kschema JSON database.
//
// kschema.table(name) returns { query, mutate } bound to Data/<name>.json and
// validated by Config/Schemas/<name>.json.

import { kschema } from "@keshavsoft/kschema";
import { HttpError, fromKSchemaError } from "./errors.js";

export const TABLE_NAME = "Appointments";

export const STATUS = Object.freeze({
    WAITING: "Waiting",
    CALLED: "Called",
    COMPLETED: "Completed"
});

export const STATUS_LIST = Object.values(STATUS);

export const getTable = () => kschema.table(TABLE_NAME);

const byPk = (a, b) => a.pk - b.pk;

export const findAllSorted = () => getTable().query.findAll().sort(byPk);

export const findByStatus = (status) =>
    getTable().query.filterByColumns({ Status: status }).sort(byPk);

export const findOrThrow = (pk) => {
    const row = getTable().query.findByPk(pk);
    if (!row) throw new HttpError(404, `Appointment ${pk} not found`);
    return row;
};

export const insertRecord = (record) => {
    try {
        // insertWithChecks: generates pk (max + 1), applies schema defaults, validates, saves.
        return getTable().mutate.insertWithChecks(record);
    } catch (err) {
        throw fromKSchemaError(err);
    }
};

// kschema's updateWithChecks validates the record it receives as if it were the
// whole row (required fields included), so we always pass the full merged record.
// It also matches rows with `row.pk === pk`, so pk must be a number, not "3".
export const saveRecord = (pk, fullRecord) => {
    const { pk: _ignored, ...fields } = fullRecord;
    try {
        return getTable().mutate.updateWithChecks(pk, fields);
    } catch (err) {
        throw fromKSchemaError(err);
    }
};

export const deleteRecord = (pk) => getTable().mutate.deleteWithChecks(pk);

export const formatAppointmentNo = (n) => `A-${String(n).padStart(3, "0")}`;

export const nextAppointmentNo = (rows) => {
    const highest = rows.reduce((max, row) => {
        const n = parseInt(String(row.AppointmentNo ?? "").replace("A-", ""), 10);
        return Number.isFinite(n) && n > max ? n : max;
    }, 0);

    return formatAppointmentNo(highest + 1);
};
