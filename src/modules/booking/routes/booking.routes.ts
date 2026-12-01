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

// Get the logged-in user's bookings  ->  GET /api/v1/bookings
router.get("/", auth(), bookingController.getMyBookings);

// Cancel own booking  ->  PATCH /api/v1/bookings/:id/cancel
router.patch("/:id/cancel", auth(), bookingController.cancelBooking);

export const bookingRoutes = router;
