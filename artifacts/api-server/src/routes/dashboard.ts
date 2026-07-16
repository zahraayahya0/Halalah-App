import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { accountsTable, transactionsTable, goalsTable, challengesTable } from "@workspace/db";
import { eq, sum, count, and, gte, lt } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard", async (_req, res) => {
  // ── Date ranges ─────────────────────────────────────────────────────────────
  const now = new Date();

  // Current month boundaries
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const currentMonthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  // Previous month boundaries
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthEnd   = currentMonthStart;

  // ── Total balance ────────────────────────────────────────────────────────────
  const [balanceRow] = await db
    .select({ total: sum(accountsTable.balance) })
    .from(accountsTable);
  const totalBalance = Number(balanceRow?.total ?? 0);

  // ── All-time income / expenses (for savingsRate card) ───────────────────────
  const [incomeRow] = await db
    .select({ total: sum(transactionsTable.amount) })
    .from(transactionsTable)
    .where(eq(transactionsTable.type, "income"));

  const [expenseRow] = await db
    .select({ total: sum(transactionsTable.amount) })
    .from(transactionsTable)
    .where(eq(transactionsTable.type, "expense"));

  const monthlyIncome   = Number(incomeRow?.[0]?.total  ?? incomeRow?.total  ?? 0);
  const monthlyExpenses = Number(expenseRow?.[0]?.total ?? expenseRow?.total ?? 0);
  const monthlySavings  = monthlyIncome - monthlyExpenses;
  const savingsRate     = monthlyIncome > 0
    ? (monthlySavings / monthlyIncome) * 100
    : 0;

  // ── Current-month expenses ───────────────────────────────────────────────────
  const currentMonthRows = await db
    .select({ total: sum(transactionsTable.amount) })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.type, "expense"),
        gte(transactionsTable.date, currentMonthStart),
        lt(transactionsTable.date,  currentMonthEnd)
      )
    );
  const currentMonthExpenses = Number(currentMonthRows[0]?.total ?? 0);

  // ── Previous-month expenses ──────────────────────────────────────────────────
  const prevMonthRows = await db
    .select({ total: sum(transactionsTable.amount) })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.type, "expense"),
        gte(transactionsTable.date, prevMonthStart),
        lt(transactionsTable.date,  prevMonthEnd)
      )
    );
  const prevMonthExpenses = Number(prevMonthRows[0]?.total ?? 0);

  // ── Expense change % ─────────────────────────────────────────────────────────
  let expenseChangePercent = 0;
  let expenseStatus: "increased" | "decreased" | "stable" | "no_data" = "no_data";

  if (prevMonthExpenses > 0 && currentMonthExpenses > 0) {
    expenseChangePercent = ((currentMonthExpenses - prevMonthExpenses) / prevMonthExpenses) * 100;
    if (expenseChangePercent > 5)       expenseStatus = "increased";
    else if (expenseChangePercent < -5) expenseStatus = "decreased";
    else                                expenseStatus = "stable";
  } else if (currentMonthExpenses > 0) {
    expenseStatus = "no_data"; // First month of data
  }

  // ── Top spending category ────────────────────────────────────────────────────
  const allExpenses = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.type, "expense"));

  const categoryTotals: Record<string, number> = {};
  for (const t of allExpenses) {
    categoryTotals[t.category] = (categoryTotals[t.category] ?? 0) + t.amount;
  }
  const topCategory = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])[0]?.[0] ?? "لا توجد بيانات";

  // ── Active goals / challenges ────────────────────────────────────────────────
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
    savingsRate:            Math.round(savingsRate * 10) / 10,
    topCategory,
    activeGoalsCount:       Number(goalsCountRow?.c ?? 0),
    activeChallengesCount:  Number(challengesCountRow?.c ?? 0),
    // ── New: month-over-month spending alert ──
    currentMonthExpenses,
    prevMonthExpenses,
    expenseChangePercent:   Math.round(expenseChangePercent * 10) / 10,
    expenseStatus,
  });
});

export default router;
