.PHONY: build up down restart logs ps clean db-reset db-migrate db-generate prisma studio

build:
	docker-compose build

up:
	docker-compose up -d
	@echo "Waiting for services to be ready..."
	@sleep 5
	@docker-compose ps

down:
	docker-compose down

restart:
	docker-compose restart

logs:
	docker-compose logs -f

logs-backend:
	docker-compose logs -f backend

logs-frontend:
	docker-compose logs -f frontend

ps:
	docker-compose ps

clean:
	docker-compose down -v
	docker system prune -f

db-reset:
	docker-compose exec backend npx prisma migrate reset --force

db-migrate:
	docker-compose exec backend npx prisma migrate dev

db-generate:
	docker-compose exec backend npx prisma generate

prisma:
	docker-compose up -d prisma-studio

studio:
	docker-compose up -d prisma-studio

dev:
	docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d
	@echo "Waiting for services to be ready..."
	@sleep 5

dev-down:
	docker-compose -f docker-compose.yml -f docker-compose.dev.yml down
