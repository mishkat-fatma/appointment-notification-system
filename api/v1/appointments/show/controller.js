import { startFunc as Service } from "./service.js";
import { sendError } from "../common/errors.js";

const getFunc = ({ req, res }) => {
    try {
        res.json(Service({ inPk: req.params.pk }));
    } catch (err) {
        sendError(res, err);
    }
};

export default getFunc;
