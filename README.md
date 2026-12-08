# MediSlot Clinic Appointment Booking System

Full-stack clinic appointment booking application built for **ITUE301 Practicals (Tasks 1–5)** using a **Vite + React** frontend (`/frontend`) and an **Express + MongoDB** REST API (`/backend`).

---

## 1. Project Structure

```text
.
├── frontend/                   # Vite + React 18 SPA
│   ├── src/
│   │   ├── components/         # NavBar, ProtectedRoute, AppointmentCard
│   │   ├── context/            # AuthContext (JWT + user state)
│   │   ├── pages/              # LoginPage, BookAppointmentPage, MyAppointmentsPage, DoctorPanel
│   │   ├── api.js              # Fetch wrapper targeting VITE_API_URL
│   │   └── App.jsx             # Routes + React.lazy code splitting for DoctorPanel
│   ├── .env.example
│   └── package.json
├── backend/                    # Express + Mongoose API
│   ├── config/                 # db.js (MongoDB connection)
│   ├── events/                 # appointmentEvents.js (EventEmitter)
│   ├── listeners/              # reminderListener.js (async 2s reminder listener)
│   ├── middleware/             # authGuard, authorize, requestLogger, validateAppointment
│   ├── models/                 # User, Doctor, Appointment
│   ├── routes/                 # authRoutes, doctorRoutes (node-cache), appointmentRoutes
│   ├── scripts/                # seed.js (3 doctors + doctor@medislot.test login)
│   ├── utils/                  # asyncHandler.js
│   ├── .env.example
│   ├── constants.js
│   ├── server.js
│   └── package.json
├── .env.example                # Combined environment variable reference
├── .gitignore
└── README.md
```

---

## 2. Prerequisites & Run Steps

### Prerequisites

- **Node.js** 20+ and **npm**
- **MongoDB** (local service or MongoDB Atlas connection string)
- **Postman** or **Thunder Client** (optional, for API testing)

### Step 1: Clone & Install Dependencies

```bash
git clone https://github.com/Yash-Senjaliya12/itue301-exam-24it088-A2.git
cd itue301-exam-24it088-A2

cd backend
npm install

cd ../frontend
npm install
```

### Step 2: Configure Environment Variables

1. Copy `backend/.env.example` to `backend/.env` and set your MongoDB URI and JWT secret:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace-with-a-long-random-secret
```

2. Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

> See the root [`.env.example`](.env.example) for a combined reference of all variables. Never commit `.env` files.

### Step 3: Seed Initial Data

From the `backend` directory:

```bash
cd backend
npm run seed
```

This seeds 3 doctors (including 1 unavailable doctor) and creates the demo doctor account:
- **Email:** `doctor@medislot.test`
- **Password:** `Doctor@123`

> Public registration (`POST /api/v1/auth/register`) always assigns the `patient` role and ignores any client-supplied role.

### Step 4: Start Backend and Frontend

Open two terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend SPA (`http://localhost:5173`):**

```bash
cd frontend
npm run dev
```

### Step 5: Verify Practical Workflows

1. Open `http://localhost:5173`, register a patient account, and sign in.
2. Open **Book appointment**: unavailable doctors are disabled, and switching doctor or visit type (`in-person` vs `video` at 20% discount) updates the payable fee.
3. Submit a future booking: the server validates the slot, computes the fee, prevents clashes, emits `appointment-booked` (triggering the async 2s `[REMINDER]` listener after the HTTP response finishes), and returns `appointmentNo`.
4. Open **My appointments**: filter by status and visit type, or cancel a booked appointment (card updates directly from the `PATCH` response).
5. Sign out, sign in as `doctor@medislot.test` / `Doctor@123`, and visit **Doctor panel** (`/doctor`) to observe on-demand loading of the lazy `DoctorPanel` chunk.

---

## 3. API Endpoints & Richardson Maturity Model

