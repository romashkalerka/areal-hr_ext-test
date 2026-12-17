# Areal HR

Веб-приложение для кадрового учёта сотрудников в нескольких организациях.

## Технологии
- Frontend: Vue.js 3.5, Quasar, Vite
- Backend: Node.js 22, NestJS 10
- Database: PostgreSQL 17 (`pg`)
- Migrations: `node-pg-migrate`
- Validation: серверная проверка входных данных; Joi предусмотрен для расширения DTO-валидации
- Containers: Docker / Docker Compose; Nginx для frontend и проксирования API

## Структура
- `api/` — REST API и миграции PostgreSQL.
- `app/` — Vue 3 + Quasar интерфейс.
- `containers/` — Dockerfile и конфигурация Nginx.
- `docs/` — документация и схема БД.

## Реализовано
- Неделя 1: репозиторий, структура каталогов и схема базы данных.
- Неделя 2: CRUD организаций, отделов (с вложенностью) и должностей; мягкое удаление; проверка связей; просмотр удалённых записей.

## Запуск через Docker Compose

```bash
cp .env.example .env
# Измените POSTGRES_PASSWORD на длинный случайный пароль
docker compose up --build
```

После запуска:
- Web UI: http://localhost:9000
- REST API: http://localhost:3000/api

Миграции БД применяются при старте контейнера API. Данные PostgreSQL сохраняются в Docker volume `postgres_data`.

## Локальная разработка

Требуется Node.js 22 и PostgreSQL 17.

```bash
cp .env.example .env
cd api
cp ../.env .env
npm install
# Убедитесь, что DATABASE_URL указывает на ваш PostgreSQL
npm run migration:up
npm run start:dev
```

В другом терминале:

```bash
cd app
npm install
npm run dev
```

Vite проксирует `/api` на `http://localhost:3000`.

## Коммиты и публикация

Изменения второй недели разбиты на отдельные логические коммиты. Для отправки текущей ветки в GitHub выполните `git push origin main`. Перед отправкой проверьте `git status` и `git log --oneline`.

## API и подробности

См. [документацию второй недели](docs/week-2/README.md).

> Авторизация, кадровые операции, сотрудники и история изменений относятся к следующим этапам задания и здесь пока не заявляются как реализованные.
