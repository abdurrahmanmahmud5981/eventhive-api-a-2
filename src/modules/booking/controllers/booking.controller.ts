import type { Request, Response } from "express";
import { parseId } from "../../../utils/parseId";
import { sendResponse } from "../../../utils/sendResponse";
import { bookingService } from "../services/booking.service";

// create booking
const createBooking = async (req: Request, res: Response) => {
  // attendee_id comes from the verified JWT, never from the request body
  const result = await bookingService.createBooking(req.user!.id, req.body);
  sendResponse(res, 201, "Tickets booked successfully", result);
};

// get logged-in user's bookings
const getMyBookings = async (req: Request, res: Response) => {
  const result = await bookingService.getMyBookings(req.user!.id);
  sendResponse(res, 200, "Bookings retrieved successfully", result);
};

// cancel own booking
const cancelBooking = async (req: Request, res: Response) => {
  const result = await bookingService.cancelBooking(parseId(req.params.id), req.user!.id);
  sendResponse(res, 200, "Booking cancelled successfully", result);
};

export const bookingController = { createBooking, getMyBookings, cancelBooking };
