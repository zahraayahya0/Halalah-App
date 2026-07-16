/**
 * Seed script for financial data: accounts, transactions, goals, challenges
 * Run with: pnpm --filter @workspace/scripts exec tsx src/seed-financial.ts
 */

import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import {
  accountsTable,
  transactionsTable,
  goalsTable,
  challengesTable,
} from "@workspace/db";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set.");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

async function seed() {
  console.log("🌱 بدء إضافة البيانات المالية...");

  // --- Accounts ---
  const existingAccounts = await db.select().from(accountsTable);
  if (existingAccounts.length === 0) {
    await db.insert(accountsTable).values([
      { name: "الراتب الشهري", type: "salary", balance: 245000, icon: "briefcase", color: "#3B8C6E" },
      { name: "حساب الادخار", type: "savings", balance: 80000, icon: "piggy-bank", color: "#F4A827" },
      { name: "صندوق الطوارئ", type: "emergency", balance: 15000, icon: "shield", color: "#E85D4A" },
      { name: "محفظة الاستثمار", type: "investment", balance: 6000, icon: "trending-up", color: "#6366F1" },
    ]);
    console.log("✅ تم إضافة الحسابات");
  } else {
    console.log("⏭️  الحسابات موجودة، تخطي...");
  }

  // --- Transactions ---
  const existingTransactions = await db.select().from(transactionsTable);
  if (existingTransactions.length === 0) {
    const now = new Date();
    const days = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

    await db.insert(transactionsTable).values([
      // Income
      { accountId: 1, category: "راتب", amount: 8500, description: "الراتب الشهري - يوليو", type: "income", icon: "briefcase", date: days(2) },
      { accountId: 2, category: "ادخار", amount: 800, description: "تحويل للادخار", type: "income", icon: "piggy-bank", date: days(2) },

      // Expenses - this month
      { accountId: 1, category: "مطاعم", amount: 320, description: "مطعم العائلة", type: "expense", icon: "utensils", date: days(1) },
      { accountId: 1, category: "قهوة", amount: 45, description: "ستاربكس", type: "expense", icon: "coffee", date: days(1) },
      { accountId: 1, category: "تسوق", amount: 650, description: "هايبر بنده", type: "expense", icon: "shopping-bag", date: days(2) },
      { accountId: 1, category: "مواصلات", amount: 180, description: "أوبر - أسبوعي", type: "expense", icon: "car", date: days(3) },
      { accountId: 1, category: "فواتير", amount: 280, description: "فاتورة الكهرباء", type: "expense", icon: "zap", date: days(4) },
      { accountId: 1, category: "ترفيه", amount: 120, description: "سينما AMC", type: "expense", icon: "film", date: days(5) },
      { accountId: 1, category: "قهوة", amount: 35, description: "دانكن دونتس", type: "expense", icon: "coffee", date: days(6) },
      { accountId: 1, category: "مطاعم", amount: 210, description: "مطعم الطازج", type: "expense", icon: "utensils", date: days(7) },
      { accountId: 1, category: "تسوق", amount: 430, description: "H&M", type: "expense", icon: "shopping-bag", date: days(8) },
      { accountId: 1, category: "فواتير", amount: 199, description: "اشتراك الإنترنت", type: "expense", icon: "wifi", date: days(9) },
      { accountId: 1, category: "مواصلات", amount: 95, description: "تعبئة وقود", type: "expense", icon: "fuel", date: days(10) },
      { accountId: 1, category: "صحة", amount: 350, description: "اشتراك نادي رياضي", type: "expense", icon: "heart", date: days(11) },
      { accountId: 1, category: "قهوة", amount: 55, description: "بلاك بيرد كافيه", type: "expense", icon: "coffee", date: days(12) },
      { accountId: 1, category: "ترفيه", amount: 85, description: "قيم زون", type: "expense", icon: "gamepad", date: days(13) },
      { accountId: 1, category: "مطاعم", amount: 175, description: "ماكدونالدز - عائلة", type: "expense", icon: "utensils", date: days(14) },
      { accountId: 1, category: "تسوق", amount: 220, description: "إكسترا", type: "expense", icon: "shopping-bag", date: days(15) },
    ]);
    console.log("✅ تم إضافة المعاملات المالية");
  } else {
    console.log("⏭️  المعاملات موجودة، تخطي...");
  }

  // --- Goals ---
  const existingGoals = await db.select().from(goalsTable);
  if (existingGoals.length === 0) {
    await db.insert(goalsTable).values([
      { name: "رحلة سفر - إيطاليا", icon: "plane", targetAmount: 10000, currentAmount: 6000, deadline: "2025-12-01", color: "#3B8C6E", category: "سفر" },
      { name: "شراء سيارة", icon: "car", targetAmount: 30000, currentAmount: 15000, deadline: "2026-06-01", color: "#F4A827", category: "سيارة" },
      { name: "صندوق طوارئ", icon: "shield", targetAmount: 25000, currentAmount: 15000, deadline: null, color: "#E85D4A", category: "طوارئ" },
      { name: "دورة دكتوراه", icon: "graduation-cap", targetAmount: 5000, currentAmount: 1500, deadline: "2025-09-01", color: "#6366F1", category: "تعليم" },
      { name: "ترقية الشقة", icon: "home", targetAmount: 8000, currentAmount: 2000, deadline: "2026-01-01", color: "#EC4899", category: "منزل" },
    ]);
    console.log("✅ تم إضافة الأهداف المالية");
  } else {
    console.log("⏭️  الأهداف موجودة، تخطي...");
  }

  // --- Challenges ---
  const existingChallenges = await db.select().from(challengesTable);
  if (existingChallenges.length === 0) {
    await db.insert(challengesTable).values([
      {
        name: "تحدي 30 يوم ادخار",
        description: "ادخر 10 ريالات يومياً لمدة 30 يوم وحقق هذا الهدف!",
        targetAmount: 500,
        currentAmount: 300,
        daysTotal: 30,
        daysCompleted: 21,
        icon: "piggy-bank",
        rewardPoints: 500,
        status: "active",
        color: "#3B8C6E",
        difficulty: "سهل",
      },
      {
        name: "تحدي تقليل المصروفات",
        description: "قلل مصروفاتك بنسبة 25% هذا الشهر",
        targetAmount: 0,
        currentAmount: 0,
        daysTotal: 30,
        daysCompleted: 10,
        icon: "trending-down",
        rewardPoints: 300,
        status: "active",
        color: "#F4A827",
        difficulty: "متوسط",
      },
      {
        name: "أسبوع بدون قهوة",
        description: "تحدى نفسك ووفر مصاريف القهوة لمدة أسبوع كامل",
        targetAmount: 200,
        currentAmount: 0,
        daysTotal: 7,
        daysCompleted: 0,
        icon: "coffee",
        rewardPoints: 150,
        status: "pending",
        color: "#8B5CF6",
        difficulty: "صعب",
      },
      {
        name: "توفير 500 ريال خلال شهر",
        description: "وفر 500 ريال إضافية هذا الشهر من خلال تقليل الإنفاق غير الضروري",
        targetAmount: 500,
        currentAmount: 500,
        daysTotal: 30,
        daysCompleted: 30,
        icon: "trophy",
        rewardPoints: 400,
        status: "completed",
        color: "#F59E0B",
        difficulty: "متوسط",
      },
      {
        name: "تحدي الإفطار المنزلي",
        description: "لا وجبات خارجية لوجبة الغداء طوال الأسبوع",
        targetAmount: 300,
        currentAmount: 0,
        daysTotal: 7,
        daysCompleted: 0,
        icon: "home",
        rewardPoints: 200,
        status: "pending",
        color: "#10B981",
        difficulty: "متوسط",
      },
    ]);
    console.log("✅ تم إضافة التحديات");
  } else {
    console.log("⏭️  التحديات موجودة، تخطي...");
  }

  await pool.end();
  console.log("🎉 اكتملت عملية إضافة البيانات المالية!");
}

seed().catch((err) => {
  console.error("❌ خطأ في إضافة البيانات:", err);
  process.exit(1);
});
