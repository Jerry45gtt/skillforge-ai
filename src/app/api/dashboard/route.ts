import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db, ensureDatabase } from "@/db";
import { trainingSessions, userSkillStats } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    await ensureDatabase();
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
    }

    const sessions = await db
      .select()
      .from(trainingSessions)
      .where(eq(trainingSessions.userId, user.id))
      .orderBy(desc(trainingSessions.createdAt))
      .limit(30);

    const skills = await db
      .select()
      .from(userSkillStats)
      .where(eq(userSkillStats.userId, user.id))
      .orderBy(userSkillStats.avgScore);

    const completed = sessions.filter(
      (s) => s.status === "completed" && typeof s.overallScore === "number"
    );

    const avgScore =
      completed.length > 0
        ? Math.round(
            completed.reduce((acc, s) => acc + (s.overallScore ?? 0), 0) /
              completed.length
          )
        : 0;

    const progressSeries = [...completed]
      .reverse()
      .slice(-12)
      .map((s, idx) => ({
        label: `#${idx + 1}`,
        score: s.overallScore ?? 0,
        direction: s.direction,
        topic: s.methodology || s.specialty || s.businessSphere || s.direction,
        date: new Date(s.createdAt).toLocaleDateString("ru-RU", {
          day: "2-digit",
          month: "2-digit",
        }),
      }));

    const weakTopics = skills.filter((s) => s.needsReview || s.avgScore < 70);
    const strongTopics = skills.filter((s) => s.avgScore >= 75);

    return NextResponse.json({
      stats: {
        totalSessions: sessions.length,
        completedSessions: completed.length,
        avgScore,
        adaptiveLevel: user.adaptiveLevel,
      },
      progressSeries,
      weakTopics,
      strongTopics,
      recentSessions: sessions.slice(0, 6),
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка загрузки дашборда" },
      { status: 500 }
    );
  }
}
