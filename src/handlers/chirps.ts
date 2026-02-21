import { NewChirp } from "../lib/db/schema.js";
import { BadRequestError, NotFoundError } from "./errors.js";
import { Request, Response } from "express";
import { createChirp } from "../lib/db/queries/chirps.js";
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