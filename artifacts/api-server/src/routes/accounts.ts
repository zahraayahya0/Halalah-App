import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { accountsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/accounts", async (_req, res) => {
  const accounts = await db.select().from(accountsTable);
  res.json(accounts);
});

export default router;
