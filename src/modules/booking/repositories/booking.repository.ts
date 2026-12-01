import { pool } from "../../../database/db";
import type { Booking } from "../interfaces/booking.interface";

const BOOKING_COLUMNS = `id, event_id, attendee_id, tickets_booked, total_price,
  status, created_at, updated_at`;

// Take the booked seats away from the event
const decrementAvailableSeats = async (eventId: number, tickets: number): Promise<void> => {
  await pool.query(
    `UPDATE events
     SET available_seats = available_seats - $1,
         updated_at = NOW()
     WHERE id = $2`,
    [tickets, eventId]
  );
};

// status is left out, so the column default ('confirmed') is used
const createBooking = async (
  eventId: number,
  attendeeId: number,
  ticketsBooked: number,
  totalPrice: string
): Promise<Booking> => {
  const result = await pool.query<Booking>(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
     VALUES ($1, $2, $3, $4)
     RETURNING ${BOOKING_COLUMNS}`,
    [eventId, attendeeId, ticketsBooked, totalPrice]
  );
  return result.rows[0]!;
};

export const bookingRepository = { decrementAvailableSeats, createBooking };
