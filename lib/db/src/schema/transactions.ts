import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const transactionsTable = pgTable("transactions", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull(),
  category: text("category").notNull(), // مطاعم | قهوة | تسوق | مواصلات | ترفيه | فواتير | راتب | ادخار | أخرى
  amount: integer("amount").notNull(), // in SAR
  description: text("description").notNull(),
  type: text("type").notNull(), // income | expense
  date: timestamp("date").notNull().defaultNow(),
  icon: text("icon").notNull().default("circle"),
});

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ id: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
