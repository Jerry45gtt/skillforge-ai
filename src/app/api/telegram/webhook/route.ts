import { webhookCallback } from "grammy";
import { NextResponse } from "next/server";
import { createTelegramBot } from "@/lib/telegram/bot";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (secret) {
      const headerSecret = req.headers.get("x-telegram-bot-api-secret-token");
      if (headerSecret && headerSecret !== secret) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const bot = createTelegramBot();
    const handler = webhookCallback(bot, "std/http");
    return await handler(req);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Telegram webhook error" },
      { status: 500 }
    );
  }
}
