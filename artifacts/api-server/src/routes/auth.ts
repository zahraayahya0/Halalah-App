import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const COOKIE_NAME = "halla_uid";
const COOKIE_OPTS = {
  httpOnly:  true,
  signed:    true,
  maxAge:    30 * 24 * 60 * 60 * 1000, // 30 days
  sameSite:  "lax" as const,
  secure:    process.env.NODE_ENV === "production",
  path:      "/",
};

/* ── POST /api/auth/register ───────────────────────────────────────────── */
router.post("/auth/register", async (req: Request, res: Response) => {
  const { name, ageGroup, monthlyIncome, financialGoal, learningLevel } = req.body;

  const errors: string[] = [];
  if (!name?.trim())                                               errors.push("الاسم مطلوب");
  if (!ageGroup?.trim())                                           errors.push("الفئة العمرية مطلوبة");
  if (monthlyIncome === undefined || isNaN(Number(monthlyIncome))) errors.push("الدخل الشهري مطلوب");
  if (!financialGoal?.trim())                                      errors.push("الهدف المالي مطلوب");
  if (!learningLevel?.trim())                                      errors.push("مستوى التعلم مطلوب");

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const [user] = await db
      .insert(usersTable)
      .values({
        name:          name.trim(),
        ageGroup:      ageGroup.trim(),
        monthlyIncome: Number(monthlyIncome),
        financialGoal: financialGoal.trim(),
        learningLevel: learningLevel.trim(),
      })
      .returning();

    // Set a signed httpOnly cookie with the user id
    res.cookie(COOKIE_NAME, String(user.id), COOKIE_OPTS);

    return res.status(201).json({
      message: "مرحبًا بك في هللة، تم إنشاء ملفك بنجاح.",
      user: {
        id:            user.id,
        name:          user.name,
        ageGroup:      user.ageGroup,
        monthlyIncome: user.monthlyIncome,
        financialGoal: user.financialGoal,
        learningLevel: user.learningLevel,
      },
    });
  } catch (err) {
    console.error("Registration error:", err);
    return res.status(500).json({ error: "حدث خطأ أثناء إنشاء الحساب، يرجى المحاولة مجدداً" });
  }
});

/* ── GET /api/auth/me ──────────────────────────────────────────────────── */
router.get("/auth/me", async (req: Request, res: Response) => {
  // cookie-parser puts signed cookies in req.signedCookies
  const rawId = (req as any).signedCookies?.[COOKIE_NAME];
  const userId = rawId && rawId !== false ? Number(rawId) : null;

  if (!userId || isNaN(userId)) {
    return res.status(401).json({ error: "غير مسجّل" });
  }

  try {
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    if (!user) {
      res.clearCookie(COOKIE_NAME, { path: "/" });
      return res.status(401).json({ error: "المستخدم غير موجود" });
    }

    return res.json({
      id:            user.id,
      name:          user.name,
      ageGroup:      user.ageGroup,
      monthlyIncome: user.monthlyIncome,
      financialGoal: user.financialGoal,
      learningLevel: user.learningLevel,
    });
  } catch (err) {
    console.error("Auth/me error:", err);
    return res.status(500).json({ error: "خطأ في الخادم" });
  }
});

/* ── POST /api/auth/logout ─────────────────────────────────────────────── */
router.post("/auth/logout", (req: Request, res: Response) => {
  res.clearCookie(COOKIE_NAME, { path: "/" });
  return res.json({ message: "تم تسجيل الخروج" });
});

export default router;
