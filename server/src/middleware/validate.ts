import { z } from "zod";
import type { Request, Response, NextFunction } from "express";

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
