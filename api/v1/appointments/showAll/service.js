import { STATUS_LIST, findAllSorted, findByStatus } from "../common/table.js";
import { HttpError } from "../common/errors.js";

// GET /showAll            -> every appointment, in registration order
// GET /showAll?status=... -> only that status (uses kschema filterByColumns)
const startFunc = ({ inStatus }) => {
    if (!inStatus) return findAllSorted();

    if (!STATUS_LIST.includes(inStatus)) {
        throw new HttpError(400, `status must be one of: ${STATUS_LIST.join(", ")}`);
    }

    return findByStatus(inStatus);
};

export { startFunc };
