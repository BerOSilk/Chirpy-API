import { Request, Response } from "express";
import { config } from "../config.js";
import { DeleteUsers } from "../lib/db/queries/users.js";

export function handlerMetrics(req: Request, res: Response) {
    res.set({
        "Content-type": "text/html",
        "charset": "utf-8",
    });
    res.send(`<html><body><h1>Welcome, Chirpy Admin</h1><p>Chirpy has been visited ${config.api.fileserverHits} times!</p></body></html>`);
}

export async function handlerMetricsReset(req: Request, res: Response) {
    config.api.fileserverHits = 0;
    await DeleteUsers();
    res.set({
        "Content-type": "text/plain",
        "charset": "utf-8",
    });
    res.send("reset to 0");
}