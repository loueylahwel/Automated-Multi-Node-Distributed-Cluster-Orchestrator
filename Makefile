# Makefile for Linux/WSL2
# Windows users: use setup.ps1 instead

.PHONY: up down build seed logs restart clean

up:
	docker-compose up -d

down:
	docker-compose down

build:
	docker-compose build --parallel

seed:
	docker-compose exec backend python /app/../scripts/seed.py

logs:
	docker-compose logs -f backend celery-worker

restart:
	docker-compose restart backend celery-worker

clean:
	docker-compose down -v --remove-orphans

migrate:
	docker-compose exec backend alembic upgrade head

shell-backend:
	docker-compose exec backend bash

shell-db:
	docker-compose exec postgres psql -U orchestrator -d orchestrator

status:
	docker-compose ps

hadoop-up:
	docker-compose --profile hadoop up -d

hadoop-down:
	docker-compose --profile hadoop stop hadoop-master hadoop-worker-1 hadoop-worker-2
