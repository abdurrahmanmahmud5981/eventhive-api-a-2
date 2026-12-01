import type { Request, Response } from "express";
import { parseId } from "../../../utils/parseId";
import { sendResponse } from "../../../utils/sendResponse";
import { eventService } from "../services/event.service";

// create event
const createEvent = async (req: Request, res: Response) => {
  // organizer_id comes from the verified JWT, never from the request body
  const result = await eventService.createEvent(req.user!.id, req.body);
  sendResponse(res, 201, "Event created successfully", result);
};

// get all events (?search=...)
const getAllEvents = async (req: Request, res: Response) => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const result = await eventService.getAllEvents(search);
  sendResponse(res, 200, "Events retrieved successfully", result);
};

// get single event
const getEventById = async (req: Request, res: Response) => {
  const result = await eventService.getEventById(parseId(req.params.id));
  sendResponse(res, 200, "Event retrieved successfully", result);
};

// update event
const updateEvent = async (req: Request, res: Response) => {
  const result = await eventService.updateEvent(parseId(req.params.id), req.user!.id, req.body);
  sendResponse(res, 200, "Event updated successfully", result);
};

// delete event
const deleteEvent = async (req: Request, res: Response) => {
  await eventService.deleteEvent(parseId(req.params.id), req.user!.id);
  sendResponse(res, 200, "Event deleted successfully", null);
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
