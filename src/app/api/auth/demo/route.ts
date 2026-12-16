import crypto from "crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, ensureDatabase } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, setSessionCookie } from "@/lib/auth";

export async function POST() {
  try {
    await ensureDatabase();
    const demoEmail = "demo@skillforge.ai";
    let [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, demoEmail))
      .limit(1);

    if (!user) {
      const id = crypto.randomUUID();
      const newUser = {
        id,
        email: demoEmail,
        name: "Александр (Demo)",
        passwordHash: hashPassword(crypto.randomBytes(16).toString("hex")),
        adaptiveLevel: "Middle",
        preferredTheme: "light",
        createdAt: Date.now(),
      };
      await db.insert(users).values(newUser);
      user = newUser;
    }

    await setSessionCookie(user.id);
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        adaptiveLevel: user.adaptiveLevel,
        preferredTheme: user.preferredTheme,
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка входа" },
      { status: 500 }
    );
  }
}
