# SkillForge AI — Тренажёр профессиональных навыков

Полнофункциональный AI-тренажёр для отработки навыков продаж (12 методик) и подготовки к собеседованиям (5 форматов + анализ вакансий), со встроенным Telegram-ботом и открытым API для внешнего конструктора резюме.

## Локальный запуск

1. Скопируйте `.env.example` в `.env`:
   ```bash
   cp .env.example .env
   ```
2. Укажите бесплатный API-ключ Google Gemini (`GEMINI_API_KEY` с [aistudio.google.com](https://aistudio.google.com)) или `GROQ_API_KEY` / `OPENAI_API_KEY`.
3. Установите зависимости и запустите сервер разработки:
   ```bash
   npm install
   npm run dev
   ```
   Локальная база данных `local.db` (libSQL/SQLite) создастся автоматически при первом запросе.
4. (Опционально) Для локального запуска Telegram-бота в режиме polling:
   ```bash
   npm run bot:dev
   ```

## Деплой на Vercel (без доработок)

1. Создайте бесплатную облачную БД на [Turso](https://turso.tech) и получите `DATABASE_URL` (`libsql://...`) и `TURSO_AUTH_TOKEN`.
2. Задеплойте репозиторий на **Vercel** и добавьте переменные окружения из `.env.example`:
   - `DATABASE_URL`, `TURSO_AUTH_TOKEN`
   - `JWT_SECRET`
   - `GEMINI_API_KEY`
   - `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_APP_URL` (ваш домен Vercel, например `https://skillforge.vercel.app`)
3. Подключите Telegram Webhook:
   ```bash
   curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<YOUR_APP>.vercel.app/api/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>"
   ```

## Открытое API для конструктора резюме

```bash
curl -X POST https://<YOUR_APP>/api/v1/resume-import \
  -H "Content-Type: application/json" \
  -d '{
    "position": "Middle Frontend Developer",
    "matchPercent": 68,
    "missingSkills": ["Next.js App Router", "Web Performance"],
    "vacancyDescription": "Разработка SaaS на React/Next.js..."
  }'
```
Ответ возвращает короткие ссылки `webUrl` (`/r/{code}`) и `telegramUrl` (`https://t.me/{bot}?start=r_{code}`).
