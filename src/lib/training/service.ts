import crypto from "crypto";
import { and, desc, eq } from "drizzle-orm";
import { db, ensureDatabase } from "@/db";
import {
  customScenarios,
  resumeImports,
  trainingMessages,
  trainingSessions,
  userSkillStats,
  users,
} from "@/db/schema";
import { generateAIJson, generateAIText } from "@/lib/ai/client";
import {
  buildEvaluateSystemPrompt,
  buildStartSystemPrompt,
  type EvaluateAnswerResult,
  type SessionSummaryResult,
  type StartTaskResult,
} from "@/lib/ai/prompts";

export interface StartTrainingInput {
  userId: string;
  direction: "sales" | "interview" | "resume_gap";
  format: string;
  methodology?: string | null;
  businessSphere?: string | null;
  specialty?: string | null;
  difficulty: string;
  clientPersona?: string | null;
  examMode?: boolean;
  timeLimitSec?: number;
  vacancyText?: string | null;
  customScenarioId?: string | null;
  resumeImportCode?: string | null;
  customTopic?: string | null;
}

export async function startTrainingSession(input: StartTrainingInput) {
  await ensureDatabase();

  let effectiveDifficulty = input.difficulty;
  if (effectiveDifficulty === "Adaptive") {
    const [user] = await db
      .select({ adaptiveLevel: users.adaptiveLevel })
      .from(users)
      .where(eq(users.id, input.userId))
      .limit(1);
    effectiveDifficulty = user?.adaptiveLevel || "Middle";
  }

  let customScenario: {
    title: string;
    productOrRole: string;
    targetAudience: string;
    description: string;
  } | null = null;

  if (input.customScenarioId) {
    const [sc] = await db
      .select()
      .from(customScenarios)
      .where(eq(customScenarios.id, input.customScenarioId))
      .limit(1);
    if (sc) {
      customScenario = {
        title: sc.title,
        productOrRole: sc.productOrRole,
        targetAudience: sc.targetAudience,
        description: sc.description,
      };
    }
  } else if (input.customTopic) {
    customScenario = {
      title: input.customTopic,
      productOrRole: input.customTopic,
      targetAudience: "Целевая аудитория по теме",
      description: `Тренировка по теме пользователя: ${input.customTopic}`,
    };
  }

  let resumeImportId: string | null = null;
  let missingSkills: string[] | null = null;
  let vacancyText = input.vacancyText || null;

  if (input.resumeImportCode) {
    const [ri] = await db
      .select()
      .from(resumeImports)
      .where(eq(resumeImports.shortCode, input.resumeImportCode))
      .limit(1);
    if (ri) {
      resumeImportId = ri.id;
      missingSkills = JSON.parse(ri.missingSkillsJson) as string[];
      vacancyText = `Должность: ${ri.position} (совпадение ${ri.matchPercent}%).\n${ri.vacancyDescription}`;
    }
  }

  const systemPrompt = buildStartSystemPrompt({
    direction: input.direction,
    format: input.format,
    methodology: input.methodology,
    businessSphere: input.businessSphere,
    specialty: input.specialty,
    difficulty: effectiveDifficulty,
    clientPersona: input.clientPersona,
    vacancyText,
    customScenario,
    missingSkills,
    examMode: input.examMode,
  });

  const startTask = await generateAIJson<StartTaskResult>([
    { role: "system", content: systemPrompt },
    { role: "user", content: "Начни тренировку и выдай первое задание." },
  ]);

  const sessionId = crypto.randomUUID();
  const now = Date.now();

  await db.insert(trainingSessions).values({
    id: sessionId,
    userId: input.userId,
    direction: input.direction,
    format: input.format,
    methodology: input.methodology ?? null,
    businessSphere: input.businessSphere ?? null,
    specialty: input.specialty ?? (input.customTopic || null),
    difficulty: effectiveDifficulty,
    clientPersona: input.clientPersona ?? null,
    examMode: Boolean(input.examMode),
    timeLimitSec: input.timeLimitSec ?? (input.examMode ? 600 : 0),
    vacancyText,
    customScenarioId: input.customScenarioId ?? null,
    resumeImportId,
    status: "active",
    createdAt: now,
  });

  const msgId = crypto.randomUUID();
  const firstContent = startTask.contextNote
    ? `${startTask.contextNote}\n\n${startTask.prompt}`
    : startTask.prompt;

  await db.insert(trainingMessages).values({
    id: msgId,
    sessionId,
    role: "assistant",
    content: firstContent,
    questionType: startTask.questionType || "open",
    optionsJson:
      startTask.options && startTask.options.length > 0
        ? JSON.stringify(startTask.options)
        : null,
    createdAt: now,
  });

  return {
    sessionId,
    difficulty: effectiveDifficulty,
    firstMessage: {
      id: msgId,
      role: "assistant",
      content: firstContent,
      questionType: startTask.questionType || "open",
      options: startTask.options || [],
    },
  };
}

