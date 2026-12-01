import { pool } from "../../../database/db";
import type { CreateEventPayload, Event } from "../interfaces/event.interface";

const EVENT_COLUMNS = `id, title, description, category, date, location,
  total_seats, available_seats, price, organizer_id, created_at, updated_at`;

const createEvent = async (organizerId: number, payload: CreateEventPayload): Promise<Event> => {
  const { title, description, category, date, location, total_seats, price } = payload;

  
  const result = await pool.query<Event>(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING ${EVENT_COLUMNS}`,
    [title, description, category, date, location, total_seats, price, organizerId]
  );
  return result.rows[0]!;
};

export const eventRepository = { createEvent };
