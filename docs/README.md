# Документация проекта Areal HR

## Запуск в Docker
1. Скопируйте `.env.example` в `.env` и задайте собственный пароль PostgreSQL.
2. Выполните `docker compose up --build` из корня репозитория.
3. Откройте интерфейс: http://localhost:9000.
4. REST API доступен по адресу http://localhost:3000/api.

## API второй недели

Для каждой сущности доступны `GET /api/{resource}`, `GET /api/{resource}/:id`, `POST /api/{resource}`, `PATCH /api/{resource}/:id`, `DELETE /api/{resource}/:id`.

- `organizations`: `{ "name": "ООО Пример", "comment": "Комментарий" }`
- `departments`: `{ "organization_id": 1, "parent_id": null, "name": "Бухгалтерия", "comment": "" }`
- `positions`: `{ "name": "Бухгалтер" }`

Удаление мягкое: устанавливается `deleted_at`, обычные GET-запросы возвращают только активные записи.

## Миграции

В контейнере API миграции применяются автоматически при старте. Локально из `api/`: `npm install`, затем `DATABASE_URL=... npm run migration:up`.
