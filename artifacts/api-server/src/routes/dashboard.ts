import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { accountsTable, transactionsTable, goalsTable, challengesTable } from "@workspace/db";
import { eq, sum, count } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard", async (_req, res) => {
  // Total balance across all accounts
  const [balanceRow] = await db.select({ total: sum(accountsTable.balance) }).from(accountsTable);
  const totalBalance = Number(balanceRow?.total ?? 0);

  // Monthly income and expenses from transactions (all time for demo)
  const incomeRows = await db
    .select({ total: sum(transactionsTable.amount) })
    .from(transactionsTable)
    .where(eq(transactionsTable.type, "income"));
  const expenseRows = await db
    .select({ total: sum(transactionsTable.amount) })
    .from(transactionsTable)
    .where(eq(transactionsTable.type, "expense"));

  const monthlyIncome = Number(incomeRows[0]?.total ?? 0);
  const monthlyExpenses = Number(expenseRows[0]?.total ?? 0);
  const monthlySavings = monthlyIncome - monthlyExpenses;
  const savingsRate = monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0;

  // Top spending category
  const allExpenses = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.type, "expense"));

  const categoryTotals: Record<string, number> = {};
  for (const t of allExpenses) {
    categoryTotals[t.category] = (categoryTotals[t.category] ?? 0) + t.amount;
  }
  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "لا توجد بيانات";

  // Active goals and challenges
  const [goalsCountRow] = await db.select({ c: count() }).from(goalsTable);
  const [challengesCountRow] = await db
    .select({ c: count() })
    .from(challengesTable)
    .where(eq(challengesTable.status, "active"));

  res.json({
    totalBalance,
    monthlyIncome,
    monthlyExpenses,
    monthlySavings,
    savingsRate: Math.round(savingsRate * 10) / 10,
    topCategory,
    activeGoalsCount: Number(goalsCountRow?.c ?? 0),
    activeChallengesCount: Number(challengesCountRow?.c ?? 0),
  });
});

export default router;
