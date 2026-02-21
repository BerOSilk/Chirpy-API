import { BadRequestError } from "./errors";
import { Request, Response } from "express";


export function handlerValidateChirp(req: Request, res: Response) {
    type validateChirp = {
        body: string;
    }

    const params: validateChirp = req.body;



    if (typeof params.body !== "string") {
        throw new BadRequestError("Bad JSON structure");
    }

    if (params.body.length > 140) {
        throw new BadRequestError("Chirp is too long. Max length is 140");
    }

    const parts: string[] = params.body.split(" ");
    parts.forEach((element, idx) => {
        if (["kerfuffle", "sharbert", "fornax"].includes(element.toLowerCase())) {
            parts[idx] = "****";
        }
    });

    const cleaned = parts.join(" ");
    res.set({
        "Content-Type": "application/json",
    });
    res.status(200);
    res.send(JSON.stringify({
        "cleanedBody": cleaned,
    }));
}