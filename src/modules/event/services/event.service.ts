import type { CreateEventPayload, Event } from "../interfaces/event.interface";
import { eventRepository } from "../repositories/event.repository";

// create event service
const createEvent = async (organizerId: number, payload: CreateEventPayload): Promise<Event> => {
  return eventRepository.createEvent(organizerId, payload);
};

export const eventService = { createEvent };
