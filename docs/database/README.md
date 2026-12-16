# Схема базы данных

Исходная схема Draw.io находится в `docs/areal-hr_ext-test-database.drawio`, экспорт PNG — рядом.

В рамках второй недели SQL-миграция `api/migrations/1734300000000_create-week-two-tables.js` создаёт таблицы `organizations`, `departments` и `positions`. Поля `created_at`, `updated_at` и `deleted_at` обеспечивают аудит времени и мягкое удаление.
