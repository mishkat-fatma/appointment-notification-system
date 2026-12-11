import { STATUS, findByStatus } from "../common/table.js";
import { HttpError } from "../common/errors.js";
import { callAppointment } from "../call/service.js";

// Calls the earliest registered appointment that is still Waiting.
const startFunc = () => {
    const [next] = findByStatus(STATUS.WAITING);
    if (!next) throw new HttpError(404, "No appointments are waiting");

    return callAppointment(next.pk);
};

export { startFunc };
