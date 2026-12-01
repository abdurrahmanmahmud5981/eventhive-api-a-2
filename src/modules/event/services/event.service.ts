import { AppError } from "../../../utils/AppError";
import type {
  CreateEventPayload,
  Event,
  EventWithOrganizer,
  UpdateEventPayload,
} from "../interfaces/event.interface";
import { eventRepository } from "../repositories/event.repository";

// create event service
const createEvent = async (organizerId: number, payload: CreateEventPayload): Promise<Event> => {
  return eventRepository.createEvent(organizerId, payload);
};

// get all events service (optional search on title/description)
const getAllEvents = async (search?: string): Promise<Event[]> => {
  return eventRepository.findAllEvents(search?.trim() || undefined);
};

// get single event service
const getEventById = async (id: number): Promise<EventWithOrganizer> => {
  const event = await eventRepository.findEventWithOrganizer(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  return event;
};

// update event service
const updateEvent = async (
  id: number,
  userId: number,
  payload: UpdateEventPayload
): Promise<Event> => {
  // 1. Exists? (404)  2. Owner? (403)
  const event = await eventRepository.findEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only update your own events");
  }

  // 3. Seat adjustment: only when total_seats is being changed
  let availableSeats: number | undefined;
  if (payload.total_seats !== undefined) {
    const sold = await eventRepository.getConfirmedTicketsSold(id);
    availableSeats = payload.total_seats - sold;

    if (availableSeats < 0) {
      throw new AppError(400, `total_seats cannot be less than the ${sold} tickets already sold`);
    }
  }

  return eventRepository.updateEvent(id, payload, availableSeats);
};

// delete event service
const deleteEvent = async (id: number, userId: number): Promise<void> => {
  const event = await eventRepository.findEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only delete your own events");
  }

  // Keep booking history: block deletion while confirmed bookings exist
  if (await eventRepository.hasConfirmedBookings(id)) {
    throw new AppError(400, "Cannot delete an event that has confirmed bookings");
  }

  await eventRepository.deleteEvent(id);
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
