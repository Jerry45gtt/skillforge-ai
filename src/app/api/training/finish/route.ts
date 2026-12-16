import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { finishTrainingSession } from "@/lib/training/service";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
    }
    const body = await req.json();
    if (!body.sessionId) {
      return NextResponse.json({ error: "sessionId обязателен" }, { status: 400 });
    }
    const summary = await finishTrainingSession({
      sessionId: body.sessionId,
      userId: user.id,
    });
    return NextResponse.json(summary);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка завершения сессии" },
      { status: 500 }
    );
  }
}
