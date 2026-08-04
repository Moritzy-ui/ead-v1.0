# Архитектура Forkful

## 1. Общая схема

```mermaid
flowchart LR
  U["Пользователь"] --> UI["React UI"]
  UI --> R["React Router"]
  UI --> A["API adapters"]
  A --> D["Demo adapter<br/>localStorage"]
  A --> S["Supabase client"]
  S --> AUTH["Supabase Auth"]
  S --> DB["PostgreSQL + RLS"]
  S --> ST["Storage"]
  S --> EF["Edge Function: ai-chef"]
  EF --> OA["OpenAI Responses API"]
```

Главная идея — UI не знает, где физически находятся рецепты. Страницы вызывают функции `searchDishes`, `createRecipe`, `updateRecipe` и другие из `src/api/recipes.ts`. Этот модуль выбирает адаптер:

- если Supabase настроен — выполняются запросы к PostgreSQL и Storage;
- если ключей нет — используется встроенный каталог и `localStorage`.

Это позволяет показывать весь дипломный сценарий даже без интернета и не переписывать компоненты при подключении production-бэкенда.

## 2. Слои приложения

### Представление

`src/pages` собирает готовые страницы, а `src/components` и `src/features` содержат переиспользуемые части. Страница отвечает за сценарий, компонент — за отдельный участок интерфейса.

### Состояние

- локальное состояние формы — `useState`;
- состояние сессии — `AuthContext`;
- состояние AI-виджета — `AiChefContext`;
- загрузка каталога — кастомный хук `useDishes`;
- серверные данные не копируются в глобальный store без необходимости.

### Доступ к данным

`src/api/recipes.ts` — единая граница между UI и источником данных. Благодаря ей можно заменить Supabase другим API, почти не меняя страницы.

### Backend as a Service

Supabase предоставляет:

- Auth — регистрация, вход и JWT-сессия;
- PostgreSQL — рецепты, ингредиенты и профили;
- RLS — авторизация запросов на уровне строк;
- Storage — изображения;
- Edge Functions — безопасный серверный вызов OpenAI.

## 3. Модель данных

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "имеет профиль"
  PROFILES ||--o{ RECIPES : "создаёт"
  RECIPES ||--|{ RECIPE_INGREDIENTS : "содержит"

  PROFILES {
    uuid id PK
    text display_name
    text avatar_url
  }
  RECIPES {
    uuid id PK
    uuid author_id FK
    text name
    text category
    text cuisine
    text instructions
    boolean is_published
    timestamptz updated_at
  }
  RECIPE_INGREDIENTS {
    bigint id PK
    uuid recipe_id FK
    text name
    text measure
    int sort_order
  }
```

Ингредиенты вынесены в отдельную таблицу, потому что у одного рецепта их много. `on delete cascade` удаляет ингредиенты вместе с рецептом.

## 4. Авторизация и RLS

`ProtectedRoute` защищает страницы кабинета на уровне интерфейса, но это не является достаточной безопасностью. Настоящая защита находится в PostgreSQL:

- незарегистрированный пользователь читает только опубликованные рецепты;
- автор читает и свои черновики;
- `insert` разрешён, только если `author_id = auth.uid()`;
- `update/delete` разрешены только автору;
- ингредиенты наследуют доступ от родительского рецепта.

JWT, выданный Supabase Auth, автоматически передаётся клиентом. PostgreSQL-функция `auth.uid()` извлекает id пользователя из JWT.

## 5. AI Chef

Браузер вызывает `supabase.functions.invoke('ai-chef')`. Edge Function проверяет JWT, сокращает входной контекст и обращается к OpenAI Responses API. Ответ возвращается в виджет.

Ключ OpenAI хранится в Supabase Secrets. Это важно: любой ключ в `VITE_*` встраивается Vite в публичный bundle и становится доступен пользователю.

## 6. Производительность

- страницы загружаются через `React.lazy`;
- `Suspense` показывает loader во время загрузки чанка;
- Rollup делит зависимости на отдельные кешируемые чанки;
- изображения хранятся локально или в CDN Supabase Storage;
- анимации учитывают `prefers-reduced-motion`;
- список использует skeleton и состояния загрузки/ошибки.

## 7. Тестовая пирамида

- Vitest проверяет быстрые правила репозитория данных;
- Testing Library предназначен для поведения компонентов;
- Playwright проверяет основной путь пользователя целиком;
- E2E запускается для desktop Chrome и мобильного Pixel 7;
- GitHub Actions повторяет проверки в чистом окружении.

## 8. Что можно развить после защиты

- вынести сохранение рецепта и ингредиентов в одну PostgreSQL-транзакцию/RPC;
- добавить React Query для кеша, повторных запросов и optimistic updates;
- генерировать типы БД командой `supabase gen types typescript`;
- добавить роли moderator/admin и модерацию публикаций;
- настроить CDN-трансформацию изображений и WebP/AVIF;
- добавить rate limiting и журналирование для AI-функции.

