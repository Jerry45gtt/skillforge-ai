import crypto from "crypto";
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db, ensureDatabase } from "@/db";
import { learningPlans, trainingSessions, userSkillStats } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { generateAIJson } from "@/lib/ai/client";
import type { LearningPlanResult } from "@/lib/ai/prompts";

export async function GET() {
  try {
    await ensureDatabase();
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
    }

    const [latest] = await db
      .select()
      .from(learningPlans)
      .where(eq(learningPlans.userId, user.id))
      .orderBy(desc(learningPlans.createdAt))
      .limit(1);

    return NextResponse.json({
      plan: latest
        ? {
            id: latest.id,
            title: latest.title,
            summary: latest.summary,
            modules: JSON.parse(latest.modulesJson),
            createdAt: latest.createdAt,
          }
        : null,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка загрузки плана" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await ensureDatabase();
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const goal = String(body.goal || "").trim();

    const skills = await db
      .select()
      .from(userSkillStats)
      .where(eq(userSkillStats.userId, user.id));

    const sessions = await db
      .select()
      .from(trainingSessions)
      .where(eq(trainingSessions.userId, user.id))
      .orderBy(desc(trainingSessions.createdAt))
      .limit(10);

    const planData = await generateAIJson<LearningPlanResult>([
      {
        role: "system",
        content: `Ты — AI-методист SkillForge AI. Сформируй персональный 4-недельный план обучения на русском языке на основе статистики пользователя и его цели.
Верни СТРОГО JSON:
{
  "title": "Название плана",
  "summary": "Краткая стратегия (2-3 предложения)",
  "modules": [
    {
      "week": "Неделя 1",
      "focus": "Ключевая тема",
      "tasks": ["конкретная задача 1", "задача 2", "задача 3"],
      "targetScore": 75
    }
  ]
}`,
      },
      {
        role: "user",
        content: `Уровень: ${user.adaptiveLevel}.
Цель пользователя: ${goal || "Системно прокачать продажи и прохождение собеседований"}.
Статистика навыков: ${skills.length ? skills.map((s) => `${s.skillName}: ср. ${s.avgScore}/100 (${s.attempts} попыток)`).join("; ") : "Пока нет завершённых попыток"}.
Последние сессии: ${sessions.length ? sessions.map((s) => `${s.direction}/${s.methodology || s.specialty || s.format}: ${s.overallScore ?? "в процессе"}`).join("; ") : "Нет"}.`,
      },
    ]);

    const id = crypto.randomUUID();
    const now = Date.now();
    await db.insert(learningPlans).values({
      id,
      userId: user.id,
      title: planData.title,
      summary: planData.summary,
      modulesJson: JSON.stringify(planData.modules || []),
      createdAt: now,
    });

    return NextResponse.json({
      plan: {
        id,
        title: planData.title,
        summary: planData.summary,
        modules: planData.modules || [],
        createdAt: now,
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка генерации плана" },
      { status: 500 }
    );
  }
}
