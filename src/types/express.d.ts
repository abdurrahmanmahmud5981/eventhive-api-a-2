import type { Role } from "../modules/auth/interfaces/auth.interface";

// Shape of the decoded JWT payload that the auth middleware attaches to req.user
export interface AuthUser {
  id: number;
  role: Role;
}

// Express's Request type has no `user` property, so we add it once here.
// After this, `req.user` compiles everywhere under strict mode.
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