export async function submitTrainingAnswer(params: {
  sessionId: string;
  userId: string;
  answer: string;
}) {
  await ensureDatabase();

  const [session] = await db
    .select()
    .from(trainingSessions)
    .where(
      and(
        eq(trainingSessions.id, params.sessionId),
        eq(trainingSessions.userId, params.userId)
      )
    )
    .limit(1);

  if (!session) {
    throw new Error("Сессия не найдена");
  }
  if (session.status === "completed") {
    throw new Error("Сессия уже завершена");
  }

  const history = await db
    .select()
    .from(trainingMessages)
    .where(eq(trainingMessages.sessionId, session.id))
    .orderBy(trainingMessages.createdAt);

  const now = Date.now();
  const userMsgId = crypto.randomUUID();
  await db.insert(trainingMessages).values({
    id: userMsgId,
    sessionId: session.id,
    role: "user",
    content: params.answer,
    createdAt: now,
  });

  const systemPrompt = buildEvaluateSystemPrompt({
    direction: session.direction,
    format: session.format,
    methodology: session.methodology,
    difficulty: session.difficulty,
    clientPersona: session.clientPersona,
    examMode: session.examMode,
  });

  const conversation = [
    { role: "system" as const, content: systemPrompt },
    ...history.map((m) => ({
      role: (m.role === "assistant" ? "assistant" : "user") as
        | "assistant"
        | "user",
      content: m.content,
    })),
    { role: "user" as const, content: params.answer },
  ];

  const evaluation = await generateAIJson<EvaluateAnswerResult>(conversation);
  const clampedScore = Math.max(0, Math.min(100, Math.round(evaluation.score)));

  // Update the user's message with evaluation metadata
  await db
    .update(trainingMessages)
    .set({
      score: clampedScore,
      criteriaJson: JSON.stringify(evaluation.criteria || []),
      methodologyCheck: evaluation.methodologyCheck || null,
      improvedAnswer: evaluation.improvedAnswer || null,
      strengthsJson: JSON.stringify(evaluation.strengths || []),
      weaknessesJson: JSON.stringify(evaluation.weaknesses || []),
    })
    .where(eq(trainingMessages.id, userMsgId));

  // Save next assistant question/reply
  const nextMsgId = crypto.randomUUID();
  await db.insert(trainingMessages).values({
    id: nextMsgId,
    sessionId: session.id,
    role: "assistant",
    content: evaluation.nextPrompt,
    questionType: evaluation.nextQuestionType || "open",
    optionsJson:
      evaluation.nextOptions && evaluation.nextOptions.length > 0
        ? JSON.stringify(evaluation.nextOptions)
        : null,
    createdAt: Date.now(),
  });

  // Update skill stats for adaptive difficulty & weak-topic review
  const skillName =
    session.methodology ||
    session.specialty ||
    session.businessSphere ||
    session.direction;
  await upsertSkillStat(
    params.userId,
    skillName,
    session.direction,
    clampedScore
  );

  return {
    evaluation: {
      score: clampedScore,
      criteria: evaluation.criteria || [],
      methodologyCheck: evaluation.methodologyCheck || null,
      strengths: evaluation.strengths || [],
      weaknesses: evaluation.weaknesses || [],
      improvedAnswer: evaluation.improvedAnswer || "",
    },
    nextMessage: {
      id: nextMsgId,
      role: "assistant",
      content: evaluation.nextPrompt,
      questionType: evaluation.nextQuestionType || "open",
      options: evaluation.nextOptions || [],
    },
  };
}

export async function getTrainingHint(params: {
  sessionId: string;
  userId: string;
}) {
  await ensureDatabase();
  const [session] = await db
    .select()
    .from(trainingSessions)
    .where(
      and(
        eq(trainingSessions.id, params.sessionId),
        eq(trainingSessions.userId, params.userId)
      )
    )
    .limit(1);

  if (!session) throw new Error("Сессия не найдена");
  if (session.examMode) {
    throw new Error("В режиме экзамена подсказки отключены");
  }

  const history = await db
    .select()
    .from(trainingMessages)
    .where(eq(trainingMessages.sessionId, session.id))
    .orderBy(desc(trainingMessages.createdAt))
    .limit(4);

  const lastQuestion = history.find((m) => m.role === "assistant");
  const hint = await generateAIText([
    {
      role: "system",
      content: `Ты — наставник SkillForge AI. Дай короткую, практическую подсказку (2-3 предложения) к текущему заданию, НЕ выдавая готовый ответ целиком. ${
        session.methodology ? `Напомни ключевой шаг методики ${session.methodology}.` : ""
      }`,
    },
    {
      role: "user",
      content: `Задание: ${lastQuestion?.content || "Текущий вопрос"}`,
    },
  ]);

  return hint;
}

