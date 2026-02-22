import type { Request, Response, NextFunction } from "express";

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
    if (!req.session.admin) {
        res.status(403).send({ error: "Unauthorized" });
        return;
    }
    next();
}
