import { AppError } from "./AppError";

// Largest value a PostgreSQL INTEGER / SERIAL column can hold.
// Bigger ids would make Postgres throw an "out of range" error (-> 500).
const MAX_INT = 2147483647;

// Converts a route param like "12" to a positive integer, or throws 400.
export const parseId = (value: unknown): number => {
  const id = Number(value);
  if (typeof value !== "string" || !Number.isInteger(id) || id <= 0 || id > MAX_INT) {
    throw new AppError(400, "Invalid id");
  }
  return id;
};
