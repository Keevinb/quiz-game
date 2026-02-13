import type { Request, Response, NextFunction } from "express";

export function requirePlayer(req: Request, res: Response, next: NextFunction) {
    if (!req.session.playerId) {
        res.status(400).send({ error: "Not in a game" });
        return;
    }
    next();
}
