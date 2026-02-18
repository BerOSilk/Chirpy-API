import express, { Request, Response, NextFunction } from "express";
import { handlerMetrics, handlerMetricsReset, middlewareMetricsInc } from "./config.js";

const app = express();
const PORT = 8080

app.use("/app", middlewareMetricsInc, express.static("./src/app"));
app.use("/app/assets/logo.png", middlewareMetricsInc, express.static("./src/app/assets/logo.png"));

app.use(middlewareLogResponses);
app.get("/healthz", handlerReadiness);
app.get("/metrics", handlerMetrics);
app.get("/reset", handlerMetricsReset);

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

function handlerReadiness(req: Request, res: Response) {
    res.set({
        "Content-type": "text/plain",
        "charset": "utf-8",
    });
    res.send("OK");
}