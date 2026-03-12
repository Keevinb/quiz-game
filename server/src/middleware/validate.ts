import { z } from "zod";
import type { Request, Response, NextFunction } from "express";

/**
 * Factory for Express middleware that validates `req.body` using a Zod schema.
 *
 * @returns Middleware that sends a 400 response when validation fails.
 */
export function validateBody(schema: z.ZodType) {
    return (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            res.status(400).send({ error: result.error.issues[0]!.message });
            return;
        }
        req.body = result.data;
        next();
    };
}
