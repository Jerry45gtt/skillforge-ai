import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, ensureDatabase } from "@/db";
import { trainingMessages, trainingSessions } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabase();
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
    }
    const { id } = await context.params;

    const [session] = await db
      .select()
      .from(trainingSessions)
      .where(and(eq(trainingSessions.id, id), eq(trainingSessions.userId, user.id)))
      .limit(1);

    if (!session) {
      return NextResponse.json({ error: "Сессия не найдена" }, { status: 404 });
    }

    const messages = await db
      .select()
      .from(trainingMessages)
      .where(eq(trainingMessages.sessionId, session.id))
      .orderBy(trainingMessages.createdAt);

    return NextResponse.json({ session, messages });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка загрузки сессии" },
      { status: 500 }
    );
  }
}
