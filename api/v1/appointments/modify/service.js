import { findOrThrow, saveRecord } from "../common/table.js";
import { toPk } from "../common/errors.js";
import { cleanName, cleanMobile } from "../common/input.js";

// Edits name and/or mobile number. Status changes go through /status or /call.
const startFunc = ({ inPk, inRequestBody = {} }) => {
    const pk = toPk(inPk);
    const existing = findOrThrow(pk);

    const updated = { ...existing };
    if ("PatientName" in inRequestBody) updated.PatientName = cleanName(inRequestBody.PatientName);
    if ("MobileNumber" in inRequestBody) updated.MobileNumber = cleanMobile(inRequestBody.MobileNumber);

    return saveRecord(pk, updated);
};

export { startFunc };
