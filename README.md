# Forkful Recipe Studio

Forkful — адаптивное React-приложение для поиска, публикации и управления рецептами. Проект работает в двух режимах:

- **demo** — без внешних ключей, данные пользователя хранятся в `localStorage`;
- **production** — Supabase Auth, PostgreSQL, Storage, Row Level Security и AI Chef через Supabase Edge Function.

## Стек

- React 18, TypeScript, Vite
- React Router
- Tailwind CSS
- Framer Motion
- Supabase: Auth, PostgreSQL, Storage, Edge Functions
- OpenAI Responses API — только на серверной стороне Edge Function
- Vitest + Testing Library
- Playwright: desktop Chromium и Pixel 7
- GitHub Actions

## Быстрый запуск

Требуется Node.js 20 или новее.

```bash
npm install
npm run dev
```

Откройте адрес, который напечатает Vite. Без `.env` приложение автоматически включит безопасный demo-режим. В нём можно войти через кнопку «Открыть demo-кабинет», создавать, изменять и удалять рецепты.

## Команды

```bash
npm run dev           # локальная разработка
npm run build         # TypeScript-проверка и production-сборка
npm test              # unit/integration-тесты
npm run test:coverage # отчёт покрытия
npm run test:e2e      # пользовательский сценарий в desktop/mobile
npm run check         # unit-тесты + production-сборка
npm run preview       # просмотр production-сборки
```

## Подключение Supabase

1. Создайте проект в Supabase.
2. Скопируйте `.env.example` в `.env.local`.
3. Вставьте URL проекта и **publishable/anon key**:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

4. Свяжите локальный проект и примените миграции:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
npx supabase db seed
```

5. Разверните AI-функцию:

```bash
npx supabase secrets set OPENAI_API_KEY=YOUR_OPENAI_KEY
npx supabase functions deploy ai-chef
```

Секрет OpenAI нельзя добавлять в `.env` фронтенда или использовать с префиксом `VITE_`: такие переменные попадают в браузерный JavaScript.

## Структура

```text
src/
  api/          слой доступа к рецептам и AI
  app/          маршрутизация и общий layout
  components/   переиспользуемые элементы интерфейса
  data/         каталог для demo-режима
  features/     функциональные модули: auth, AI, dishes, search
  hooks/        переиспользуемая логика React
  pages/        страницы приложения
  styles/       глобальные стили и design tokens
  types/        TypeScript-модели
supabase/
  functions/    серверная AI Edge Function
  migrations/   схема БД, триггеры, RLS и Storage
  seed.sql      стартовые данные
e2e/            пользовательские Playwright-сценарии
```

Подробное объяснение: [архитектура](docs/ARCHITECTURE.md), [план защиты](docs/DEFENSE_GUIDE.md), [тест знаний](docs/KNOWLEDGE_TEST.md), [GitHub-гайд](docs/GITHUB_GUIDE.md).

## Безопасность

- пользователь видит черновики только своих рецептов;
- создавать, менять и удалять рецепт может только его автор;
- правила защищены на уровне БД через RLS, а не только кнопками интерфейса;
- изображения загружаются только в папку текущего пользователя;
- OpenAI-ключ хранится в Supabase Secrets;
- клиент отправляет AI только ограниченный контекст рецептов.

## CI

Workflow `.github/workflows/ci.yml` запускает тесты, сборку и E2E при `push` и `pull_request`. Production-сборка разбита на кешируемые чанки React, Supabase и Framer Motion.
