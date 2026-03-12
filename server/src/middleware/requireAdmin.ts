import type { Request, Response, NextFunction } from "express";

/**
 * Express middleware that ensures the current session belongs to an admin user.
 *
 * @remarks
 * Sends a 401 response with an error message if the user is not logged in as admin.
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
    if (!req.session.admin) {
        res.status(401).send({ error: "Unauthorized" });
        return;
    }
    next();
}
