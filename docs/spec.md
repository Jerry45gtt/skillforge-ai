# Technical Specification (Spec): SkillForge AI

## 1. Архитектура системы
Монолитное full-stack приложение на **Next.js 15 (App Router, TypeScript)**, оптимизированное под serverless-деплой на **Vercel** и локальный запуск.

- **Frontend**: React 19, Tailwind CSS v4, Lucide Icons, Web Speech API (распознавание речи), SVG/Recharts-графики, поддержка светлой и тёмной тем.
- **Backend API**: Next.js Route Handlers (`src/app/api/...`).
- **Database**: **libSQL / Turso** + **Drizzle ORM** (`@libsql/client`, `drizzle-orm`).
  - Локально: SQLite-файл `file:./local.db` (нулевая настройка).
  - Production (Vercel): Turso Cloud (`libsql://...` + `TURSO_AUTH_TOKEN`).
- **AI Engine**: Серверный модуль `src/lib/ai/` с поддержкой **Google Gemini API** (`gemini-2.5-flash` / `gemini-2.0-flash`) и **OpenAI-compatible / Groq** fallback.
- **Telegram Bot**: `grammy` через webhook `POST /api/telegram/webhook` (Vercel) и `scripts/bot-polling.ts` (локально).
- **Auth**: Email + Password (`scrypt` + `jose` JWT в HTTP-only cookie) + быстрый гостевой/демо-вход с сохранением прогресса в БД.

## 2. Структура базы данных (Drizzle Schema)
1. `users` — id, email, name, passwordHash, role, adaptiveLevel, theme, createdAt.
2. `custom_scenarios` — id, userId, category (`sales` | `interview`), title, productOrRole, targetAudience, description, methodology, difficulty, createdAt.
3. `training_sessions` — id, userId, direction (`sales` | `interview` | `resume_gap`), mode, methodology, businessSphere, specialty, difficulty, clientPersona, examMode, timeLimitSec, vacancyText, resumeImportId, status (`active` | `completed`), overallScore, aiSummary, createdAt, completedAt.
4. `training_messages` — id, sessionId, role (`assistant` | `user`), content, questionType, optionsJson, score, criteriaJson, methodologyCheck, improvedAnswer, strengthsJson, weaknessesJson, createdAt.
5. `user_skill_stats` — id, userId, skillName, category, attempts, avgScore, lastScore, needsReview, updatedAt.
6. `learning_plans` — id, userId, title, goalsJson, modulesJson, createdAt.
7. `resume_imports` — id, shortCode, position, matchPercent, missingSkillsJson, vacancyDescription, candidateName, createdAt.
8. `telegram_states` — chatId, userId, activeSessionId, currentStep, selectedDirection, selectedSkill, customTopic, updatedAt.

## 3. Ключевые API-эндпоинты
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `POST /api/training/start` — старт сессии (продажи, собеседование, вакансия, режим экзамена, свой сценарий, `resumeImportCode`).
- `POST /api/training/answer` — отправка ответа (текст или транскрибированный голос), AI-оценка 0–100, проверка методики, генерация уточняющего/следующего вопроса.
- `POST /api/training/hint` — получение подсказки (заблокировано в режиме экзамена).
- `POST /api/training/finish` — завершение сессии, подсчёт итогового балла, обновление `user_skill_stats`, адаптивной сложности.
- `GET /api/training/history`, `GET /api/training/[id]` — история и детальный разбор.
- `GET /api/dashboard` — агрегированная статистика, динамика баллов, слабые темы для работы над ошибками.
- `GET /api/learning-plan`, `POST /api/learning-plan` — генерация и просмотр персонального плана обучения.
- `GET /api/scenarios`, `POST /api/scenarios`, `DELETE /api/scenarios/[id]` — пользовательские сценарии.
- `POST /api/v1/resume-import`, `GET /api/v1/resume-import/[code]` — открытое API для конструктора резюме.
- `POST /api/telegram/webhook` — webhook Telegram-бота.

## 4. Пользовательские сценарии
1. **Продажи**: Выбор методики (например, `PASTOR`) + сфера (`SaaS B2B`) + характер клиента (`Скептичный`) + формат (`Симуляция`) -> многошаговый диалог -> разбор соблюдения шагов методики + улучшенная реплика.
2. **Собеседование по вакансии**: Вставка текста вакансии -> AI извлекает стек и требования -> выбор формата (например, `Поиск ошибок` или `Симуляция`) -> прохождение с уточняющими вопросами -> итоговый отчёт.
3. **Экзамен**: Таймер на экране, подсказки отключены, строгая оценка по 100-балльной шкале.
4. **Конструктор резюме -> Тренажёр**: Внешний сервис шлёт `POST /api/v1/resume-import` -> получает короткие ссылки `/r/xyz` и `t.me/bot?start=r_xyz` -> пользователь переходит и сразу тренирует `missingSkills`.
5. **Telegram-бот**: Вход -> inline-кнопки выбора направления/навыка/своей темы -> вопрос -> ответ текстом/кнопкой -> `Подсказка` / `Следующий вопрос` / `Завершить` -> итоговый разбор.
