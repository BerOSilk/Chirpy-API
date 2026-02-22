import { Request, Response } from "express";
import { BadRequestError, NotFoundError, UnauthorizedError } from "./errors.js";
import { getUserByEmail } from "../lib/db/queries/users.js";
import { checkPasswordHash, getBearerToken, makeJWT, makeRefreshToken } from "../auth.js";
import { config } from "../config.js";
import { createRefreshToken, getRefreshToken, revokeRefreshToken } from "../lib/db/queries/refreshTokens.js";

const DEFAULT_EXPIRATION_TIME = 3600;
const SIXTY_DAYS = 60 * 24 * 60 * 60 * 1000;

export async function handlerLogin(req: Request, res: Response) {
    const params = req.body;

    if (!params.email || typeof params.email !== "string") {
        throw new BadRequestError("email is required");
    }

    if (!params.password || typeof params.password !== "string") {
        throw new BadRequestError("password is required");
    }

    const user = await getUserByEmail(params.email);
    if (!user) {
        throw new UnauthorizedError("Incorrect email or password");
    }


    const check = await checkPasswordHash(params.password, user.hashedPassword);
    if (!check) {
        throw new UnauthorizedError("Incorrect email or password");
    }

    const token = makeJWT(user.id, DEFAULT_EXPIRATION_TIME, config.api.jwtSecret);
    
    const refreshToken = makeRefreshToken();

    await createRefreshToken({
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + SIXTY_DAYS),
    })

    console.log("->", refreshToken);

    res.set({
        "Content-Type": "application/json",
    });
    res.status(200);
    res.send(JSON.stringify({
        id: user.id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        email: user.email,
        isChirpyRed: user.isChirpyRed,
        token: token,
        refreshToken: refreshToken,
    }))
}

export async function handlerRefresh(req: Request, res: Response) {
    const refreshTokenHeader = getBearerToken(req);
    const refreshToken = await getRefreshToken(refreshTokenHeader);
    if (!refreshToken || refreshToken.revokedAt || refreshToken.expiresAt < new Date()) {
        throw new UnauthorizedError("refresh token revoked or expired");
    }

    const accessToken = makeJWT(refreshToken.userId, DEFAULT_EXPIRATION_TIME, config.api.jwtSecret);

    res.set({
        "Content-Type": "application/json",
    });
    res.status(200);
    res.send(JSON.stringify({
        token: accessToken,
    }))
}

export async function handlerRevoke(req: Request, res: Response) {
    const refreshTokenHeader = getBearerToken(req);
    await revokeRefreshToken(refreshTokenHeader);
    res.status(204).send();
}