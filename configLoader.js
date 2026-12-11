// Loads the kschema configuration (from the KeshavSoft express-todo template).
//
// Change from the template: kschema builds file paths as `${DataPath}/${table}.json`,
// which is relative to process.cwd(). We resolve both paths against this project
// folder so the server works no matter which directory it is started from.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { kschema } from "@keshavsoft/kschema";
import configJson from "./config.json" with { type: "json" };

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

export default function loadConfig() {
    const DataPath = path.resolve(projectRoot, configJson.DataPath);
    const SchemaPath = path.resolve(projectRoot, configJson.SchemaPath);

    // kschema writes files but does not create folders, so make sure Data/ exists.
    fs.mkdirSync(DataPath, { recursive: true });

    kschema.loadConfig({ DataPath, SchemaPath });

    return { DataPath, SchemaPath };
};
