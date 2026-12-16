import crypto from "crypto";
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db, ensureDatabase } from "@/db";
import { customScenarios } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    await ensureDatabase();
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
    }

    const scenarios = await db
      .select()
      .from(customScenarios)
      .where(eq(customScenarios.userId, user.id))
      .orderBy(desc(customScenarios.createdAt));

    return NextResponse.json({ scenarios });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка загрузки сценариев" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await ensureDatabase();
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
    }

    const body = await req.json();
    const title = String(body.title || "").trim();
    const productOrRole = String(body.productOrRole || "").trim();
    const targetAudience = String(body.targetAudience || "").trim();
    const description = String(body.description || "").trim();

    if (!title || !productOrRole || !description) {
      return NextResponse.json(
        { error: "Заполните название, продукт/роль и описание сценария" },
        { status: 400 }
      );
    }

    const scenario = {
      id: crypto.randomUUID(),
      userId: user.id,
      category: body.category === "interview" ? "interview" : "sales",
      title,
      productOrRole,
      targetAudience: targetAudience || "B2B / целевой сегмент",
      description,
      methodology: body.methodology || null,
      difficulty: body.difficulty || "Middle",
      createdAt: Date.now(),
    };

    await db.insert(customScenarios).values(scenario);
    return NextResponse.json({ scenario });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка создания сценария" },
      { status: 500 }
    );
  }
}
