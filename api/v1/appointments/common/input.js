// Light clean-up of user input before kschema validates it.
export const cleanName = (value) => String(value ?? "").trim().replace(/\s+/g, " ");

// Accept "98765 43210" or "98765-43210"; kschema's pattern then requires 10 digits.
export const cleanMobile = (value) => String(value ?? "").replace(/[\s-]/g, "");

export const now = () => new Date().toISOString();
