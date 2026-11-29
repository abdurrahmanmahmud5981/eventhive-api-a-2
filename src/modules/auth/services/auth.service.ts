import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../../../config/env";
import { AppError } from "../../../utils/AppError";
import type {
  LoginPayload,
  LoginResult,
  PublicUser,
  RegisterPayload,
} from "../interfaces/auth.interface";
import { authRepository } from "../repositories/auth.repository";

const SALT_ROUNDS = 10;

// register user service
const registerUser = async (payload: RegisterPayload): Promise<PublicUser> => {
  const { name, email, password, role = "attendee" } = payload;

  const existingUser = await authRepository.findUserByEmail(email);
  if (existingUser) {
    throw new AppError(409, "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  
  return authRepository.createUser(name, email, hashedPassword, role);
};


// login user service
const loginUser = async (payload: LoginPayload): Promise<LoginResult> => {
  const { email, password } = payload;

 
  const invalidCredentials = new AppError(401, "Invalid email or password");

  const user = await authRepository.findUserWithPasswordByEmail(email);
  if (!user) {
    throw invalidCredentials;
  }

  const isPasswordMatched = await bcrypt.compare(password, user.password);
  if (!isPasswordMatched) {
    throw invalidCredentials;
  }

  const token = jwt.sign({ id: user.id, role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
};

export const authService = { registerUser, loginUser };
