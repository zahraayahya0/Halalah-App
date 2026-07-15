import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { modulesTable, lessonsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import {
  ListModulesResponseItem,
  GetModuleParams,
  GetModuleResponse,
  CreateModuleBody,
  CreateModuleResponse,
} from "@workspace/api-zod";
import { z } from "zod/v4";

const router: IRouter = Router();

router.get("/modules", async (req, res) => {
  const modules = await db.select().from(modulesTable).orderBy(modulesTable.order);
  const result = await Promise.all(
    modules.map(async (mod) => {
      const lessonRows = await db
        .select({ count: count() })
        .from(lessonsTable)
        .where(eq(lessonsTable.moduleId, mod.id));
      const lessonCount = Number(lessonRows[0]?.count ?? 0);
      return ListModulesResponseItem.parse({
        id: mod.id,
        title: mod.title,
        description: mod.description,
        icon: mod.icon,
        color: mod.color,
        order: mod.order,
        lessonCount,
        coverImage: mod.coverImage ?? null,
      });
    }),
  );
  res.json(result);
});

router.post("/modules", async (req, res) => {
  const body = CreateModuleBody.parse(req.body);
  const [created] = await db
    .insert(modulesTable)
    .values({
      title: body.title,
      description: body.description,
      icon: body.icon,
      color: body.color,
      order: body.order,
      coverImage: body.coverImage ?? null,
    })
    .returning();
  res.status(201).json(CreateModuleResponse.parse({ ...created, lessonCount: 0 }));
});

router.get("/modules/:id", async (req, res) => {
  const { id } = GetModuleParams.parse({ id: Number(req.params.id) });
  const [mod] = await db.select().from(modulesTable).where(eq(modulesTable.id, id));
  if (!mod) {
    res.status(404).json({ error: "Module not found" });
    return;
  }
  const lessonRows = await db
    .select({ count: count() })
    .from(lessonsTable)
    .where(eq(lessonsTable.moduleId, id));
  const lessonCount = Number(lessonRows[0]?.count ?? 0);
  res.json(
    GetModuleResponse.parse({
      id: mod.id,
      title: mod.title,
      description: mod.description,
      icon: mod.icon,
      color: mod.color,
      order: mod.order,
      lessonCount,
      coverImage: mod.coverImage ?? null,
    }),
  );
});

export default router;
