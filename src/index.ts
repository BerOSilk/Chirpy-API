import express, { Request, Response, NextFunction } from "express";
import { handlerMetrics, handlerMetricsReset, middlewareMetricsInc } from "./config.js";

const app = express();
const PORT = 8080

app.use("/app", middlewareMetricsInc, express.static("./src/app"));
app.use("/app/assets/logo.png", middlewareMetricsInc, express.static("./src/app/assets/logo.png"));

app.use(middlewareLogResponses);
app.use(express.json());
app.get("/api/healthz", handlerReadiness);
app.get("/admin/metrics", handlerMetrics);
app.post("/admin/reset", handlerMetricsReset);
app.post("/api/validate_chirp", handlerValidateChirp);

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

type validateChirp = {
    body: string;
}

type Error = {
    error: string;
}

function handlerValidateChirp(req: Request, res: Response) {
    let reqBody = "";

    res.header({
        "Content-Type": "application/json",
    })

    req.on("data", (chunk) => {
        reqBody += chunk
    });
    req.on("end", () => {
        try {
            const parsed = JSON.parse(reqBody);
            if (typeof parsed.body !== "string") {
                throw new Error();
            }
            if(parsed.body.length > 140){
                throw new Error("Chirp is too long");
            }
            res.status(200);
            res.send(JSON.stringify({
                "valid": true,
            }))
        } catch (err) {
            if (err instanceof Error) {
                const error: Error = {
                    error: err.message,
                }
                const response = JSON.stringify(error);

                res.status(400);
                res.send(response);
            }
        }
    });
}