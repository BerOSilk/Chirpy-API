import { defineConfig } from "drizzle-kit";
import {config} from "./config.js";

export default defineConfig({
    schema: "src/lib/db",
    out: "src/lib/db-out",
    dialect: "postgresql",
    dbCredentials: {
        url: config.dbUrl,
    }
})