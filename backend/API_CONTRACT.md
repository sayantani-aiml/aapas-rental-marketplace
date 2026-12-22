# AAPAS Rental Marketplace — Backend API Contract

Base URL (local): `http://localhost:5000`

## Conventions

- **Content-Type**: `application/json`
- **Authentication**: Protected endpoints require the HTTP header:
  ```
  Authorization: Bearer <jwt_token>
  ```
- **CORS**: Allowed origins are read from comma-separated `FRONTEND_URL` (defaults to `http://localhost:3000` and `http://localhost:5173` when unset).
- **Error Format**: All errors return clean JSON:
  ```json
  { "error": "Human-readable error message" }
  ```
- **Common Global Errors**:
  - `400` Malformed JSON body → `{ "error": "Invalid JSON payload" }`
  - `401` Missing/invalid JWT → `{ "error": "Unauthorized" }`
  - `403` Disallowed CORS origin → `{ "error": "Origin not allowed by CORS" }`
  - `404` Unknown route → `{ "error": "Route not found" }`
  - `404` Prisma record not found (`P2025`) → `{ "error": "Record not found" }`
  - `409` Prisma unique constraint (`P2002`) → `{ "error": "A record with this <field> already exists" }`
  - `500` Unhandled server error → `{ "error": "Internal server error" }`

---

## Health

### `GET /api/health`
- **Auth**: None
- **Success (`200`)**:
  ```json
  { "status": "ok" }
  ```

---

## Authentication (`/api/auth`)

### `POST /api/auth/register`
- **Auth**: None
- **Request Body** (all fields required; password min 6 characters):
  ```json
  {
    "name": "Arjun Chatterjee",
    "email": "arjun@example.com",
    "password": "password123",
    "collegeOrArea": "Jadavpur University, Jadavpur",
    "phone": "+91 98300 11223"
  }
  ```
- **Success (`201`)**:
  ```json
  {
    "token": "<jwt_token>",
    "user": {
      "id": 1,
      "name": "Arjun Chatterjee",
      "email": "arjun@example.com",
      "collegeOrArea": "Jadavpur University, Jadavpur",
      "phone": "+91 98300 11223",
      "createdAt": "2026-12-22T05:30:00.000Z"
    }
  }
  ```
- **Errors**:
  - `400` Missing/invalid fields or password shorter than 6 characters
  - `409` Email is already registered

---

### `POST /api/auth/login`
- **Auth**: None
- **Request Body**:
  ```json
  {
    "email": "arjun@example.com",
    "password": "password123"
  }
  ```
- **Success (`200`)**:
  ```json
  {
    "token": "<jwt_token>",
    "user": {
      "id": 1,
      "name": "Arjun Chatterjee",
      "email": "arjun@example.com",
      "collegeOrArea": "Jadavpur University, Jadavpur",
      "phone": "+91 98300 11223",
      "createdAt": "2026-12-22T05:30:00.000Z"
    }
  }
  ```
- **Errors**:
  - `400` Missing `email` or `password`
  - `401` Invalid email or password

---

### `GET /api/auth/me`
- **Auth**: Required (`Authorization: Bearer <token>`)
- **Success (`200`)**:
  ```json
  {
    "user": {
      "id": 1,
      "name": "Arjun Chatterjee",
      "email": "arjun@example.com",
      "collegeOrArea": "Jadavpur University, Jadavpur",
      "phone": "+91 98300 11223",
      "createdAt": "2026-12-22T05:30:00.000Z"
    }
  }
  ```
- **Errors**:
  - `401` Unauthorized
  - `404` User not found

---

## Listings (`/api/listings`)

### `GET /api/listings`
Returns all available listings (`isAvailable = true`), ordered newest first.

- **Auth**: None
- **Optional Query Params**:
  - `category` — case-insensitive exact match (e.g., `?category=Cameras`)
  - `area` — case-insensitive exact match (e.g., `?area=Jadavpur`)
  - `search` — case-insensitive substring match on `title` or `description` (e.g., `?search=dslr`)
- **Success (`200`)**:
  ```json
  [
    {
      "id": 1,
      "ownerId": 1,
      "title": "Canon EOS 1500D DSLR Camera",
      "description": "24.1MP DSLR with 18-55mm kit lens, battery, charger, and carry bag.",
      "category": "Cameras",
      "dailyRate": 450,
      "securityDeposit": 2000,
      "area": "Jadavpur",
      "imageUrl": "https://placehold.co/600x400?text=Canon+EOS+1500D",
      "isAvailable": true,
      "createdAt": "2026-12-22T05:30:00.000Z",
      "owner": {
        "id": 1,
        "name": "Arjun Chatterjee",
        "collegeOrArea": "Jadavpur University, Jadavpur"
      }
    }
  ]
  ```

---