export async function finishTrainingSession(params: {
  sessionId: string;
  userId: string;
}) {
  await ensureDatabase();
  const [session] = await db
    .select()
    .from(trainingSessions)
    .where(
      and(
        eq(trainingSessions.id, params.sessionId),
        eq(trainingSessions.userId, params.userId)
      )
    )
    .limit(1);

  if (!session) throw new Error("Сессия не найдена");

  const messages = await db
    .select()
    .from(trainingMessages)
    .where(eq(trainingMessages.sessionId, session.id))
    .orderBy(trainingMessages.createdAt);

  const scoredUserMsgs = messages.filter(
    (m) => m.role === "user" && typeof m.score === "number"
  );

  const avgScore =
    scoredUserMsgs.length > 0
      ? Math.round(
          scoredUserMsgs.reduce((acc, m) => acc + (m.score ?? 0), 0) /
            scoredUserMsgs.length
        )
      : 0;

  let summaryResult: SessionSummaryResult;
  if (scoredUserMsgs.length === 0) {
    summaryResult = {
      overallScore: 0,
      summary: "Тренировка завершена без оценённых ответов.",
      strengths: [],
      weaknesses: ["Не дано ни одного ответа"],
      recommendations: ["Пройдите хотя бы 2–3 вопроса для получения разбора."],
    };
  } else {
    summaryResult = await generateAIJson<SessionSummaryResult>([
      {
        role: "system",
        content: `Подведи итог тренировочной сессии на русском языке. Средний балл пользователя: ${avgScore}/100.
Верни СТРОГО JSON:
{
  "overallScore": ${avgScore},
  "summary": "краткий развёрнутый вывод (2-3 предложения)",
  "strengths": ["сильная сторона 1", "сильная сторона 2"],
  "weaknesses": ["зона роста 1", "зона роста 2"],
  "recommendations": ["конкретная рекомендация 1", "рекомендация 2"]
}`,
      },
      {
        role: "user",
        content: messages
          .map((m) => `${m.role === "user" ? "Кандидат" : "Тренер"}: ${m.content} ${m.score != null ? `(Оценка: ${m.score})` : ""}`)
          .join("\n\n"),
      },
    ]);
  }

  const finalScore = Math.max(
    0,
    Math.min(100, Math.round(summaryResult.overallScore ?? avgScore))
  );

  await db
    .update(trainingSessions)
    .set({
      status: "completed",
      overallScore: finalScore,
      aiSummary: summaryResult.summary,
      strengthsJson: JSON.stringify(summaryResult.strengths || []),
      weaknessesJson: JSON.stringify(summaryResult.weaknesses || []),
      recommendationsJson: JSON.stringify(summaryResult.recommendations || []),
      completedAt: Date.now(),
    })
    .where(eq(trainingSessions.id, session.id));

  // Adaptive difficulty update
  if (scoredUserMsgs.length > 0) {
    let nextLevel = session.difficulty;
    if (finalScore >= 85 && session.difficulty === "Junior") nextLevel = "Middle";
    else if (finalScore >= 85 && session.difficulty === "Middle") nextLevel = "Senior";
    else if (finalScore < 45 && session.difficulty === "Senior") nextLevel = "Middle";
    else if (finalScore < 45 && session.difficulty === "Middle") nextLevel = "Junior";

    await db
      .update(users)
      .set({ adaptiveLevel: nextLevel })
      .where(eq(users.id, params.userId));
  }

  return {
    sessionId: session.id,
    overallScore: finalScore,
    summary: summaryResult.summary,
    strengths: summaryResult.strengths || [],
    weaknesses: summaryResult.weaknesses || [],
    recommendations: summaryResult.recommendations || [],
  };
}

async function upsertSkillStat(
  userId: string,
  skillName: string,
  category: string,
  score: number
) {
  const [existing] = await db
    .select()
    .from(userSkillStats)
    .where(
      and(
        eq(userSkillStats.userId, userId),
        eq(userSkillStats.skillName, skillName)
      )
    )
    .limit(1);

  const now = Date.now();
  if (!existing) {
    await db.insert(userSkillStats).values({
      id: crypto.randomUUID(),
      userId,
      skillName,
      category,
      attempts: 1,
      avgScore: score,
      lastScore: score,
      needsReview: score < 65,
      updatedAt: now,
    });
  } else {
    const attempts = existing.attempts + 1;
    const avgScore = Math.round(
      (existing.avgScore * existing.attempts + score) / attempts
    );
    await db
      .update(userSkillStats)
      .set({
        attempts,
        avgScore,
        lastScore: score,
        needsReview: avgScore < 68 || score < 60,
        updatedAt: now,
      })
      .where(eq(userSkillStats.id, existing.id));
  }
}
