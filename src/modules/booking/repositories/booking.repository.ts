import { pool } from "../../../database/db";
import type { Booking, BookingStatus, UserBooking } from "../interfaces/booking.interface";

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

// Give cancelled seats back to the event
const incrementAvailableSeats = async (eventId: number, tickets: number): Promise<void> => {
  await pool.query(
    `UPDATE events
     SET available_seats = available_seats + $1,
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

// Flat row from the JOIN below, before it is reshaped
interface UserBookingRow {
  id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  event_id: number;
  event_title: string;
  event_date: Date;
  event_location: string;
}

// A user's bookings, newest first, each with a nested event summary.
// Event columns are selected flat and nested in TypeScript, so `date` keeps
// the same ISO format ("...000Z") as everywhere else in the API.
const findBookingsByAttendee = async (attendeeId: number): Promise<UserBooking[]> => {
  const result = await pool.query<UserBookingRow>(
    `SELECT
       b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
       e.id AS event_id, e.title AS event_title, e.date AS event_date, e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId]
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const findBookingById = async (id: number): Promise<Booking | null> => {
  const result = await pool.query<Booking>(
    `SELECT ${BOOKING_COLUMNS} FROM bookings WHERE id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
};

const cancelBooking = async (id: number): Promise<Booking> => {
  const result = await pool.query<Booking>(
    `UPDATE bookings
     SET status = 'cancelled',
         updated_at = NOW()
     WHERE id = $1
     RETURNING ${BOOKING_COLUMNS}`,
    [id]
  );
  return result.rows[0]!;
};

export const bookingRepository = {
  decrementAvailableSeats,
  incrementAvailableSeats,
  createBooking,
  findBookingsByAttendee,
  findBookingById,
  cancelBooking,
};
