import bcrypt from "bcrypt";
import { AppError } from "../../../utils/AppError";
import type { PublicUser, RegisterPayload } from "../interfaces/auth.interface";
import { authRepository } from "../repositories/auth.repository";

const SALT_ROUNDS = 10;

const registerUser = async (payload: RegisterPayload): Promise<PublicUser> => {
  const { name, email, password, role = "attendee" } = payload;

  const existingUser = await authRepository.findUserByEmail(email);
  if (existingUser) {
    throw new AppError(409, "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  return authRepository.createUser(name, email, hashedPassword, role);
};

export const authService = { registerUser };
