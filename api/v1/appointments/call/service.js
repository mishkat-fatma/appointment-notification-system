import { STATUS, findOrThrow, saveRecord } from "../common/table.js";
import { HttpError, toPk } from "../common/errors.js";
import { now } from "../common/input.js";

// Marks an appointment as Called. Calling an already-called appointment again
// is a "recall": CallCount goes up and the display announces it again.
export const callAppointment = (pk) => {
    const existing = findOrThrow(pk);

    if (existing.Status === STATUS.COMPLETED) {
        throw new HttpError(409, `${existing.AppointmentNo} is already completed. Set it back to Waiting to call again.`);
    }

    return saveRecord(pk, {
        ...existing,
        Status: STATUS.CALLED,
        CallCount: (Number(existing.CallCount) || 0) + 1,
        CalledAt: now(),
        CompletedAt: null
    });
};

const startFunc = ({ inPk }) => callAppointment(toPk(inPk));

export { startFunc };
