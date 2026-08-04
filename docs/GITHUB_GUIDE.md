# Git и GitHub для проекта Forkful

## Ментальная модель

- **working tree** — файлы, которые вы редактируете;
- **staging area** — изменения для следующего commit;
- **commit** — сохранённая точка истории;
- **branch** — независимая линия работы;
- **remote/origin** — репозиторий на GitHub;
- **pull request** — предложение объединить ветку после проверки.

## Первый запуск существующего проекта

```bash
git clone URL_REPOSITORY
cd PROJECT
npm install
npm run dev
```

## Ежедневный безопасный цикл

```bash
git status
git switch main
git pull --ff-only
git switch -c feature/short-name
```

После работы:

```bash
npm run check
npm run test:e2e
git diff
git add src/path/file.ts
git commit -m "feat: add recipe publishing"
git push -u origin feature/short-name
```

Затем откройте Pull Request на GitHub, дождитесь CI, проверьте diff и выполните merge.

## Хорошие commit-сообщения

```text
feat: add Supabase recipe editor
fix: prevent editing another author's recipe
test: cover recipe publishing flow
docs: add defense guide
refactor: isolate recipe data adapter
```

Commit должен описывать одно логическое изменение. Не добавляйте `.env`, API keys, `node_modules`, `dist`, `test-results`.

## Полезные команды

```bash
git status                 # текущее состояние
git diff                   # изменения вне staging
git diff --staged          # изменения будущего commit
git log --oneline --graph  # компактная история
git branch                 # локальные ветки
git switch branch-name     # перейти в ветку
git fetch origin           # получить сведения без слияния
git pull --ff-only         # получить изменения без случайного merge
git push                   # отправить commits
```

## Если возник конфликт

1. Выполните `git status`.
2. Откройте только файлы с конфликтами.
3. Выберите правильный итоговый код, удалите маркеры `<<<<<<<`, `=======`, `>>>>>>>`.
4. Запустите тесты.
5. Добавьте исправленные файлы через `git add`.
6. Продолжите merge/rebase указанной Git командой.

Не используйте `git reset --hard`, если не уверены: команда может удалить незакоммиченные изменения.

## Что рассказать на защите

> Я работаю в feature branch, перед commit просматриваю `git diff`, запускаю проверки, пишу атомарный commit и отправляю ветку. Pull Request даёт code review, а GitHub Actions автоматически проверяет тесты и production-сборку. Только после зелёного CI изменение объединяется с основной веткой.

