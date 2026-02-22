import { Request, Response } from "express";
import { BadRequestError, NotFoundError, UnauthorizedError } from "./errors.js";
import { getUserByEmail } from "../lib/db/queries/users.js";
import { checkPasswordHash } from "../auth.js";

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
        throw new NotFoundError("user does not exist");
    }


    const check = await checkPasswordHash(params.password, user.hashedPassword);
    console.log(params.password);
    if (!check) {
        throw new UnauthorizedError("Incorrect email or password");
    }

    res.set({
        "Content-Type": "application/json",
    });
    res.status(200);
    res.send(JSON.stringify({
        id: user.id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        email: user.email,
    }))
}