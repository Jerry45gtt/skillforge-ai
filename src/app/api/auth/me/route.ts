import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }
  const body = await req.json();
  const updates: Partial<{ name: string; preferredTheme: string; adaptiveLevel: string }> = {};
  if (typeof body.name === "string" && body.name.trim()) updates.name = body.name.trim();
  if (body.preferredTheme === "light" || body.preferredTheme === "dark") {
    updates.preferredTheme = body.preferredTheme;
  }
  if (["Junior", "Middle", "Senior"].includes(body.adaptiveLevel)) {
    updates.adaptiveLevel = body.adaptiveLevel;
  }

  if (Object.keys(updates).length > 0) {
    await db.update(users).set(updates).where(eq(users.id, user.id));
  }

  return NextResponse.json({ ok: true });
}
