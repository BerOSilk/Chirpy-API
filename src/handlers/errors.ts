import { NextFunction, Request, Response } from "express";

export class BadRequestError extends Error {
    constructor(message: string) {
        super(message);
    }
}

export class UnauthorizedError extends Error {
    constructor(message: string) {
        super(message);
    }
}

export class ForbiddenError extends Error {
    constructor(message: string) {
        super(message);
    }
}

export class NotFoundError extends Error {
    constructor(message: string) {
        super(message);
    }
}

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
    res.header({
        "Content-Type": "applicatiopn/json",
    })
    if (err instanceof BadRequestError) {
        res.status(400);
        res.send(JSON.stringify({
            error: err.message
        }));
        return;
    }
    if (err instanceof UnauthorizedError) {
        res.status(401);
        res.send(JSON.stringify({
            error: err.message
        }));
        return;
    }
    if (err instanceof ForbiddenError) {
        res.status(403);
        res.send(JSON.stringify({
            error: err.message
        }));
        return;
    }
    if (err instanceof NotFoundError) {
        res.status(404);
        res.send(JSON.stringify({
            error: err.message
        }));
        return;
    }

    res.status(500).json({ error: "Internal Server Error" });
}