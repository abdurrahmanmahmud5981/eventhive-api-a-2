import { AppError } from "../../../utils/AppError";
import { eventRepository } from "../../event/repositories/event.repository";
import type { Booking, CreateBookingPayload, UserBooking } from "../interfaces/booking.interface";
import { bookingRepository } from "../repositories/booking.repository";

// create booking service (steps follow the spec's business rules 1–6)
const createBooking = async (userId: number, payload: CreateBookingPayload): Promise<Booking> => {
  const { event_id, tickets_booked } = payload;

  // 1. Event must exist
  const event = await eventRepository.findEventById(event_id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  // 2. Organizers cannot book their own events
  if (event.organizer_id === userId) {
    throw new AppError(403, "Organizers cannot book tickets for their own events");
  }

  // 3. Event date must not have passed
  if (new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(400, "Cannot book tickets for an event that has already passed");
  }

  // 4. Enough seats must be available
  if (event.available_seats < tickets_booked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  // 5. total_price = price * tickets  (price comes from pg as a string like "1500.00")
  const totalPrice = (Number(event.price) * tickets_booked).toFixed(2);

  // 6. Decrement seats, then insert the booking (status defaults to 'confirmed')
  await bookingRepository.decrementAvailableSeats(event_id, tickets_booked);
  return bookingRepository.createBooking(event_id, userId, tickets_booked, totalPrice);
};

// get user bookings service (only the logged-in user's bookings)
const getMyBookings = async (userId: number): Promise<UserBooking[]> => {
  return bookingRepository.findBookingsByAttendee(userId);
};

// cancel booking service (steps follow the spec's business rules 1–4)
const cancelBooking = async (bookingId: number, userId: number): Promise<Booking> => {
  // 1. Booking must exist (404), and belong to the user (403)
  const booking = await bookingRepository.findBookingById(bookingId);
  if (!booking) {
    throw new AppError(404, "Booking not found");
  }
  if (booking.attendee_id !== userId) {
    throw new AppError(403, "You can only cancel your own bookings");
  }

  // 2. Can't cancel twice
  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  // 3. Can't cancel after the event has started
  const event = await eventRepository.findEventById(booking.event_id);
  if (event && new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(400, "Cannot cancel a booking after the event has started");
  }

  // 4. Mark as cancelled, then give the seats back to the event
  const cancelled = await bookingRepository.cancelBooking(bookingId);
  await bookingRepository.incrementAvailableSeats(booking.event_id, booking.tickets_booked);
  return cancelled;
};

export const bookingService = { createBooking, getMyBookings, cancelBooking };
