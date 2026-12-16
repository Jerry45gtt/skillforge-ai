import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db, ensureDatabase } from "@/db";
import { trainingSessions } from "@/db/schema";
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
      .limit(50);

    return NextResponse.json({ sessions });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка загрузки истории" },
      { status: 500 }
    );
  }
}
