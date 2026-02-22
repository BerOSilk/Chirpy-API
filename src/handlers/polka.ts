import { Request, Response } from "express";
import { UpgradetoChirpyRed } from "../lib/db/queries/users.js";
import { NotFoundError, UnauthorizedError } from "./errors.js";
import { getAPIKey } from "../auth.js";
import { config } from "../config.js";

export async function handlerPolka(req: Request, res: Response) {

    const apiKey = getAPIKey(req);
    if(apiKey !== config.api.apiKey){
        throw new UnauthorizedError("Wrong key");
    }

    const params = req.body;
    if(!params.event || params.event !== "user.upgraded"){
        res.status(204).send();
        return;
    }
    const data = params.data;
    const user = await UpgradetoChirpyRed(data.userId);
    if(!user){
        throw new NotFoundError("User does not exist");
    }
    res.status(204).json({});
}