.PHONY: all dev build lint test analyze clean install help dev-worker deploy db-generate db-migrate db-migrate-prod db-studio

all: help

help:
	@echo "Usage: make <target>"
	@echo ""
	@echo "  UI"
	@echo "    dev           Start Next.js dev server"
	@echo "    build         Build Next.js for production"
	@echo "    lint          Run ESLint"
	@echo "    test          Run vitest"
	@echo "    analyze       Build with bundle analyzer"
	@echo ""
	@echo "  Backend (Cloudflare Worker)"
	@echo "    dev-worker    Start wrangler dev server"
	@echo "    deploy        Deploy worker to Cloudflare"
	@echo "    db-generate   Generate Drizzle migrations"
	@echo "    db-migrate    Apply D1 migrations locally"
	@echo "    db-migrate-prod  Apply D1 migrations to production"
	@echo "    db-studio     Open Drizzle Studio"
	@echo ""
	@echo "  General"
	@echo "    install       Install dependencies (all workspaces)"

dev:
	cd ui && npm run dev

build:
	cd ui && npm run build

lint:
	cd ui && npm run lint

test:
	cd ui && npm run test

analyze:
	cd ui && npm run analyze

dev-worker:
	cd backend && npm run dev

deploy:
	cd backend && npm run deploy

db-generate:
	cd backend && npm run db:generate

db-migrate:
	cd backend && npm run db:migrate

db-migrate-prod:
	cd backend && npm run db:migrate:prod

db-studio:
	cd backend && npm run db:studio

install:
	cd ui && npm install
	cd backend && npm install
