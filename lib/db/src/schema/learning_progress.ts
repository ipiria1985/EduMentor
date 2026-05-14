import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const learningProgressTable = pgTable("learning_progress", {
  id: serial("id").primaryKey(),
  clerkUserId: text("clerk_user_id").notNull(),
  subject: text("subject").notNull(),
  grade: text("grade").notNull(),
  lesson: text("lesson").notNull(),
  activityType: text("activity_type").notNull().default("chat"),
  score: integer("score"),
  durationMinutes: integer("duration_minutes"),
  completedAt: timestamp("completed_at").notNull().defaultNow(),
});

export const insertLearningProgressSchema = createInsertSchema(learningProgressTable).omit({
  id: true,
  completedAt: true,
});

export type InsertLearningProgress = z.infer<typeof insertLearningProgressSchema>;
export type LearningProgress = typeof learningProgressTable.$inferSelect;
