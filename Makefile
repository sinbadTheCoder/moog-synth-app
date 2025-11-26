.PHONY: help dev backend frontend synth test test-backend test-frontend test-e2e check coverage clean

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-20s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

dev: ## Start all services (backend + frontend)
	@echo "Starting backend and frontend..."
	@make -j2 backend frontend

backend: synth ## Start all backend services

synth: ## Start synth-server
	@echo "Starting synth-server..."
	@cd cmd/synth-server && go run .

frontend: ## Start frontend dev server with hot reload
	@echo "Starting frontend..."
	@npm run dev

test: ## Run all tests (backend + frontend + E2E)
	@make test-backend
	@make test-frontend
	@make test-e2e

test-backend: ## Run Go backend tests
	@echo "Running backend tests..."
	@go test ./... -v

test-frontend: ## Run Vitest frontend tests
	@echo "Running frontend tests..."
	@npm run test

test-e2e: ## Run Playwright E2E tests (non-blocking output)
	@echo "Running E2E tests..."
	@npx playwright test 2>&1 | head -100

check: ## Run TypeScript type checking
	@echo "Running type check..."
	@npm run check

coverage: ## Generate test coverage reports
	@echo "Generating backend coverage..."
	@go test ./... -coverprofile=coverage.out
	@go tool cover -html=coverage.out -o coverage.html
	@echo "Generating frontend coverage..."
	@npm run test -- --coverage

clean: ## Clean build artifacts
	@echo "Cleaning..."
	@rm -rf .svelte-kit build node_modules/.vite
	@rm -f cmd/synth-server/synth-server
	@rm -f coverage.out coverage.html
