import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  libsqlClient?: Client;
  schemaInitialized?: boolean;
};

function getClient(): Client {
  if (!globalForDb.libsqlClient) {
    let url = process.env.DATABASE_URL || "file:./local.db";
    if (process.env.VERCEL && url.startsWith("file:./")) {
      url = "file:/tmp/local.db";
    }
    const authToken = process.env.TURSO_AUTH_TOKEN || undefined;
    globalForDb.libsqlClient = createClient({
      url,
      authToken,
    });
  }
  return globalForDb.libsqlClient;
}

export const client = getClient();
export const db = drizzle(client, { schema });

export async function ensureDatabase() {
  if (globalForDb.schemaInitialized) return;

  const statements = [
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      adaptive_level TEXT NOT NULL DEFAULT 'Middle',
      preferred_theme TEXT NOT NULL DEFAULT 'light',
      created_at INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS custom_scenarios (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      product_or_role TEXT NOT NULL,
      target_audience TEXT NOT NULL,
      description TEXT NOT NULL,
      methodology TEXT,
      difficulty TEXT NOT NULL DEFAULT 'Middle',
      created_at INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS resume_imports (
      id TEXT PRIMARY KEY,
      short_code TEXT NOT NULL UNIQUE,
      position TEXT NOT NULL,
      match_percent INTEGER NOT NULL,
      missing_skills_json TEXT NOT NULL,
      vacancy_description TEXT NOT NULL,
      candidate_name TEXT,
      created_at INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS training_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      direction TEXT NOT NULL,
      format TEXT NOT NULL,
      methodology TEXT,
      business_sphere TEXT,
      specialty TEXT,
      difficulty TEXT NOT NULL,
      client_persona TEXT,
      exam_mode INTEGER NOT NULL DEFAULT 0,
      time_limit_sec INTEGER NOT NULL DEFAULT 0,
      vacancy_text TEXT,
      custom_scenario_id TEXT,
      resume_import_id TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      overall_score INTEGER,
      ai_summary TEXT,
      strengths_json TEXT,
      weaknesses_json TEXT,
      recommendations_json TEXT,
      created_at INTEGER NOT NULL,
      completed_at INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS training_messages (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES training_sessions(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      question_type TEXT,
      options_json TEXT,
      score INTEGER,
      criteria_json TEXT,
      methodology_check TEXT,
      improved_answer TEXT,
      strengths_json TEXT,
      weaknesses_json TEXT,
      created_at INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS user_skill_stats (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      skill_name TEXT NOT NULL,
      category TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      avg_score INTEGER NOT NULL DEFAULT 0,
      last_score INTEGER NOT NULL DEFAULT 0,
      needs_review INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS learning_plans (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      modules_json TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS telegram_states (
      chat_id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      active_session_id TEXT,
      current_step TEXT NOT NULL DEFAULT 'menu',
      selected_direction TEXT,
      selected_skill TEXT,
      custom_topic TEXT,
      updated_at INTEGER NOT NULL
    )`,
  ];

  for (const sql of statements) {
    await client.execute(sql);
  }
  globalForDb.schemaInitialized = true;
}
