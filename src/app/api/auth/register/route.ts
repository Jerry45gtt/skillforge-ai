import crypto from "crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, ensureDatabase } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await ensureDatabase();
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || "").trim();
    const password = String(body.password || "");

    if (!email || !name || password.length < 6) {
      return NextResponse.json(
        { error: "Укажите имя, корректный email и пароль (минимум 6 символов)" },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "Пользователь с таким email уже существует" },
        { status: 409 }
      );
    }

    const id = crypto.randomUUID();
    await db.insert(users).values({
      id,
      email,
      name,
      passwordHash: hashPassword(password),
      adaptiveLevel: "Middle",
      preferredTheme: "light",
      createdAt: Date.now(),
    });

    await setSessionCookie(id);

    return NextResponse.json({
      user: { id, email, name, adaptiveLevel: "Middle", preferredTheme: "light" },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка регистрации" },
      { status: 500 }
    );
  }
}
