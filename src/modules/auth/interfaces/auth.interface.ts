type Role = "attendee" | "organizer";

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

interface LoginPayload {
  email: string;
  password: string;
}

// User row as returned to the client (never includes password)
interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
}

// User row including the password hash (used internally for login only)
interface UserWithPassword {
  id: number;
  name: string;
  email: string;
  role: Role;
  password: string;
}

interface LoginResult {
  token: string;
  user: Omit<UserWithPassword, "password">;
}

export type { Role, RegisterPayload, LoginPayload, PublicUser, UserWithPassword, LoginResult };
