import { pgTable, text, serial, timestamp, boolean, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dailyChallengesTable = pgTable("daily_challenges", {
  id: serial("id").primaryKey(),
  date: date("date").notNull().unique(),
  subject: text("subject").notNull(),
  grade: text("grade").notNull(),
  questionHr: text("question_hr").notNull(),
  hintHr: text("hint_hr"),
});

export const dailyChallengeCompletionsTable = pgTable("daily_challenge_completions", {
  id: serial("id").primaryKey(),
  clerkUserId: text("clerk_user_id").notNull(),
  challengeDate: date("challenge_date").notNull(),
  completedAt: timestamp("completed_at").notNull().defaultNow(),
});

export const insertDailyChallengeSchema = createInsertSchema(dailyChallengesTable).omit({ id: true });
export type InsertDailyChallenge = z.infer<typeof insertDailyChallengeSchema>;
export type DailyChallenge = typeof dailyChallengesTable.$inferSelect;
