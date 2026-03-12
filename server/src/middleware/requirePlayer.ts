import type { Request, Response, NextFunction } from "express";

/**
 * Express middleware that ensures the current session is associated with a player.
 *
 * @remarks
 * Sends a 400 response with an error message if the user has not joined a game.
 */
export function requirePlayer(req: Request, res: Response, next: NextFunction) {
    if (!req.session.playerId) {
        res.status(400).send({ error: "Not in a game" });
        return;
    }
    next();
}
