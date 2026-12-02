# 🎉 EventHive API

A REST API for an event and ticket booking platform. Organizers create and manage events. Attendees browse and search events, book tickets and cancel their bookings. Every event keeps a live count of its available seats.

## 🔗 Links

| | |
| :--- | :--- |
| **Live API** | `https://eventhive-api-st0h.onrender.com` |
| **GitHub Repository** | https://github.com/abdurrahmanmahmud5981/eventhive-api-a-2 |
| **Interview Video** | `https://drive.google.com/drive/folders/1j05-fYgjtZG8c6xH9RjInPgv8dBkufnC?usp=sharing` |

---

## 🛠️ Tech Stack

| Technology | Usage |
| :--- | :--- |
| **Node.js** (24.x LTS) | Runtime |
| **TypeScript** | Strict mode (`strict: true`) |
| **Express 5** | HTTP server and routing |
| **PostgreSQL** | Database, accessed with the native `pg` driver (`Pool`). Raw SQL only, no ORM. |
| **bcrypt** | Password hashing (10 salt rounds) |
| **jsonwebtoken** | JWT authentication |
| **Zod** | Request validation |
| **tsup** | Production build |

---

## ✨ Features

- **Two roles:** `attendee` and `organizer`, with role checks done in middleware
- **JWT authentication:** accepts both `Authorization: Bearer <token>` and `Authorization: <token>`
- **Event management:** organizers create, update and delete their own events
- **Search:** case-insensitive search on event title and description
- **Seat tracking:** booking takes seats away from an event, cancelling gives them back, and changing `total_seats` recalculates the seats still available
- **Automatic pricing:** `total_price = tickets_booked × event.price`
- **SQL injection safe:** every query is parameterized (`$1, $2, ...`)
- **Database constraints:** `CHECK`, `UNIQUE`, `NOT NULL` and foreign keys back up the application checks
- **Centralized error handling:** one error middleware with a custom `AppError` class. Stack traces and raw SQL errors are never sent to the client.

---

## 📂 Project Structure

```text
src/
├── app.ts                    # Express app, middleware and routes
├── server.ts                 # Creates the tables, then starts the server
├── config/
│   └── env.ts                # Loads and validates environment variables
├── database/
│   ├── db.ts                 # pg Pool
│   ├── db-table.ts           # CREATE TABLE queries
│   └── index.ts              # initDB()
├── middleware/
│   ├── auth.ts               # JWT check + role check (sets req.user)
│   ├── validateRequest.ts    # Zod validation
│   └── globalErrorHandler.ts # 404 handler + central error handler
├── types/
│   └── express.d.ts          # Adds `user` to Express's Request type
├── utils/
│   ├── AppError.ts
│   ├── parseId.ts
│   └── sendResponse.ts
└── modules/
    ├── auth/                 # Each module has:
    ├── event/                #   routes → controllers → services → repositories
    └── booking/              #   plus interfaces/ and validations/
```

Each request goes through **route → controller → service → repository**:

- **Controllers** read the request and send the response.
- **Services** hold the business rules.
- **Repositories** run the SQL.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 24.x (22.x also works)
- A PostgreSQL database (local, or hosted on NeonDB, Supabase or Aiven)

### 1. Clone and install

```bash
git clone https://github.com/abdurrahmanmahmud5981/eventhive-api-a-2.git
cd eventhive-api-a-2
npm install
```

### 2. Set up environment variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

```env
DATABASE_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
JWT_SECRET=<your_long_random_secret>
JWT_EXPIRES_IN=7d
PORT=5000
```

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key used to sign tokens |
| `JWT_EXPIRES_IN` | How long a token stays valid, e.g. `7d` |
| `PORT` | Port for the server (Render sets this automatically) |

### 3. Run

```bash
npm run dev          # development, restarts on file changes
```

```bash
npm run build        # build for production (outputs dist/server.js)
npm start            # run the production build
```

```bash
npm run type-check   # check TypeScript types
```

There is no separate migration step. The `users`, `events` and `bookings` tables are created automatically (`CREATE TABLE IF NOT EXISTS`) when the server starts.

---

## 🗄️ Database Schema

**users**

| Column | Type | Rules |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary key |
| `name` | `VARCHAR(100)` | Required |
| `email` | `VARCHAR(255)` | Required, unique |
| `password` | `TEXT` | Required, bcrypt hash, never returned |
| `role` | `VARCHAR(20)` | `attendee` (default) or `organizer` |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | Set automatically |

