import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { goalsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/goals", async (_req, res) => {
  const goals = await db.select().from(goalsTable);
  res.json(goals);
});

router.post("/goals", async (req, res) => {
  const { name, icon, targetAmount, currentAmount, deadline, color, category } = req.body;
  const [created] = await db
    .insert(goalsTable)
    .values({ name, icon, targetAmount, currentAmount: currentAmount ?? 0, deadline: deadline ?? null, color, category })
    .returning();
  res.status(201).json(created);
});

router.patch("/goals/:id", async (req, res) => {
  const id = Number(req.params.id);
  const updates: Record<string, unknown> = {};
  if (req.body.currentAmount !== undefined) updates.currentAmount = req.body.currentAmount;
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.targetAmount !== undefined) updates.targetAmount = req.body.targetAmount;

  const [updated] = await db.update(goalsTable).set(updates).where(eq(goalsTable.id, id)).returning();
  if (!updated) {
    res.status(404).json({ error: "Goal not found" });
    return;
  }
  res.json(updated);
});

export default router;
