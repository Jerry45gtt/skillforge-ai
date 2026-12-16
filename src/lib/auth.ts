import crypto from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db, ensureDatabase } from "@/db";
import { users } from "@/db/schema";

const COOKIE_NAME = "skillforge_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET || "dev-secret-change-in-production-32chars-min";
  return new TextEncoder().encode(secret);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(derived, "hex"));
}

export async function signSessionToken(userId: string): Promise<string> {
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<{ userId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (typeof payload.userId === "string") {
      return { userId: payload.userId };
    }
    return null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string) {
  const token = await signSessionToken(userId);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser() {
  await ensureDatabase();
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const verified = await verifySessionToken(token);
  if (!verified) return null;

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      adaptiveLevel: users.adaptiveLevel,
      preferredTheme: users.preferredTheme,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, verified.userId))
    .limit(1);

  return user ?? null;
}

export async function getOrCreateTelegramUser(chatId: string, name?: string) {
  await ensureDatabase();
  const email = `tg_${chatId}@telegram.skillforge.local`;
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) return existing;

  const id = crypto.randomUUID();
  const newUser = {
    id,
    email,
    name: name || `Telegram User ${chatId.slice(-4)}`,
    passwordHash: hashPassword(crypto.randomBytes(16).toString("hex")),
    adaptiveLevel: "Middle",
    preferredTheme: "light",
    createdAt: Date.now(),
  };
  await db.insert(users).values(newUser);
  return newUser;
}
