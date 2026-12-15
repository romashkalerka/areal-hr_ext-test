# Areal HR

Веб-приложение для кадрового учёта сотрудников в нескольких организациях.

## Технологии
- Frontend: Vue.js 3.5, Quasar, Vite
- Backend: Node.js 22, NestJS 10
- Database: PostgreSQL 17 (`pg`)
- Migrations: `node-pg-migrate`
- Validation: Joi
- Containers: Docker / Docker Compose

## Структура
- `api/` — REST API и миграции PostgreSQL.
- `app/` — клиентское приложение Vue + Quasar.
- `containers/` — Dockerfile frontend и backend.
- `docs/` — документация и схема БД Draw.io.

## Реализовано
- [x] Схема базы данных и структура проекта (первая неделя).
- [x] Разделение адреса сотрудника на `house`, `building`, `apartment`.
- [x] `deleted_at` для `employee_passports`, `employee_addresses`, `employee_files`.
- [x] Миграция начальной схемы PostgreSQL.
- [x] REST CRUD организаций, отделов и должностей.
- [x] Мягкое удаление для справочников.
- [x] Интерфейс управления организациями, отделами и должностями.
- [x] Docker Compose для локального запуска.

## Запуск
1. Скопируйте `.env.example` в `.env`.
2. Замените `POSTGRES_PASSWORD` на свой пароль.
3. Выполните `docker compose up --build`.
4. Откройте http://localhost:9000.

API: http://localhost:3000/api. Подробности и примеры запросов — в `docs/README.md`.

> На данном этапе реализованы справочники второй недели. Кадровые операции, авторизация, управление пользователями и оставшиеся сущности будут добавляться последующими этапами.
