# Backend (NestJS + MongoDB + TypeORM)

This backend provides:
- JWT auth (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`)
- Job upload/list/detail (`/api/jobs/upload`, `/api/jobs`, `/api/jobs/:id`)
- Worker loop (1s interval) with global lock and queued job processing
- Swagger docs at `/api/docs`

## 1) Run locally (without Docker)

### Prerequisites
- Node.js 20+
- MongoDB running locally (or remote URI)

### Setup
```bash
cd backend
cp .env.example .env
npm install
```

Adjust `.env` for local dev, for example:
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/mlweb
ML_WORKER_URL=http://localhost:8000
UPLOADS_DIR=./uploads
JWT_SECRET=local-dev-secret
JWT_EXPIRES_IN=7d
WORKER_ENABLED=true
WORKER_GLOBAL_LOCK_MS=5000
WORKER_JOB_LOCK_MS=60000
```

Run:
```bash
npm run start:dev
```

## 2) Swagger
- Open `http://localhost:3000/api/docs`
- Use `POST /api/auth/register` or `POST /api/auth/login`
- Copy `accessToken`
- Click `Authorize` in Swagger and paste `Bearer <token>`
- Test protected `/api/jobs/*` endpoints

## 3) Postman quick test

1. Register
- `POST http://localhost:3000/api/auth/register`
- Body JSON:
```json
{
  "username": "alice123",
  "password": "Password123"
}
```

2. Login
- `POST http://localhost:3000/api/auth/login`
- Copy `accessToken`

3. Upload job
- `POST http://localhost:3000/api/jobs/upload`
- Authorization: Bearer token
- Body: `form-data`
- Key: `file` (type `File`)

4. List your jobs
- `GET http://localhost:3000/api/jobs`
- Authorization: Bearer token

5. Get one job
- `GET http://localhost:3000/api/jobs/{jobId}`
- Authorization: Bearer token

## 4) Run tests
```bash
npm test
```

Tests use:
- `mongodb-memory-server` for isolated MongoDB
- `nock` to mock ML worker HTTP calls

## 5) Lint and build
```bash
npm run lint
npm run build
```

## 6) Migrations (migrate-mongo)
Run from `backend/`:

```bash
npm run db:migrate:status
npm run db:migrate:up
npm run db:migrate:down
```

Create a new migration:

```bash
npm run db:migrate:create -- <migration-name>
```

Docker Compose (service name `backend`, DB host `mongo`):

```bash
docker compose run --rm backend npm run db:migrate:status
docker compose run --rm backend npm run db:migrate:up
docker compose run --rm backend npm run db:migrate:down
```
