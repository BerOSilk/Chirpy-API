import argon2 from "argon2"
import jwt, { JwtPayload } from "jsonwebtoken";
import {Request} from "express";
import { UnauthorizedError } from "./handlers/errors.js";
import { randomBytes } from "node:crypto";

type Payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;

export async function hashPassword(password: string): Promise<string> {
    const hashed = await argon2.hash(password);
    return hashed;
}

export async function checkPasswordHash(password: string, hash: string): Promise<boolean> {
    return await argon2.verify(hash, password);
}

export function makeJWT(userID: string, expiresIn: number, secret: string): string {
    const payload: Payload = {
        iss: "chirpy",
        sub: userID,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + expiresIn,
    }
    return jwt.sign(payload, secret);
}

export function validateJWT(tokenString: string, secret: string): string {
    try {
        const payload = jwt.verify(tokenString, secret) as JwtPayload;
        if (!payload.sub) {
            throw new UnauthorizedError("JWT payload missing subject (user ID)");
        }
        return payload.sub;
    } catch (err) {
        if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) {
            throw new UnauthorizedError("Invalid or Expired JWT");
        }
        throw err;
    }
}

export function getBearerToken(req: Request): string {
    const bearer = req.get("Authorization");
    if(!bearer || !bearer.includes("Bearer ")) throw new UnauthorizedError("Token does not exist");
    const token = bearer.split(" ")[1];
    return token;
}

export function makeRefreshToken() {
    return randomBytes(32).toString('hex');
}

export function getAPIKey(req: Request): string {
    const bearer = req.get("Authorization");
    if(!bearer || !bearer.includes("ApiKey ")) throw new UnauthorizedError("Token does not exist");
    const token = bearer.split(" ")[1];
    return token;
}