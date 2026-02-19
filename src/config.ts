import { Request, Response, NextFunction } from "express";

type APIConfig = {
    fileserverHits: number;
}

const config = {
    fileserverHits: 0,
};

export function middlewareMetricsInc(req: Request, res: Response, next: NextFunction) {
    config.fileserverHits++;
    next();
}

export function handlerMetrics(req: Request, res: Response) {
    res.set({
        "Content-type": "text/html",
        "charset": "utf-8",
    });
    res.send(`<html><body><h1>Welcome, Chirpy Admin</h1><p>Chirpy has been visited ${config.fileserverHits} times!</p></body></html>`);
}

export function handlerMetricsReset(req: Request, res: Response) {
    config.fileserverHits = 0;
    res.set({
        "Content-type": "text/plain",
        "charset": "utf-8",
    });
    res.send("reset to 0");
}