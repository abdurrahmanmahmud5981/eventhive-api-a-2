import { z } from "zod";

const requiredText = (field: string, max: number) =>
  z
    .string({ error: `${field} is required` })
    .trim()
    .min(1, `${field} is required`)
    .max(max, `${field} must be at most ${max} characters`);

export const createEventSchema = z.object({
  title: requiredText("title", 255),
  description: z
    .string({ error: "description is required" })
    .trim()
    .min(1, "description is required"),
  category: requiredText("category", 100),
  // Past dates are allowed: the spec only blocks *booking* a past event
  date: z.iso.datetime({
    offset: true,
    error: "date must be a valid ISO 8601 date-time (e.g. 2026-12-10T10:00:00.000Z)",
  }),
  location: requiredText("location", 255),
  total_seats: z
    .number({ error: "total_seats is required and must be a number" })
    .int("total_seats must be an integer")
    .positive("total_seats must be greater than 0"),
  price: z
    .number({ error: "price is required and must be a number" })
    .min(0, "price must be 0 or greater")
    .max(99999999.99, "price is too large")
    .multipleOf(0.01, "price can have at most 2 decimal places"),
});


export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    error: "At least one field is required to update",
  });
