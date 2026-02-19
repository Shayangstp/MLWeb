# MLWeb

MLWeb is a full-stack file-processing app:
- `frontend` (Vite + React)
- `backend` (NestJS + MongoDB + TypeORM runtime)
- `ml_worker` (FastAPI long-running inference simulation)

## Environment Modes

- `./.env.dev`: local development values (localhost URLs)
- `./.env.prod`: docker/container values (service-name URLs)
- `./.env`: default values used by `docker compose` (production-style)

Standardized variables:
- `FRONTEND_PORT`, `BACKEND_PORT`, `ML_WORKER_PORT`
- `BACKEND_URL`, `ML_WORKER_URL`, `VITE_API_BASE_URL`

## Run Dev (No Docker)

Keep these commands (unchanged):

```bash
# terminal 1 - ml worker
uvicorn ml_worker.main:app --host 0.0.0.0 --port 8000

# terminal 2 - backend
cd backend
npm start

# terminal 3 - frontend
cd frontend
npm run dev
```

Dev URLs:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`
- ML worker: `http://localhost:8000`

## Run Prod (Docker Compose)

```bash
docker compose up --build
```

Prod URLs:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`
- ML worker: `http://localhost:8000`

Stop and clean:

```bash
docker compose down -v
```

## Root Developer Commands

A root `Makefile` is included:

```bash
make dev   # start backend + frontend locally (run ml_worker separately)
make prod  # docker compose up --build
make down  # docker compose down -v
make urls  # print service URLs
```

## Networking Notes

- Frontend uses `VITE_API_BASE_URL`.
  - Dev default: `http://localhost:3000/api`
  - Docker default: `/api` (nginx in frontend container proxies to backend service)
- Backend uses `ML_WORKER_URL`.
  - Dev: `http://localhost:8000`
  - Docker: `http://ml-worker:8000`
- Backend CORS is controlled with `CORS_ORIGIN` (supports comma-separated origins).

## End-to-End Smoke Test

1. Open frontend URL and register/login.
2. Upload a file on `/jobs`.
3. Confirm job appears as `queued` -> `processing` -> `succeeded` or `failed`.
