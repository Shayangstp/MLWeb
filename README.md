# MLWeb

A full-stack file-processing application where authenticated users upload files and track ML inference jobs through their lifecycle.

**Stack:** Vite + React · NestJS · MongoDB · FastAPI · Docker Compose

---

## Quickstart

**Prerequisites:** Docker and Docker Compose installed.

```bash
docker compose up --build
```

or

```bash
make prod
```

Then open **http://localhost:8080** in your browser.

| Service     | URL                            |
| ----------- | ------------------------------ |
| Frontend    | http://localhost:8080          |
| Backend API | http://localhost:3000/api      |
| API Docs    | http://localhost:3000/api/docs |
| ML Worker   | http://localhost:8000          |

```bash
docker compose down -v
```

---

## Running Tests

### Backend (NestJS — Jest)

```bash
cd backend
npm ci
npm test           # unit tests + e2e tests
```

### Frontend (React — Vitest)

> Requires **Node.js 20+**

```bash
cd frontend
npm ci
npm test           # unit tests
```

---

## Running Lint

```bash
# backend
cd backend && npm run lint

# frontend
cd frontend && npm run lint
```

---

## Local Development (No Docker)

Requires Node.js 20+, Python 3.11+, and a local MongoDB instance.

```bash
# ML worker
cd ml_worker
pip install fastapi uvicorn
uvicorn main:app --host 0.0.0.0 --port 8000

# Backend
cd backend
cp ../.env.dev .env
npm ci
npm run start:dev

# Frontend
cd frontend
npm ci
npm run dev
```

or

```bash
make dev
```

Dev URLs: frontend `http://localhost:5173` · backend `http://localhost:3000` · ML worker `http://localhost:8000`

---

## Project Structure

```
mlweb/
├── backend/        # NestJS API — auth, file upload, job queue, worker loop
├── frontend/       # React SPA — upload UI, job list with live polling
├── ml_worker/      # FastAPI
├── docker-compose.yml
└── Makefile        # make prod / make dev / make down
```
