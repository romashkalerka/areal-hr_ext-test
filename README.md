# Areal HR

Веб-приложение для кадрового учёта сотрудников в нескольких организациях.

## Технологии
- Frontend: Vue.js 3.5, Quasar, Vite
- Backend: Node.js 22, NestJS 10
- Database: PostgreSQL 17
- Database access: pg
- Migrations: node-pg-migrate
- Validation: joi
- Authentication: @nestjs/passport, Passport Local Strategy
- Reverse proxy: Nginx
- Containers: Docker, Docker Compose
- Documentation: VitePress

## Структура
- `api/` — серверная часть.
- `app/` — клиентская часть.
- `containers/api/` — Dockerfile backend.
- `containers/app/` — Dockerfile frontend.
- `docs/` — документация.
- `api/migrations/` — миграции БД.
- `docs/database/` — схема базы данных.

## Статус
- [x] Репозиторий Git создан.
- [x] Начальная схема БД подготовлена.
- [x] Начальная структура каталогов подготовлена.
- [ ] CRUD-операции.
- [ ] Управление пользователями и авторизация.
- [ ] Запуск через Docker Compose.
- [ ] Пользовательская и административная документация.

`.env.example` содержит пример настроек. Создайте локальный `.env` перед запуском. Не добавляйте `.env` в Git.
