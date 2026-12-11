import { findOrThrow, deleteRecord } from "../common/table.js";
import { toPk } from "../common/errors.js";

const startFunc = ({ inPk }) => {
    const pk = toPk(inPk);
    findOrThrow(pk); // clean 404 instead of kschema's generic error

    return deleteRecord(pk);
};

export { startFunc };
