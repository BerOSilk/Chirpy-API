import express, { Request, Response, NextFunction } from "express";
import { handlerMetrics, handlerMetricsReset, middlewareMetricsInc } from "./config.js";
import { BadRequestError, errorHandler } from "./handlers/errors.js";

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

function handlerReadiness(req: Request, res: Response) {
    res.set({
        "Content-type": "text/plain",
        "charset": "utf-8",
    });
    res.send("OK");
}

function handlerValidateChirp(req: Request, res: Response) {
    type validateChirp = {
        body: string;
    }

    const params: validateChirp = req.body;



    if (typeof params.body !== "string") {
        throw new BadRequestError("Bad JSON structure");
    }

    if (params.body.length > 140) {
        throw new BadRequestError("Chirp is too long. Max length is 140");
    }

    const parts: string[] = params.body.split(" ");
    parts.forEach((element, idx) => {
        if (["kerfuffle", "sharbert", "fornax"].includes(element.toLowerCase())) {
            parts[idx] = "****";
        }
    });

    const cleaned = parts.join(" ");
    res.set({
        "Content-Type": "application/json",
    });
    res.status(200);
    res.send(JSON.stringify({
        "cleanedBody": cleaned,
    }));
}