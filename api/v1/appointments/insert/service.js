import { STATUS, findAllSorted, insertRecord, nextAppointmentNo } from "../common/table.js";
import { cleanName, cleanMobile, now } from "../common/input.js";

// Registers a patient and generates the next appointment number (A-001, A-002, ...).
const startFunc = ({ inRequestBody = {} }) => {
    const record = {
        AppointmentNo: nextAppointmentNo(findAllSorted()),
        PatientName: cleanName(inRequestBody.PatientName),
        MobileNumber: cleanMobile(inRequestBody.MobileNumber),
        Status: STATUS.WAITING,
        CallCount: 0,
        CreatedAt: now(),
        CalledAt: null,
        CompletedAt: null
    };

    return insertRecord(record);
};

export { startFunc };
