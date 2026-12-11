import { findAllSorted } from "../common/table.js";
import { getCurrent } from "../common/snapshot.js";

// The most recently called appointment (or null if nobody has been called yet).
const startFunc = () => ({ current: getCurrent(findAllSorted()) });

export { startFunc };
