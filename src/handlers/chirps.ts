import { NewChirp } from "../lib/db/schema.js";
import { BadRequestError, ForbiddenError, NotFoundError, UnauthorizedError } from "./errors.js";
import { Request, Response } from "express";
import { createChirp, deleteChirp, getChirp, getChirps } from "../lib/db/queries/chirps.js";
import { DrizzleError } from "drizzle-orm";
import { getBearerToken, validateJWT } from "../auth.js";
import { config } from "../config.js";

export async function handlerChirpPost(req: Request, res: Response) {

    const token = getBearerToken(req);
    const userId = validateJWT(token, config.api.jwtSecret);
    const params: NewChirp = req.body;
    let cleaned = "";
    let chirp = undefined;
    try {
        cleaned = validateAndClean(params.body);
        chirp = await createChirp({
            body: cleaned,
            userId: userId,
        });
    } catch (err) {
        if(err instanceof DrizzleError){
            throw new NotFoundError("User with that ID does not exist");
        }
        throw err;
    }

    res.set({
        "Content-Type": "application/json"
    });

    res.status(201);
    res.send(JSON.stringify(chirp));
}

export async function handlerChirpsGet(req: Request, res: Response) {

    let authorId = req.query.authorId;
    if(!authorId || typeof authorId !== "string"){
        authorId = undefined;
    }

    let sort = req.query.sort;
    if(!sort || typeof sort !== "string" || !["asc","desc"].includes(sort)){
        sort = undefined;
    }

    const chirps = await getChirps(authorId, sort);

    res.set({
        "Content-Type": "application/json"
    });
    res.status(200);
    res.send(JSON.stringify(chirps));
}

export async function handlerChirpGet(req: Request, res: Response) {
    const id = req.params.chirpId as string;
    const chirp = await getChirp(id);
    if(!chirp){
        throw new NotFoundError("chirp with that ID not found");
    }
    res.set({
        "Content-Type": "application/json"
    });
    res.status(200);
    res.send(JSON.stringify(chirp));
}

export async function handlerDeleteChirp(req: Request, res: Response) {
    const accessToken = getBearerToken(req);
    const userId = validateJWT(accessToken, config.api.jwtSecret);

    const chirpId = req.params.chirpId as string;
    const chirp = await getChirp(chirpId);
    if(!chirp){
        throw new NotFoundError("chirp with that ID not found");
    }    
    if(chirp.userId != userId){
        throw new ForbiddenError("user is not the owner");
    }
    await deleteChirp(chirpId);
    res.status(204).send();
}

function validateAndClean(body: string) {

    if (typeof body !== "string") {
        throw new BadRequestError("Bad JSON structure(chirp body is required)");
    }

    if (body.length > 140) {
        throw new BadRequestError("Chirp is too long. Max length is 140");
    }

    const parts: string[] = body.split(" ");
    parts.forEach((element, idx) => {
        if (["kerfuffle", "sharbert", "fornax"].includes(element.toLowerCase())) {
            parts[idx] = "****";
        }
    });

    const cleaned = parts.join(" ");
    return cleaned;
}