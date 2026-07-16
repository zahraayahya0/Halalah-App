import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { episodesTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";

const router: IRouter = Router();

function formatEpisode(ep: typeof episodesTable.$inferSelect) {
  return {
    id: ep.id,
    title: ep.title,
    description: ep.description,
    duration: ep.duration,
    level: ep.level,
    points: ep.points,
    videoUrl: ep.videoUrl,
    thumbnailUrl: ep.thumbnailUrl ?? null,
    color: ep.color,
    icon: ep.icon,
    order: ep.order,
    quizQuestion: ep.quizQuestion,
    quizOptions: JSON.parse(ep.quizOptions) as string[],
    quizCorrectIndex: ep.quizCorrectIndex,
    quizExplanation: ep.quizExplanation,
    quizSuccessMessage: ep.quizSuccessMessage,
  };
}

router.get("/episodes", async (_req, res) => {
  const episodes = await db.select().from(episodesTable).orderBy(asc(episodesTable.order));
  res.json(episodes.map(formatEpisode));
});

router.get("/episodes/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [ep] = await db.select().from(episodesTable).where(eq(episodesTable.id, id));
  if (!ep) {
    res.status(404).json({ error: "Episode not found" });
    return;
  }
  res.json(formatEpisode(ep));
});

// Admin: create episode
router.post("/episodes", async (req, res) => {
  const body = req.body as {
    title: string;
    description: string;
    duration?: number;
    level?: string;
    points?: number;
    videoUrl: string;
    thumbnailUrl?: string;
    color?: string;
    icon?: string;
    order?: number;
    quizQuestion: string;
    quizOptions: string[];
    quizCorrectIndex: number;
    quizExplanation: string;
    quizSuccessMessage: string;
  };
  const [created] = await db
    .insert(episodesTable)
    .values({
      title: body.title,
      description: body.description,
      duration: body.duration ?? 5,
      level: body.level ?? "مبتدئ",
      points: body.points ?? 50,
      videoUrl: body.videoUrl,
      thumbnailUrl: body.thumbnailUrl ?? null,
      color: body.color ?? "#3B8C6E",
      icon: body.icon ?? "🎬",
      order: body.order ?? 0,
      quizQuestion: body.quizQuestion,
      quizOptions: JSON.stringify(body.quizOptions),
      quizCorrectIndex: body.quizCorrectIndex,
      quizExplanation: body.quizExplanation,
      quizSuccessMessage: body.quizSuccessMessage,
    })
    .returning();
  res.status(201).json(formatEpisode(created));
});

// Admin: update episode (swap video URL, etc.)
router.patch("/episodes/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const body = req.body as Partial<{
    title: string; description: string; duration: number; level: string;
    points: number; videoUrl: string; thumbnailUrl: string; color: string;
    icon: string; order: number; quizQuestion: string; quizOptions: string[];
    quizCorrectIndex: number; quizExplanation: string; quizSuccessMessage: string;
  }>;
  const updates: Record<string, unknown> = {};
  if (body.title !== undefined) updates.title = body.title;
  if (body.description !== undefined) updates.description = body.description;
  if (body.duration !== undefined) updates.duration = body.duration;
  if (body.level !== undefined) updates.level = body.level;
  if (body.points !== undefined) updates.points = body.points;
  if (body.videoUrl !== undefined) updates.videoUrl = body.videoUrl;
  if (body.thumbnailUrl !== undefined) updates.thumbnailUrl = body.thumbnailUrl;
  if (body.color !== undefined) updates.color = body.color;
  if (body.icon !== undefined) updates.icon = body.icon;
  if (body.order !== undefined) updates.order = body.order;
  if (body.quizQuestion !== undefined) updates.quizQuestion = body.quizQuestion;
  if (body.quizOptions !== undefined) updates.quizOptions = JSON.stringify(body.quizOptions);
  if (body.quizCorrectIndex !== undefined) updates.quizCorrectIndex = body.quizCorrectIndex;
  if (body.quizExplanation !== undefined) updates.quizExplanation = body.quizExplanation;
  if (body.quizSuccessMessage !== undefined) updates.quizSuccessMessage = body.quizSuccessMessage;

  const [updated] = await db.update(episodesTable).set(updates).where(eq(episodesTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Episode not found" }); return; }
  res.json(formatEpisode(updated));
});

export default router;
