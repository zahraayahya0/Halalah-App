import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { modulesTable, lessonsTable, tipsTable, quizzesTable } from "@workspace/db";
import { count } from "drizzle-orm";
import { GetPlatformStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats", async (_req, res) => {
  const [modulesCount, lessonsCount, tipsCount, quizzesCount] = await Promise.all([
    db.select({ count: count() }).from(modulesTable),
    db.select({ count: count() }).from(lessonsTable),
    db.select({ count: count() }).from(tipsTable),
    db.select({ count: count() }).from(quizzesTable),
  ]);

  res.json(
    GetPlatformStatsResponse.parse({
      totalModules: Number(modulesCount[0]?.count ?? 0),
      totalLessons: Number(lessonsCount[0]?.count ?? 0),
      totalTips: Number(tipsCount[0]?.count ?? 0),
      totalQuizzes: Number(quizzesCount[0]?.count ?? 0),
    }),
  );
});

export default router;
