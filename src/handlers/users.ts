import { Request, Response } from "express";
import { BadRequestError } from "./errors.js";
import { createUser } from "../lib/db/queries/users.js";
import { hashPassword } from "../auth.js";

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
    }));
}