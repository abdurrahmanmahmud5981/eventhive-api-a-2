import type { Request, Response } from "express";
import { sendResponse } from "../../../utils/sendResponse";
import { bookingService } from "../services/booking.service";

// create booking
const createBooking = async (req: Request, res: Response) => {
  // attendee_id comes from the verified JWT, never from the request body
  const result = await bookingService.createBooking(req.user!.id, req.body);
  sendResponse(res, 201, "Tickets booked successfully", result);
};

export const bookingController = { createBooking };
