import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const challengesTable = pgTable("challenges", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  targetAmount: integer("target_amount").notNull().default(0),
  currentAmount: integer("current_amount").notNull().default(0),
  daysTotal: integer("days_total").notNull().default(30),
  daysCompleted: integer("days_completed").notNull().default(0),
  icon: text("icon").notNull().default("trophy"),
  rewardPoints: integer("reward_points").notNull().default(100),
  status: text("status").notNull().default("active"), // active | completed | pending
  color: text("color").notNull().default("#3B8C6E"),
  difficulty: text("difficulty").notNull().default("متوسط"), // سهل | متوسط | صعب
});

export const insertChallengeSchema = createInsertSchema(challengesTable).omit({ id: true });
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;
export type Challenge = typeof challengesTable.$inferSelect;