**events**

| Column | Type | Rules |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary key |
| `title`, `category`, `location` | `VARCHAR` | Required |
| `description` | `TEXT` | Required |
| `date` | `TIMESTAMPTZ` | Required |
| `total_seats` | `INTEGER` | Required, `> 0` |
| `available_seats` | `INTEGER` | Required, `0 ≤ available_seats ≤ total_seats` |
| `price` | `NUMERIC(10,2)` | Required, `≥ 0` |
| `organizer_id` | `INTEGER` | Foreign key → `users.id` |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | Set automatically |

**bookings**

| Column | Type | Rules |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary key |
| `event_id` | `INTEGER` | Foreign key → `events.id` (`ON DELETE CASCADE`) |
| `attendee_id` | `INTEGER` | Foreign key → `users.id` |
| `tickets_booked` | `INTEGER` | Required, `> 0` |
| `total_price` | `NUMERIC(10,2)` | Required, `≥ 0` |
| `status` | `VARCHAR(20)` | `confirmed` (default) or `cancelled` |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | Set automatically |

---

## 🔐 Authentication

1. Sign up with `POST /api/v1/auth/signup`.
2. Log in with `POST /api/v1/auth/login` to get a JWT. Its payload is `{ "id": <user id>, "role": "<role>" }`.
3. Send the token in the `Authorization` header of every protected request. Both forms work:

```http
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

| Problem | Status |
| :--- | :--- |
| Token missing, malformed, expired or invalid | `401` |
| Valid token, but the role is not allowed | `403` |

For endpoints with an `:id`, the API first checks that the resource exists (`404`), then checks ownership (`403`).

---

## 📦 Response Format

**Success**

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Validation error (400)**

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

**Other errors** (business rules, auth, not found)

```json
{
  "success": false,
  "message": "Insufficient available seats for this event"
}
```

---

## 🌐 API Endpoints

Base URL: `https://eventhive-api-st0h.onrender.com/api/v1`

| # | Method | Endpoint | Access |
| :-: | :--- | :--- | :--- |
| 1 | `POST` | `/auth/signup` | Public |
| 2 | `POST` | `/auth/login` | Public |
| 3 | `POST` | `/events` | Organizer |
| 4 | `GET` | `/events` | Public |
| 5 | `GET` | `/events/:id` | Public |
| 6 | `PATCH` | `/events/:id` | Organizer (owner) |
| 7 | `DELETE` | `/events/:id` | Organizer (owner) |
| 8 | `POST` | `/bookings` | Attendee or Organizer |
| 9 | `GET` | `/bookings` | Any logged-in user |
| 10 | `PATCH` | `/bookings/:id/cancel` | Booking owner |

---

### 🔹 Authentication

#### 1. User Registration

`POST /api/v1/auth/signup` · **Public**

`role` is optional and defaults to `attendee`. Only `attendee` and `organizer` are accepted.

**Request body**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

| Field | Rules |
| :--- | :--- |
| `name` | Required, 1–100 characters |
| `email` | Required, valid email |
| `password` | Required, at least 6 characters |
| `role` | Optional, `attendee` or `organizer` |

**Response `201 Created`**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

**Errors:** `400` validation failure · `409` email already registered

---

#### 2. User Login

`POST /api/v1/auth/login` · **Public**

**Request body**

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

**Errors:** `400` validation failure · `401` `"Invalid email or password"`

The same message is returned whether the email is unknown or the password is wrong, so the response doesn't reveal which emails are registered.

---

### 🔹 Events

#### 3. Create Event

`POST /api/v1/events` · **Organizer only** · Requires `Authorization` header

**Request body**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

| Field | Rules |
| :--- | :--- |
| `title` | Required, 1–255 characters |
| `description` | Required |
| `category` | Required, 1–100 characters |
| `date` | Required, ISO 8601 date-time, e.g. `2026-12-10T10:00:00.000Z` |
| `location` | Required, 1–255 characters |
| `total_seats` | Required, integer greater than 0 |
| `price` | Required, number ≥ 0, at most 2 decimal places |

`organizer_id` is taken from the JWT, never from the request body. `available_seats` starts equal to `total_seats`.

**Response `201 Created`**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Errors:** `400` validation failure · `401` missing or invalid token · `403` caller is not an organizer

---

#### 4. Get All Events

`GET /api/v1/events` · **Public**

| Query parameter | Description |
| :--- | :--- |
| `search` *(optional)* | Case-insensitive partial match (`ILIKE`) on `title` or `description` |

