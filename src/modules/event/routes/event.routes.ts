import { Router } from "express";
import { auth } from "../../../middleware/auth";
import { validateRequest } from "../../../middleware/validateRequest";
import { eventController } from "../controllers/event.controller";
import { createEventSchema, updateEventSchema } from "../validations/event.validation";

const router = Router();

// Create an event (organizers only)  ->  POST /api/v1/events
router.post("/", auth("organizer"), validateRequest(createEventSchema), eventController.createEvent);

// Get all events, optional ?search=  ->  GET /api/v1/events (public)
router.get("/", eventController.getAllEvents);

// Get a single event with organizer  ->  GET /api/v1/events/:id (public)
router.get("/:id", eventController.getEventById);

// Update own event  ->  PATCH /api/v1/events/:id
router.patch("/:id", auth("organizer"), validateRequest(updateEventSchema), eventController.updateEvent);

// Delete own event  ->  DELETE /api/v1/events/:id
router.delete("/:id", auth("organizer"), eventController.deleteEvent);

export const eventRoutes = router;
