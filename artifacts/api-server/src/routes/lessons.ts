import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { lessonsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListModuleLessonsParams,
  ListModuleLessonsResponseItem,
  GetLessonParams,
  GetLessonResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/modules/:id/lessons", async (req, res) => {
  const { id } = ListModuleLessonsParams.parse({ id: Number(req.params.id) });
  const lessons = await db
    .select()
    .from(lessonsTable)
    .where(eq(lessonsTable.moduleId, id))
    .orderBy(lessonsTable.order);
  const result = lessons.map((l) =>
    ListModuleLessonsResponseItem.parse({
      id: l.id,
      moduleId: l.moduleId,
      title: l.title,
      content: l.content,
      order: l.order,
      duration: l.duration,
      hasQuiz: l.hasQuiz,
      keyPoints: JSON.parse(l.keyPoints),
    }),
  );
  res.json(result);
});

router.get("/lessons/:id", async (req, res) => {
  const { id } = GetLessonParams.parse({ id: Number(req.params.id) });
  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, id));
  if (!lesson) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }
  res.json(
    GetLessonResponse.parse({
      id: lesson.id,
      moduleId: lesson.moduleId,
      title: lesson.title,
      content: lesson.content,
      order: lesson.order,
      duration: lesson.duration,
      hasQuiz: lesson.hasQuiz,
      keyPoints: JSON.parse(lesson.keyPoints),
    }),
  );
});

export default router;
