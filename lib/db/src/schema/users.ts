import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  ageGroup: text("age_group").notNull(),       // e.g. "15-18" | "19-25" | "26-35" | "36+"
  monthlyIncome: integer("monthly_income").notNull(),  // SAR
  financialGoal: text("financial_goal").notNull(),
  learningLevel: text("learning_level").notNull(), // "مبتدئ" | "متوسط" | "متقدم"
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
