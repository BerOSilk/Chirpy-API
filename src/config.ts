import { MigrationConfig } from "drizzle-orm/migrator";
import { Request, Response, NextFunction } from "express";

process.loadEnvFile();

type APIConfig = {
    fileserverHits: number;
    jwtSecret: string;
    apiKey: string;
}

type DBConfig = {
    migrationConfig: MigrationConfig;
    dbURL: string;
}

type Config = {
    api: APIConfig;
    db: DBConfig;
}

export const config: Config = {
    api: {
        fileserverHits: 0,
        jwtSecret: envOrThrow("JWT_SECRET"),
        apiKey: envOrThrow("POLKA_KEY"),
    },
    db: {
        migrationConfig: {
            migrationsFolder: "./src/lib/db-out",
        },
        dbURL: envOrThrow("DB_URL"),
    }
};

export function middlewareMetricsInc(req: Request, res: Response, next: NextFunction) {
    config.api.fileserverHits++;
    next();
}

function envOrThrow(key: string) {
    const variable = process.env?.[key];
    if (!variable) throw new Error(`${key} is not defined`);
    return variable;
}