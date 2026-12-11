export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.name = "HttpError";
        this.status = status;
    }
}

// URL params arrive as strings ("3"); kschema needs the numeric pk.
export const toPk = (value) => {
    const pk = Number(value);
    if (!Number.isInteger(pk) || pk < 1) {
        throw new HttpError(400, `Invalid appointment id "${value}"`);
    }
    return pk;
};

// kschema throws plain Errors such as
//   "Insert failed [Appointments]: MobileNumber format invalid"
// Translate the validation ones into readable 400 responses.
const friendlyMessages = [
    [/PatientName is required/, "Patient name is required"],
    [/PatientName min length (\d+)/, "Patient name must be at least $1 characters"],
    [/PatientName max length (\d+)/, "Patient name must be at most $1 characters"],
    [/MobileNumber is required/, "Mobile number is required"],
    [/MobileNumber format invalid/, "Mobile number must be exactly 10 digits"],
    [/Status must be one of (.+)/, "Status must be one of: $1"],
    [/(\w+) must be (string|number|boolean)/, "$1 must be a $2"]
];

export const fromKSchemaError = (err) => {
    const message = String(err?.message ?? err);

    for (const [pattern, replacement] of friendlyMessages) {
        const match = message.match(pattern);
        if (match) return new HttpError(400, match[0].replace(pattern, replacement));
    }

    return err;
};

export const sendError = (res, err) => {
    if (err instanceof HttpError) {
        return res.status(err.status).json({ error: err.message });
    }

    console.error(err);
    return res.status(500).json({ error: "Unexpected server error" });
};
