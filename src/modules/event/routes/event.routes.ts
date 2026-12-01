import { Router } from "express";
import { auth } from "../../../middleware/auth";
import { validateRequest } from "../../../middleware/validateRequest";
import { eventController } from "../controllers/event.controller";
import { createEventSchema } from "../validations/event.validation";

const router = Router();

// Create an event (organizers only)  ->  POST /api/v1/events
router.post(
  "/",
  auth("organizer"),
  validateRequest(createEventSchema),
  eventController.createEvent
);

export const eventRoutes = router;
