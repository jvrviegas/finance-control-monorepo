.PHONY: help install dev start build test lint format clean docker-build docker-up docker-down docker-logs db-migrate db-revert

# Default target
help:
	@echo "Finance Control Backend - Available Commands"
	@echo ""
	@echo "Development:"
	@echo "  make install       Install dependencies"
	@echo "  make dev           Start development server with hot reload"
	@echo "  make start         Start production server"
	@echo "  make build         Build for production"
	@echo ""
	@echo "Testing & Quality:"
	@echo "  make test          Run unit tests"
	@echo "  make test-watch    Run tests in watch mode"
	@echo "  make test-cov      Run tests with coverage"
	@echo "  make test-e2e      Run end-to-end tests"
	@echo "  make lint          Lint and fix code"
	@echo "  make format        Format code with Prettier"
	@echo ""
	@echo "Database:"
	@echo "  make db-migrate    Run pending migrations"
	@echo "  make db-revert     Revert last migration"
	@echo "  make db-generate   Generate migration (use NAME=MigrationName)"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-build  Build Docker image"
	@echo "  make docker-up     Start all services (backend + PostgreSQL)"
	@echo "  make docker-dev    Start development services with hot reload"
	@echo "  make docker-down   Stop all services"
	@echo "  make docker-logs   View backend logs"
	@echo "  make docker-clean  Remove containers and volumes"
	@echo ""
	@echo "Utilities:"
	@echo "  make clean         Remove build artifacts"

# Development
install:
	npm ci

dev:
	npm run start:dev

start:
	npm run start:prod

build:
	npm run build

# Testing & Quality
test:
	npm test

test-watch:
	npm run test:watch

test-cov:
	npm run test:cov

test-e2e:
	npm run test:e2e

lint:
	npm run lint

format:
	npm run format

# Database
db-migrate:
	npm run migration:run

db-revert:
	npm run migration:revert

db-generate:
	@if [ -z "$(NAME)" ]; then \
		echo "Error: Please provide a migration name with NAME=MigrationName"; \
		exit 1; \
	fi
	npm run migration:generate -- src/migrations/$(NAME)

# Docker (commands run from project root)
docker-build:
	cd .. && docker compose build backend

docker-up:
	cd .. && docker compose up -d

docker-dev:
	cd .. && docker compose --profile dev up -d backend-dev postgres

docker-down:
	cd .. && docker compose down

docker-logs:
	cd .. && docker compose logs -f backend

docker-clean:
	cd .. && docker compose down -v --remove-orphans

# Utilities
clean:
	rm -rf dist coverage node_modules/.cache
