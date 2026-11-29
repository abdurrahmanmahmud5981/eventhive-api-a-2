import { pool } from "../../../database/db";
import type { PublicUser, Role, UserWithPassword } from "../interfaces/auth.interface";

const findUserByEmail = async (email: string): Promise<{ id: number } | null> => {
  const result = await pool.query<{ id: number }>(
    `SELECT id FROM users WHERE email = $1`,
    [email]
  );
  return result.rows[0] ?? null;
};

const createUser = async (
  name: string,
  email: string,
  hashedPassword: string,
  role: Role
): Promise<PublicUser> => {
  const result = await pool.query<PublicUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role]
  );
  return result.rows[0]!;
};

const findUserWithPasswordByEmail = async (email: string): Promise<UserWithPassword | null> => {
  const result = await pool.query<UserWithPassword>(
    `SELECT id, name, email, role, password FROM users WHERE email = $1`,
    [email]
  );
  return result.rows[0] ?? null;
};

export const authRepository = { findUserByEmail, createUser, findUserWithPasswordByEmail };
