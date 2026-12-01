interface CreateEventPayload {
  title: string;
  description: string;
  category: string;
  date: string; // ISO 8601, e.g. "2026-12-10T10:00:00.000Z"
  location: string;
  total_seats: number;
  price: number;
}

// Every field optional, but the validation requires at least one
type UpdateEventPayload = Partial<CreateEventPayload>;

// Event row as returned to the client
interface Event {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string; // pg returns NUMERIC as string, e.g. "1500.00"
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

// Single event response includes the organizer's public details
interface EventWithOrganizer extends Event {
  organizer: {
    id: number;
    name: string;
    email: string;
  };
}

export type { CreateEventPayload, UpdateEventPayload, Event, EventWithOrganizer };
