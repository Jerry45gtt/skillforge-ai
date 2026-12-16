import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { submitTrainingAnswer } from "@/lib/training/service";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
    }

    const body = await req.json();
    if (!body.sessionId || !String(body.answer || "").trim()) {
      return NextResponse.json(
        { error: "sessionId и answer обязательны" },
        { status: 400 }
      );
    }

    const result = await submitTrainingAnswer({
      sessionId: body.sessionId,
      userId: user.id,
      answer: String(body.answer).trim(),
    });

    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка оценки ответа" },
      { status: 500 }
    );
  }
}
