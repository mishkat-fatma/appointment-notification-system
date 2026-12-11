import { startFunc as Service } from "./service.js";
import { sendError } from "../common/errors.js";

const getFunc = ({ req, res }) => {
    try {
        res.json(Service({ inStatus: req.query.status }));
    } catch (err) {
        sendError(res, err);
    }
};

export default getFunc;
