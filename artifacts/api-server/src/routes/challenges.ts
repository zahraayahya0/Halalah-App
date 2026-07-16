import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { challengesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/challenges", async (_req, res) => {
  const challenges = await db.select().from(challengesTable);
  res.json(challenges);
});

router.patch("/challenges/:id/progress", async (req, res) => {
  const id = Number(req.params.id);
  const updates: Record<string, unknown> = {};
  if (req.body.daysCompleted !== undefined) updates.daysCompleted = req.body.daysCompleted;
  if (req.body.currentAmount !== undefined) updates.currentAmount = req.body.currentAmount;
  if (req.body.status !== undefined) updates.status = req.body.status;

  const [updated] = await db.update(challengesTable).set(updates).where(eq(challengesTable.id, id)).returning();
  if (!updated) {
    res.status(404).json({ error: "Challenge not found" });
    return;
  }
  res.json(updated);
});

export default router;
