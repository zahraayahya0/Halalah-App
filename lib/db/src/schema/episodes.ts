import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const episodesTable = pgTable("episodes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  duration: integer("duration").notNull().default(5), // minutes
  level: text("level").notNull().default("مبتدئ"), // مبتدئ | متوسط | متقدم
  points: integer("points").notNull().default(50),
  videoUrl: text("video_url").notNull(),
  thumbnailUrl: text("thumbnail_url"), // null → CSS-generated thumbnail
  color: text("color").notNull().default("#3B8C6E"),
  icon: text("icon").notNull().default("🎬"),
  order: integer("order").notNull().default(0),
  // Quiz fields – stored flat for easy admin management
  quizQuestion: text("quiz_question").notNull(),
  quizOptions: text("quiz_options").notNull(), // JSON array: ["opt1","opt2","opt3"]
  quizCorrectIndex: integer("quiz_correct_index").notNull().default(0),
  quizExplanation: text("quiz_explanation").notNull(),
  quizSuccessMessage: text("quiz_success_message").notNull(),
});

export const insertEpisodeSchema = createInsertSchema(episodesTable).omit({ id: true });
export type InsertEpisode = z.infer<typeof insertEpisodeSchema>;
export type Episode = typeof episodesTable.$inferSelect;
