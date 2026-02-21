import express, { Request, Response, NextFunction } from "express";
import { middlewareMetricsInc } from "./config.js";
import { errorHandler } from "./handlers/errors.js";
import { handlerMetrics, handlerMetricsReset } from "./handlers/metrics.js";
import { handlerReadiness } from "./handlers/ping.js";
import { handlerValidateChirp } from "./handlers/chirps.js";

const app = express();
const PORT = 8080

app.use("/app", middlewareMetricsInc, express.static("./src/app"));
app.use("/app/assets/logo.png", middlewareMetricsInc, express.static("./src/app/assets/logo.png"));

app.use(middlewareLogResponses);
app.use(express.json());
app.get("/api/healthz", handlerReadiness);
app.get("/admin/metrics", handlerMetrics);
app.post("/admin/reset", handlerMetricsReset);
app.post("/api/validate_chirp", async (req, res, next) => {
    Promise.resolve(handlerValidateChirp(req, res)).catch(next);
});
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