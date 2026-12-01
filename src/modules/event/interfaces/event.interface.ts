interface CreateEventPayload {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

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
  price: string; 
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export type { CreateEventPayload, Event };
