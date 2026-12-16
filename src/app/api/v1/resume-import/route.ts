import crypto from "crypto";
import { NextResponse } from "next/server";
import { db, ensureDatabase } from "@/db";
import { resumeImports } from "@/db/schema";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: Request) {
  try {
    await ensureDatabase();
    const body = await req.json();

    const position = String(body.position || "").trim();
    const matchPercent = Math.max(
      0,
      Math.min(100, Math.round(Number(body.matchPercent ?? 0)))
    );
    const missingSkills: string[] = Array.isArray(body.missingSkills)
      ? body.missingSkills.map((s: unknown) => String(s).trim()).filter(Boolean)
      : [];
    const vacancyDescription = String(body.vacancyDescription || "").trim();
    const candidateName = body.candidateName
      ? String(body.candidateName).trim()
      : null;

    if (!position || !vacancyDescription) {
      return NextResponse.json(
        {
          error:
            "Поля position и vacancyDescription обязательны. Также передайте matchPercent и missingSkills.",
        },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const shortCode = crypto.randomBytes(4).toString("hex");
    const id = crypto.randomUUID();

    await db.insert(resumeImports).values({
      id,
      shortCode,
      position,
      matchPercent,
      missingSkillsJson: JSON.stringify(missingSkills),
      vacancyDescription,
      candidateName,
      createdAt: Date.now(),
    });

    const reqUrl = new URL(req.url);
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
      `${reqUrl.protocol}//${reqUrl.host}`;
    const botUsername = (
      process.env.TELEGRAM_BOT_USERNAME || "YourSkillForgeBot"
    ).replace(/^@/, "");

    return NextResponse.json(
      {
        shortCode,
        webUrl: `${appUrl}/r/${shortCode}`,
        telegramUrl: `https://t.me/${botUsername}?start=r_${shortCode}`,
        position,
        matchPercent,
        missingSkills,
      },
      { status: 201, headers: CORS_HEADERS }
    );
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка импорта резюме" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
