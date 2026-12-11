import { STATUS, STATUS_LIST, findOrThrow, saveRecord } from "../common/table.js";
import { HttpError, toPk } from "../common/errors.js";
import { now } from "../common/input.js";
import { callAppointment } from "../call/service.js";

// Sets Status to Waiting, Called or Completed.
// Returns { appointment, reason } so the controller knows whether to announce.
const startFunc = ({ inPk, inRequestBody = {} }) => {
    const pk = toPk(inPk);
    const status = inRequestBody.Status;

    if (!STATUS_LIST.includes(status)) {
        throw new HttpError(400, `Status must be one of: ${STATUS_LIST.join(", ")}`);
    }

    // Choosing "Called" is the same as pressing the Call button.
    if (status === STATUS.CALLED) {
        return { appointment: callAppointment(pk), reason: "called" };
    }

    const existing = findOrThrow(pk);

    const changes = status === STATUS.COMPLETED
        ? { Status: STATUS.COMPLETED, CompletedAt: now() }
        : { Status: STATUS.WAITING, CalledAt: null, CompletedAt: null }; // back to the queue

    return { appointment: saveRecord(pk, { ...existing, ...changes }), reason: "status" };
};

export { startFunc };
