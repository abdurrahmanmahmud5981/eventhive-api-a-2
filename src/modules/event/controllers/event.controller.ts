import type { Request, Response } from "express";
import { sendResponse } from "../../../utils/sendResponse";
import { eventService } from "../services/event.service";

// create event
const createEvent = async (req: Request, res: Response) => {
  // organizer_id comes from the verified JWT, never from the request body
  const result = await eventService.createEvent(req.user!.id, req.body);
  sendResponse(res, 201, "Event created successfully", result);
};

export const eventController = { createEvent };
