import express, { Request, Response, NextFunction } from "express";
import { middlewareMetricsInc } from "./config.js";
import { errorHandler } from "./handlers/errors.js";
import { handlerMetrics, handlerMetricsReset } from "./handlers/admin.js";
import { handlerReadiness } from "./handlers/health.js";
import postgres from "postgres";
import { config } from "./config.js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";
import { handlerUserPost, handlerUserPut } from "./handlers/users.js";
import { handlerChirpsGet, handlerChirpPost, handlerChirpGet, handlerDeleteChirp } from "./handlers/chirps.js";
import { handlerLogin, handlerRefresh, handlerRevoke } from "./handlers/auth.js";
import { handlerPolka } from "./handlers/polka.js";

const app = express();
const PORT = 8080

const migrationClient = postgres(config.db.dbURL, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);

app.use("/app", middlewareMetricsInc, express.static("./src/app"));
app.use("/app/assets/logo.png", middlewareMetricsInc, express.static("./src/app/assets/logo.png"));

app.use(middlewareLogResponses);
app.use(express.json());
app.get("/api/healthz", handlerReadiness);

app.get("/admin/metrics", handlerMetrics);
app.post("/admin/reset", handlerMetricsReset);

app.post("/api/login", handlerLogin);
app.post("/api/refresh", handlerRefresh);
app.post("/api/revoke", handlerRevoke);

app.post("/api/chirps", handlerChirpPost);
app.get("/api/chirps", handlerChirpsGet);
app.get("/api/chirps/:chirpId", handlerChirpGet);
app.delete("/api/chirps/:chirpId", handlerDeleteChirp);

app.post("/api/users", handlerUserPost);
app.put("/api/users", handlerUserPut);

app.post("/api/polka/webhooks", handlerPolka);

app.use(errorHandler)

app.listen(PORT, () => console.log(`Server is running on: ${PORT}`));

function middlewareLogResponses(req: Request, res: Response, next: NextFunction) {
    res.on("finish", () => {
        const status = res.statusCode;
        if (status !== 200) {
            console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${status}`);
        }
    });
    next();
}