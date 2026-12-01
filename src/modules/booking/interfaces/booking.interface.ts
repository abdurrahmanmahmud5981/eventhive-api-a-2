type BookingStatus = "confirmed" | "cancelled";

interface CreateBookingPayload {
  event_id: number;
  tickets_booked: number;
}

// Booking row as returned to the client
interface Booking {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string; // pg returns NUMERIC as string, e.g. "3000.00"
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
}

// One item of GET /api/v1/bookings (booking + nested event summary)
interface UserBooking {
  id: number;
  event: {
    id: number;
    title: string;
    date: Date;
    location: string;
  };
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
}

export type { BookingStatus, CreateBookingPayload, Booking, UserBooking };
