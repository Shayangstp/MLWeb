SHELL := /bin/bash

.PHONY: dev prod down urls

dev:
	@echo "Starting backend and frontend locally (ml_worker run separately)."
	@echo "Run ml_worker separately: uvicorn ml_worker.main:app --host 0.0.0.0 --port 8000"
	(cd backend && npm start) & \
	(cd frontend && npm run dev) & \
	wait

prod:
	docker compose up --build

down:
	docker compose down -v

urls:
	@echo "Frontend: http://localhost:$${FRONTEND_PORT:-5173}"
	@echo "Backend:  http://localhost:$${BACKEND_PORT:-3000}"
	@echo "ML worker:http://localhost:$${ML_WORKER_PORT:-8000}"
