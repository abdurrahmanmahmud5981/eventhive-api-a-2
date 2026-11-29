import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be at most 100 characters"),
  email: z
    .email({ error: "A valid email is required" })
    .trim()
    .max(255, "Email must be at most 255 characters"),
  password: z
    .string({ error: "Password is required" })
    .min(6, "Password must be at least 6 characters"),
  role: z
    .enum(["attendee", "organizer"], { error: "Role must be either attendee or organizer" })
    .optional(),
});

export const loginSchema = z.object({
  email: z.email({ error: "A valid email is required" }).trim(),
  // No length rule here: login only checks the password against the stored hash
  password: z.string({ error: "Password is required" }).min(1, "Password is required"),
});
