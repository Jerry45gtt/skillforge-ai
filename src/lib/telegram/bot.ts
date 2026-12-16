import { Bot, InlineKeyboard } from "grammy";
import { eq } from "drizzle-orm";
import { db, ensureDatabase } from "@/db";
import { resumeImports, telegramStates, trainingMessages } from "@/db/schema";
import { getOrCreateTelegramUser } from "@/lib/auth";
import { SALES_METHODOLOGIES } from "@/lib/knowledge/data";
import {
  finishTrainingSession,
  getTrainingHint,
  startTrainingSession,
  submitTrainingAnswer,
} from "@/lib/training/service";

const INTERVIEW_SKILLS = [
  "React / Next.js",
  "Node.js / Python",
  "SQL & PostgreSQL",
  "Product Management",
  "System Design",
  "UX/UI Design",
];

function mainMenuKeyboard() {
  return new InlineKeyboard()
    .text("🎯 Продажи и маркетинг", "dir:sales")
    .row()
    .text("💼 Собеседования", "dir:interview")
    .row()
    .text("✍️ Своя тема", "dir:custom");
}

function salesMethodsKeyboard() {
  const kb = new InlineKeyboard();
  SALES_METHODOLOGIES.forEach((m, idx) => {
    kb.text(m.name, `skill:sales:${m.id}`);
    if ((idx + 1) % 3 === 0) kb.row();
  });
  kb.row().text("⬅️ Назад в меню", "act:menu");
  return kb;
}

function interviewSkillsKeyboard() {
  const kb = new InlineKeyboard();
  INTERVIEW_SKILLS.forEach((s, idx) => {
    kb.text(s, `skill:interview:${idx}`);
    if ((idx + 1) % 2 === 0) kb.row();
  });
  kb.row().text("⬅️ Назад в меню", "act:menu");
  return kb;
}

function sessionActionsKeyboard(options?: string[]) {
  const kb = new InlineKeyboard();
  if (options && options.length > 0) {
    options.forEach((opt, i) => {
      const label = opt.length > 38 ? `${opt.slice(0, 35)}...` : opt;
      kb.text(`${i + 1}. ${label}`, `mcq:${i}`).row();
    });
  }
  kb.text("💡 Подсказка", "act:hint")
    .text("➡️ Следующий вопрос", "act:next")
    .row()
    .text("🎯 Выбрать навык", "act:menu")
    .text("🏁 Завершить и итоги", "act:finish");
  return kb;
}

async function getOrCreateTgState(chatId: string, name?: string) {
  await ensureDatabase();
  const [existing] = await db
    .select()
    .from(telegramStates)
    .where(eq(telegramStates.chatId, chatId))
    .limit(1);

  if (existing) return existing;

  const user = await getOrCreateTelegramUser(chatId, name);
  const state = {
    chatId,
    userId: user.id,
    activeSessionId: null,
    currentStep: "menu",
    selectedDirection: null,
    selectedSkill: null,
    customTopic: null,
    updatedAt: Date.now(),
  };
  await db.insert(telegramStates).values(state);
  return state;
}

