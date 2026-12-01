import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import type { Role } from "../modules/auth/interfaces/auth.interface";
import { AppError } from "../utils/AppError";

const ROLES: Role[] = ["attendee", "organizer"];

/**
 * Verifies the JWT and attaches { id, role } to req.user.
 *
 *   auth()                         -> any logged-in user
 *   auth("organizer")              -> organizers only
 *   auth("attendee", "organizer")  -> either role
 *
 * Missing / malformed / expired / invalid token -> 401
 * Valid token but role not allowed              -> 403
 */
export const auth =
  (...allowedRoles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new AppError(401, "Unauthorized: token is missing");
    }

    // Accept both "Bearer <token>" and plain "<token>"
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!token) {
      throw new AppError(401, "Unauthorized: token is missing");
    }

    let decoded: string | jwt.JwtPayload;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
    } catch {
      // Covers expired, bad signature and malformed tokens
      throw new AppError(401, "Unauthorized: invalid or expired token");
    }

    // Make sure the payload really has the shape we signed at login
    if (
      typeof decoded !== "object" ||
      typeof decoded.id !== "number" ||
      !ROLES.includes(decoded.role)
    ) {
      throw new AppError(401, "Unauthorized: invalid token payload");
    }

    req.user = { id: decoded.id, role: decoded.role as Role };

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden: you do not have permission to perform this action");
    }

    next();
  };
