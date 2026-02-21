import { NewChirp } from "../lib/db/schema.js";
import { BadRequestError, NotFoundError } from "./errors.js";
import { Request, Response } from "express";
import { createChirp, getChirp, getChirps } from "../lib/db/queries/chirps.js";
import { DrizzleError } from "drizzle-orm";

export async function handlerChirpPost(req: Request, res: Response) {
    const params: NewChirp = req.body;
    let cleaned = "";
    let chirp = undefined;
    try {
        cleaned = validateAndClean(params.body);
        chirp = await createChirp({
            body: cleaned,
            userId: params.userId,
        });
    } catch (err) {
        if(err instanceof DrizzleError){
            throw new NotFoundError("User with that ID does not exist");
        }
        throw err;
    }
    if (!params.userId) {
        throw new Error("Bad JSON structure(user_id is required)")
    }

    res.set({
        "Content-Type": "application/json"
    });

    res.status(201);
    res.send(JSON.stringify(chirp));
}

export async function handlerChirpsGet(req: Request, res: Response) {
    const chirps = await getChirps();

    res.set({
        "Content-Type": "application/json"
    });
    res.status(200);
    res.send(JSON.stringify(chirps));
}

export async function handlerChirpGet(req: Request, res: Response) {
    const id = req.params.chirpId;
    const chirp = await getChirp(id as string);
    if(!chirp){
        throw new NotFoundError("chirp with that ID not found");
    }
    res.set({
        "Content-Type": "application/json"
    });
    res.status(200);
    res.send(JSON.stringify(chirp));
}

export function validateAndClean(body: string) {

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