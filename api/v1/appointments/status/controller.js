import { startFunc as Service } from "./service.js";
import { sendError } from "../common/errors.js";
import { notifyChange } from "../common/notify.js";

const putFunc = ({ req, res }) => {
    try {
        const { appointment, reason } = Service({ inPk: req.params.pk, inRequestBody: req.body });
        notifyChange(reason, appointment);
        res.json(appointment);
    } catch (err) {
        sendError(res, err);
    }
};

export default putFunc;
