import { startFunc as Service } from "./service.js";
import { sendError } from "../common/errors.js";
import { notifyChange } from "../common/notify.js";

const deleteFunc = ({ req, res }) => {
    try {
        const appointment = Service({ inPk: req.params.pk });
        notifyChange("deleted", appointment);
        res.json(appointment);
    } catch (err) {
        sendError(res, err);
    }
};

export default deleteFunc;
