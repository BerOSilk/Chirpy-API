import { Request, Response } from "express";
import { BadRequestError, NotFoundError, UnauthorizedError } from "./errors.js";
import { getUserByEmail } from "../lib/db/queries/users.js";
import { checkPasswordHash, makeJWT } from "../auth.js";
import { config } from "../config.js";

const DEFAULT_EXPIRATION_TIME = 3600;

export async function handlerLogin(req: Request, res: Response) {
    const params = req.body;

    if (!params.email || typeof params.email !== "string") {
        throw new BadRequestError("email is required");
    }

    if (!params.password || typeof params.password !== "string") {
        throw new BadRequestError("password is required");
    }

    if(!params.expiresInSeconds || typeof params.expiresInSeconds !== "number") {
        params.expiresInSeconds = 3600;
    }

    const user = await getUserByEmail(params.email);
    if (!user) {
        throw new NotFoundError("user does not exist");
    }


    const check = await checkPasswordHash(params.password, user.hashedPassword);
    if (!check) {
        throw new UnauthorizedError("Incorrect email or password");
    }

    const token = makeJWT(user.id, params.expiresInSeconds, config.api.jwtSecret);

    res.set({
        "Content-Type": "application/json",
    });
    res.status(200);
    res.send(JSON.stringify({
        id: user.id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        email: user.email,
        token: token,
    }))
}