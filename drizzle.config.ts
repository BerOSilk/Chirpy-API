import { defineConfig } from "drizzle-kit";
import {config} from "./dist/config.js";

export default defineConfig({
    schema: "src/lib/db/schema.ts",
    out: "src/lib/db-out",
    dialect: "postgresql",
    dbCredentials: {
        url: config.db.dbURL,
    }
})