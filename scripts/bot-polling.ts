import { createTelegramBot } from "../src/lib/telegram/bot";

async function main() {
  const bot = createTelegramBot();
  console.log("SkillForge Telegram Bot started in local polling mode...");
  await bot.start();
}

main().catch((err) => {
  console.error("Failed to start Telegram bot:", err);
  process.exit(1);
});
