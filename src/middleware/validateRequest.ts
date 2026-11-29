import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

// Validates req.body against a Zod schema and replaces it with the parsed (clean) value.
// On failure, the ZodError goes to the global error handler, which returns 400.
export const validateRequest =
  (schema: ZodType) =>
  (req: Request, _res: Response, next: NextFunction) => {
    req.body = schema.parse(req.body ?? {});
    next();
  };