export function createTelegramBot(): Bot {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    throw new Error("TELEGRAM_BOT_TOKEN не задан в переменных окружения");
  }

  const bot = new Bot(token);

  bot.command("start", async (ctx) => {
    const chatId = String(ctx.chat.id);
    const name = ctx.from?.first_name || ctx.from?.username;
    const state = await getOrCreateTgState(chatId, name);
    const payload = ctx.match?.trim();

    if (payload && payload.startsWith("r_")) {
      const code = payload.slice(2);
      const [ri] = await db
        .select()
        .from(resumeImports)
        .where(eq(resumeImports.shortCode, code))
        .limit(1);

      if (!ri) {
        await ctx.reply(
          "Ссылка из конструктора резюме не найдена. Выберите направление тренировки кнопками ниже:",
          { reply_markup: mainMenuKeyboard() }
        );
        return;
      }

      const missingSkills = JSON.parse(ri.missingSkillsJson) as string[];
      await ctx.reply(
        `📄 Импорт из конструктора резюме\n` +
          `Должность: ${ri.position}\n` +
          `Совпадение с вакансией: ${ri.matchPercent}%\n` +
          `Недостающие навыки: ${missingSkills.join(", ") || "Общие компетенции"}\n\n` +
          `⏳ Запускаю персональную тренировку по вашим пробелам...`
      );

      try {
        const started = await startTrainingSession({
          userId: state.userId,
          direction: "resume_gap",
          format: "simulation",
          specialty: missingSkills.join(", ") || ri.position,
          difficulty: "Adaptive",
          resumeImportCode: code,
        });

        await db
          .update(telegramStates)
          .set({
            activeSessionId: started.sessionId,
            currentStep: "training",
            selectedDirection: "resume_gap",
            selectedSkill: ri.position,
            updatedAt: Date.now(),
          })
          .where(eq(telegramStates.chatId, chatId));

        await ctx.reply(started.firstMessage.content, {
          reply_markup: sessionActionsKeyboard(started.firstMessage.options),
        });
      } catch (e) {
        await ctx.reply(
          `Не удалось запустить тренировку: ${e instanceof Error ? e.message : "Ошибка"}`,
          { reply_markup: mainMenuKeyboard() }
        );
      }
      return;
    }

    await db
      .update(telegramStates)
      .set({ currentStep: "menu", updatedAt: Date.now() })
      .where(eq(telegramStates.chatId, chatId));

    await ctx.reply(
      "👋 Добро пожаловать в SkillForge AI!\n\nВыберите направление тренировки кнопками ниже (управление полностью через кнопки):",
      { reply_markup: mainMenuKeyboard() }
    );
  });

  bot.on("callback_query:data", async (ctx) => {
    const data = ctx.callbackQuery.data;
    const chatId = String(ctx.chat?.id || ctx.from.id);
    const state = await getOrCreateTgState(chatId, ctx.from.first_name);
    await ctx.answerCallbackQuery();

    if (data === "act:menu") {
      await db
        .update(telegramStates)
        .set({ currentStep: "menu", updatedAt: Date.now() })
        .where(eq(telegramStates.chatId, chatId));

      await ctx.reply("Выберите направление или конкретный навык:", {
        reply_markup: mainMenuKeyboard(),
      });
      return;
    }

    if (data === "dir:sales") {
      await ctx.reply("Выберите одну из 12 методик продаж и маркетинга:", {
        reply_markup: salesMethodsKeyboard(),
      });
      return;
    }

    if (data === "dir:interview") {
      await ctx.reply("Выберите направление / навык для собеседования:", {
        reply_markup: interviewSkillsKeyboard(),
      });
      return;
    }

    if (data === "dir:custom") {
      await db
        .update(telegramStates)
        .set({ currentStep: "awaiting_custom_topic", updatedAt: Date.now() })
        .where(eq(telegramStates.chatId, chatId));

      await ctx.reply(
        "✍️ Отправьте в чат название вашей темы, продукта или должности для тренировки (например: «Продажа B2B CRM для стоматологий» или «Собеседование на Go Backend»)."
      );
      return;
    }

    if (data.startsWith("skill:sales:") || data.startsWith("skill:interview:")) {
      const isSales = data.startsWith("skill:sales:");
      const raw = data.replace(isSales ? "skill:sales:" : "skill:interview:", "");
      const skill = isSales ? raw : INTERVIEW_SKILLS[Number(raw)] || "React / Next.js";

      await ctx.reply(
        `⏳ Генерирую задание (${isSales ? `Методика ${skill}` : skill})...`
      );

      try {
        const started = await startTrainingSession({
          userId: state.userId,
          direction: isSales ? "sales" : "interview",
          format: "simulation",
          methodology: isSales ? skill : null,
          specialty: isSales ? null : skill,
          businessSphere: isSales ? "B2B SaaS / IT-сервисы" : null,
          clientPersona: isSales ? "skeptical" : null,
          difficulty: "Adaptive",
        });

        await db
          .update(telegramStates)
          .set({
            activeSessionId: started.sessionId,
            currentStep: "training",
            selectedDirection: isSales ? "sales" : "interview",
            selectedSkill: skill,
            updatedAt: Date.now(),
          })
          .where(eq(telegramStates.chatId, chatId));

        await ctx.reply(started.firstMessage.content, {
          reply_markup: sessionActionsKeyboard(started.firstMessage.options),
        });
      } catch (e) {
        await ctx.reply(
          `Ошибка запуска: ${e instanceof Error ? e.message : "Неизвестная ошибка"}`,
          { reply_markup: mainMenuKeyboard() }
        );
      }
      return;
    }

    if (data === "act:hint") {
      if (!state.activeSessionId) {
        await ctx.reply("Сначала выберите тренировку:", {
          reply_markup: mainMenuKeyboard(),
        });
        return;
      }
      try {
        const hint = await getTrainingHint({
          sessionId: state.activeSessionId,
          userId: state.userId,
        });
        await ctx.reply(`💡 Подсказка:\n${hint}`, {
          reply_markup: sessionActionsKeyboard(),
        });
      } catch (e) {
        await ctx.reply(
          `Не удалось получить подсказку: ${e instanceof Error ? e.message : "Ошибка"}`
        );
      }
      return;
    }

    if (data === "act:next") {
      if (!state.activeSessionId) {
        await ctx.reply("Нет активной сессии. Выберите направление:", {
          reply_markup: mainMenuKeyboard(),
        });
        return;
      }
      try {
        const res = await submitTrainingAnswer({
          sessionId: state.activeSessionId,
          userId: state.userId,
          answer: "Пропускаю этот вопрос, задай следующий вопрос по теме.",
        });
        await ctx.reply(res.nextMessage.content, {
          reply_markup: sessionActionsKeyboard(res.nextMessage.options),
        });
      } catch (e) {
        await ctx.reply(
          `Ошибка перехода: ${e instanceof Error ? e.message : "Ошибка"}`
        );
      }
      return;
    }

    if (data === "act:finish") {
      if (!state.activeSessionId) {
        await ctx.reply("Нет активной тренировки.", {
          reply_markup: mainMenuKeyboard(),
        });
        return;
      }
      try {
        const summary = await finishTrainingSession({
          sessionId: state.activeSessionId,
          userId: state.userId,
        });
        await db
          .update(telegramStates)
          .set({
            activeSessionId: null,
            currentStep: "menu",
            updatedAt: Date.now(),
          })
          .where(eq(telegramStates.chatId, chatId));

        await ctx.reply(
          `🏁 Тренировка завершена!\n` +
            `Итоговый балл: ${summary.overallScore}/100\n\n` +
            `📊 Резюме:\n${summary.summary}\n\n` +
            `✅ Сильные стороны:\n${summary.strengths.map((s) => `• ${s}`).join("\n") || "—"}\n\n` +
            `⚠️ Зоны роста:\n${summary.weaknesses.map((w) => `• ${w}`).join("\n") || "—"}\n\n` +
            `🎯 Рекомендации:\n${summary.recommendations.map((r) => `• ${r}`).join("\n") || "—"}`,
          { reply_markup: mainMenuKeyboard() }
        );
      } catch (e) {
        await ctx.reply(
          `Ошибка завершения: ${e instanceof Error ? e.message : "Ошибка"}`
        );
      }
      return;
    }

    if (data.startsWith("mcq:") && state.activeSessionId) {
      const idx = Number(data.replace("mcq:", ""));
      const msgs = await db
        .select()
        .from(trainingMessages)
        .where(eq(trainingMessages.sessionId, state.activeSessionId));
      const lastAssistant = [...msgs]
        .reverse()
        .find((m) => m.role === "assistant" && m.optionsJson);
      const options = lastAssistant?.optionsJson
        ? (JSON.parse(lastAssistant.optionsJson) as string[])
        : [];
      const chosenText = options[idx] || `Вариант ${idx + 1}`;

      await handleUserAnswer(ctx, state.activeSessionId, state.userId, chosenText);
    }
  });

  bot.on("message:text", async (ctx) => {
    const chatId = String(ctx.chat.id);
    const text = ctx.message.text.trim();
    if (text.startsWith("/")) return;

    const state = await getOrCreateTgState(chatId, ctx.from?.first_name);

    if (state.currentStep === "awaiting_custom_topic") {
      await ctx.reply(`⏳ Запускаю тренировку по теме «${text}»...`);
      try {
        const started = await startTrainingSession({
          userId: state.userId,
          direction: "interview",
          format: "simulation",
          customTopic: text,
          difficulty: "Adaptive",
        });

        await db
          .update(telegramStates)
          .set({
            activeSessionId: started.sessionId,
            currentStep: "training",
            customTopic: text,
            updatedAt: Date.now(),
          })
          .where(eq(telegramStates.chatId, chatId));

        await ctx.reply(started.firstMessage.content, {
          reply_markup: sessionActionsKeyboard(started.firstMessage.options),
        });
      } catch (e) {
        await ctx.reply(
          `Ошибка: ${e instanceof Error ? e.message : "Не удалось запустить"}`,
          { reply_markup: mainMenuKeyboard() }
        );
      }
      return;
    }

    if (state.activeSessionId && state.currentStep === "training") {
      await handleUserAnswer(ctx, state.activeSessionId, state.userId, text);
      return;
    }

    await ctx.reply("Выберите действие с помощью кнопок ниже:", {
      reply_markup: mainMenuKeyboard(),
    });
  });

  return bot;
}

async function handleUserAnswer(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ctx: any,
  sessionId: string,
  userId: string,
  answerText: string
) {
  await ctx.reply("🔎 Анализирую ответ...");
  try {
    const res = await submitTrainingAnswer({
      sessionId,
      userId,
      answer: answerText,
    });
    const ev = res.evaluation;
    await ctx.reply(
      `📊 Оценка: ${ev.score}/100\n` +
        `${ev.methodologyCheck ? `\n🧭 Разбор методики:\n${ev.methodologyCheck}\n` : ""}` +
        `\n✨ Улучшенный вариант:\n${ev.improvedAnswer}`
    );

    await ctx.reply(`➡️ Следующий шаг:\n\n${res.nextMessage.content}`, {
      reply_markup: sessionActionsKeyboard(res.nextMessage.options),
    });
  } catch (e) {
    await ctx.reply(
      `Ошибка оценки: ${e instanceof Error ? e.message : "Попробуйте снова"}`,
      { reply_markup: sessionActionsKeyboard() }
    );
  }
}
