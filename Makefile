.PHONY: up down test clean help

# Start all services with docker-compose
up:
	docker compose up --build

# Stop and remove containers
down:
	docker compose down

# Run backend tests (placeholder - implement when tests are added)
test:
	cd backend && npm test

# Clean data directory (removes credentials.json and keys.json)
clean:
	rm -rf data/credentials.json data/keys.json
	@echo "Data files cleaned. Restarting with empty data..."

# Show help message
help:
	@echo "Available commands:"
	@echo "  make up      - Start all services with docker-compose"
	@echo "  make down    - Stop and remove containers"
	@echo "  make test    - Run backend tests"
	@echo "  make clean   - Remove data files (credentials.json, keys.json)"
	@echo "  make help    - Show this help message"

