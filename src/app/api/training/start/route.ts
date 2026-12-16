import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { startTrainingSession } from "@/lib/training/service";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
    }

    const body = await req.json();
    const result = await startTrainingSession({
      userId: user.id,
      direction: body.direction || "sales",
      format: body.format || "simulation",
      methodology: body.methodology || null,
      businessSphere: body.businessSphere || null,
      specialty: body.specialty || null,
      difficulty: body.difficulty || "Adaptive",
      clientPersona: body.clientPersona || null,
      examMode: Boolean(body.examMode),
      timeLimitSec: Number(body.timeLimitSec) || (body.examMode ? 600 : 0),
      vacancyText: body.vacancyText || null,
      customScenarioId: body.customScenarioId || null,
      resumeImportCode: body.resumeImportCode || null,
      customTopic: body.customTopic || null,
    });

    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка старта тренировки" },
      { status: 500 }
    );
  }
}
