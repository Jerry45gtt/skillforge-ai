import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, ensureDatabase } from "@/db";
import { resumeImports } from "@/db/schema";

export async function GET(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    await ensureDatabase();
    const { code } = await context.params;
    const [record] = await db
      .select()
      .from(resumeImports)
      .where(eq(resumeImports.shortCode, code))
      .limit(1);

    if (!record) {
      return NextResponse.json({ error: "Ссылка не найдена" }, { status: 404 });
    }

    return NextResponse.json({
      shortCode: record.shortCode,
      position: record.position,
      matchPercent: record.matchPercent,
      missingSkills: JSON.parse(record.missingSkillsJson),
      vacancyDescription: record.vacancyDescription,
      candidateName: record.candidateName,
      createdAt: record.createdAt,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка получения данных" },
      { status: 500 }
    );
  }
}
