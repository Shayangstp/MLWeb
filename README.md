# MLWeb

MLWeb is a monorepo for file-based ML processing with three services:
- `frontend` (Vite + React) for auth, uploads, and job tracking
- `backend` (NestJS + TypeORM + MongoDB) for auth, jobs, and worker orchestration
- `ml_worker` for model-processing execution

## Run with Docker Compose

```bash
docker compose up --build
```

Services:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`
- ML Worker: `http://localhost:8000`
- MongoDB: `mongodb://localhost:27017`

## Frontend `/api` Proxy

In development, frontend API calls use relative `/api` paths. Vite proxies `/api` to `http://backend:3000` inside Docker network (`frontend/vite.config.ts`).

## Environment Variables

Backend (`backend/.env`):
- `PORT`
- `MONGO_URI`
- `ML_WORKER_URL`
- `UPLOADS_DIR`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `WORKER_ENABLED`
- `WORKER_GLOBAL_LOCK_MS`
- `WORKER_JOB_LOCK_MS`

Frontend:
- Frontend uses relative `/api` and does not require API base env var in Docker dev mode.

## Job Lifecycle and Global Lock

Job states:
- `queued` -> `processing` -> `succeeded` or `failed`

Worker loop (every 1 second):
1. Acquire global lock in `worker_locks` when previous lock is expired.
2. Atomically claim one `queued` job and mark it `processing`.
3. Call ML worker `/process` with job payload.
4. Mark job `succeeded`, or requeue/`failed` based on attempts.
5. Release global lock.

On backend startup, stale `processing` jobs with expired lock are recovered to `queued`.

## Lint and Tests

Backend:
```bash
cd backend
npm ci
npm run lint
npm run test
```

Frontend:
```bash
cd frontend
npm ci
npm run lint
npm run build
```
