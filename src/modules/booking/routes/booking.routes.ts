import { Router } from "express";
import { auth } from "../../../middleware/auth";
import { validateRequest } from "../../../middleware/validateRequest";
import { bookingController } from "../controllers/booking.controller";
import { createBookingSchema } from "../validations/booking.validation";

const router = Router();

// Book event tickets (attendee or organizer)  ->  POST /api/v1/bookings
router.post(
  "/",
  auth("attendee", "organizer"),
  validateRequest(createBookingSchema),
  bookingController.createBooking
);

export const bookingRoutes = router;
