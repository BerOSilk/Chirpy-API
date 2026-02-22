import { Request, Response } from "express";
import { BadRequestError, NotFoundError } from "./errors.js";
import { createUser, UpdateUser } from "../lib/db/queries/users.js";
import { getBearerToken, hashPassword, validateJWT } from "../auth.js";
import { config } from "../config.js";

export async function handlerUserPost(req: Request, res: Response){

    const params = req.body;

    if(!params.email || typeof params.email !== "string") {
        throw new BadRequestError("email field is required.");
    }

    if(!params.password || typeof params.password !== "string"){
        throw new BadRequestError("password filed is required");
    }

    const hash = await hashPassword(params.password);

    const user = await createUser({
        email: params.email,
        hashedPassword: hash,
    });

    res.set({
        "Content-Type": "application/json",
    });
    res.status(201);
    res.send(JSON.stringify({
        id: user.id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        email: user.email,
        isChirpyRed: user.isChirpyRed,
    }));
}

export async function handlerUserPut(req: Request, res: Response) {
    
    const accessToken = getBearerToken(req);
    const userId = validateJWT(accessToken, config.api.jwtSecret);
    
    const params = req.body;

    if(!params.email || typeof params.email !== "string") {
        throw new BadRequestError("email field is required.");
    }

    if(!params.password || typeof params.password !== "string"){
        throw new BadRequestError("password filed is required");
    }

    const hash = await hashPassword(params.password);
    const user = await UpdateUser(userId,{
        email: params.email,
        hashedPassword: hash,
    });

    if(!user){
        throw new NotFoundError("User not found");
    }

    res.status(200)
    res.send(JSON.stringify({
        id: user.id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        email: user.email,
        isChirpyRed: user.isChirpyRed,
    }));
}