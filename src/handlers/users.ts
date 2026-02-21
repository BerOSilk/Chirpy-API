import { Request, Response } from "express";
import { NewUser } from "../lib/db/schema.js";
import { BadRequestError } from "./errors.js";
import { createUser } from "../lib/db/queries/users.js";

export async function handlerUserPost(req: Request, res: Response){
    const params: NewUser = req.body;

    if(typeof params.email != "string") {
        throw new BadRequestError("email field is required.");
    }

    const user = await createUser(params);

    res.set({
        "Content-Type": "application/json",
    });
    res.status(201);
    res.send(JSON.stringify(user));
}