### `GET /api/listings/:id`
Returns full details for a single listing, including owner phone number.

- **Auth**: None
- **Success (`200`)**:
  ```json
  {
    "id": 1,
    "ownerId": 1,
    "title": "Canon EOS 1500D DSLR Camera",
    "description": "24.1MP DSLR with 18-55mm kit lens, battery, charger, and carry bag.",
    "category": "Cameras",
    "dailyRate": 450,
    "securityDeposit": 2000,
    "area": "Jadavpur",
    "imageUrl": "https://placehold.co/600x400?text=Canon+EOS+1500D",
    "isAvailable": true,
    "createdAt": "2026-12-22T05:30:00.000Z",
    "owner": {
      "id": 1,
      "name": "Arjun Chatterjee",
      "collegeOrArea": "Jadavpur University, Jadavpur",
      "phone": "+91 98300 11223"
    }
  }
  ```
- **Errors**:
  - `400` Invalid listing id
  - `404` Listing not found

---

### `POST /api/listings`
Creates a new listing owned by the authenticated user (`ownerId = req.user.id`).

- **Auth**: Required (`Authorization: Bearer <token>`)
- **Request Body** (all fields required; `dailyRate > 0`, `securityDeposit >= 0`):
  ```json
  {
    "title": "Yamaha F280 Acoustic Guitar",
    "description": "Full-size acoustic guitar with padded gig bag and two picks.",
    "category": "Musical Instruments",
    "dailyRate": 200,
    "securityDeposit": 1200,
    "area": "South Kolkata",
    "imageUrl": "https://placehold.co/600x400?text=Yamaha+F280+Guitar"
  }
  ```
- **Success (`201`)**:
  ```json
  {
    "id": 4,
    "ownerId": 1,
    "title": "Yamaha F280 Acoustic Guitar",
    "description": "Full-size acoustic guitar with padded gig bag and two picks.",
    "category": "Musical Instruments",
    "dailyRate": 200,
    "securityDeposit": 1200,
    "area": "South Kolkata",
    "imageUrl": "https://placehold.co/600x400?text=Yamaha+F280+Guitar",
    "isAvailable": true,
    "createdAt": "2026-12-22T05:35:00.000Z",
    "owner": {
      "id": 1,
      "name": "Arjun Chatterjee",
      "collegeOrArea": "Jadavpur University, Jadavpur"
    }
  }
  ```
- **Errors**:
  - `400` Validation error
  - `401` Unauthorized

---

### `PATCH /api/listings/:id`
Partially updates a listing owned by the authenticated user.

- **Auth**: Required (`Authorization: Bearer <token>`) — **Owner only**
- **Request Body** (provide one or more allowed fields):
  ```json
  {
    "dailyRate": 180,
    "isAvailable": false
  }
  ```
  Allowed fields: `title`, `description`, `category`, `dailyRate`, `securityDeposit`, `area`, `imageUrl`, `isAvailable`.
- **Success (`200`)**: Returns the updated listing object (same shape as `POST /api/listings`).
- **Errors**:
  - `400` Invalid id, invalid field values, or no valid fields provided
  - `401` Unauthorized
  - `403` Forbidden (caller does not own listing)
  - `404` Listing not found

---

### `DELETE /api/listings/:id`
Deletes a listing owned by the authenticated user.

- **Auth**: Required (`Authorization: Bearer <token>`) — **Owner only**
- **Success (`200`)**:
  ```json
  { "message": "Listing deleted" }
  ```
- **Errors**:
  - `400` Invalid listing id
  - `401` Unauthorized
  - `403` Forbidden (caller does not own listing)
  - `404` Listing not found

---

## Bookings (`/api/bookings`)

All booking endpoints require authentication.

### Booking Status Transitions

| Role | Allowed Transitions |
| --- | --- |
| **Owner** (`listing.ownerId === req.user.id`) | `PENDING → APPROVED`, `PENDING → REJECTED`, `APPROVED → ACTIVE`, `ACTIVE → RETURNED` |
| **Borrower** (`booking.borrowerId === req.user.id`) | `PENDING → CANCELLED` |

Overlap rule: `existing.startDate < newEndDate && existing.endDate > newStartDate` checked against `APPROVED` and `ACTIVE` bookings for the same listing.

---

### `POST /api/bookings`
Creates a booking request with `status = "PENDING"` and backend-calculated `totalPrice`:
`Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) * listing.dailyRate`.

- **Auth**: Required (`Authorization: Bearer <token>`)
- **Request Body**:
  ```json
  {
    "listingId": 1,
    "startDate": "2026-12-25T00:00:00.000Z",
    "endDate": "2026-12-28T00:00:00.000Z"
  }
  ```
