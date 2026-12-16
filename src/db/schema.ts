import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  adaptiveLevel: text("adaptive_level").notNull().default("Middle"),
  preferredTheme: text("preferred_theme").notNull().default("light"),
  createdAt: integer("created_at").notNull(),
});

export const customScenarios = sqliteTable("custom_scenarios", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  category: text("category").notNull(), // 'sales' | 'interview'
  title: text("title").notNull(),
  productOrRole: text("product_or_role").notNull(),
  targetAudience: text("target_audience").notNull(),
  description: text("description").notNull(),
  methodology: text("methodology"),
  difficulty: text("difficulty").notNull().default("Middle"),
  createdAt: integer("created_at").notNull(),
});

export const resumeImports = sqliteTable("resume_imports", {
  id: text("id").primaryKey(),
  shortCode: text("short_code").notNull().unique(),
  position: text("position").notNull(),
  matchPercent: integer("match_percent").notNull(),
  missingSkillsJson: text("missing_skills_json").notNull(),
  vacancyDescription: text("vacancy_description").notNull(),
  candidateName: text("candidate_name"),
  createdAt: integer("created_at").notNull(),
});

export const trainingSessions = sqliteTable("training_sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  direction: text("direction").notNull(), // 'sales' | 'interview' | 'resume_gap'
  format: text("format").notNull(),
  methodology: text("methodology"),
  businessSphere: text("business_sphere"),
  specialty: text("specialty"),
  difficulty: text("difficulty").notNull(),
  clientPersona: text("client_persona"),
  examMode: integer("exam_mode", { mode: "boolean" }).notNull().default(false),
  timeLimitSec: integer("time_limit_sec").notNull().default(0),
  vacancyText: text("vacancy_text"),
  customScenarioId: text("custom_scenario_id"),
  resumeImportId: text("resume_import_id"),
  status: text("status").notNull().default("active"), // 'active' | 'completed'
  overallScore: integer("overall_score"),
  aiSummary: text("ai_summary"),
  strengthsJson: text("strengths_json"),
  weaknessesJson: text("weaknesses_json"),
  recommendationsJson: text("recommendations_json"),
  createdAt: integer("created_at").notNull(),
  completedAt: integer("completed_at"),
});

export const trainingMessages = sqliteTable("training_messages", {
  id: text("id").primaryKey(),
  sessionId: text("session_id")
    .notNull()
    .references(() => trainingSessions.id, { onDelete: "cascade" }),
  role: text("role").notNull(), // 'assistant' | 'user'
  content: text("content").notNull(),
  questionType: text("question_type"), // 'open' | 'mcq' | 'case' | 'bugfix' | 'simulation'
  optionsJson: text("options_json"),
  score: integer("score"),
  criteriaJson: text("criteria_json"),
  methodologyCheck: text("methodology_check"),
  improvedAnswer: text("improved_answer"),
  strengthsJson: text("strengths_json"),
  weaknessesJson: text("weaknesses_json"),
  createdAt: integer("created_at").notNull(),
});

export const userSkillStats = sqliteTable("user_skill_stats", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  skillName: text("skill_name").notNull(),
  category: text("category").notNull(),
  attempts: integer("attempts").notNull().default(0),
  avgScore: integer("avg_score").notNull().default(0),
  lastScore: integer("last_score").notNull().default(0),
  needsReview: integer("needs_review", { mode: "boolean" }).notNull().default(false),
  updatedAt: integer("updated_at").notNull(),
});

export const learningPlans = sqliteTable("learning_plans", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  modulesJson: text("modules_json").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const telegramStates = sqliteTable("telegram_states", {
  chatId: text("chat_id").primaryKey(),
  userId: text("user_id").notNull(),
  activeSessionId: text("active_session_id"),
  currentStep: text("current_step").notNull().default("menu"),
  selectedDirection: text("selected_direction"),
  selectedSkill: text("selected_skill"),
  customTopic: text("custom_topic"),
  updatedAt: integer("updated_at").notNull(),
});