Base URL: `http://localhost:5000/api/v1` (Health check at `GET /health`)

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/health` | Public | API health check |
| `POST` | `/api/v1/auth/register` | Public | Register patient account (`201`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate and issue 1h JWT (`200` / `401`) |
| `GET` | `/api/v1/doctors` | Public (cached 60s) | List doctors with `X-Cache: HIT \| MISS` |
| `PATCH` | `/api/v1/doctors/:id` | Doctor (`Bearer` + role) | Toggle `isAvailable` and invalidate doctor cache |
| `POST` | `/api/v1/appointments` | Patient (`Bearer` + role) | Book appointment (`201` / `409` on slot clash) |
| `GET` | `/api/v1/appointments/my` | Patient (`Bearer` + role) | List signed-in patient's appointments |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Authenticated owner | Cancel a `booked` appointment (`403` if not owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor (`Bearer` + role) | Advance status one step (`booked` → `checked-in` → `in-consultation` → `completed`) |

### Richardson Maturity Model Level: **Level 2 (HTTP Verbs + Resource URIs + Status Codes)**

- **Level 0 (POX / RPC):** Not used — the API does not funnel all operations through a single endpoint with `POST`.
- **Level 1 (Resources):** Achieved — distinct resource URIs are exposed (`/api/v1/doctors`, `/api/v1/doctors/:id`, `/api/v1/appointments`, `/api/v1/appointments/my`).
- **Level 2 (HTTP Verbs & Status Codes):** **Achieved** — operations map semantically to HTTP methods (`GET` for reads, `POST` for creation, `PATCH` for partial updates/state transitions) and return accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), along with cache headers (`X-Cache`).
- **Level 3 (HATEOAS):** Not implemented — JSON responses do not embed `_links` hypermedia controls for dynamic state transitions, keeping the API at **Level 2**.

---

## 4. Lazy-Loading Bundle-Size Table

Measured with `npm run build` (Vite `6.4.6`) in `frontend/`:

| Build Configuration | Main Entry JS Bundle | Main JS (gzip) | Lazy `DoctorPanel` Chunk | CSS Bundle | Modules Transformed |
|---|---:|---:|---:|---:|---:|
| **Before lazy loading** (static `DoctorPanel` import) | `175.05 kB` (`index-qUxwTiJn.js`) | `57.07 kB` | *None (inlined in main bundle)* | `3.00 kB` | 40 |
| **After lazy loading** (`React.lazy` + `Suspense`) | `175.98 kB` (`index-DhwxKWCD.js`) | `57.52 kB` | `0.48 kB` (`DoctorPanel-2CgaS11H.js`, `0.29 kB` gzip) | `3.00 kB` | 41 |

**Analysis:** Splitting `DoctorPanel` with `React.lazy(() => import('./pages/DoctorPanel'))` extracts the doctor-only route into an isolated async chunk (`DoctorPanel-2CgaS11H.js`, `0.48 kB`) that is never downloaded when patients visit `/`, `/book`, or `/my-appointments` and is fetched on demand only when `/doctor` is opened. The `+0.93 kB` difference on the entry bundle comes from Vite's one-time dynamic-import / `modulepreload` runtime helper, which pays off as route components grow.

---

## 5. Cache Timing Table (`GET /api/v1/doctors`)

Measured against the running Express API (`node-cache` configured with `stdTTL: 60`, `checkperiod: 15`) and MongoDB, invalidating the cache before each `MISS` via `PATCH /api/v1/doctors/:id`:

| Cache State (`X-Cache`) | Request 1 | Request 2 | Request 3 | Average |
|---|---:|---:|---:|---:|
| **`MISS`** (MongoDB read + cache populate) | `45.40 ms` | `31.69 ms` | `41.94 ms` | **`39.68 ms`** |
| **`HIT`** (In-memory `node-cache` read) | `8.70 ms` | `6.68 ms` | `10.73 ms` | **`8.70 ms`** |

**Interpretation:** Cache `HIT` responses are **~4.56× faster** (`8.70 ms` vs `39.68 ms` average) because `node-cache` serves the serialized doctor list directly from process memory and avoids MongoDB query execution and database round-trips. After `PATCH /api/v1/doctors/:id`, `doctorCache.del('doctors:all')` immediately invalidates the stale entry, causing the next `GET /api/v1/doctors` to return `X-Cache: MISS` and refresh the 60-second TTL cache.

---

## 6. Event-Driven Asynchronous Reminder

On `POST /api/v1/appointments`, `appointmentRoutes.js` emits `appointment-booked` via `events/appointmentEvents.js` instead of awaiting reminder delivery inline. The listener in `listeners/reminderListener.js` logs `[REMINDER] start`, waits `2000 ms`, and logs `[REMINDER] done` asynchronously—allowing the HTTP `201` response to complete immediately (~tens of ms) while the 2-second side effect finishes in the background.

---

## 7. Scaling Analysis (Horizontal Scaling to 3 Backend Instances)

Running 3 load-balanced instances of `/backend` behind a reverse proxy introduces four architectural bottlenecks in the current single-process design:

1. **Process-Local Cache (`node-cache`) → Shared Redis + Pub/Sub Invalidation**
   - *Problem:* Each instance maintains its own isolated `NodeCache` in RAM. When Instance A handles `PATCH /api/v1/doctors/:id` and calls `doctorCache.del('doctors:all')`, Instances B and C continue serving stale doctor availability for up to `60s`.
   - *Fix:* Replace `node-cache` with a centralized **Redis** cache (`GET`/`SET` with `EX 60` and `DEL` on mutation), optionally paired with Redis Pub/Sub if keeping a short L1 in-memory cache.

2. **In-Process `EventEmitter` → Durable Message Queue / Broker**
   - *Problem:* `appointmentEvents` only notifies listeners in the exact Node.js process that handled `POST /api/v1/appointments`. Reminders are lost if that instance crashes or restarts during the 2-second delay, and work cannot be distributed across worker instances.
   - *Fix:* Publish `appointment-booked` jobs to a durable queue such as **BullMQ (Redis)** or **RabbitMQ**, processed by decoupled background worker instances with retries and dead-letter handling.

3. **Non-Atomic Booking Clash Check → Database Transaction / Unique Slot-Lock Index**
   - *Problem:* `Appointment.findOne(...)` followed by `Appointment.create(...)` is a read-then-write race condition. Under concurrent requests across 3 instances, two patients can pass the `findOne` check simultaneously and double-book the same `{ doctorId, date, timeSlot }`.
   - *Fix:* Enforce slot uniqueness atomically in MongoDB using a **partial unique compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status: { $ne: 'cancelled' }` (or a separate `SlotLock` collection with a unique key removed on cancellation inside a MongoDB multi-document transaction).

4. **Stateless API Instances & Rate Limiting**
   - *Current strength:* Authentication already uses stateless **JWTs** (`jsonwebtoken`), so any of the 3 instances can verify `Authorization: Bearer <token>` without sticky sessions.
   - *Production addition:* Place shared rate limiting (e.g., `express-rate-limit` backed by Redis) at the API gateway/load balancer and configure `app.set('trust proxy', 1)` for accurate client IP logging.
