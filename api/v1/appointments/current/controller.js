import { startFunc as Service } from "./service.js";
import { sendError } from "../common/errors.js";

const getFunc = ({ res }) => {
    try {
        res.json(Service());
    } catch (err) {
        sendError(res, err);
    }
};

export default getFunc;