Results are ordered newest first (`created_at DESC`).

```http
GET /api/v1/events
GET /api/v1/events?search=TypeScript
```

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

If nothing matches, the response is `200` with `"data": []`.

---

#### 5. Get Single Event

`GET /api/v1/events/:id` · **Public**

Returns the event together with its organizer's public details.

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Errors:** `400` invalid id · `404` event not found

---

#### 6. Update Event

`PATCH /api/v1/events/:id` · **Organizer who created the event** · Requires `Authorization` header

Send at least one of these fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`. Only the fields you send are changed. The same validation rules as Create Event apply.

**Request body**

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

**Seat adjustment**

- If `total_seats` is sent, `available_seats` becomes `new total_seats − confirmed tickets sold`.
- If the new total is lower than the tickets already sold, the request is rejected with `400`.
- If `total_seats` is not sent, `available_seats` stays the same.

*Example:* an event has 50 seats and 10 confirmed tickets sold. Updating `total_seats` to 60 gives `available_seats = 50`.

Changing `price` only affects future bookings. Existing bookings keep their original `total_price`.

**Response `200 OK`** *(no tickets sold yet)*

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Errors:** `400` validation failure / empty body / `total_seats` below tickets sold · `401` · `403` not the owner · `404` event not found

---

#### 7. Delete Event

`DELETE /api/v1/events/:id` · **Organizer who created the event** · Requires `Authorization` header

An event with any `confirmed` booking cannot be deleted. This keeps the booking history. If the event only has `cancelled` bookings, it is deleted and those bookings are removed with it (cascade delete).

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Errors:** `400` `"Cannot delete an event that has confirmed bookings"` · `401` · `403` not the owner · `404` event not found

---

### 🔹 Bookings

#### 8. Book Event Tickets

`POST /api/v1/bookings` · **Attendee or Organizer** · Requires `Authorization` header

**Request body**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

| Field | Rules |
| :--- | :--- |
| `event_id` | Required, positive integer |
| `tickets_booked` | Required, integer, at least 1 |

**Business rules** (checked in this order)

1. The event must exist → otherwise `404`
2. Organizers cannot book their own events → `403`
3. The event date must not have passed → `400`
4. `available_seats` must be ≥ `tickets_booked` → otherwise `400` `"Insufficient available seats for this event"`
5. `total_price = event.price × tickets_booked`
6. The event's `available_seats` goes down by `tickets_booked`, and the booking is saved as `confirmed`

**Response `201 Created`**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Errors:** `400` validation failure / insufficient seats / event already passed · `401` · `403` organizer booking own event · `404` event not found

---

#### 9. Get User Bookings

`GET /api/v1/bookings` · **Any logged-in user** · Requires `Authorization` header

Returns only the logged-in user's bookings, newest first, each with a short summary of its event.

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

If the user has no bookings, the response is `200` with `"data": []`.

**Errors:** `401` missing or invalid token

---

#### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` · **The user who made the booking** · Requires `Authorization` header

**Business rules** (checked in this order)

1. The booking must exist → otherwise `404`. It must belong to the logged-in user → otherwise `403`.
2. The booking must not already be cancelled → otherwise `409`
3. The event must not have started yet → otherwise `400`
4. The booking's status becomes `cancelled`, and its `tickets_booked` are added back to the event's `available_seats`

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Errors:** `400` invalid id / event already started · `401` · `403` booking belongs to another user · `404` booking not found · `409` already cancelled

---

## 🚦 HTTP Status Codes

| Code | Meaning |
| :--- | :--- |
| `200` | Successful `GET`, `PATCH` or `DELETE` |
| `201` | Resource created (`POST`) |
| `400` | Validation failure, invalid id, insufficient seats, event already passed, `total_seats` below tickets sold, or deleting an event that has confirmed bookings |
| `401` | Missing, invalid or expired token, or wrong login credentials |
| `403` | Role not allowed, organizer booking their own event, or changing another user's event or booking |
| `404` | Event, booking or route not found |
| `409` | Email already registered, or booking already cancelled |
| `500` | Unexpected server error |

---

## ☁️ Deployment

The API is deployed on **Render**. The database is hosted on **NeonDB**.

| Render setting | Value |
| :--- | :--- |
| Build command | `npm install && npm run build` |
| Start command | `npm start` |
| Environment variables | `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` |

Render provides `PORT` itself. The tables are created on the first start.
