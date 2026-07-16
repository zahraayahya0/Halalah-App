import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { transactionsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/transactions", async (req, res) => {
  const limit = req.query.limit ? Number(req.query.limit) : 50;
  const type = req.query.type as string | undefined;

  let query = db.select().from(transactionsTable).orderBy(desc(transactionsTable.date)).$dynamic();

  if (type && (type === "income" || type === "expense")) {
    query = query.where(eq(transactionsTable.type, type));
  }

  const transactions = await query.limit(limit);
  res.json(transactions.map(t => ({ ...t, date: t.date.toISOString() })));
});

router.post("/transactions", async (req, res) => {
  const { accountId, category, amount, description, type, icon, date } = req.body;
  const [created] = await db
    .insert(transactionsTable)
    .values({ accountId, category, amount, description, type, icon, ...(date ? { date: new Date(date) } : {}) })
    .returning();
  res.status(201).json({ ...created, date: created.date.toISOString() });
});

export default router;
