# mlweb Monorepo

Starter monorepo structure for MLWeb with Docker-based local orchestration.

## Folders

- `backend/` - NestJS API skeleton
- `frontend/` - Vite + React app skeleton
- `ml_worker/` - ML worker service (left unimplemented)
- `.github/workflows/` - CI workflow templates

## Quick start

```bash
cd mlweb
docker compose up --build
```

## Exposed services

- Backend: `http://localhost:3000`
- Frontend: `http://localhost:5173`
- ML Worker: `http://localhost:8000`
- MongoDB: `mongodb://localhost:27017`

## Volumes

- `mongo_data` for MongoDB data
- `uploads` mounted into backend at `/uploads`

This setup includes only project structure, Docker wiring, and basic scripts.
