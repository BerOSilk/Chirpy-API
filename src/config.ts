import { Request, Response, NextFunction } from "express";

process.loadEnvFile();

type APIConfig = {
    fileserverHits: number;
    dbURL: string;
}

export const config = {
    fileserverHits: 0,
    dbUrl: envOrThrow("DB_URL"),
};

export function middlewareMetricsInc(req: Request, res: Response, next: NextFunction) {
    config.fileserverHits++;
    next();
}



function envOrThrow(key: string) {
    const variable = process.env?.[key];
    if(!variable) throw new Error(`${key} is not defined`);
    return variable;
}