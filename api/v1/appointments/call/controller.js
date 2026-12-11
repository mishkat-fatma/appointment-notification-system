import { startFunc as Service } from "./service.js";
import { sendError } from "../common/errors.js";
import { notifyChange } from "../common/notify.js";

const postFunc = ({ req, res }) => {
    try {
        const appointment = Service({ inPk: req.params.pk });
        notifyChange("called", appointment);
        res.json(appointment);
    } catch (err) {
        sendError(res, err);
    }
};

export default postFunc;
