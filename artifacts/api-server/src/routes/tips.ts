import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { tipsTable } from "@workspace/db";
import { GetDailyTipResponse, ListTipsResponseItem } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/tips", async (_req, res) => {
  const tips = await db.select().from(tipsTable);
  res.json(tips.map((t) => ListTipsResponseItem.parse(t)));
});

router.get("/tips/daily", async (_req, res) => {
  const tips = await db.select().from(tipsTable);
  if (tips.length === 0) {
    res.status(404).json({ error: "No tips available" });
    return;
  }
  // Pick tip based on the day of the year
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000,
  );
  const tip = tips[dayOfYear % tips.length];
  res.json(GetDailyTipResponse.parse(tip));
});

export default router;
