# 🛹 Skate CMS — Skate Class Management System

Production-ready MVP for managing skate classes. Coach-first, session-based, trick-progress tracked.

---

## Architecture

```
Frontend (React)          Backend (Node/Express)       Database (PostgreSQL)
react-router-dom    →     REST API on /api/*     →    Supabase (free tier)
@tanstack/query           JWT Authentication           30 tricks preloaded
zustand auth store        Role-based middleware        Immutable sessions
```

**Roles:** Admin · Coach · Student  
**Core loop:** Coach logs session → Student views progress

---

## Quick Start

### 1. Database Setup (Supabase)

1. Create free project at [supabase.com](https://supabase.com)
2. Run in SQL editor:
   ```sql
   -- Paste contents of backend/src/utils/migrate.sql
   -- Then paste contents of backend/src/utils/seed.sql
   ```
3. Copy your Database URL from Settings → Database → Connection String

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env — add your DATABASE_URL and change JWT_SECRET

npm install
npm run dev
# → Server starts on http://localhost:5000
# → Test: GET http://localhost:5000/health
```

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env
# Edit .env — set REACT_APP_API_URL=http://localhost:5000/api

npm install
npm start
# → Opens http://localhost:3000
```

### 4. Default Login

| Role  | Email                  | Password   |
|-------|------------------------|------------|
| Admin | admin@skatecms.com     | Admin@123  |

> ⚠️ Change admin password immediately after first login.

---

## API Reference

All endpoints require `Authorization: Bearer <token>` except `/auth/login`.

### Auth
| Method | Endpoint           | Description        |
|--------|--------------------|--------------------|
| POST   | /auth/login        | Login (email/phone)|
| POST   | /auth/logout       | Logout             |
| GET    | /auth/me           | Get current user   |
| POST   | /auth/register     | Create user (admin)|

### Core
| Method | Endpoint                         | Access          |
|--------|----------------------------------|-----------------|
| GET    | /batches                         | admin, coach    |
| GET    | /batches/:id                     | admin, coach    |
| POST   | /batches                         | admin           |
| GET    | /students?batchId=               | admin, coach    |
| GET    | /students/:id                    | all (own only)  |
| POST   | /sessions                        | admin, coach    |
| GET    | /sessions?studentId=             | all (own only)  |
| GET    | /sessions/batch/:id/today        | admin, coach    |
| GET    | /tricks                          | all             |

---

## Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Deploy /build folder to Vercel
# Set env var: REACT_APP_API_URL=https://your-backend.railway.app/api
```

### Backend → Railway
1. Connect GitHub repo
2. Set root to `/backend`
3. Add environment variables from `.env.example`
4. Railway auto-deploys on push

### Database → Supabase (free)
- 500MB database included
- Connection pooler included
- Direct Postgres connection string works with `pg`

---

## Security Checklist

- [x] Passwords hashed with bcrypt (12 rounds)
- [x] JWT tokens with expiry
- [x] Role-based middleware on every route
- [x] Input validation on all POST/PUT endpoints
- [x] Rate limiting on login (10 req/15min)
- [x] CORS configured to whitelist only
- [x] Helmet.js for HTTP security headers
- [x] Sessions are immutable (no UPDATE on sessions table)
- [x] Coaches can only access their own batches
- [x] Students can only access their own data

---

## Database Schema

```
users ──────────┐
                │ coach_id
batches ◄───────┘
   │
   │ batch_id
   ▼
students ───────────────────────┐
   │                             │ student_id
   │ student_id                  ▼
   └────────────────────────── sessions ◄── tricks
                                   │
                                   └── Immutable audit trail
```

---

## Phase 2 Roadmap

After validating MVP with real coaches:

1. Push notifications (Firebase Cloud Messaging)
2. PDF progress report export
3. QR code attendance scanner
4. Analytics graphs (recharts)
5. Offline-first mode (IndexedDB sync)
6. Parent login (read-only)
7. Coach voice note remarks
8. Multi-academy support
9. Subscription billing (Stripe)

---

## Migration to Mobile

This project is migration-ready:

```
Web (React) ──► Capacitor wrap ──► iOS + Android
                     OR
             ──► React Native with same API ──► iOS + Android
```

**Zero backend rewrite required.** All logic is in the API.

---

## Testing

```bash
cd backend
npm test               # Run all tests
npm test -- --coverage # With coverage report
```

Tests cover:
- Auth (login, role access, token expiry)
- Session creation (validation, immutability)
- RBAC (coach/student scope enforcement)
- Performance (session save < 10 seconds)

---

## File Structure

```
skate-cms/
├── backend/
│   ├── src/
│   │   ├── controllers/    # authController, batchController, sessionController...
│   │   ├── middleware/     # auth.js (JWT + RBAC), validators.js
│   │   ├── routes/         # index.js (all routes)
│   │   ├── utils/          # db.js, migrate.sql, seed.sql
│   │   └── server.js       # Express entry point
│   ├── tests/              # Jest test suites
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── coach/      # SessionLogForm
│   │   │   └── shared/     # Sidebar, shared UI components
│   │   ├── hooks/          # useAuthStore (Zustand)
│   │   ├── pages/          # LoginPage, CoachDashboard, StudentDashboard, AdminDashboard
│   │   ├── services/       # apiClient, authService, sessionService...
│   │   ├── styles/         # globals.css (design system)
│   │   └── App.jsx         # Router + providers
│   └── package.json
│
└── README.md
```

---

## Design Decisions

**Why immutable sessions?**  
Each save creates a permanent history entry. Coaches cannot edit past records. This ensures accountability and a clean audit trail.

**Why stateless JWT?**  
Simple to scale horizontally. No session store needed. Token includes role for fast RBAC checks.

**Why PostgreSQL over Firebase?**  
SQL views for attendance % and trick progress are far cleaner than Firestore aggregations. Supabase gives Postgres + free tier.

**Session logging under 10 seconds?**  
The form pre-fills today's date, pre-selects batch context, and optimistically updates UI. The API is a single INSERT — fast.

---

Built for real skate coaches. Keep it fast. Keep it simple.
