import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, ensureDatabase } from "@/db";
import { customScenarios } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function DELETE(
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
    await db
      .delete(customScenarios)
      .where(and(eq(customScenarios.id, id), eq(customScenarios.userId, user.id)));

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка удаления сценария" },
      { status: 500 }
    );
  }
}
