import { pool } from "../../../database/db";
import type {
  CreateEventPayload,
  Event,
  EventWithOrganizer,
  UpdateEventPayload,
} from "../interfaces/event.interface";

const EVENT_COLUMNS = `id, title, description, category, date, location,
  total_seats, available_seats, price, organizer_id, created_at, updated_at`;

// Columns an organizer is allowed to change. Column names in the UPDATE come
// ONLY from this list, never from the request, so they can't be used for SQL injection.
const UPDATABLE_COLUMNS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;

const createEvent = async (organizerId: number, payload: CreateEventPayload): Promise<Event> => {
  const { title, description, category, date, location, total_seats, price } = payload;

  // available_seats starts equal to total_seats ($6 is used for both columns)
  const result = await pool.query<Event>(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING ${EVENT_COLUMNS}`,
    [title, description, category, date, location, total_seats, price, organizerId]
  );
  return result.rows[0]!;
};

const findAllEvents = async (search?: string): Promise<Event[]> => {
  if (!search) {
    const result = await pool.query<Event>(
      `SELECT ${EVENT_COLUMNS} FROM events ORDER BY created_at DESC`
    );
    return result.rows;
  }

  // Escape LIKE wildcards so a search for "50%" matches the literal text "50%"
  const escaped = search.replace(/[\\%_]/g, "\\$&");

  const result = await pool.query<Event>(
    `SELECT ${EVENT_COLUMNS}
     FROM events
     WHERE title ILIKE $1 OR description ILIKE $1
     ORDER BY created_at DESC`,
    [`%${escaped}%`]
  );
  return result.rows;
};

// One JOIN query: event columns + organizer packed into a nested JSON object
const findEventWithOrganizer = async (id: number): Promise<EventWithOrganizer | null> => {
  const result = await pool.query<EventWithOrganizer>(
    `SELECT
       e.id, e.title, e.description, e.category, e.date, e.location,
       e.total_seats, e.available_seats, e.price, e.organizer_id,
       json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS organizer,
       e.created_at, e.updated_at
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
};

const findEventById = async (id: number): Promise<Event | null> => {
  const result = await pool.query<Event>(
    `SELECT ${EVENT_COLUMNS} FROM events WHERE id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
};

// Total confirmed tickets sold for an event (0 if none)
const getConfirmedTicketsSold = async (eventId: number): Promise<number> => {
  const result = await pool.query<{ sold: number }>(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );
  return result.rows[0]!.sold;
};

const hasConfirmedBookings = async (eventId: number): Promise<boolean> => {
  const result = await pool.query(
    `SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
    [eventId]
  );
  return (result.rowCount ?? 0) > 0;
};

const updateEvent = async (
  id: number,
  payload: UpdateEventPayload,
  availableSeats?: number
): Promise<Event> => {
  const setClauses: string[] = [];
  const values: unknown[] = [];


  for (const column of UPDATABLE_COLUMNS) {
    const value = payload[column];
    if (value !== undefined) {
      values.push(value);
      setClauses.push(`${column} = $${values.length}`);
    }
  }

  if (availableSeats !== undefined) {
    values.push(availableSeats);
    setClauses.push(`available_seats = $${values.length}`);
  }

  setClauses.push("updated_at = NOW()");

  values.push(id);
  const result = await pool.query<Event>(
    `UPDATE events
     SET ${setClauses.join(", ")}
     WHERE id = $${values.length}
     RETURNING ${EVENT_COLUMNS}`,
    values
  );
  return result.rows[0]!;
};

// Cancelled bookings of this event are removed automatically (ON DELETE CASCADE)
const deleteEvent = async (id: number): Promise<void> => {
  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);
};

export const eventRepository = {
  createEvent,
  findAllEvents,
  findEventWithOrganizer,
  findEventById,
  getConfirmedTicketsSold,
  hasConfirmedBookings,
  updateEvent,
  deleteEvent,
};
