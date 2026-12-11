import { findOrThrow } from "../common/table.js";
import { toPk } from "../common/errors.js";

const startFunc = ({ inPk }) => findOrThrow(toPk(inPk));

export { startFunc };
