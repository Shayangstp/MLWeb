# MLWeb Design System

## 1. System Overview

MLWeb is designed as an asynchronous, fault-tolerant processing pipeline:

- **Frontend** handles user interaction (auth, upload, job visibility).
- **Backend** is the source of truth for identity, job state, and orchestration.
- **ML Worker** executes heavy processing independently.
- **MongoDB** stores durable job and auth state.

This split isolates concerns:

- UI remains responsive.
- API enforces access control and state transitions.
- Worker logic can evolve independently from API and UI.

## 2. Architectural Boundaries

### Frontend

- Uses **relative `/api`** URLs only.
- Uses **Axios** for transport and **React Query** for server-state lifecycle (fetch/cache/refetch/poll).
- Uses route protection and cookie-backed token session.
- Treats backend as authoritative state; local state is view-oriented only.

### Backend

- NestJS modules: `auth`, `jobs`, `worker`, `database`.
- DTO validation at boundaries (`class-validator`) to reject malformed input early.
- JWT guard provides endpoint-level identity context.
- TypeORM entities represent collections and indexes.

### Worker

- Runs as an internal scheduler loop.
- Owns queue consumption semantics and state transitions.
- Performs external ML call and writes results back.

## 3. Data Model and Index Strategy

### users

- Unique index on `username` guarantees idempotent identity keying.
- Passwords are stored as bcrypt hashes only.

### jobs

- `(userId, createdAt desc)` optimizes user dashboard history reads.
- `(status, createdAt)` optimizes queue scanning by status and age.
- `(lockUntil)` supports stale-lock detection and recovery workflows.

### worker_locks

- Single logical global lock key controls worker critical section.

## 4. Authentication and Session Model

- Register/login endpoints return JWT + user payload.
- Frontend stores JWT in cookie and injects `Authorization: Bearer <token>` for `/api` requests.
- `/api/auth/me` is used as verification endpoint for token validity and identity sync.
- Protected UI routes depend on token presence; API guard enforces actual access.

## 5. Job Processing State Machine

### States

- `queued`: ready for worker claim.
- `processing`: actively handled by a worker with job lock token + timeout.
- `succeeded`: terminal success.
- `failed`: terminal failure after max retries.

### Transition Mechanics

1. Worker acquires **global lock** (atomic conditional update on expiry).
2. Worker atomically claims exactly one queued job (`queued -> processing`).
3. Worker calls ML service.
4. On success: mark `succeeded` and clear lock fields.
5. On failure:

- if attempts remain: revert to `queued` with `lastError`.
- else: mark `failed`.

6. Worker releases global lock.

### Recovery Path

- On service startup, stale processing jobs (`lockUntil < now`) are moved back to `queued` with recovery message.
- Prevents indefinite stuck jobs from crashes or restarts.

## 6. Concurrency and Safety Guarantees

- **Atomic lock acquisition** prevents multiple workers entering the queue critical section simultaneously.
- **Atomic single-job claim** prevents duplicate processing of same queued item.
- **Lock token checks** on completion updates ensure a stale worker cannot overwrite a newer owner’s state.
- **Attempts + maxAttempts** bound retry loops and enforce deterministic terminal behavior.

## 7. Error Handling Model

- Validation errors return structured 4xx responses.
- Auth failures return unauthorized/forbidden based on context.
- Worker errors are persisted in `lastError` for diagnosability.
- Upload failures and external ML call failures do not crash process; they produce explicit state outcomes.

## 8. Frontend Interaction Pattern

- Login/register mutate auth state and navigate to `/jobs`.
- Jobs page:
- uploads file via multipart
- fetches jobs list
- polls every 3 seconds for near-real-time status
- shows status/attempt/error metadata
- Logout clears auth cookies and route context.

## 9. Local and CI Quality Gates

### Backend

- `npm run lint`
- `npm run test` (e2e with `mongodb-memory-server` and mocked ML worker)

### Frontend

- `npm run lint`
- `npm run build`

### CI

- Runs on push and pull request.
- Uses Node 20.
- Caches npm dependencies per package lockfile.
- Fails immediately on any failed job/step.

## 10. Review Checklist

- Endpoint contracts match frontend client usage (`/api/auth/*`, `/api/jobs/*`).
- Every protected backend route is guarded and owner-checked.
- Queue transitions are valid and terminal states are reachable.
- Lock expiry and stale recovery paths are deterministic.
- Indexes align with query patterns.
- Frontend never hardcodes absolute backend URLs in dev flow.
- CI reflects required lint/test/build gates.

## ML worker

# Run ml-worker locally in a Docker container

docker build -t ml-worker ./ml_worker
pip install fastapi uvicorn
docker run -d -p 8000:8000 --name ml-worker ml-worker
uvicorn ml_worker.main:app --host 0.0.0.0 --port 8000

<!-- check npm registry -->

docker run --rm node:20-alpine sh -c "npm view typescript version"
