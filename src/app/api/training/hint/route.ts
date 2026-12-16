import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getTrainingHint } from "@/lib/training/service";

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
    const hint = await getTrainingHint({
      sessionId: body.sessionId,
      userId: user.id,
    });
    return NextResponse.json({ hint });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка получения подсказки" },
      { status: 400 }
    );
  }
}