- **Success (`201`)**:
  ```json
  {
    "id": 1,
    "listingId": 1,
    "borrowerId": 2,
    "startDate": "2026-12-25T00:00:00.000Z",
    "endDate": "2026-12-28T00:00:00.000Z",
    "totalPrice": 1350,
    "status": "PENDING",
    "createdAt": "2026-12-22T05:40:00.000Z",
    "listing": {
      "id": 1,
      "ownerId": 1,
      "title": "Canon EOS 1500D DSLR Camera",
      "description": "24.1MP DSLR with 18-55mm kit lens, battery, charger, and carry bag.",
      "category": "Cameras",
      "dailyRate": 450,
      "securityDeposit": 2000,
      "area": "Jadavpur",
      "imageUrl": "https://placehold.co/600x400?text=Canon+EOS+1500D",
      "isAvailable": true,
      "createdAt": "2026-12-22T05:30:00.000Z",
      "owner": {
        "id": 1,
        "name": "Arjun Chatterjee",
        "collegeOrArea": "Jadavpur University, Jadavpur",
        "phone": "+91 98300 11223"
      }
    },
    "borrower": {
      "id": 2,
      "name": "Ananya Sen",
      "collegeOrArea": "Techno India, Salt Lake Sector V",
      "phone": "+91 98301 44556"
    }
  }
  ```
- **Errors**:
  - `400` Invalid `listingId`/dates, `endDate <= startDate`, listing unavailable, or booking own listing
  - `401` Unauthorized
  - `404` Listing not found
  - `409` `{ "error": "Dates overlap with an existing booking" }`

---

### `PATCH /api/bookings/:id/status`
Transitions a booking's status according to the role-based state machine. When moving `PENDING → APPROVED`, the overlap check is re-run against other `APPROVED`/`ACTIVE` bookings for the same listing.

- **Auth**: Required (`Authorization: Bearer <token>`) — **Owner or Borrower (per transition table)**
- **Request Body**:
  ```json
  {
    "status": "APPROVED"
  }
  ```
- **Success (`200`)**: Returns the updated booking object (same shape as `POST /api/bookings`).
- **Errors**:
  - `400` Invalid booking id, unknown status, or invalid state transition
  - `401` Unauthorized
  - `403` Caller is not authorized for this booking or transition
  - `404` Booking not found
  - `409` `{ "error": "Dates overlap with an existing booking" }`

---

### `GET /api/bookings/mine`
Returns the authenticated user's borrowing and lending bookings, each ordered newest first.

- **Auth**: Required (`Authorization: Bearer <token>`)
- **Success (`200`)**:
  ```json
  {
    "borrowing": [
      {
        "id": 1,
        "listingId": 1,
        "borrowerId": 2,
        "startDate": "2026-12-25T00:00:00.000Z",
        "endDate": "2026-12-28T00:00:00.000Z",
        "totalPrice": 1350,
        "status": "APPROVED",
        "createdAt": "2026-12-22T05:40:00.000Z",
        "listing": {
          "id": 1,
          "ownerId": 1,
          "title": "Canon EOS 1500D DSLR Camera",
          "description": "24.1MP DSLR with 18-55mm kit lens, battery, charger, and carry bag.",
          "category": "Cameras",
          "dailyRate": 450,
          "securityDeposit": 2000,
          "area": "Jadavpur",
          "imageUrl": "https://placehold.co/600x400?text=Canon+EOS+1500D",
          "isAvailable": true,
          "createdAt": "2026-12-22T05:30:00.000Z",
          "owner": {
            "id": 1,
            "name": "Arjun Chatterjee",
            "collegeOrArea": "Jadavpur University, Jadavpur",
            "phone": "+91 98300 11223"
          }
        }
      }
    ],
    "lending": [
      {
        "id": 2,
        "listingId": 2,
        "borrowerId": 3,
        "startDate": "2026-12-26T00:00:00.000Z",
        "endDate": "2026-12-27T00:00:00.000Z",
        "totalPrice": 120,
        "status": "PENDING",
        "createdAt": "2026-12-22T05:45:00.000Z",
        "listing": {
          "id": 2,
          "ownerId": 2,
          "title": "Digitek 67-inch Professional Tripod",
          "description": "Lightweight aluminium tripod with 3-way head and mobile holder.",
          "category": "Photography",
          "dailyRate": 120,
          "securityDeposit": 500,
          "area": "Salt Lake",
          "imageUrl": "https://placehold.co/600x400?text=Digitek+Tripod",
          "isAvailable": true,
          "createdAt": "2026-12-22T05:30:00.000Z"
        },
        "borrower": {
          "id": 3,
          "name": "Rohan Banerjee",
          "collegeOrArea": "IIEST Shibpur, Howrah",
          "phone": "+91 98302 77889"
        }
      }
    ]
  }
  ```
- **Errors**:
  - `401` Unauthorized
